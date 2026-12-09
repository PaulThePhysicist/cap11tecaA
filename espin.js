/* Demostraciones autónomas de las secciones 11-1, 11-2 y 11-6. */
(() => {
  "use strict";
  const source = "../capitulos_pdf/11_Capitulo_11_Transition_Metal_Ions_I.pdf";
  const ge = 2.00232;
  const muBoverH = 13.996245; // MHz/mT
  const original = (page, label) => '<a class="esp-source" href="'+source+'#page='+(page-257)+'" target="_blank" rel="noopener">'+label+' ↗</a>';
  const fmt = (n, digits=3) => n.toLocaleString("es-CO", {minimumFractionDigits:digits,maximumFractionDigits:digits,useGrouping:false});
  const frac = n => Number.isInteger(n) ? String(n) : (n*2)+"/2";
  const sign = n => n > 0 ? "+"+frac(n) : frac(n).replace("-","−");
  const opt = (v,s,t) => '<option value="'+v+'"'+(v===s?' selected':'')+'>'+t+'</option>';
  const term = (s,l,j) => '<sup>'+(2*s+1)+'</sup>'+["S","P","D","F"][l]+'<sub>'+frac(j)+'</sub>';
  const ions = [
    [0.5,2,"Sc²⁺ · Ti³⁺ · Cr⁵⁺ · V⁴⁺"],[1,3,"Ti²⁺ · V³⁺ · Cr⁴⁺"],[1.5,3,"Ti⁺ · V²⁺ · Cr³⁺ · Mn⁴⁺"],
    [2,2,"Cr²⁺ · Mn³⁺"],[2.5,0,"Cr⁺ · Mn²⁺ · Fe³⁺"],[2,2,"Fe²⁺"],[1.5,3,"Fe⁺ · Co²⁺ · Ni³⁺"],
    [1,3,"Co⁺ · Ni²⁺ · Cu³⁺"],[0.5,2,"Ni⁺ · Cu²⁺"]
  ];
  const superscript = "⁰¹²³⁴⁵⁶⁷⁸⁹";
  const init = {
    "11-1":{n:1,j:1.5,b:15,phase:0,precess:false,reveal:false,quizOpen:false},
    "11-2":{sym:0,regime:1,reveal:false,quizOpen:false},
    "11-6":{theta:35,phi:-32,ratio:-1.8,compare:"pred",mode:"g",step:0,reveal:false,quizOpen:false}
  };
  const states = JSON.parse(JSON.stringify(init));
  const freeGroundJ = n => {const [s,l]=ions[n-1];return n<5 ? Math.abs(l-s) : l+s;};
  const lande = (s,l,j) => j ? 1+(j*(j+1)+s*(s+1)-l*(l+1))/(2*j*(j+1)) : null;

  function layout(el, section, prompt, controlsHTML, body) {
    const st=states[section];
    el.innerHTML='<div class="esp-lab"><div class="esp-bar"><div class="esp-controls">'+controlsHTML+'</div><div class="esp-bar-actions"><button type="button" data-quiz-btn aria-pressed="'+Boolean(st.quizOpen)+'">Pregunta</button><button type="button" data-reveal aria-expanded="'+st.reveal+'">'+(st.reveal?'Ocultar':'Explicar')+'</button><button type="button" class="esp-reset" data-reset>Reiniciar</button></div></div>'+
      '<div class="esp-question-panel" data-qpanel'+((st.quizOpen||st.reveal)?'':' hidden')+'><p class="esp-prompt">'+prompt+'</p><div class="esp-answer" data-answer'+(st.reveal?'':' hidden')+'></div></div>'+
      body+'</div>';
    const qPanel=el.querySelector("[data-qpanel]");
    const qBtn=el.querySelector("[data-quiz-btn]");
    const revBtn=el.querySelector("[data-reveal]");
    const ansEl=el.querySelector("[data-answer]");
    el.querySelector("[data-reset]").onclick=()=>{states[section]=JSON.parse(JSON.stringify(init[section])); window.labEspin(el,section); el.querySelector("[data-reset]").focus({preventScroll:true});};
    qBtn.onclick=()=>{
      st.quizOpen=!st.quizOpen;
      qBtn.setAttribute("aria-pressed",String(st.quizOpen));
      qPanel.hidden=!(st.quizOpen||st.reveal);
    };
    revBtn.onclick=e=>{
      st.reveal=!st.reveal;
      e.currentTarget.setAttribute("aria-expanded",String(st.reveal));
      e.currentTarget.textContent=st.reveal?"Ocultar":"Explicar";
      ansEl.hidden=!st.reveal;
      qPanel.hidden=!(st.quizOpen||st.reveal);
    };
  }
  const figure = (markup, caption) => '<figure class="esp-fig">'+markup+'<figcaption>'+caption+'</figcaption></figure>';
  const svg = (box, content, alt) => '<svg viewBox="0 0 '+box+'" role="img" aria-label="'+alt+'" xmlns="http://www.w3.org/2000/svg">'+content+'</svg>';
  const line = (x,y,x2,y2,cls) => '<line class="'+cls+'" x1="'+x+'" y1="'+y+'" x2="'+x2+'" y2="'+y2+'"/>';
  const label = (x,y,t,cls="esp-text",anchor="start")=>'<text x="'+x+'" y="'+y+'" class="'+cls+'" text-anchor="'+anchor+'">'+t+'</text>';
  const card = (n,v) => '<div><span>'+n+'</span><strong>'+v+'</strong></div>';
  function ensureStage(canvas, opts) {
    if (!canvas || !window.Motor3D || !window.THREE) return null;
    if (!canvas._stage) canvas._stage = window.Motor3D.createStage(canvas, opts);
    return canvas._stage && canvas._stage.webgl ? canvas._stage : null;
  }
  function drawAtom3D(canvas, s, l, j, b, phase = 0) {
    const stage = ensureStage(canvas, { view: 0.56, tilt: 0.34, zoom: 1, distance: 5.85, fov: 35 });
    if (!stage) return;
    stage.clear();
    const M = window.Motor3D;
    M.addAxes(stage.root, 1.44, ['x', 'y', 'z']);
    const rotZ = (v, a) => {
      if (!a) return v;
      const ca = Math.cos(a), sa = Math.sin(a);
      return [v[0] * ca - v[1] * sa, v[0] * sa + v[1] * ca, v[2]];
    };
    const subEl = canvas.parentElement.querySelector('[data-atom-sub]');
    if (subEl) subEl.textContent = j === 0 ? 'J=0' : b === 0 ? 'H₀=0' : 'Precesión';
    if (b > 0) {
      const hLen = 0.92 + 0.35 * (b / 30);
      M.addArrow(stage.root, [0, 0, -0.1], [0, 0, hLen], 0x7fd2ec, 0.028, 0.22);
      M.addLabel(stage.root, 'H₀', [0.18, 0, hLen + 0.08], { color: '#9de5fa', scale: 0.32 });
    }
    if (j === 0) {
      const len = Math.max(0.75, Math.sqrt(l * (l + 1)) * 0.36);
      M.addArrow(stage.root, [0, 0, 0], [len * 0.82, 0, len * 0.57], 0x72ddb5, 0.032);
      M.addArrow(stage.root, [0, 0, 0], [-len * 0.82, 0, -len * 0.57], 0xf08c4b, 0.032);
      M.addLabel(stage.root, 'L', [len * 0.92, 0, len * 0.65], { color: '#8ef0ca', scale: 0.3 });
      M.addLabel(stage.root, 'S', [-len * 0.92, 0, -len * 0.65], { color: '#ffb47d', scale: 0.3 });
      M.addLabel(stage.root, 'J = 0', [0.35, -0.35, 0.15], { color: '#ffd991', scale: 0.32, italic: false });
    } else {
      const jMag = Math.sqrt(j * (j + 1));
      const cosA = Math.min(0.95, j / jMag), sinA = Math.sqrt(Math.max(0.05, 1 - cosA * cosA));
      const jLen = 0.68 + 0.18 * jMag;
      const jTip = rotZ([jLen * sinA, 0, jLen * cosA], phase);
      M.addArrow(stage.root, [0, 0, 0], jTip, 0xf2c166, 0.036, 0.22);
      M.addLabel(stage.root, 'J', [jTip[0] * 1.14, jTip[1] * 1.14, jTip[2] + 0.12], { color: '#ffd991', scale: 0.34 });
      if (b > 0) M.addRing(stage.root, jLen * sinA, jLen * cosA, 0xf2c166, 0.58, true);
      const lMag = Math.sqrt(l * (l + 1)), sMag = Math.sqrt(s * (s + 1));
      const scaleVec = jLen / jMag;
      if (l > 0) {
        const lLen = lMag * scaleVec, sLen = sMag * scaleVec;
        const cosLJ = clampNum((jLen * jLen + lLen * lLen - sLen * sLen) / (2 * jLen * lLen), -1, 1);
        const sinLJ = Math.sqrt(Math.max(0, 1 - cosLJ * cosLJ));
        const jRaw = [jLen * sinA, 0, jLen * cosA];
        const uJ = new THREE.Vector3(...jRaw).normalize();
        const perp = new THREE.Vector3(0, 1, 0);
        const lTipVec = uJ.clone().multiplyScalar(lLen * cosLJ).add(perp.clone().multiplyScalar(lLen * sinLJ));
        const lTip = rotZ([lTipVec.x, lTipVec.y, lTipVec.z], phase);
        M.addArrow(stage.root, [0, 0, 0], lTip, 0x72ddb5, 0.026, 0.24);
        M.addArrow(stage.root, lTip, jTip, 0xf08c4b, 0.026, 0.24);
        const lOff = rotZ([-0.14, 0.24, -0.06], phase);
        const sOff = rotZ([0.16, 0.22, 0.08], phase);
        M.addLabel(stage.root, 'L', [lTip[0] * 0.54 + lOff[0], lTip[1] * 0.54 + lOff[1], lTip[2] * 0.54 + lOff[2]], { color: '#8ef0ca', scale: 0.28 });
        M.addLabel(stage.root, 'S', [(lTip[0] + jTip[0]) * 0.5 + sOff[0], (lTip[1] + jTip[1]) * 0.5 + sOff[1], (lTip[2] + jTip[2]) * 0.5 + sOff[2]], { color: '#ffb47d', scale: 0.28 });
      } else {
        M.addLabel(stage.root, 'L=0 · J=S', [jTip[0] * 0.55 - 0.28, jTip[1] * 0.55, jTip[2] * 0.55], { color: '#ffb47d', scale: 0.26, italic: false });
      }
    }
    stage.render();
  }
  const clampNum = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  function drawCrystal3D(canvas, symIdx, revealed = false) {
    const stage = ensureStage(canvas, { view: 0.65, tilt: 0.44, zoom: 1, distance: 5.75, fov: 35 });
    if (!stage) return;
    stage.clear();
    const M = window.Motor3D;
    M.addAxes(stage.root, 1.44, ['x', 'y', 'z']);
    const evalDxy = (th, ph) => 2 * Math.sin(th) * Math.sin(th) * Math.cos(ph) * Math.sin(ph);
    if (symIdx === 0) {
      // Ion libre: nube 3d simétrica y vector L activo en precesión
      const sphere = new THREE.Mesh(
        new THREE.SphereGeometry(0.76, 32, 24),
        new THREE.MeshStandardMaterial({ color: 0x62bce8, roughness: 0.35, transparent: true, opacity: 0.38, depthWrite: false })
      );
      sphere.renderOrder = 6;
      stage.root.add(sphere);
      M.addRing(stage.root, 0.92, 0.55, 0xf2c166, 0.72, true);
      M.addArrow(stage.root, [0, 0, 0], [0.72, 0.58, 0.86], 0xf2c166, 0.036, 0.22);
      if (revealed) M.addLabel(stage.root, '⟨L⟩ ≠ 0', [0.85, 0.68, 0.98], { color: '#ffd991', scale: 0.32, italic: false });
    } else {
      const zScale = symIdx >= 2 ? 0.82 : 1.0;
      const xScale = symIdx === 3 ? 1.12 : 1.0;
      const d = 1.28;
      const ligs = [[d * xScale, 0, 0], [-d * xScale, 0, 0], [0, d, 0], [0, -d, 0], [0, 0, d * zScale], [0, 0, -d * zScale]];
      const pairs = [];
      ligs.forEach((a, i) => ligs.slice(i + 1).forEach((b, off) => {
        if (Math.abs(a[0]*b[0] + a[1]*b[1] + a[2]*b[2]) < 1e-6) pairs.push([i, i + 1 + off]);
      }));
      M.addEdges(stage.root, ligs, pairs, 0x8ccad4, 0.45);
      ligs.forEach((p, idx) => M.addLigand(stage.root, p, { radius: 0.1, color: symIdx >= 2 && idx >= 4 ? 0xf2b57e : symIdx === 3 && idx < 2 ? 0x91d8e6 : 0xbce2d7 }));
      M.addParametricSurface(stage.root, evalDxy, { nTheta: 36, nPhi: 72, scale: 0.92, opacity: 1.0 });
      if (symIdx === 1) {
        M.addRing(stage.root, 0.65, 0.65, 0xf2c166, 0.55, true);
        if (revealed) M.addLabel(stage.root, 't₂g (3×)', [0.75, 0, 0.85], { color: '#ffd991', scale: 0.3, italic: false });
      } else if (revealed) {
        M.addLabel(stage.root, '⟨L⟩ = 0 (1.er orden)', [0, 0, 1.38], { color: '#ffd29d', scale: 0.3, italic: false });
      }
    }
    stage.render();
  }
  function atom(el) {
    const section="11-1", st=states[section];
    layout(el,section,"Para dos electrones d de espines paralelos, ¿qué valor máximo de Mᴸ permite el principio de Pauli?",
      '<label aria-label="Ion"><select data-ion aria-label="Ion">'+ions.map((a,i)=>opt(i+1,st.n,'3d'+superscript[i+1]+' · '+a[2])).join("")+'</select></label><label aria-label="Nivel espín-órbita J"><select data-j aria-label="Nivel J"></select></label><label>H₀ <output data-b></output><input type="range" min="0" max="30" step="1" value="'+st.b+'" data-field aria-label="Campo magnético en militeslas"></label>',
      '<div class="esp-pair"><div class="m3d-stage esp-3d-box"><div class="m3d-overlay-top"><strong>L + S = J</strong><span data-atom-sub></span></div><button type="button" class="m3d-rot-btn" data-atom-spin aria-pressed="false">▶ Precesión</button><canvas class="esp-3d-canvas" tabindex="0" aria-label="Modelo 3D vectorial L, S y J en campo magnético"></canvas><div class="m3d-overlay-bot"><div class="m3d-legend"><span><i class="m3d-dot" style="background:#72ddb5"></i>L</span><span><i class="m3d-dot" style="background:#f08c4b"></i>S</span><span><i class="m3d-dot" style="background:#f2c166"></i>J</span></div></div></div>'+
      '<div class="esp-right-stack"><div data-plot></div><section class="esp-pane"><div class="esp-boxes" data-occ></div><div class="esp-metrics esp-metrics-4" data-metrics></div></section></div></div>'+
      '<div class="esp-drawers"><details class="esp-drawer"><summary>Landé · Tabla 11-1</summary><p class="esp-equation">g′ = 1 + [J(J + 1) + S(S + 1) − L(L + 1)] / [2J(J + 1)]</p>'+original(260,"Tabla 11-1 · Ecs. 11-1 y 11-2")+'</details></div>');
    const jSel=el.querySelector("[data-j]"), spinBtn=el.querySelector("[data-atom-spin]"), canvas=el.querySelector(".esp-3d-canvas");
    let animId=0;
    function stopPrecess() {
      st.precess=false;
      if(animId){cancelAnimationFrame(animId);animId=0;}
      if(spinBtn){spinBtn.setAttribute("aria-pressed","false");spinBtn.textContent="▶ Precesión";}
    }
    function jList() {
      const [s,l]=ions[st.n-1], opts=[];
      for(let j=Math.abs(l-s);j<=l+s;j++)opts.push(opt(j,st.j,'J = '+frac(j)+(st.reveal&&j===freeGroundJ(st.n)?' · fund.':'')));
      jSel.innerHTML=opts.join("");
    }
    function update() {
      const {n,j,b}=st,[s,l]=ions[n-1],g=lande(s,l,j);
      if(b===0||j===0)stopPrecess();
      if(spinBtn)spinBtn.disabled=(b===0||j===0);
      el.querySelector("[data-b]").textContent=b+" mT";
      el.querySelector("[data-occ]").innerHTML=[2,1,0,-1,-2].map((m,i)=>'<div><b>'+(i<n?"↑":"")+(i<n-5?"↓":"")+'</b><small>'+sign(m)+'</small></div>').join("");
      el.querySelector("[data-metrics]").innerHTML=[card("Térm.",term(s,l,j)),card("S·L",frac(s)+"·"+l),card("2L+1",2*l+1),card("g′",g===null?"Indefinido":fmt(g,4))].join("");
      drawAtom3D(canvas, s, l, j, b, st.phase);
      const max=Math.max(j,1)*30*muBoverH*(g??1);
      const width=460,height=216,mid=110,amplitude=70;
      let diagram=label(16,25,"(W − W₀)/h · MHz")+label(392,25,"Mⱼ","esp-text","middle");
      diagram+=line(58,mid,351,mid,"esp-ghost")+line(68,185,68,36,"esp-axis")+label(58,mid+5,"0","esp-text","end");
      for(let m=-j;m<=j;m++) {
        const energy=(g??0)*muBoverH*b*m, py=mid-amplitude*energy/max;
        diagram+=line(84,mid,247,py,"esp-ray")+line(247,py,333,py,"esp-gold");
        if(b>0){
          const gapPx=amplitude*Math.abs((g??0)*muBoverH*b)/max;
          if(j===0||gapPx>=18)diagram+=label(392,py+5,sign(m),"esp-text","middle");
          else if(Math.abs(m)===j){
            const labelY=mid-Math.sign(m)*Math.max(13,Math.abs(py-mid));
            diagram+=line(334,py,367,labelY,"esp-ghost")+label(392,labelY+5,sign(m),"esp-text","middle");
          }
        }
      }
      if(b===0)diagram+=label(392,mid,j===0?'0':'×'+(2*j+1),"esp-text","middle");
      diagram+=label(87,204,'H = 0')+label(252,204,b+' mT');
      const gap=g===null?"J=0":'Δ='+fmt(g*muBoverH*b,1)+' MHz';
      el.querySelector("[data-plot]").innerHTML=figure(svg(width+' '+height,diagram,"Desdoblamiento calculado de los subniveles magnéticos del ion libre"),'Calculado: '+(2*j+1)+'n ('+gap+')');
      el.querySelector("[data-answer]").innerHTML='<p>Con dos electrones paralelos, Pauli obliga a usar orbitales distintos. Las proyecciones máximas son 2 y 1. Así se obtiene M<sub>L,máx</sub> = 3, S = 1 y el término <sup>3</sup>F. En la configuración seleccionada, S = '+frac(s)+', L = '+l+' y el nivel fundamental tiene J = '+frac(freeGroundJ(n))+'.</p><p>'+(j?'Los '+(2*j+1)+' componentes de este J coinciden a campo cero. En campo débil las transiciones dipolares magnéticas permitidas cumplen ΔMⱼ = ±1.':'Para J = 0, la expresión de Landé tiene denominador nulo y el nivel no se desdobla a primer orden.')+' Se supone acoplamiento LS y energía Zeeman pequeña frente a la separación entre multipletes J.</p>';
    }
    spinBtn.onclick=()=>{
      if(window.matchMedia('(prefers-reduced-motion: reduce)').matches||st.b===0||st.j===0)return;
      if(st.precess){stopPrecess();return;}
      st.precess=true;
      spinBtn.setAttribute("aria-pressed","true");
      spinBtn.textContent="⏸ Pausa";
      let last=performance.now();
      const tick=now=>{
        if(!st.precess||!el.isConnected){stopPrecess();return;}
        const dt=Math.min(0.05,(now-last)/1000); last=now;
        st.phase=(st.phase+dt*2.0)%(2*Math.PI);
        const [s,l]=ions[st.n-1];
        drawAtom3D(canvas, s, l, st.j, st.b, st.phase);
        animId=requestAnimationFrame(tick);
      };
      animId=requestAnimationFrame(tick);
    };
    el.querySelector("[data-ion]").onchange=e=>{st.n=Number(e.target.value);st.j=freeGroundJ(st.n);jList();update();};
    jSel.onchange=e=>{st.j=Number(e.target.value);update();};
    el.querySelector("[data-field]").oninput=e=>{st.b=Number(e.target.value);update();};
    jList();update();
  }
  const symmetries=[
    ["Ion libre",[[0.50,"3d · cinco orbitales"]],"Los cinco orbitales d son degenerados en el potencial central."],
    ["Octaédrica",[[.24,"eɡ · 2"],[.68,"t₂ɡ · 3"]],"Las seis cargas axiales elevan los orbitales del doblete eɡ. El fundamental t₂ɡ conserva tres orbitales."],
    ["Compresión axial",[[.14,"d(z²)"],[.32,"d(x²−y²)"],[.59,"d(xz), d(yz)"],[.85,"d(xy)"]],"Una compresión pequeña separa dxy, que aquí queda solo en el fundamental. La equivalencia entre x e y mantiene el doblete dxz, dyz."],
    ["Simetría inferior",[[.14,"d(z²)"],[.32,"d(x²−y²)"],[.50,"d(yz)"],[.68,"d(xz)"],[.86,"d(xy)"]],"Alejar los ligandos ±x respecto a ±y estabiliza d(xz) por debajo de d(yz), eliminando la degeneración restante. (En simetría rómbica D₂ₕ, d(z²) y d(x²−y²) comparten simetría A_g y pueden mezclarse ligeramente)."]
  ];
  const regimes=[
    ["Débil","Acoplamiento espín–órbita mayor que el campo cristalino","Tierras raras (4f) y actínidos (5f): primero se forma J; el campo cristalino desdobla débilmente sus multipletes.","El libro compara separaciones del orden de 5 000 cm⁻¹ por espín–órbita y 100 cm⁻¹ por campo cristalino. Los dobletes de Kramers sobreviven para J semientero a campo magnético cero."],
    ["Intermedio","Campo cristalino mayor que el acoplamiento espín–órbita","Serie 3d: domina el campo cristalino (~10⁴ cm⁻¹); se ordena el nivel orbital y el espín–órbita entra por perturbación.","En 3d, el desdoblamiento cristalino (~10⁴ cm⁻¹) supera los 50–850 cm⁻¹ de acoplamiento espín–órbita, por lo que J deja de ser un buen número cuántico."],
    ["Fuerte","Campo de los ligandos mayor que la repulsión interelectrónica","Complejos covalentes de bajo espín: los electrones ocupan primero los orbitales inferiores.","El enlace covalente exige incluir los electrones de los ligandos en las funciones del complejo. En este régimen también pierde validez J como etiqueta del ion."]
  ];
  function energyScaleSVG(regIdx) {
    const xPos = v => 136 + (Math.log10(v) - 1) * 66;
    const rows=[
      {k:0,name:'Débil (4f)',ls:[1500,5500],dc:[30,180],ve:[20000,60000]},
      {k:1,name:'Intermedio (3d)',ls:[50,850],dc:[7000,15000],ve:[18000,45000]},
      {k:2,name:'Fuerte (4d/CN⁻)',ls:[700,2500],dc:[26000,55000],ve:[14000,24000]}
    ];
    let body='<text x="12" y="20" fill="#eef6f7" font-size="13" font-weight="700">Escala esquemática (cm⁻¹ · p. 262)</text>';
    [[10,'10¹'],[100,'10²'],[1000,'10³'],[10000,'10⁴'],[100000,'10⁵']].forEach(([v,lbl])=>{
      const x=xPos(v);
      body+='<line x1="'+x+'" y1="30" x2="'+x+'" y2="128" stroke="#365c6b" stroke-dasharray="3 3"/><text x="'+x+'" y="143" fill="#cfe2e6" font-size="12" text-anchor="middle">'+lbl+'</text>';
    });
    rows.forEach((r,i)=>{
      const y=36+i*30, act=i===regIdx;
      const bar=(range,color,dy,op,title)=>{
        const x1=xPos(range[0]), x2=xPos(range[1]);
        return '<rect x="'+x1.toFixed(1)+'" y="'+(y+dy)+'" width="'+Math.max(4,x2-x1).toFixed(1)+'" height="9" rx="2.5" fill="'+color+'" opacity="'+op+'"><title>'+title+'</title></rect>';
      };
      body+='<g class="esp-scale-band" data-reg-pick="'+r.k+'" tabindex="0" role="button" aria-pressed="'+act+'" aria-label="Régimen '+r.name+'">'+
        '<rect x="6" y="'+y+'" width="408" height="26" rx="5" fill="'+(act?'#1e4657':'#14313f')+'" stroke="'+(act?'#ffc877':'#2a4d5c')+'" stroke-width="'+(act?'1.8':'1')+'"/>'+
        '<text x="14" y="'+(y+17)+'" fill="'+(act?'#ffffff':'#b7ced3')+'" font-size="12" font-weight="700">'+r.name+'</text>'+
        bar(r.ls,'#e79765',8,act?0.95:0.5,'λL·S: '+r.ls[0]+'–'+r.ls[1]+' cm⁻¹')+
        bar(r.dc,'#72ddb5',4,act?0.95:0.55,'Δ_crist: '+r.dc[0]+'–'+r.dc[1]+' cm⁻¹')+
        bar(r.ve,'#7fd2ec',13,act?0.85:0.4,'V_ee: '+r.ve[0]+'–'+r.ve[1]+' cm⁻¹')+
      '</g>';
    });
    body+='<rect x="255" y="10" width="9" height="9" rx="2" fill="#e79765"/><text x="267" y="18.5" fill="#f4fbfb" font-size="11.5">λL·S</text>'+
      '<rect x="303" y="10" width="9" height="9" rx="2" fill="#72ddb5"/><text x="315" y="18.5" fill="#f4fbfb" font-size="11.5">Δ_cr</text>'+
      '<rect x="351" y="10" width="9" height="9" rx="2" fill="#7fd2ec"/><text x="363" y="18.5" fill="#f4fbfb" font-size="11.5">V_ee</text>';
    return svg("420 152", body, "Escala logarítmica esquemática de energías entre campo cristalino, espín-órbita y repulsión");
  }
  function crystal(el) {
    const sec="11-2",st=states[sec];
    layout(el,sec,"Si un ion 3d¹ queda rodeado por seis ligandos, ¿basta la simetría octaédrica para que el orbital fundamental sea único?",
      '<label>Entorno<select data-sym>'+symmetries.map((s,i)=>opt(i,st.sym,s[0])).join("")+'</select></label><label>Régimen<select data-reg>'+regimes.map((s,i)=>opt(i,st.regime,s[0])).join("")+'</select></label>',
      '<div class="esp-pair"><div data-orblevel></div><div class="esp-right-stack"><div class="m3d-stage esp-3d-box esp-3d-compact"><div class="m3d-overlay-top"><strong>Entorno y ⟨L⟩</strong><span data-symtag></span></div><canvas class="esp-3d-canvas" tabindex="0" aria-label="Modelo 3D de simetría y extinción orbital"></canvas><div class="m3d-overlay-bot"><div class="m3d-legend"><span><i class="m3d-dot" style="background:#eb8849"></i>+</span><span><i class="m3d-dot" style="background:#62bce8"></i>−</span><span><i class="m3d-dot" style="background:#f2c166"></i>⟨L⟩</span></div></div></div><div class="esp-scale-card" data-regscale></div></div></div>'+
      '<div class="esp-drawers"><details class="esp-drawer"><summary>Extinción orbital (Ecs. 11-3, 11-4 y Tabla 11-2)</summary><h4 data-regtitle style="margin:.45rem 0 .25rem"></h4><p data-regtext></p><p>Con potencial real y sin campo magnético, un orbital no degenerado admite una función real; la conjugación invierte L̂ pero preserva la función, imponiendo ⟨L̂⟩ = 0.</p><p>Nota: la Ec. 11-3 imprime +iℏ donde p̂ = −iℏ∇ da −iℏ; la extinción vale con ambas convenciones.</p>'+original(263,"Ver notación")+' · '+original(264,"Tabla 11-2")+'</details></div>');
    function update() {
      const [name,levels,explain]=symmetries[st.sym];
      const diagram=label(18,23,"Energía orbital")+line(43,224,43,45,"esp-axis")+label(41,43,"↑","esp-text","middle")+line(60,133,132,133,"esp-blue")+
        levels.map(([v,txt])=>{const y=45+v*175;return line(132,133,210,y,"esp-ray")+line(210,y,274,y,"esp-gold")+label(287,y+5,txt);}).join("")+label(50,253,"Ion libre")+label(210,253,st.sym===0?"Sin cristal (5×)":name);
      el.querySelector("[data-orblevel]").innerHTML=figure(svg("498 270",diagram,"Correlación orbital esquemática al reducir la simetría"),"Esquema 3d¹ · Sin escala");
      el.querySelector("[data-symtag]").textContent=name;
      el.querySelector("[data-regscale]").innerHTML=energyScaleSVG(st.regime);
      el.querySelector("[data-reg]").value=String(st.regime);
      el.querySelector("[data-regtitle]").textContent=regimes[st.regime][1];
      el.querySelector("[data-regtext]").textContent=regimes[st.regime][2];
      drawCrystal3D(el.querySelector(".esp-3d-canvas"), st.sym, st.reveal);
      el.querySelector("[data-answer]").innerHTML='<p>'+explain+' '+regimes[st.regime][3]+' La reducción de simetría levanta degeneraciones y extingue ⟨L̂⟩ cuando el estado fundamental es único.</p>';
    }
    el.querySelector("[data-reveal]").addEventListener("click", () => update());
    el.querySelector("[data-regscale]").addEventListener("click", e => {
      const band=e.target.closest("[data-reg-pick]");if(!band)return;
      st.regime=Number(band.dataset.regPick);update();
    });
    el.querySelector("[data-regscale]").addEventListener("keydown", e => {
      if(!['Enter',' '].includes(e.key))return;
      const band=e.target.closest("[data-reg-pick]");if(!band)return;
      e.preventDefault();st.regime=Number(band.dataset.regPick);update();
    });
    el.querySelector("[data-sym]").onchange=e=>{st.sym=Number(e.target.value); update();};
    el.querySelector("[data-reg]").onchange=e=>{st.regime=Number(e.target.value); update();};update();
  }
  const steps=[
    ["11-32 – 11-34","Proyectar sobre el orbital fundamental","ℋ′ = βH·(L̂ + gₑ Ŝ) + λ L̂·Ŝ","En el orbital único |G⟩, cada ⟨G|Lᵢ|G⟩ se anula. Al primer orden subsiste el término electrónico de Zeeman gₑ βH·Ŝ.",278],
    ["11-35 – 11-37b","Sumar las excursiones virtuales","Λᵢⱼ = −Σₙ′ ⟨G|Lᵢ|n⟩⟨n|Lⱼ|G⟩ / (Wₙ − Wɢ)","Se excluye el estado fundamental. Los denominadores Wₙ − Wɢ son positivos. El producto de las dos amplitudes orbitales forma un tensor de segundo rango. La parte gₑβH·Ŝ no enlaza orbitales ortogonales.",279],
    ["11-38 – 11-39d","Separar los tres productos","β²H·Λ·H + 2λβ H·Λ·Ŝ + λ² Ŝ·Λ·Ŝ","El primero es común a los niveles de espín. El término cruzado modifica el tensor g = gₑ1 + 2λΛ y el último produce el tensor D = λ²Λ. Eliminar un escalar común conserva las frecuencias de transición.",279],
    ["11-40a – 11-41","Aplicar los operadores al estado P","Λzz = 0 ; Λxx = Λyy = −(½ + ½)/δ = −1/δ","Con |G⟩ = |1,0⟩, Lz|G⟩ = 0. Cada excitado |1,±1⟩ aporta |⟨1,±1|Lx|1,0⟩|² = ½. Así g∥ = gₑ y g⊥ = gₑ − 2λ/δ. Para un hueco con λ < 0, la componente perpendicular aumenta.",280],
    ["11-42 – 11-44","Repetir con funciones perturbadas","cₙ = ⟨n|λ L̂·Ŝ|G⟩ / (Wɢ − Wₙ)","Se corrigen ambas funciones |G,±½⟩ sumando los estados excitados con sus coeficientes cₙ. Se construye ℋmag en esta base de dos funciones para cada dirección principal. Sus dos valores propios permiten leer gᵢ a partir de ΔW = gᵢβHᵢ.",281],
    ["11-45 – 11-46c","Quitar la traza del tensor D","D = Dzz − (Dxx + Dyy)/2 ; E = (Dxx − Dyy)/2","La traza introduce una constante. Quedan D[Ŝz² − S(S+1)/3] + E(Ŝx² − Ŝy²). Para S = ½ la parte anisótropa cuadrática se anula. Para S = 1 y E = 0 los niveles a campo cero son −2D/3 y D/3 (doble).",281],
    ["11-47 – 11-49","Incluir el espín nuclear","ℋS → ℋS + h Ŝ·A·Î − gN βN H·Î","Para espín nuclear finito se añaden el término hiperfino y el Zeeman nuclear. En simetría axial, con hiperfino débil y sin desdoblamiento a campo cero, Bleaney da la energía de transición a segundo orden. En estas ecuaciones A se expresa en Hz y K en energía.",282],
    ["11-50","Determinar los órdenes permitidos","S = 3/2: términos cúbicos en Ŝ acoplados a H o a Î","En simetría cúbica, el término anisótropo cúbico combina potencias como Hx Ŝx³ con un término lineal. A partir de S = 2 también se permiten términos de cuarto orden que se estudian en 11-8.",283]
  ];
  // Orthographic projection. Camera elevation is fixed; azimuth rotates the view,
  // while theta changes the physical direction of H in the crystal xz plane.
  function frame3d(st) {
    const rad=Math.PI/180, theta=st.theta*rad, az=st.phi*rad, elev=18*rad;
    const center=[200,155],r=96;
    function project(x,y,z) {
      const depth=x*Math.sin(az)+y*Math.cos(az);
      return [center[0]+r*(x*Math.cos(az)-y*Math.sin(az)),center[1]+r*(depth*Math.sin(elev)-z*Math.cos(elev))];
    }
    function path(sample,cls,count=90) {
      const pts=Array.from({length:count+1},(_,i)=>project(...sample(i/count)).map(v=>v.toFixed(2)).join(","));
      return '<polyline fill="none" class="'+cls+'" points="'+pts.join(" ")+'"/>';
    }
    let ink='<circle cx="200" cy="155" r="'+r+'" class="esp-contour"/>';
    ink+=path(t=>[Math.cos(2*Math.PI*t),Math.sin(2*Math.PI*t),0],"esp-ring");
    ink+=path(t=>[Math.sin(2*Math.PI*t),0,Math.cos(2*Math.PI*t)],"esp-meridian");
    const axes=[[1,0,0,"x"],[0,1,0,"y"],[0,0,1,"z"]];
    for(const [x,y,z,t] of axes) {
      const a=project(-x,-y,-z),b=project(x*1.22,y*1.22,z*1.22),c=project(x*1.37,y*1.37,z*1.37);
      ink+=line(...a,...b,"esp-crystalaxis")+label(c[0],c[1],t,"esp-axislabel","middle");
    }
    const end=project(1.12*Math.sin(theta),0,1.12*Math.cos(theta));
    const dx=end[0]-center[0],dy=end[1]-center[1],len=Math.hypot(dx,dy),ux=dx/len,uy=dy/len;
    ink+=line(...center,...end,"esp-vector");
    ink+='<polygon fill="#ffc877" points="'+end.join(",")+' '+[end[0]-12*ux+5*uy,end[1]-12*uy-5*ux].join(",")+' '+[end[0]-12*ux-5*uy,end[1]-12*uy+5*ux].join(",")+'"/>';
    ink+=label(end[0]+(dx<0?-14:14),end[1]+9,"H","esp-hlabel",dx<0?"end":"start");
    ink+=path(t=>[.43*Math.sin(t*theta),0,.43*Math.cos(t*theta)],"esp-arc",24);
    ink+='<circle cx="200" cy="155" r="4" fill="#fff"/>'+label(16,284,"Ángulo H–z = "+st.theta+"°");
    return svg("410 301",ink,"Orientación tridimensional del campo H en el plano xz del cristal");
  }
  function gCurve(st,gp,gz) {
    const effective=t=>Math.hypot(gz*Math.cos(t*Math.PI/180),gp*Math.sin(t*Math.PI/180));
    const x=t=>77+t*3.35, y=g=>179-(g-2.000)*1540;
    const coords=Array.from({length:91},(_,i)=>x(i)+","+y(effective(i))).join(" ");
    let ink=label(14,23,"g efectivo")+line(77,42,77,180,"esp-axis")+line(77,180,378.5,180,"esp-axis");
    for(const g of [2.00,2.02,2.04,2.06,2.08]) {
      ink+=line(77,y(g),378.5,y(g),"esp-ghost")+label(67,y(g)+5,fmt(g,2),"esp-text","end");
    }
    for(const t of [0,30,60,90])ink+=label(x(t),204,t+"°","esp-text","middle");
    ink+='<polyline fill="none" class="esp-gold" points="'+coords+'"/>'+line(x(st.theta),y(effective(st.theta)),x(st.theta),180,"esp-ray")+'<circle fill="#ffd399" stroke="#182e3c" stroke-width="2" cx="'+x(st.theta)+'" cy="'+y(effective(st.theta))+'" r="6"/>';
    if(st.compare==="obs") {
      for(const [t,g] of [[0,gz],[90,gp]])ink+='<circle cx="'+x(t)+'" cy="'+y(g)+'" r="5" fill="#9ae8fa" stroke="#0f2531" stroke-width="1"/>';
    }
    ink+=label(223,232,"Ángulo del campo respecto a z","esp-text","middle");
    return svg("412 245",ink,"Factor g calculado en función del ángulo con el eje tetragonal");
  }
  function zfsPlot(ratio) {
    // P manifold with orbitally nondegenerate ground state, model triplet only.
    const d=10000*(ratio/100)**2, y=v=>120-v*6;
    let ink=label(14,25,"E/(hc) · cm⁻¹")+line(48,205,48,47,"esp-axis")+line(70,120,136,120,"esp-blue");
    for(const [v,t] of [[d/3,"Mₛ = ±1"],[-2*d/3,"Mₛ = 0"]]){
      ink+=line(136,120,218,y(v),"esp-ray")+line(218,y(v),285,y(v),"esp-gold");
      if(d>=1)ink+=label(297,y(v)+5,t);
    }
    if(d<1)ink+=label(290,125,d===0?"×3":"D pequeño");
    ink+=label(68,229,"λ = 0")+label(185,229,"D/(hc) = "+fmt(d,2)+" cm⁻¹");
    return svg("412 245",ink,"Desdoblamiento calculado del triplete de prueba a campo magnético cero");
  }
  function drawSpin3D(viewEl, st, gp, gz, dVal = 0) {
    let canvas = viewEl.querySelector('canvas.esp-spin-canvas');
    if (!canvas && window.Motor3D && window.THREE) {
      viewEl.innerHTML = '<div class="m3d-stage esp-spin-box"><div class="m3d-overlay-top"><strong data-spin-title></strong><span data-spin-angle></span></div><canvas class="esp-spin-canvas" tabindex="-1" style="pointer-events:none" aria-hidden="true"></canvas><div class="m3d-overlay-bot"><div class="m3d-legend" data-spin-legend></div><span style="font-size:.75rem;color:#c9dce0">Arrastre</span></div></div>';
      canvas = viewEl.querySelector('canvas.esp-spin-canvas');
    }
    const camView = 0.35 - (st.phi * Math.PI) / 180;
    const stage = ensureStage(canvas, { view: camView, tilt: 0.34, zoom: 1, distance: 5.9, fov: 35 });
    if (!stage) {
      viewEl.innerHTML = frame3d(st);
      return;
    }
    const isG = st.mode === 'g';
    const dZero = !isG && Math.abs(dVal) < 0.001;
    const tEl = viewEl.querySelector('[data-spin-title]');
    const aEl = viewEl.querySelector('[data-spin-angle]');
    const lEl = viewEl.querySelector('[data-spin-legend]');
    if (tEl) tEl.textContent = isG ? 'Elipsoide g y H' : dZero ? 'Triplete degenerado (D = 0)' : 'Energía axial D (S = 1 · esq.)';
    if (aEl) aEl.textContent = isG ? 'H–z = ' + st.theta + '°' : 'D/(hc) = ' + (dZero ? '0,000' : '+' + fmt(dVal, dVal < 0.01 ? 3 : 2)) + ' cm⁻¹';
    if (lEl) lEl.innerHTML = isG
      ? '<span><i class="m3d-dot" style="background:#74c7e3"></i>Δg (×10)</span><span><i class="m3d-dot" style="background:#ffc877"></i>H</span>'
      : dZero
        ? '<span><i class="m3d-dot" style="background:#74c7e3"></i>Esfera isótropa (D = 0)</span>'
        : '<span><i class="m3d-dot" style="background:#74c7e3"></i>Plano Mₛ=0 (−2D/3)</span><span><i class="m3d-dot" style="background:#ffc877"></i>Eje z Mₛ=±1 (+D/3)</span>';
    stage.clear();
    const M = window.Motor3D;
    M.addAxes(stage.root, 1.56, ['x', 'y', 'z']);
    if (isG) {
      const sx = clampNum(1 + (gp - ge) * 10, 0.72, 2.2);
      const sz = clampNum(1 + (gz - ge) * 10, 0.72, 2.2);
      const ellip = new THREE.Mesh(
        new THREE.SphereGeometry(0.86, 36, 24),
        new THREE.MeshStandardMaterial({ color: 0x67bde0, roughness: 0.28, metalness: 0.1, transparent: true, opacity: 0.40, depthWrite: false })
      );
      ellip.renderOrder = 6;
      ellip.scale.set(sx, sx, sz);
      stage.root.add(ellip);
      M.addRing(stage.root, 0.86 * sx, 0, 0x89d6ee, 0.65, false);
      if (Math.abs(sx - 1) > 0.005) M.addRing(stage.root, 0.86, 0, 0xc2dce0, 0.34, true);
      const th = (st.theta * Math.PI) / 180;
      const tip = [1.34 * Math.sin(th), 0, 1.34 * Math.cos(th)];
      M.addArrow(stage.root, [0, 0, 0], tip, 0xffc877, 0.036, 0.22);
      M.addLabel(stage.root, 'H', [tip[0] * 1.12, 0, tip[2] * 1.12], { color: '#ffd991', scale: 0.34 });
      if (st.theta > 2) {
        const arcPts = Array.from({ length: 21 }, (_, k) => {
          const a = (th * k) / 20;
          return new THREE.Vector3(0.48 * Math.sin(a), 0, 0.48 * Math.cos(a));
        });
        stage.root.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(arcPts), new THREE.LineBasicMaterial({ color: 0xffc877 })));
      }
    } else {
      const norm = clampNum(Math.abs(st.ratio) / 4, 0, 1);
      const rx = 0.74 * (1 - 0.22 * norm), rz = 0.74 * (1 + 0.32 * norm);
      const lig = [[1.38, 0, 0], [-1.38, 0, 0], [0, 1.38, 0], [0, -1.38, 0], [0, 0, 1.46], [0, 0, -1.46]];
      lig.forEach((p, idx) => M.addLigand(stage.root, p, { radius: 0.08, color: idx >= 4 ? 0xf08c4b : 0xbce2d7 }));
      M.addEdges(stage.root, lig, [[0,4],[1,4],[2,4],[3,4],[0,5],[1,5],[2,5],[3,5],[0,2],[2,1],[1,3],[3,0]], 0x7099a4, 0.38);
      const ellip = new THREE.Mesh(
        new THREE.SphereGeometry(1, 36, 24),
        new THREE.MeshStandardMaterial({ color: 0x67bde0, roughness: 0.28, metalness: 0.1, transparent: true, opacity: 0.40, depthWrite: false })
      );
      ellip.renderOrder = 6;
      ellip.scale.set(rx, rx, rz);
      stage.root.add(ellip);
      M.addRing(stage.root, rx, 0, 0x89d6ee, 0.72, false);
      if (!dZero) {
        M.addRing(stage.root, 0.74, 0, 0xc2dce0, 0.32, true);
        M.addArrow(stage.root, [0, 0, 0], [0, 0, rz + 0.16], 0xffc877, 0.028, 0.22);
        M.addLabel(stage.root, 'Mₛ=±1 (+D/3)', [0.86, 0.28, rz + 0.02], { color: '#ffd991', scale: 0.22, italic: false });
        M.addLabel(stage.root, 'Mₛ=0 (−2D/3)', [rx * 0.85, -rx * 0.85, -0.14], { color: '#9ed9ea', scale: 0.24, italic: false });
      } else {
        M.addLabel(stage.root, 'D = 0 (×3)', [0.36, -0.36, 0.16], { color: '#9ed9ea', scale: 0.26, italic: false });
      }
    }
    stage.setCamera(camView, 0.34, 1);
  }
  function spin(el) {
    const sec="11-6",st=states[sec];
    layout(el,sec,"El centro V₁ de MgO tiene un hueco con λ < 0. A frecuencia fija, ¿en qué orientación se alcanza la resonancia con menor campo?",
      '<label aria-label="Modo"><select data-mode aria-label="Modo">'+opt('g',st.mode,'V₁ · S=½')+opt('d',st.mode,'Tensor D · S=1')+'</select></label><label data-coef>Tensor g<select data-compare>'+opt('pred',st.compare,'Perturbativo')+opt('obs',st.compare,'Obs. (V₁)')+'</select></label><label data-ratiowrap>λ/δ <output data-ratio-out></output><input data-ratio type="range" min="-4" max="0" step="0.05" value="'+st.ratio+'" aria-label="Mezcla espín-órbita en porcentaje"></label>',
      '<div class="esp-pair"><div data-first></div><div data-second></div></div><div class="esp-metrics esp-wide" data-spin-values></div>'+
      '<div class="esp-drawers"><details class="esp-drawer esp-steps-drawer"><summary>Derivación 1–8</summary><section class="esp-steps"><div class="esp-step-nav"><label>Paso<select data-step>'+steps.map((row,i)=>opt(i,st.step,(i+1)+' · '+row[1])).join("")+'</select></label></div><div data-der></div></section></details>'+
      '<details class="esp-drawer"><summary>Límites</summary><p data-limits class="esp-note"></p></details></div>');
    const mode=el.querySelector("[data-mode]"),mix=el.querySelector("[data-ratio]"),compare=el.querySelector("[data-compare]");
    function updateDer() {
      const [eq,name,expr,reason,page]=steps[st.step];
      const start=eq.split(' ')[0].replace('–','');
      el.querySelector("[data-der]").innerHTML='<p class="esp-kicker">Ecs. '+eq+'</p><h5>'+name+'</h5><p class="esp-equation">'+expr+'</p><p>'+reason+'</p><a href="#11-6/eq-'+start+'">Desarrollo completo</a> · '+original(page,"Original p. "+page);
    }
    function updateValues() {
      const d=10000*(st.ratio/100)**2,isg=st.mode==="g",obs=st.compare==="obs"&&isg;
      const gp=obs?2.03859:ge-2*st.ratio/100, gz=obs?2.00327:ge;
      const rad=st.theta*Math.PI/180,eff=Math.hypot(gz*Math.cos(rad),gp*Math.sin(rad));
      el.querySelector("[data-coef]").hidden=!isg; el.querySelector("[data-ratiowrap]").hidden=obs;
      el.querySelector("[data-ratio-out]").textContent=fmt(st.ratio,2)+" %";
      drawSpin3D(el.querySelector("[data-view]"), st, gp, gz, d);
      if(isg) {
        el.querySelector("[data-theta-out]").textContent=st.theta+"°"; el.querySelector("[data-theta]").value=st.theta;
        el.querySelector("[data-phi-out]").textContent=st.phi+"°"; el.querySelector("[data-phi]").value=st.phi;
        el.querySelector("[data-second]").innerHTML=figure(gCurve(st,gp,gz),obs?"Obs. azul (p. 280) · Curva axial":"Calculado · P axial |1,0⟩");
      } else {
        el.querySelector("[data-phi-out]").textContent=st.phi+"°"; el.querySelector("[data-phi]").value=st.phi;
        el.querySelector("[data-second]").innerHTML=figure(zfsPlot(st.ratio),"Calculado · S=1, H=0, E=0");
      }
      el.querySelector("[data-spin-values]").innerHTML=(isg?[card("g∥",fmt(gz,5)),card("g⊥",fmt(gp,5)),card("g efectivo",fmt(eff,5)),card("B_res",fmt(9500/(muBoverH*eff),2)+" mT")]:[card("δ/(hc)",'10 000 cm⁻¹'),card("λ/(hc)",fmt(10000*st.ratio/100,1)+' cm⁻¹'),card("D/(hc)",fmt(d,3)+' cm⁻¹'),card("E/(hc)","0 cm⁻¹")]).join("");
      el.querySelector("[data-limits]").innerHTML=isg?'Frecuencia ilustrativa de 9,50 GHz. g<sub>ef</sub>² = g∥² cos²θ + g⊥² sen²θ. B<sub>res</sub> = hν/(μ<sub>B</sub>g<sub>ef</sub>). El libro registra g∥ = 2,00327 y g⊥ = 2,03859 en V₁. El modo predictivo aplica |λ|/δ ≤ 0,04 y la aproximación de segundo orden (g∥ = g<sub>e</sub> = 2,00232; omite términos superiores que desplazan g∥ a 2,00327).':'Ejemplo calculado con δ/(hc) = 10 000 cm⁻¹ y |λ|/δ ≤ 0,04 (se recorre la rama λ ≤ 0 del centro V₁; D = λ²/δ es par en λ). El tensor orbital es el del estado P axial (Dᵢᵢ = λ²Λᵢᵢ). En elipsoide 3D el radio refleja energía relativa de orientación (+D/3 axial en Mₛ=±1, −2D/3 ecuatorial en Mₛ=0). Solo se incluye contribución espín–órbita.';
      el.querySelector("[data-answer]").innerHTML=isg?'<p>Con λ &lt; 0 resulta g⊥ &gt; g∥. El campo de resonancia más bajo corresponde a H perpendicular al eje z. Cuando se lleva λ a cero en el modelo, la curva se hace horizontal. Para este S = ½, el término cuadrático en espín no separa el doblete a campo cero.</p>':'<p>En el triplete de prueba, Λxx = Λyy = −1/δ y Λzz = 0. Por ello D = λ²/δ ≥ 0, E = 0 y Mₛ = 0 queda por debajo del doblete ±1. La separación se anula cuadráticamente al reducir |λ|; el corrimiento del factor g es lineal en λ.</p>';
    }
    function updateMode() {
      const first=el.querySelector("[data-first]"), isg=st.mode==="g";
      first.innerHTML='<figure class="esp-fig"><div data-view class="esp-view" tabindex="0" role="group" aria-label="Modelo 3D orientable."></div><div class="esp-view-strip">'+(isg?'<label>H–z <output data-theta-out></output><input type="range" data-theta min="0" max="90" step="1" aria-label="Ángulo entre el campo magnético y el eje z"></label>':'')+
        '<label>Vista <output data-phi-out></output><input data-phi type="range" min="-65" max="65" step="1" aria-label="Giro de la vista en grados"></label></div></figure>';
      if(isg)first.querySelector("[data-theta]").oninput=e=>{st.theta=Number(e.target.value);updateValues();};
      first.querySelector("[data-phi]").oninput=e=>{st.phi=Number(e.target.value);updateValues();};
      const view=first.querySelector("[data-view]");let drag=null;
      view.onpointerdown=e=>{if(e.button!==0)return;drag=[e.clientX,st.phi,e.clientY,st.theta];view.setPointerCapture(e.pointerId);};
      view.onpointermove=e=>{if(drag){st.phi=Math.max(-65,Math.min(65,Math.round(drag[1]+(e.clientX-drag[0])*.45)));if(isg)st.theta=Math.max(0,Math.min(90,Math.round(drag[3]+(e.clientY-drag[2])*.35)));updateValues();}};
      view.onpointerup=view.onpointercancel=()=>{drag=null;};
      view.onkeydown=e=>{
        const key=e.key;if(!["ArrowLeft","ArrowRight","ArrowUp","ArrowDown"].includes(key))return;
        if(!isg&&(key==="ArrowUp"||key==="ArrowDown"))return;
        e.preventDefault();
        if(key==="ArrowLeft"||key==="ArrowRight")st.phi=Math.max(-65,Math.min(65,st.phi+(key==="ArrowLeft"?-3:3)));
        else st.theta=Math.max(0,Math.min(90,st.theta+(key==="ArrowUp"?1:-1)));
        updateValues();
      };
      updateValues();
    }
    mode.onchange=e=>{st.mode=e.target.value;updateMode();};
    mix.oninput=e=>{st.ratio=Number(e.target.value);updateValues();};
    compare.onchange=e=>{st.compare=e.target.value;updateValues();};
    el.querySelector("[data-step]").onchange=e=>{st.step=Number(e.target.value);updateDer();};
    updateMode();updateDer();
  }
  window.labEspin=(el,section)=>{
    const code=String(section).replace(/^#/,"");
    if(code==="11-1")atom(el);
    if(code==="11-2")crystal(el);
    if(code==="11-6")spin(el);
  };
})();
