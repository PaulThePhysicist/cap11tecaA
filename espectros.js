/* Laboratorio ESR · Wertz y Bolton, capítulo 11, pp. 303–310. */
(() => {
  'use strict';
  const C = 29.9792458; // GHz por cm⁻¹.
  const MAG = 4.66864478e-5; // μB/(hc), cm⁻¹ por gauss.
  const g = 2;
  const m = [-2.5, -1.5, -.5, .5, 1.5, 2.5];
  const ms = ['−5/2', '−3/2', '−1/2', '+1/2', '+3/2', '+5/2'];
  const strength = [5, 8, 9, 8, 5];
  const cases = {
    fe: {name:'Fe³⁺ en SrTiO₃', frequency:19.445, a:.02038, A:0, min:6210, max:7660, sigma:13, fig:21},
    mn: {name:'⁵⁵Mn²⁺ en MgO', frequency:9.3, a:.001901, A:-.008111, min:3000, max:3650, sigma:2.5, fig:22}
  };
  function initialState() {
    return {sample:'fe', fine:true, hf:true, branch:2, nucleus:2, inverse:false,
      hypothesis:'', revealed:false, original:0, step:0, detail:false, site3d:'oct'};
  }
  let state = initialState();
  const fmt = (v,n=2) => v.toLocaleString('es-CO',{minimumFractionDigits:n,maximumFractionDigits:n});
  const transition = j => ms[j]+' ↔ '+ms[j+1];
  function energies(H, a, A, i) {
    const z = g * MAG * H;
    const plus = Math.sqrt(16*z*z + 16*a*z + 9*a*a);
    const minus = Math.sqrt(16*z*z - 16*a*z + 9*a*a);
    const levels = [(-z-a-minus)/2, (z-a-plus)/2, a-z/2, a+z/2, (-z-a+minus)/2, (z-a+plus)/2];
    if (A === 0) return levels;
    // Perturbación hiperfina isotrópica en la base Zeeman de campo alto.
    // El término de segundo orden proviene de S+I− y S−I+.
    return levels.map((level,k) => {
      const s=m[k];
      const down=(8.75-s*(s-1))*(8.75-i*(i+1));
      const up=(8.75-s*(s+1))*(8.75-i*(i-1));
      return level+A*s*i+A*A*(down-up)/(4*z);
    });
  }
  function simulate(sample, fine, hf) {
    const c=cases[sample], a=fine?c.a:0, A=hf?c.A:0, photon=c.frequency/C;
    const lines=[];
    (A?m:[0]).forEach((mi, n) => {
      for(let j=0;j<5;j++) {
        let lo=c.min, hi=c.max;
        for(let k=0;k<35;k++) {
          const mid=(lo+hi)/2, w=energies(mid,a,A,mi);
          if(w[j+1]-w[j]>photon) hi=mid;
          else lo=mid;
        }
        const H=(lo+hi)/2;
        lines.push({H,j,n,mi,E:energies(H,a,A,mi),weight:strength[j]});
      }
    });
    return lines;
  }
  function drawSvg(w,h,aria,body) {
    return '<svg class="sp-svg" viewBox="0 0 '+w+' '+h+'" role="img" aria-label="'+aria+'">'+body+'</svg>';
  }
  function textSvg(x,y,txt,cls='',anchor='start') {
    return '<text x="'+x+'" y="'+y+'" class="'+cls+'" text-anchor="'+anchor+'">'+txt+'</text>';
  }
  function lineSvg(x1,y1,x2,y2,cls,extra='') {
    return '<line x1="'+x1+'" y1="'+y1+'" x2="'+x2+'" y2="'+y2+'" class="'+cls+'" '+extra+'/>';
  }
  function levelPlot(c,a,A,sel) {
    const w=440,h=335,L=58,R=394,T=32,B=280;
    const min=A?c.min:0, max=A?c.max:c.max+180;
    const span=2.5*g*MAG*max+Math.abs(a)*1.5+.045;
    const x=H=>L+(R-L)*(H-min)/(max-min), y=E=>T+(B-T)*(span-E)/(2*span);
    let ink=textSvg(L,19,'E/hc (cm⁻¹)');
    const sy=span>1?.8:.4;
    for(let k=-2;k<=2;k++) {
      let e=k*sy;if(Math.abs(e)>span)continue;
      ink+=lineSvg(L,y(e),R,y(e),'sp-grid')+textSvg(L-8,y(e)+5,fmt(e,1),'sp-axis','end');
    }
    const ticks=A?[3000,3200,3400,3600]:(max>4500?[0,2000,4000,6000]:[0,1000,2000,3000,4000]);
    ticks.filter(v=>v>=min && v<=max).forEach(v=>{ink+=lineSvg(x(v),T,x(v),B,'sp-grid')+textSvg(x(v),B+22,fmt(v/1000,1),'sp-axis','middle');});
    ink+=lineSvg(L,B,R,B,'sp-rule')+textSvg((L+R)/2,h-6,'Campo H (kG)','','middle');
    const samples=Array.from({length:101},(_,k)=>energies(min+(max-min)*k/100,a,A,sel.mi));
    for(let j=0;j<6;j++) {
      const active=j===sel.j||j===sel.j+1;
      const d=samples.map((row,k)=>(k?'L':'M')+(L+(R-L)*k/100).toFixed(2)+','+y(row[j]).toFixed(2)).join('');
      ink+='<path class="'+(active?'sp-upper':'sp-level')+'" d="'+d+'"/>'+textSvg(R+4,y(samples[100][j])+4,ms[j],'sp-axis');
    }
    const hx=x(sel.H), y1=y(sel.E[sel.j]),y2=y(sel.E[sel.j+1]);
    ink+=lineSvg(hx,B,hx,y2,'sp-cursor')+lineSvg(hx,y1,hx,y2,'sp-transition');
    [y1,y2].forEach(v=>{ink+='<circle cx="'+hx+'" cy="'+v+'" r="4.5" class="sp-dot"/>';});
    return drawSvg(w,h,'Seis niveles en función del campo; segmento de energía de la transición seleccionada',ink);
  }
  function spectrum(c,lines,sel,blind,challengeLines) {
    const w=560,h=335,L=26,R=w-22,base=142,scale=84;
    const x=H=>L+(H-c.min)/(c.max-c.min)*(R-L);
    function curve(model){
      const points=[];
      let peak=0;
      for(let k=0;k<=1600;k++) {
        const H=c.min+(c.max-c.min)*k/1600;
        let val=0;
        model.forEach(p=>{const t=(H-p.H)/c.sigma;if(Math.abs(t)<6)val-=p.weight*t*Math.exp(-t*t/2);});
        points.push(val); peak=Math.max(peak,Math.abs(val));
      }
      return points.map((v,k)=>(k?'L':'M')+(L+(R-L)*k/1600).toFixed(2)+','+(base-scale*v/peak).toFixed(2)).join('');
    }
    let s=textSvg(L,21,'dAbs/dH (u. a.)')+lineSvg(L,base,R,base,'sp-rule');
    for(const v of c.fig===21?[6300,6600,6900,7200,7500]:[3000,3100,3200,3300,3400,3500,3600]){
      s+=lineSvg(x(v),36,x(v),275,'sp-grid')+textSvg(x(v),298,fmt(v/1000,1),'sp-axis','middle');
    }
    if(challengeLines)s+='<path class="sp-target" d="'+curve(challengeLines)+'"/>';
    s+='<path class="sp-curve" d="'+curve(lines)+'"/>';
    if(!blind){
      const hits=lines.map((p,idx)=>({p,idx,cx:x(p.H)})).sort((a,b)=>a.cx-b.cx);
      hits.forEach((item,k)=>{
        const {p,idx,cx}=item, active=p===sel;
        const prev=k>0?hits[k-1].cx:-Infinity, next=k<hits.length-1?hits[k+1].cx:Infinity;
        const left=Math.max(cx-4,(prev+cx)/2), right=Math.min(cx+4,(cx+next)/2);
        const tight=right-left<3;
        const rx=tight?cx-2:left, rw=tight?4:right-left;
        const ry=tight?(k%2?152:40):40, rh=tight?112:226;
        s+=lineSvg(cx,265,cx,265-p.weight*3.2,active?'sp-transition':'sp-stick')+
          '<rect class="sp-hit" tabindex="0" role="button" aria-label="Seleccionar transición '+transition(p.j)+', '+fmt(p.H/1000,3)+' kG" data-pick="'+idx+'" x="'+rx.toFixed(2)+'" y="'+ry+'" width="'+rw.toFixed(2)+'" height="'+rh+'"><title>'+transition(p.j)+' · '+fmt(p.H/1000,3)+' kG</title></rect>';
      });
      s+='<circle cx="'+x(sel.H)+'" cy="'+base+'" r="4.5" class="sp-dot"/>';
    }
    s+=lineSvg(L,276,R,276,'sp-rule')+textSvg((L+R)/2,h-6,'Campo H (kG)','','middle');
    return drawSvg(w,h,'Primera derivada calculada frente al campo magnético',s);
  }
  const figures={
    19:'Diagrama de Tanabe–Sugano, d⁵ octaédrico. El cruce de ⁶A₁ y ²T₂ ocurre en Dq/B ≈ 2,8 (p. 304).',
    20:'Esquema del libro. (a) Niveles de un ion 3d⁵, H paralelo a un eje principal. (b) Transiciones permitidas con hν ≫ 3a′ (p. 306).',
    21:'Medición de Fe³⁺ en SrTiO₃, H ∥ [001], 300 K y 19,445 GHz. (a) Señal de los dos sitios, con ganancia reducida en la región octaédrica. (b) Barras tetragonales. (c) Barras octaédricas. K. A. Müller; Kirkpatrick, Müller y Rubins, Phys. Rev. 135, A86 (1964), p. 307 del libro.',
    22:'Medición de Mn²⁺ en MgO a temperatura ambiente, ν ≈ 9,3 GHz. La barra indica 50 G. Los corchetes identifican M̃ᵢ de −5/2 a +5/2. El pie de la figura deja sin especificar la orientación del cristal (p. 308).',
    23:'Esquema del libro. Niveles y transiciones de d⁵ en campo tetragonal débil con H paralelo al eje tetragonal, D/hc ≈ 0,1 cm⁻¹ (pp. 308–309).',
    24:'Esquema del libro. Respuesta del doblete de espín efectivo 1/2 para campo paralelo o transversal al eje tetragonal (p. 310).'
  };
  function interpret(st) {
    if(st.sample==='fe')return st.fine
      ?'El segmento cobre une los niveles separados por hν. En orden de campo, las áreas externas, intermedias y central siguen 8 ∶ 5 ∶ 9.'
      :'Con a′ = 0 las cinco transiciones electrónicas coinciden. La única línea suma sus cinco contribuciones.';
    if(!st.hf)return st.fine
      ?'Con A = 0 los seis grupos nucleares coinciden. La separación entre las cinco líneas procede del término cúbico.'
      :'Con A = a′ = 0 coinciden los seis grupos nucleares y las cinco transiciones electrónicas. Se observa una sola línea.';
    if(!st.fine)return 'Con a′ = 0 se conservan los seis grupos hiperfinos. Dentro de cada grupo, la corrección hiperfina de segundo orden aún puede separar las transiciones.';
    return 'Selecciona una barra o cambia M̃ᵢ. Cada grupo nuclear reúne cinco transiciones electrónicas. En el quinto grupo dos pares casi coinciden.';
  }
  function drawSpectra3D(canvas, st) {
    if (!canvas || !window.Motor3D || !window.THREE) return;
    if (!canvas._stage) canvas._stage = window.Motor3D.createStage(canvas, { view: 0.64, tilt: 0.36, zoom: 1, distance: 6.45, fov: 35 });
    const stage = canvas._stage;
    if (!stage || !stage.webgl) return;
    stage.clear();
    const M = window.Motor3D;
    M.addAxes(stage.root, 1.32, ['[100]', '[010]', '[001]']);
    const d = 1.24;
    const ligs = [[d,0,0],[-d,0,0],[0,d,0],[0,-d,0],[0,0,d],[0,0,-d]];
    const pairs = [];
    ligs.forEach((a,i)=>ligs.slice(i+1).forEach((b,off)=>{if(Math.abs(a[0]*b[0]+a[1]*b[1]+a[2]*b[2])<1e-6)pairs.push([i,i+1+off]);}));
    M.addEdges(stage.root, ligs, pairs, 0x8ccad4, 0.48);
    const isFeTet = st.sample === 'fe' && st.site3d === 'tet';
    ligs.forEach((p, idx) => {
      const vac = isFeTet && idx === 4;
      M.addLigand(stage.root, p, { radius: 0.11, color: 0xbce2d7, vacancy: vac });
      if (vac) M.addLabel(stage.root, 'Vacante O²⁻', [0.46, 0, p[2] - 0.14], { color: '#ffb47d', scale: 0.24, italic: false });
    });
    const ionMesh = new THREE.Mesh(
      new THREE.SphereGeometry(0.115, 20, 20),
      new THREE.MeshStandardMaterial({ color: st.sample === 'fe' ? 0xe8b059 : 0x72ddb5, roughness: 0.28, metalness: 0.35 })
    );
    ionMesh.position.set(0, 0, isFeTet ? 0.14 : 0);
    stage.root.add(ionMesh);
    M.addArrow(stage.root, [-1.52, 0, -0.65], [-1.52, 0, 0.95], 0xffc877, 0.030, 0.22);
    M.addLabel(stage.root, 'H∥[001]', [-1.52, 0, 1.14], { color: '#ffd991', scale: 0.27, italic: false });
    if (st.sample === 'mn' && st.hf) {
      const mi = m[st.nucleus];
      const cosI = mi / Math.sqrt(2.5 * 3.5);
      const sinI = Math.sqrt(Math.max(0.05, 1 - cosI * cosI));
      const tip = [0.85 * sinI, 0, 0.85 * cosI];
      M.addArrow(stage.root, [0, 0, 0], tip, 0x6ec6ed, 0.028, 0.24);
      M.addRing(stage.root, tip[0], tip[2], 0x6ec6ed, 0.55, true);
      M.addLabel(stage.root, 'I (' + ms[st.nucleus] + ')', [tip[0] + 0.18, 0, tip[2] + 0.1], { color: '#9ee0fc', scale: 0.27, italic: false });
    }
    stage.render();
  }
  function render(el,focus) {
    const st=state,c=cases[st.sample],isMn=st.sample==='mn';
    const blind=st.inverse&&!st.revealed;
    const a=st.fine?c.a:0,A=st.hf?c.A:0;
    const lines=simulate(st.sample,st.fine,st.hf);
    const sel=lines[(isMn&&st.hf?st.nucleus:0)*5+st.branch];
    const makeBtn=(act,title,pressed)=>'<button type="button" data-sp="'+act+'"'+(pressed===undefined?'':' aria-pressed="'+pressed+'"')+'>'+title+'</button>';
    const options=(arr,selected)=>arr.map((v,k)=>'<option value="'+k+'" '+(k===selected?'selected':'')+'>'+v+'</option>').join('');
    const originals=[20,c.fig,19,...(!isMn?[23,24]:[])];
    if (!el.querySelector('.sp-lab')) {
      el.innerHTML='<section class="sp-lab" aria-label="Laboratorio de iones en estado S"><div class="sp-top-dyn"></div>'+
        '<div class="sp-cockpit-grid"><div class="sp-board-dyn"></div>'+
        '<aside class="sp-3d-panel"><div class="sp-3d-head"><div class="sp-3d-toggle"></div></div><div class="m3d-stage sp-3d-stage"><div class="m3d-overlay-top"><strong data-sp-3d-label></strong><span data-sp-3d-sub></span></div><canvas class="sp-3d-canvas" tabindex="0" aria-label="Modelo 3D del sitio cristalino"></canvas><div class="m3d-overlay-bot"><div class="m3d-legend" data-sp-3d-legend></div></div></div></aside></div>'+
        '<div class="sp-bot-dyn"></div></section>';
    }
    const topDyn = el.querySelector('.sp-top-dyn');
    const boardDyn = el.querySelector('.sp-board-dyn');
    const botDyn = el.querySelector('.sp-bot-dyn');
    topDyn.innerHTML=
      '<div class="sp-toolbar"><div class="sp-tabs" role="group" aria-label="Muestra">'+makeBtn('fe','Fe³⁺:SrTiO₃',!isMn)+makeBtn('mn','Mn²⁺:MgO',isMn)+'</div><div class="sp-tactions">'+makeBtn('inverse',st.inverse?'Salir':'Incógnita',st.inverse)+makeBtn('reset','Reiniciar')+'</div></div>'+
      (st.inverse?'<div class="sp-question"><h4>Observa el patrón de líneas. ¿Qué interacción domina el espectro?</h4><label>Hipótesis <select data-sp="guess"><option value="">Elegir</option><option value="fine" '+(st.hypothesis==='fine'?'selected':'')+'>Campo cúbico (a′)</option><option value="hf" '+(st.hypothesis==='hf'?'selected':'')+'>Hiperfina (A)</option></select></label> <button type="button" data-sp="reveal" aria-expanded="'+st.revealed+'">'+(st.revealed?'Ocultar':'Comprobar')+'</button>'+(st.revealed?'<p><b>'+(st.hypothesis===(isMn?'hf':'fine')?'La hipótesis coincide con el modelo. ':st.hypothesis?'La otra interacción explica este rasgo. ':'Comprobación. ')+'</b>'+(isMn?'Al suprimir A desaparecen los seis grupos nucleares. El término cúbico todavía separa las cinco transiciones electrónicas.':'Al suprimir a′ las cinco transiciones electrónicas coinciden en el mismo campo.')+' Compara la curva actual con la de referencia discontinua.</p>':'')+'</div>':'');
    boardDyn.innerHTML=
      '<div class="sp-board '+(blind?'sp-blind':'')+'">'+
      (!blind?'<figure><figcaption>Niveles <small>'+(A?'A&lt;0, M̃ᵢ='+ms[sel.n]:isMn?'Oₕ, H∥[001], g=2':st.site3d==='tet'?'Solo Oₕ (tet. g⊥≈6)':'Oₕ, H∥[001], g=2')+'</small></figcaption>'+levelPlot(c,a,A,sel)+'</figure>':'')+
      '<figure><figcaption>'+(blind?'Incógnita':'Espectro (σ fijo)')+' <small>'+fmt(c.frequency,c.fig===21?3:1)+' GHz'+(!blind&&!isMn&&st.site3d==='tet'?' (Oₕ)':'')+'</small></figcaption>'+spectrum(c,lines,sel,blind,st.inverse&&st.revealed?simulate(st.sample,true,true):null)+'</figure></div>';
    botDyn.innerHTML=
      '<div class="sp-bot-bar">'+
      (blind?'':'<div class="sp-controls"><label aria-label="Transición M̃ₛ"><select data-sp="branch" aria-label="Transición M̃ₛ">'+options(strength.map((_,j)=>transition(j)),st.branch)+'</select></label>'+
        (isMn&&st.hf?'<label aria-label="Estado nuclear M̃ᵢ"><select data-sp="nucleus" aria-label="M̃ᵢ">'+options(ms,st.nucleus)+'</select></label>':'')+
        makeBtn('fine','a′ '+(st.fine?'ON':'OFF'),st.fine)+(isMn?makeBtn('hf','A '+(st.hf?'ON':'OFF'),st.hf):'')+'</div>'+
        '<div class="sp-result" aria-live="polite"><strong>'+fmt(sel.H/1000,4)+' kG</strong>, M̃ₛ='+transition(sel.j).replace(/\s+/g,'')+(A?', M̃ᵢ='+ms[sel.n]:'')+', '+fmt(c.frequency/C,5)+' cm⁻¹, Int. '+sel.weight+'</div>')+
      '<div class="sp-sources"><div class="sp-links">'+originals.map(n=>makeBtn('fig'+n,'F'+n+(n===c.fig?'*':''),st.original===n)).join('')+(!blind?makeBtn('method',st.detail?'Cerrar':'Notas',st.detail):'')+'</div></div></div>'+
      (st.original?'<figure class="sp-original"><img src="../figures_cap11/fig_11_'+st.original+'.png" alt="Figura 11-'+st.original+' de Wertz y Bolton"><figcaption>'+figures[st.original]+'</figcaption><a target="_blank" rel="noopener" href="../figures_cap11/fig_11_'+st.original+'.png">Ampliar figura 11-'+st.original+' en otra pestaña</a></figure>':'')+
      (!blind&&st.detail?'<div class="sp-notes"><p><b>Lectura física.</b> '+interpret(st)+'</p><p><b>Condiciones.</b> '+(isMn?'Fig. 11-22, temperatura ambiente, ν ≈ 9,3 GHz. Para esta comparación se supone H paralelo a un eje cúbico.':'Fig. 11-21a, 300 K, ν = 19,445 GHz y H ∥ [001]. La curva calculada representa el sitio octaédrico de Fe³⁺ que sustituye a Ti⁴⁺. La figura experimental contiene además sitios tetragonales.')+'</p>'+
      '<p><b>Parámetros del modelo.</b> g = 2,000 supuesto; a′/hc = '+fmt(c.a,isMn?6:5)+' cm⁻¹. '+(isMn?'|A|/c = 0,008111 cm⁻¹. Adoptamos A &lt; 0 para reproducir el orden de M̃ᵢ rotulado en la figura (invertir el signo de A invierte las etiquetas M̃ᵢ, mientras la corrección de segundo orden depende de A²). Tratamos A S·I hasta segundo orden en campo alto (válido pues |A|/(gμ_B H) ≈ 0,026 ≪ 1 en 3000–3650 G); omitimos Zeeman nuclear, términos mixtos y transiciones prohibidas.':'Simulamos I = 0. El capítulo señala que en otros anfitriones con líneas estrechas puede resolverse el doblete de ⁵⁷Fe (I = 1/2, A/c = 0,00105 cm⁻¹).')+'</p>'+
      '<p><b>Perfil.</b> Las posiciones satisfacen ΔE = hν. Cada transición aporta una gaussiana con área proporcional a las intensidades integradas ideales S(S+1) − Mₛ(Mₛ+1) (sin diferencias de población ni anisotropía), σ = '+fmt(c.sigma,isMn?1:0)+' G. Se deriva la suma y se normaliza cada traza. El ancho es didáctico. Los cocientes entre alturas medidas dependen de los anchos y la ganancia.</p>'+
      '<p><b>Dominio.</b> 3d⁵ de alto espín, S = 5/2. La Fig. 11-19 sitúa el cruce a bajo espín cerca de Dq/B = 2,8. Las etiquetas M̃ₛ identifican ramas por su límite de campo alto. A campo cero los estados con ΔMₛ = 4 se mezclan por simetría cúbica.</p>'+
      (!isMn?'<p><b>Sitio tetragonal.</b> En la Fig. 11-21b, el factor g paralelo (g∥ = 2,0054) y el <em>factor g efectivo</em> transversal (g<sub>ef,⊥</sub> = 5,993 ≈ 6 del doblete de Kramers |±1/2⟩ en campo tetragonal fuerte, |D| ≫ hν) predicen H∥ ≈ 6,93 kG y H⊥ ≈ 2,32 kG. El eje local puede ser paralelo o perpendicular a [001]. El texto da |D|/hc = 1,42 cm⁻¹ (estimado a partir de g⊥) y propone una vacante de oxígeno vecina. Véanse la ec. 11-83 y las figuras 11-23 y 11-24.</p>':'')+'</div>':'');
    const toggle3d = el.querySelector('.sp-3d-toggle');
    toggle3d.innerHTML = isMn ? '' : makeBtn('site3d_oct','Oₕ',st.site3d!=='tet')+makeBtn('site3d_tet','Tetragonal (esq.)',st.site3d==='tet');
    el.querySelector('[data-sp-3d-label]').textContent = isMn ? '⁵⁵Mn²⁺ : MgO' : (st.site3d==='tet' ? 'Fe³⁺ · Tet. (11-21b)' : 'Fe³⁺ · Oₕ');
    el.querySelector('[data-sp-3d-sub]').textContent = isMn ? (st.hf ? 'I=5/2 · M̃ᵢ='+ms[st.nucleus] : 'A=0') : (st.site3d==='tet' ? 'Vacante O²⁻ · desplaz. esquemático' : '6×O²⁻');
    el.querySelector('[data-sp-3d-legend]').innerHTML = '<span><i class="m3d-dot" style="background:#bce2d7"></i>O²⁻</span><span><i class="m3d-dot" style="background:#ffc877"></i>H₀</span>'+(isMn ? '<span><i class="m3d-dot" style="background:#6ec6ed"></i>I</span>' : (st.site3d==='tet' ? '<span><i class="m3d-dot" style="background:#f08c4b"></i>Vac.</span>' : ''));
    drawSpectra3D(el.querySelector('.sp-3d-canvas'), st);
    function act(name,value) {
      if(name==='reset') state=initialState();
      else if(name==='fe'||name==='mn'){if(st.sample!==name)Object.assign(st,initialState(),{sample:name});}
      else if(name==='site3d_oct') st.site3d='oct';
      else if(name==='site3d_tet') st.site3d='tet';
      else if(name==='inverse'){st.inverse=!st.inverse;st.hypothesis='';st.revealed=false;st.fine=true;st.hf=true;st.original=0;}
      else if(name==='reveal')st.revealed=!st.revealed;
      else if(name==='guess')st.hypothesis=value;
      else if(name==='fine'||name==='hf')st[name]=!st[name];
      else if(name==='branch'||name==='nucleus')st[name]=Number(value);
      else if(name==='method')st.detail=!st.detail;
      else if(name.startsWith('fig')){const n=Number(name.slice(3));st.original=st.original===n?0:n;}
      render(el,name);
    }
    el.querySelectorAll('[data-sp]').forEach(node=>{node.addEventListener(node.tagName==='SELECT'?'change':'click',()=>act(node.dataset.sp,node.value));});
    el.querySelectorAll('[data-pick]').forEach(node=>{
      const pick=()=>{const p=lines[Number(node.dataset.pick)];st.branch=p.j;if(A)st.nucleus=p.n;render(el);};
      node.addEventListener('click',pick);
      node.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();pick();}});
    });
    if(focus)el.querySelector('[data-sp="'+focus+'"]')?.focus({preventScroll:true});
  }
  window.labEspectros = el => render(el);
})();
