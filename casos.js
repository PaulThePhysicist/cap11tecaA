/* Wertz y Bolton, capítulo 11, pp. 283–304. Laboratorios de estados D y F. */
(() => {
  'use strict';
  const ge = 2.0023, muGHz = 13.99624555, cGHz = 29.9792458;
  const figure = n => '../figures_cap11/fig_11_' + n + '.png';
  const ref = (section, id, title) => '<a href="#' + section + '/' + id + '">' + title + '</a>';
  const eq = (section, id) => ref(section, 'eq-11-' + id, 'Ec. 11-' + id);
  const fmt = (n, digits = 2) => n.toLocaleString('es-CO', {minimumFractionDigits: digits, maximumFractionDigits: digits});
  const fraction = n => ({'-1.5':'−3/2','-1':'−1','-0.5':'−1/2','0':'0','0.5':'+1/2','1':'+1','1.5':'+3/2'})[n];
  const view = (box, name, content) => '<svg class="c11-plot" viewBox="' + box + '" role="img" aria-label="' + name + '">' + content + '</svg>';
  const line = (x,y,u,v,style='axis') => '<line class="c11-'+style+'" x1="'+x+'" y1="'+y+'" x2="'+u+'" y2="'+v+'"/>';
  const label = (x,y,s,anchor='start') => '<text x="'+x+'" y="'+y+'" text-anchor="'+anchor+'">'+s+'</text>';
  const note = (a,b) => '<div class="c11-stat"><span>'+a+'</span><strong>'+b+'</strong></div>';
  const select = (id,title,values,chosen) => '<label class="c11-control">'+title+'<select data-control="'+id+'">'+values.map(([v,t])=>'<option value="'+v+'"'+(String(v)===String(chosen)?' selected':'')+'>'+t+'</option>').join('')+'</select></label>';
  const range = (id,title,min,max,step,v) => '<label class="c11-control">'+title+'<input data-control="'+id+'" type="range" min="'+min+'" max="'+max+'" step="'+step+'" value="'+v+'"></label>';
  const original = (n, caption) => '<figure class="c11-original"><div><img src="'+figure(n)+'" alt="Figura 11-'+n+'. '+caption+'"></div><figcaption><strong>Fig. 11-'+n+'</strong> · '+caption+' <a href="'+figure(n)+'" target="_blank" rel="noopener">Ampliar original</a></figcaption></figure>';
  const ts = {
    4:{fig:8,w:287,h:475,box:'0 200 287 275',x0:58,x4:262,top:211,bottom:452,cross:2.72, terms:['⁵E','³T₁'],sp:['2','1'], rows:[[3,1],[4,0]],desc:'Panel b de la figura 11-8 (cociente C/B fijo de Racah en la lámina; el cursor usa interpolación lineal sobre el gráfico escaneado).'},
    5:{fig:19,w:454,h:475,box:'0 0 454 475',x0:57,x4:397,top:11,bottom:436,cross:2.8,terms:['⁶A₁','²T₂'],sp:['5/2','1/2'],rows:[[3,2],[5,0]],desc:'La figura 11-7 muestra las ocupaciones. La figura 11-19 permite seguir el sextete y el doblete hasta su cruce, alrededor de Dq/B = 2,8.'},
    8:{fig:9,w:426,h:475,box:'0 0 426 475',x0:49,x4:250,top:50,bottom:369,terms:['³A₂'],sp:['1'],rows:[[6,2]],desc:'La curva vertical de la derecha es la absorción óptica experimental de Cu³⁺ en Al₂O₃. Las líneas oblicuas son niveles calculados. La línea discontinua del Cu³⁺ marca el campo cristalino estimado para esta muestra.'},
    3:{fig:16,w:420,h:475,box:'0 0 420 475',x0:45,x4:380,top:16,bottom:423,terms:['⁴A₂'],sp:['3/2'],rows:[[3,0]],desc:'El cuartete ⁴A₂ se mantiene en la base del diagrama. La separación al ⁴T₂ fija la primera excitación permitida por espín. En Cr³⁺ en MgO se cita Δ = 16 900 cm⁻¹.'}
  };
  const dCases = [
    ['Cr⁵⁺ · Ca₂PO₄Cl','3d¹ · tetraedro comprimido',1.9936,1.9498,'El orden g∥ > g⊥ con λ positivo y g∥ cercano a gₑ identifica un electrón principalmente en d𝓏².','CrO₄³⁻ en monocristal. Banks, Greenblatt y McGarvey, p. 287.'],
    ['V⁴⁺ · sitio W de CaWO₄','3d¹ · tetraedro comprimido',2.0245,2.0245,'El valor isotrópico excede gₑ. El signo y el pequeño acoplamiento hiperfino apuntan a covalencia significativa.','77 K para A∥/c = 0,00179 cm⁻¹ y A⊥/c = 0,00190 cm⁻¹. En el sitio Ca, con ocho oxígenos, los desplazamientos de g son negativos y A₀/c = 0,0087 cm⁻¹.'],
    ['Co · ftalocianina','3d⁷ · bajo espín, coordinación axial',2.016,2.268,'Con λ negativo, g∥ próximo a gₑ y g⊥ > g∥ apoyan un electrón predominantemente en d𝓏².','En piridina los dos sitios axiales se coordinan a moléculas de disolvente. El desdoblamiento de dos N equivalentes apoya esta asignación.'],
    ['[Fe(CN)₅NOH]²⁻ · nitroprusiato','3d⁷ · bajo espín',2.0069,2.0374,'El orden de las componentes es el de un electrón en d𝓏².','Matriz diamagnética Na₂Fe(CN)₅NO·2H₂O. Danon y colaboradores, p. 288.'],
    ['Ag²⁺ · HNO₃ congelado','4d⁹ · análogo del caso 3d⁹',2.265,2.065,'g∥ > g⊥ y λ < 0 indican un hueco predominantemente en dₓ²₋ᵧ². El campo paralelo resuena antes.','Segunda derivada experimental, 77 K y 9,35 GHz. ¹⁰⁷Ag y ¹⁰⁹Ag tienen I = 1/2. A temperatura ambiente en disolución se observa una línea en g = 2,133.']
  ];
  const fCases = [
    {title:'Ni²⁺ · MgO',sym:'3d⁸ · octaédrica',s:1,freq:9.155,fig:12,eq:'59',d:0.07,cap:'ESR experimental a 115 K y 9,155 GHz. Escala de la figura: 20 G.',body:'Las tensiones locales distribuyen D y ensanchan las transiciones de un cuanto hasta unos 40 G. Una transición de dos cuantos une −1 y +1 y queda estrecha en el centro a potencia suficiente.',conditions:'El control D/hν representa un sitio local ilustrativo. El campo se expresa en unidades reducidas. El término axial desplaza el nivel 0 frente al par ±1.'},
    {title:'Ti²⁺ · ZnS',sym:'3d² · tetraédrica',s:1,g:1.928,freq:9.2,fig:13,eq:'61',d:0.035,cap:'ESR experimental a 77 K y 9,2 GHz. H en G.',body:'La línea central procede de ⁴⁶,⁴⁸,⁵⁰Ti (I = 0). Los seis componentes de ⁴⁷Ti se superponen a los ocho de ⁴⁹Ti; solo este último da el par exterior. El sextete central se atribuye a un ⁶⁷Zn (I = 5/2) de la segunda capa de doce posiciones de Zn (p. 294).',conditions:'En el sitio tetraédrico ideal D = 0. El control axial representa tensión local ilustrativa. El esquema electrónico omite la hiperfina de Ti y Zn.'},
    {title:'Cu³⁺ · Al₂O₃',sym:'3d⁸ · sitio trigonal',s:1,g:2.0788,freq:24,fig:15,eq:'60',d:-0.1884*cGHz/24,cap:'ESR experimental a 1,8 K, ν ≈ 24 GHz, H paralelo al eje trigonal. Dos ventanas del barrido en kG.',body:'El grupo de campo bajo conecta −1 con 0. Su mayor intensidad a 1,8 K establece D < 0. Cada grupo contiene los cuartetes superpuestos de ⁶³Cu y ⁶⁵Cu (I = 3/2). La señal adicional a 6,43 kG es una impureza de Fe.',conditions:'D/hc = −0,1884 cm⁻¹ y g∥ = 2,0788. El modelo calcula centros electrónicos para H ∥ Z y omite hiperfina, anchos y poblaciones. Cambiar D permite contrastar su signo con la medida.'},
    {title:'V³⁺ · CdS',sym:'3d² · tetraédrica distorsionada',s:1,g:1.934,freq:9.5,eq:'65b',d:.113*cGHz/9.5,body:'A partir de g∥ = 1,934 y g⊥ = 1,932 se estima Δ∥/hc ≈ 8600 cm⁻¹. En Al₂O₃ se citan 18 000 cm⁻¹. La razón se aproxima a 4/9.',conditions:'D/hc = 0,1130 cm⁻¹. Para situar las resonancias se fija ν = 9,5 GHz como frecuencia docente, con H ∥ Z. El libro también recoge «Fe⁶⁺» en K₂CrO₄ con E/hc = 0,016 cm⁻¹ y D/hc = 0,103 cm⁻¹; ese sitio exige simetría inferior.'},
    {title:'Cr³⁺ · MgO',sym:'3d³ · octaédrica',s:1.5,g:1.9796,fig:17,eq:'69',d:0,cap:'ESR experimental a 290 K; escala de 20 G. La frecuencia no está indicada en la figura.',body:'La línea intensa agrupa ⁵⁰,⁵²,⁵⁴Cr con I = 0. El cuartete es de ⁵³Cr, I = 3/2, abundancia 9,54 %. A₀/c = 0,00163 cm⁻¹. En campo octaédrico las tres transiciones electrónicas coinciden.',conditions:'Modelo electrónico cúbico, g = 1,9796 y D = 0. λ = 91 cm⁻¹ y Δ = 16 900 cm⁻¹ dan g ≈ 1,96 por la ec. 11-59. Las separaciones hiperfinas se leen en el original.'},
    {title:'Co²⁺ · CdF₂',sym:'3d⁷ · alto espín, coordinación cúbica',s:1.5,g:2.278,eq:'59',d:0,body:'El singlete orbital y S = 3/2 permiten la transición central y una débil de ΔM = 3 a un tercio del campo normal. También se citan ZnS y ZnTe tetraédricos y CaF₂ cúbico.',conditions:'Medidas por debajo de 20 K. El libro da g = 2,278. Con λ = −180 cm⁻¹ y Δ ≈ 4300 cm⁻¹, la ec. 11-59 da 2,34. El esquema ubica la línea débil sin calcular su intensidad.'},
    {title:'3d³ · distorsión axial',sym:'3d³ · octaédrica + tetragonal',s:1.5,fig:18,eq:'72',d:0.16,cap:'Esquema del libro para S = 3/2 con campo paralelo al eje tetragonal. No representa una medición.',body:'Los dobletes |±3/2⟩ y |±1/2⟩ se separan por 2|D| a campo cero. Para H ∥ Z las tres líneas resultan de parejas adyacentes. Los factores de intensidad de los elementos de matriz son 3, 4 y 3.',conditions:'E = 0 y H ∥ Z. La escala reducida admite |2D| < hν y permite seguir las tres líneas de la Fig. 11-18 sin asignar parámetros experimentales.'}
  ];
  const defaults = () => ({
    '11-7':{conf:4,field:1.5,show:false}, '11-7a':{ion:4,angle:0,axial:0,show:false},
    '11-7b':{ion:2,branch:0,dist:fCases[2].d,show:false}
  });
  const states = defaults();
  const options = list => list.map((v,i)=>[i,v]);
  const ask = (question,shown) => '<div class="c11-ask"><button type="button" data-action="reveal" aria-expanded="'+shown+'">'+(shown?'Ocultar explicación':'Explicar')+'</button>'+(shown?'<p class="c11-qprompt">'+question+'</p>':'')+'</div>';
  function orbitalRow(n, slots) {
    return Array.from({length:slots},(_,i)=>'<span class="c11-box">'+(i<n?'↑':'&nbsp;')+(i<n-slots?'↓':'')+'</span>').join('');
  }
  function tsControls(st) {
    return select('conf','Ion',[[4,'3d⁴ · Fig. 11-8'],[5,'3d⁵ · Figs. 11-7/19'],[8,'3d⁸ · Fig. 11-9'],[3,'3d³ · Fig. 11-16']],st.conf)
      + range('field','Dq/B',0.1,4,.01,st.field);
  }
  function tsOutput(st) {
    const c=ts[st.conf], x=c.x0+(c.x4-c.x0)*st.field/4;
    const regime = Number(c.cross && st.field > c.cross || false);
    const crossing = c.cross && Math.abs(st.field-c.cross)<.029;
    const ground = crossing?c.terms.join(' ≈ '):c.terms[regime];
    const conf=c.rows[regime];
    const [left,top,width,height]=c.box.split(' ');
    const image='<defs><clipPath id="ts-chart-clip"><rect x="'+left+'" y="'+top+'" width="'+width+'" height="'+height+'"/></clipPath></defs><image clip-path="url(#ts-chart-clip)" href="'+figure(c.fig)+'" x="0" y="0" width="'+c.w+'" height="'+c.h+'" preserveAspectRatio="none"/>';
    const chart=view(c.box,'Diagrama de Tanabe–Sugano con cursor en Dq/B = '+fmt(st.field),image+line(x,c.top,x,c.bottom,'cursor')+'<circle cx="'+x+'" cy="'+c.bottom+'" r="3.3" fill="#a74929"/>');
    const regimeLabel = crossing?'Cruce aproximado':c.cross?(regime?'Bajo espín':'Alto espín'):'Un régimen';
    return '<div class="c11-grid"><figure class="c11-paper">'+chart+'<figcaption>Fig. 11-'+c.fig+' · Tanabe–Sugano (C/B fijo · orientativo) <a href="'+figure(c.fig)+'" target="_blank" rel="noopener">Original</a></figcaption></figure><div class="c11-side">'+note('Dq/B',fmt(st.field))+ask('¿Qué término ocupa la base en el cursor?',st.show)+(st.show?'<div class="c11-result">'+note(regimeLabel,ground)+'<p>'+(crossing?'Ambas configuraciones compiten en esta zona.':'S = '+c.sp[regime]+'.')+'</p>'+(crossing?'':'<div class="c11-occupation"><div><b>e<sub>g</sub></b>'+orbitalRow(conf[1],2)+'</div><div><b>t<sub>2g</sub></b>'+orbitalRow(conf[0],3)+'</div></div>')+'</div>':'')+'</div></div><div class="c11-drawers"><details class="m3d-note-toggle"><summary>Notas del diagrama (C/B fijo)</summary><div class="m3d-note-body"><p>'+c.desc+' La posición de cruces depende de la razón de Racah C/B fijada en la lámina; el cursor interpola linealmente el eje Dq/B.</p><div class="c11-links">'+eq('11-5','28')+ref('11-5','fig-11-4','Fig. 11-4')+'</div></div></details></div>';
  }
  function dControls(st) {
    const systems = [...dCases.map(c=>c[0]),'3d¹ · cubal + tetragonal','3d⁴ · octaédrico + tetragonal'];
    return select('ion','Ion',options(systems),st.ion)+(st.ion<dCases.length
      ?range('angle','θ (H, Z)',0,90,1,st.angle)
      :range('axial','αₜ/U',-.03,.03,.001,st.axial));
  }
  function dAnalogue(st) {
    const many=st.ion===6, a=st.axial;
    const levels=[['d𝓏²',-.6-6*a],['dₓ²₋ᵧ²',-.6+6*a],['dₓᵧ',.4+6*a],['dₓ𝓏, dᵧ𝓏',.4-3*a]];
    const y=e=>115-e*94;
    let plot=label(12,20,'W/U')+line(45,215,45,28)+line(51,y(0),330,y(0),'grid');
    for(const e of [-.6,.4])plot+=line(76,y(e),139,y(e),'level');
    const positions=levels.map(([id,e],i)=>({id,y:y(e),start:y(i<2?-.6:.4)})).sort((l,r)=>l.y-r.y);
    let previous=0;
    for(const level of positions){
      const textY=Math.max(previous+21,level.y);
      plot+=line(139,level.start,214,level.y,'grid')+line(214,level.y,279,level.y,'level-on')
        +line(279,level.y,295,textY,'grid')+label(300,textY+4,level.id);
      previous=textY;
    }
    plot+=label(70,242,many?'Octaedro':'Cubo')+label(206,242,'Simetría axial');
    const lower=a===0?'Doblete Eg':a>0?'d𝓏²':'dₓ²₋ᵧ²';
    return '<div class="c11-grid"><figure class="c11-paper">'+view('0 0 442 255','Desdoblamiento del término D desde el límite cúbico hasta la simetría axial',plot)+'<figcaption>Calculado · Ec. 11-28 · U = |Δ|</figcaption></figure><div class="c11-side"><div class="c11-sub">'+(many?'3d⁴ alto espín · ⁵D':'3d¹ · ²D')+'</div>'+note('αₜ/U',fmt(a,3))+ask('¿Cuál componente cúbica queda más baja?',st.show)+(st.show?'<div class="c11-result">'+note('Estado orbital inferior',lower)+'<p>Separación 12|αₜ| en unidades U.</p></div>':'')+'</div></div><div class="c11-drawers"><details class="m3d-note-toggle"><summary>Notas del caso y equivalencia</summary><div class="m3d-note-body"><p>'+(many?'El ion 3d⁴ de alto espín en un octaedro tiene el mismo orden de niveles orbitales que 3d¹ en un tetraedro. Las etiquetas d designan las funciones equivalentes del término D de varios electrones. Su espín total es 2 (p. 289).':'El entorno cubal tiene ocho ligandos en los vértices de un cubo. Su doblete Eg queda por debajo de T₂g, como en la coordinación tetraédrica del ion 3d¹. El término axial permite distinguir sus dos componentes (p. 287).')+'</p><div class="c11-links">'+eq('11-5','28')+ref('11-5','fig-11-4','Fig. 11-4')+'</div></div></details></div>';
  }
  function dOutput(st) {
    if(st.ion>=dCases.length)return dAnalogue(st);
    const c=dCases[st.ion], theta=st.angle*Math.PI/180;
    const g=a=>Math.hypot(c[2]*Math.cos(a),c[3]*Math.sin(a));
    const freq= st.ion===4?9.35:9.5;
    const field=a=>freq/muGHz/g(a)*1000;
    const low=Math.floor(Math.min(field(0),field(Math.PI/2))/5)*5-2, high=Math.ceil(Math.max(field(0),field(Math.PI/2))/5)*5+2;
    const px=a=>63+a/90*386, py=v=>186-(v-low)/(high-low)*147;
    let graph=label(18,22,'Bᵣₑₛ (mT)')+line(63,38,63,186)+line(63,186,449,186);
    [low,(low+high)/2,high].forEach(v=>{graph+=line(63,py(v),449,py(v),'grid')+label(54,py(v)+5,fmt(v,0),'end');});
    [0,30,60,90].forEach(a=>graph+=label(px(a),210,a+'°','middle'));
    graph+='<polyline class="c11-trace" points="'+Array.from({length:91},(_,a)=>px(a)+','+py(field(a*Math.PI/180))).join(' ')+'"/>'+line(px(st.angle),38,px(st.angle),186,'cursor')+'<circle cx="'+px(st.angle)+'" cy="'+py(field(theta))+'" r="5" fill="#a74929"/>'+label(255,233,'Orientación θ','middle');
    return '<div class="c11-grid"><figure class="c11-paper">'+view('0 0 478 242','Campo de resonancia calculado frente a orientación',graph)+'<figcaption>Calculado · S=1/2 · ν='+(st.ion===4?'9,35 GHz (exp.)':'9,50 GHz (docente)')+'</figcaption></figure><div class="c11-side"><div class="c11-sub">'+(st.show?c[1]:'S=1/2 · axial')+'</div>'+note('θ',st.angle+'°')+note('g_ef · B_res',fmt(g(theta),4)+' · '+fmt(field(theta),1)+' mT')+'<div class="c11-sub">g∥='+fmt(c[2],4)+' · g⊥='+fmt(c[3],4)+'</div>'+ask('¿Qué indica g∥ vs g⊥?',st.show)+(st.show?'<p class="c11-result">'+c[4]+'</p>':'')+'</div></div><div class="c11-drawers"><details class="m3d-note-toggle"><summary>Referencia'+(st.ion===4?' y Fig. 11-10':'')+'</summary><div class="m3d-note-body"><p>'+c[5]+'</p>'+(st.ion===4?original(10,'Ag²⁺ en HNO₃ congelado · 77 K, 9,35 GHz'):'')+'<div class="c11-links">'+eq('11-7a','51')+eq('11-7a','53')+eq('11-7a','54a')+'</div></div></details></div>';
  }
  function branches(c,ion) {
    const arr=[];
    for(let m=-c.s;m<c.s;m++) arr.push({m,n:m+1,k:1});
    if(ion===0||ion===1) arr.push({m:-1,n:1,k:2});
    if(ion===5) arr.push({m:-1.5,n:1.5,k:1});
    return arr;
  }
  function bName(b) {
    return fraction(b.m)+' ↔ '+fraction(b.n)+(b.k===2?' · dos cuantos':b.n-b.m===3?' · línea débil':'');
  }
  function fControls(st) {
    const c=fCases[st.ion], adjustable=![4,5].includes(st.ion);
    return select('ion','Ion',options(fCases.map(c=>c.title)),st.ion)
      +select('branch','Transición',options(branches(c,st.ion).map(bName)),st.branch)
      +(adjustable?range('dist','D/hν',-.42,.42,.001,st.dist):'');
  }
  function fOutput(st) {
    const c=fCases[st.ion], s=c.s, all=branches(c,st.ion), chosen=all[st.branch], d=st.dist;
    const resonance=b=>b.k/(b.n-b.m)-d*(b.m+b.n);
    const energy=(m,h)=>m*h+d*(m*m-s*(s+1)/3);
    const h=resonance(chosen), xmax=2, px=v=>54+v/xmax*380, emax=s*xmax+.52, py=v=>119-v/emax*86;
    let plot=label(12,21,'W/hν')+line(54,31,54,206)+line(54,205,434,205);
    [-1,0,1].forEach(e=>plot+=line(54,py(e),434,py(e),'grid')+label(47,py(e)+4,e,'end'));
    [0,.5,1,1.5,2].forEach(t=>plot+=label(px(t),224,fmt(t,1),'middle'));
    for(let m=-s;m<=s;m++) plot+=line(px(0),py(energy(m,0)),px(xmax),py(energy(m,xmax)),m===chosen.m||m===chosen.n?'level-on':'level')+label(442,py(energy(m,xmax))+5,fraction(m));
    plot+=line(px(h),py(energy(chosen.m,h)),px(h),py(energy(chosen.n,h)),'transition')+label(248,247,'gμᵦB / hν','middle');
    let stick=line(54,68,434,68);
    const maxW=Math.max(1,...all.filter(b=>b.n-b.m===1).map(b=>s*(s+1)-b.m*(b.m+1)));
    all.forEach((b,i)=>{
      const xx=px(resonance(b));
      const length=b.n-b.m===3?12:b.k===2?20:Math.round(36*((s*(s+1)-b.m*(b.m+1))/maxW));
      stick+=line(xx,68,xx,68-length,i===st.branch?'transition':'level');
    });
    const selLen=chosen.n-chosen.m===3?12:chosen.k===2?20:Math.round(36*((s*(s+1)-chosen.m*(chosen.m+1))/maxW));
    stick+=line(px(h),68,px(h),68-selLen,'transition');
    [0,1,2].forEach(t=>stick+=label(px(t),89,t,'middle'));
    const absolute=c.g&&c.freq?fmt(h*c.freq/muGHz/c.g*1000,1)+' mT':'';
    const figNote='Calculado · E=0, '+(st.ion===2?'H∥Z ([111] trigonal)':'H∥Z')+(c.freq===9.5?' · ν docente':'')+(st.ion<=1?' · D ilustrativo':'')+(st.ion===5?' · ΔM=3 esq.':'');
    return '<div class="c11-grid"><figure class="c11-paper c11-paper-double">'+view('0 0 491 256','Niveles electrónicos y transición seleccionada',plot)+view('0 0 491 97','Posiciones de líneas en el mismo eje de campo reducido',stick)+'<figcaption>'+figNote+'</figcaption></figure><div class="c11-side"><div class="c11-sub">'+(st.show?c.sym:'S = '+(s===1?'1':'3/2'))+'</div>'+note('S · D/hν',(s===1?'1':'3/2')+' · '+fmt(d,3))+note('gμᵦB/hν',fmt(h,3)+(absolute?' · '+absolute:''))+ask('¿Qué rasgo identifica esta transición?',st.show)+(st.show?'<p class="c11-result">'+c.body+'</p>':'')+'</div></div><div class="c11-drawers"><details class="m3d-note-toggle"><summary>Condiciones, límites'+(c.fig?' y Fig. 11-'+c.fig:'')+'</summary><div class="m3d-note-body"><p>'+c.conditions+(st.ion===2?' La distorsión k=−0,45·(D/hν) en [111] es una escala visual ilustrativa.':'')+'</p>'+(c.fig?original(c.fig,c.cap):'')+'<div class="c11-links">'+eq('11-7b',c.eq)+ref('11-7b','fig-11-'+(s===1?(st.ion===2||st.ion===3?14:11):18),'Diagrama del libro')+(st.ion===1?ref('11-7b','tabla-11-6','Tabla 11-6'):'')+'</div></div></details></div>';
  }
  function drawCasos3D(canvas, section, st) {
    if (!canvas || !window.Motor3D || !window.THREE) return;
    if (!canvas._stage) canvas._stage = window.Motor3D.createStage(canvas, { view: 0.62, tilt: 0.38, zoom: 1, distance: 6.45, fov: 35 });
    const stage = canvas._stage;
    if (!stage || !stage.webgl) return;
    stage.clear();
    const M = window.Motor3D;
    M.addAxes(stage.root, 1.58, ['x', 'y', 'z']);
    const titleEl = canvas.parentElement.querySelector('[data-c11-3d-title]');
    const subEl = canvas.parentElement.querySelector('[data-c11-3d-sub]');
    const addOct = (zScale = 1.0, d = 1.22) => {
      const ligs = [[d,0,0],[-d,0,0],[0,d,0],[0,-d,0],[0,0,d*zScale],[0,0,-d*zScale]];
      const pairs = [];
      ligs.forEach((a,i)=>ligs.slice(i+1).forEach((b,off)=>{if(Math.abs(a[0]*b[0]+a[1]*b[1]+a[2]*b[2])<1e-6)pairs.push([i,i+1+off]);}));
      M.addEdges(stage.root, ligs, pairs, 0x8ccad4, 0.48);
      ligs.forEach((p,idx)=>M.addLigand(stage.root, p, { radius: 0.105, color: idx>=4 && Math.abs(zScale-1)>0.02 ? 0xf2b57e : 0xbce2d7 }));
    };
    const addTrigonalOct = (dist, d = 1.22) => {
      // Estiramiento/compresión a lo largo de la diagonal trigonal [111]
      const k = -dist * 0.45;
      const n = 1 / Math.sqrt(3);
      const base = [[d,0,0],[-d,0,0],[0,d,0],[0,-d,0],[0,0,d],[0,0,-d]];
      const ligs = base.map(([x, y, z]) => {
        const dot = (x + y + z) * n;
        return [x + k * dot * n, y + k * dot * n, z + k * dot * n];
      });
      const pairs = [];
      base.forEach((a,i)=>base.slice(i+1).forEach((b,off)=>{if(Math.abs(a[0]*b[0]+a[1]*b[1]+a[2]*b[2])<1e-6)pairs.push([i,i+1+off]);}));
      M.addEdges(stage.root, ligs, pairs, 0x8ccad4, 0.48);
      ligs.forEach(p=>M.addLigand(stage.root, p, { radius: 0.105, color: 0xf2b57e }));
      const diag = [[-1.35, -1.35, -1.35], [1.35, 1.35, 1.35]];
      M.addEdges(stage.root, diag, [[0,1]], 0xffc877, 0.6);
    };
    const addTet = (zScale = 1.0, a = 1.22) => {
      const ligs = [[1,1,zScale],[-1,-1,zScale],[-1,1,-zScale],[1,-1,-zScale]].map(v=>v.map(k=>k*a/Math.sqrt(3)));
      const pairs = [[0,1],[0,2],[0,3],[1,2],[1,3],[2,3]];
      M.addEdges(stage.root, ligs, pairs, 0x8ccad4, 0.5);
      ligs.forEach(p=>M.addLigand(stage.root, p, { radius: 0.105, color: 0xbce2d7 }));
    };
    const addCube = (zScale = 1.0, a = 0.85) => {
      const ligs = [];
      for (const x of [-a,a]) for (const y of [-a,a]) for (const z of [-a*zScale, a*zScale]) ligs.push([x,y,z]);
      const pairs = [];
      for (let i=0;i<8;i++) for (let j=i+1;j<8;j++) {
        const diff = (ligs[i][0]!==ligs[j][0]) + (ligs[i][1]!==ligs[j][1]) + (ligs[i][2]!==ligs[j][2]);
        if (diff === 1) pairs.push([i, j]);
      }
      M.addEdges(stage.root, ligs, pairs, 0x8ccad4, 0.42);
      ligs.forEach(p=>M.addLigand(stage.root, p, { radius: 0.09, color: 0xbce2d7 }));
    };
    stage.root.add(new THREE.Mesh(new THREE.SphereGeometry(0.095, 16, 16), new THREE.MeshStandardMaterial({ color: 0xe7c582, roughness: 0.3 })));
    if (section === '11-7') {
      const d = 1.38 - 0.08 * st.field;
      addOct(1.0, d);
      M.addRing(stage.root, 0.45 + 0.15 * st.field, 0, 0xf2c166, 0.52, true);
      if (titleEl) titleEl.textContent = 'Entorno octaédrico';
      if (subEl) subEl.textContent = 'Dq/B = ' + fmt(st.field);
    } else if (section === '11-7a') {
      const dz2 = (th, ph) => (3 * Math.cos(th)**2 - 1) / 2;
      const dx2y2 = (th, ph) => (Math.sin(th)**2) * Math.cos(2 * ph);
      if (st.ion === 0 || st.ion === 1) {
        addTet(0.84);
        if (st.show && st.ion === 0) M.addParametricSurface(stage.root, dz2, { nTheta: 40, nPhi: 80, scale: 0.72, opacity: 1.0 });
      } else if (st.ion === 5) {
        addCube(1 - st.axial * 4);
        if (st.show && st.axial !== 0) {
          M.addParametricSurface(stage.root, st.axial > 0 ? dz2 : dx2y2, { nTheta: 40, nPhi: 80, scale: 0.78, opacity: 1.0 });
        } else if (st.show && st.axial === 0) {
          M.addLabel(stage.root, 'Doblete Eg', [0, 0, 1.35], { color: '#ffd991', scale: 0.28, italic: false });
        }
      } else if (st.ion === 6) {
        addOct(1 - st.axial * 4);
        if (st.show && st.axial !== 0) {
          M.addParametricSurface(stage.root, st.axial > 0 ? dz2 : dx2y2, { nTheta: 40, nPhi: 80, scale: 0.78, opacity: 1.0 });
        } else if (st.show && st.axial === 0) {
          M.addLabel(stage.root, 'Doblete Eg', [0, 0, 1.35], { color: '#ffd991', scale: 0.28, italic: false });
        }
      } else {
        addOct(1.16);
        if (st.show) {
          M.addParametricSurface(stage.root, st.ion === 4 ? dx2y2 : dz2, { nTheta: 40, nPhi: 80, scale: 0.78, opacity: 1.0 });
        }
      }
      if (st.ion < dCases.length) {
        const rad = st.angle * Math.PI / 180;
        const hTip = [1.44*Math.sin(rad), 0, 1.44*Math.cos(rad)];
        M.addArrow(stage.root, [0,0,0], hTip, 0xffc877, 0.032);
        const hLbl = st.angle < 18 ? [1.44*Math.sin(rad) + 0.34, 0, 1.38*Math.cos(rad)] : [1.54*Math.sin(rad), 0, 1.54*Math.cos(rad)];
        M.addLabel(stage.root, 'H', hLbl, { color: '#ffd991', scale: 0.3 });
      }
      if (titleEl) titleEl.textContent = st.ion < dCases.length ? dCases[st.ion][0] : (st.ion === 5 ? 'Entorno cubal + axial' : 'Octaedro 3d⁴ + axial');
      if (subEl) subEl.textContent = st.ion < dCases.length ? (st.show ? dCases[st.ion][1] : 'θ = ' + st.angle + '°') : 'αₜ/U = ' + fmt(st.axial, 3);
    } else {
      const c = fCases[st.ion];
      if (st.ion === 1 || st.ion === 3) addTet(1 - st.dist * 0.35);
      else if (st.ion === 2) addTrigonalOct(st.dist);
      else if (st.ion === 5) addCube(1.0);
      else addOct(1 - st.dist * 0.35);
      if (st.ion === 2) {
        M.addArrow(stage.root, [0,0,0], [0.74, 0.74, 0.74], 0xffc877, 0.03);
        M.addLabel(stage.root, 'H∥[111]', [0.76, 0.76, 0.84], { color: '#ffd991', scale: 0.27, italic: false });
      } else {
        M.addArrow(stage.root, [0,0,0], [0, 0, 1.35], 0xffc877, 0.03);
        M.addLabel(stage.root, 'H∥Z', [0.18, 0, 1.42], { color: '#ffd991', scale: 0.28, italic: false });
      }
      if (titleEl) titleEl.textContent = c.title;
      if (subEl) subEl.textContent = st.show ? c.sym : 'S = ' + (c.s === 1 ? '1' : '3/2');
    }
    stage.render();
  }
  window.labCasos = function(el,section) {
    if (!states[section]) return;
    const isTS=section==='11-7', isD=section==='11-7a';
    const title=isTS?'Leer un diagrama de Tanabe–Sugano':isD?'Del tensor g al orbital':'Del nivel al espectro de resonancia';
    const controls=isTS?tsControls:isD?dControls:fControls, output=isTS?tsOutput:isD?dOutput:fOutput;
    el.innerHTML='<section class="c11-lab"><div class="c11-toolbar"><div class="c11-controls"></div><button data-action="reset" type="button">Reiniciar</button></div><div class="c11-layout"><div class="c11-output"></div><aside class="m3d-stage c11-3d-wrap"><div class="m3d-overlay-top"><strong data-c11-3d-title>Entorno 3D</strong><span data-c11-3d-sub></span></div><canvas class="c11-3d-canvas" tabindex="0" aria-label="Vista 3D del entorno local del ion"></canvas><div class="m3d-overlay-bot"><div class="m3d-legend"><span><i class="m3d-dot" style="background:#bce2d7"></i>Ligandos</span><span><i class="m3d-dot" style="background:#ffc877"></i>Campo / Eje</span></div></div></aside></div></section>';
    const root=el.querySelector('.c11-lab'), bar=root.querySelector('.c11-controls'), area=root.querySelector('.c11-output'), canvas3d=root.querySelector('.c11-3d-canvas');
    const paint=()=>{area.innerHTML=output(states[section]); drawCasos3D(canvas3d, section, states[section]);};
    const setup=()=>{bar.innerHTML=controls(states[section]);paint();};
    root.addEventListener('input',e=>{
      const k=e.target.dataset.control;
      if(e.target.type!=='range'||!k)return;
      states[section][k]=Number(e.target.value);paint();
    });
    root.addEventListener('change',e=>{
      if(e.target.tagName!=='SELECT')return;
      const st=states[section],k=e.target.dataset.control;st[k]=Number(e.target.value);
      if(k==='ion'||k==='conf') st.show=false;
      if(k==='ion'){
        if(!isD){st.branch=0;st.dist=fCases[st.ion].d;}
        setup();bar.querySelector('[data-control="ion"]').focus();
      }
      else paint();
    });
    root.addEventListener('click',e=>{
      const action=e.target.closest('button')?.dataset.action;
      if(action==='reveal'){states[section].show=!states[section].show;paint();area.querySelector('[data-action="reveal"]').focus({preventScroll:true});}
      if(action==='reset'){states[section]=defaults()[section];setup();root.querySelector('[data-action="reset"]').focus({preventScroll:true});}
    });
    setup();
  };
})();
