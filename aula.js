"use strict";
(() => {
  const $ = (selector, root = document) => root.querySelector(selector);
  const original = "../capitulos_pdf/11_Capitulo_11_Transition_Metal_Ions_I.pdf";
  const icons = {
    book:'<path d="M3 4.5c3-.9 6-.5 9 1.3 3-1.8 6-2.2 9-1.3v14c-3-.9-6-.5-9 1.3-3-1.8-6-2.2-9-1.3zM12 6v14"/>',
    home:'<path d="m3 11 9-8 9 8M5 10v10h5v-6h4v6h5V10"/>',
    frame:'<rect x="3" y="4" width="18" height="13" rx="2"/><path d="M12 17v4m-4 0h8"/>',
    menu:'<path d="M3 6h18M3 12h18M3 18h18"/>',
    atlas:'<rect x="3" y="3" width="18" height="18" rx="2"/><path d="m4 17 5-5 4 2 4-6 4 4"/>',
    grid:'<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M9 3v18M3 9h18M3 15h18"/>',
    pen:'<path d="m4 20 4-1L20 7l-3-3L5 16zM14 7l3 3"/>',
    cube:'<path d="m12 2 9 5v10l-9 5-9-5V7zM3 7l9 5 9-5m-9 5v10"/>',
    play:'<path d="m7 4 13 8-13 8z"/>',next:'<path d="m9 5 7 7-7 7"/>',
    expand:'<path d="M4 9V4h5m6 0h5v5M4 15v5h5m11-5v5h-5"/>',
    list:'<path d="M8 5h13M8 12h13M8 19h13M3 5h1M3 12h1M3 19h1"/>'
  };
  const icon = name => '<svg class="ico" aria-hidden="true" viewBox="0 0 24 24">'+icons[name]+'</svg>';
  const units = [
    ["11-1","El ion libre","Estados de los iones gaseosos","¿Cómo determinan los electrones 3d el término fundamental y la respuesta del ion a un campo magnético?",259],
    ["11-2","Degeneración orbital","Degeneración orbital en el cristal","Compara la energía del campo cristalino con la del acoplamiento espín-órbita. ¿Cuándo se extingue el momento orbital?",261],
    ["11-3","Potencial cristalino","El potencial del campo cristalino","Mueve los ligandos axiales y observa qué simetrías conserva la distribución de cargas.",263],
    ["11-4","Operadores de campo","Los operadores del campo cristalino","Pasa del potencial en coordenadas espaciales a los operadores equivalentes de momento angular.",267],
    ["11-5","Estados P, D y F","Desdoblamiento de los estados P, D y F","Relaciona la orientación de los orbitales con las matrices de campo cristalino y sus niveles de energía.",269],
    ["11-6","Hamiltoniano de espín","Acoplamiento espín-órbita","Gira el campo respecto al cristal y sigue el efecto de los estados excitados sobre el hamiltoniano de espín.",278],
    ["11-7","Iones D y F","Iones D y F con estado fundamental orbital no degenerado","Lee los diagramas de Tanabe–Sugano y sigue la competencia entre el campo cristalino y el apareamiento.",283],
    ["11-7a","Casos D","Iones en estados D","Relaciona el orbital fundamental y la simetría local con los factores g que se observan en el espectro.",287],
    ["11-7b","Casos F","Iones en estados F","Compara los niveles y las condiciones de resonancia de los casos experimentales del capítulo.",289],
    ["11-8","Iones en estado S","Iones en estado S","Usa los espectros de Fe³⁺ y Mn²⁺ para identificar el origen de las líneas finas e hiperfinas.",303]
  ];
  const extras = {inicio:"Introducción",problemas:"Problemas",figuras:"Atlas de figuras",cobertura:"Matriz de cobertura"};
  const unit = id => units.find(s => s[0] === id);
  const figures = [
    "Coordinación octaédrica y distorsión axial","Desdoblamiento de un término P","Orientación de los cinco orbitales d","Desdoblamiento de un término D","Orbitales d en un tetraedro","Desdoblamiento de un término F","Configuraciones de alto y bajo espín","Diagrama de Tanabe–Sugano para d⁴","Diagrama d⁸ y absorción óptica de Cu³⁺","Ag²⁺ en ácido nítrico congelado","Niveles de un ion d⁸ octaédrico","Resonancia de Ni²⁺ en MgO","Resonancia de Ti²⁺ en ZnS","Niveles d⁸ con distorsión tetragonal","Resonancia de Cu³⁺ en Al₂O₃","Diagrama de Tanabe–Sugano para d³","Resonancia de Cr³⁺ en MgO","Transiciones de un ion d³ axial","Diagrama de Tanabe–Sugano para d⁵","Niveles y transiciones de un ion d⁵ cúbico","Fe³⁺ en SrTiO₃","Mn²⁺ en MgO","Desdoblamiento tetragonal débil de d⁵","Desdoblamiento tetragonal fuerte de d⁵","Distorsión trigonal de un ion d¹"
  ];
  const figUnit = n => n===1?"11-3":n<=6?"11-5":n<=9?"11-7":n===10?"11-7a":n<=18?"11-7b":n<=24?"11-8":"problemas";
  const figFile = n => "../figures_cap11/fig_11_"+n+".png";
  let current, previousFocus;
  const main = $("#contenido");
  const folio = $("#folio");
  const folioPage = $("#folio-page");
  const folioZoom = $("#folio-zoom");
  const folioSheet = $(".folio-sheet");
  let folioTrigger;
  for(let page=258;page<=312;page++)folioPage.add(new Option(String(page),String(page)));
  function showPage(page){
    folioPage.value=String(page);
    $("#folio-img").src="folios/"+page+".webp";
    $("#folio-img").alt="Facsímil del capítulo 11 de Wertz y Bolton, página impresa "+page;
    $("#folio-pdf").href=original+"#page="+(page-257);
    $("#folio-back").disabled=page===258;
    $("#folio-next").disabled=page===312;
    folioSheet.scrollTo(0,0);
  }
  function openFolio(page,trigger){
    folioTrigger=trigger;showPage(Math.min(312,Math.max(258,page)));folio.showModal();
    $("#folio-close").focus();
  }
  folioPage.onchange=()=>showPage(Number(folioPage.value));
  $("#folio-back").onclick=()=>showPage(Number(folioPage.value)-1);
  $("#folio-next").onclick=()=>showPage(Number(folioPage.value)+1);
  folioZoom.onchange=()=>{$("#folio-img").style.width=(Number(folioZoom.value)*100)+"%";};
  $("#folio-close").onclick=()=>folio.close();
  folio.addEventListener("close",()=>folioTrigger?.focus({preventScroll:true}));
  function navLink(id,name,symbol,sub=false){
    return '<a class="navitem'+(sub?' sub':'')+'" href="#'+id+'" data-page="'+id+'">'+(symbol?icon(symbol):'<span class="navcode">'+id+'</span>')+'<span>'+name+'</span></a>';
  }
  $("#indexNav").innerHTML=navLink("inicio","Vista general","home")+'<div class="navgroup">Contenido del capítulo</div>'+
    units.map(([id,s])=>navLink(id,s,null,id.endsWith("a")||id.endsWith("b"))).join("")+
    '<div class="navgroup">Recursos de clase</div>'+navLink("problemas","Problemas 11-1 a 11-13","pen")+navLink("figuras","Atlas de figuras","atlas")+navLink("cobertura","Matriz de cobertura","grid");
  $(".crumbIcon").innerHTML=icon("book");
  $("#menu").innerHTML=icon("menu");
  $("#projector span").innerHTML=icon("frame");
  function closeNav(){document.body.classList.remove("navopen");$("#menu").setAttribute("aria-expanded","false");}
  $("#menu").onclick=()=>{const open=document.body.classList.toggle("navopen");$("#menu").setAttribute("aria-expanded",String(open));if(open)$("#indexNav [aria-current]")?.focus();};
  $("#veil").onclick=closeNav;
  function projection(on){
    document.body.classList.toggle("projecting",on);
    $("#projector").setAttribute("aria-pressed",String(on));
    $("#projector b").textContent=on?"Salir":"Proyectar";
    closeNav();
  }
  $("#projector").onclick=async()=>{
    const on=!document.body.classList.contains("projecting");
    projection(on);
    try{if(on && !document.fullscreenElement) await document.documentElement.requestFullscreen();
      if(!on && document.fullscreenElement) await document.exitFullscreen();}catch{/* The expanded layout also works in embedded viewers. */}
  };
  document.addEventListener("fullscreenchange",()=>{if(!document.fullscreenElement)projection(false);});
  document.addEventListener("keydown",e=>{if(e.key==="Escape"&&!document.querySelector("dialog[open]")){if(document.body.classList.contains("navopen")){$("#menu").focus();closeNav();}else if(!document.fullscreenElement)projection(false);}});
  const drawings = [
    '<g stroke="#2c6761" fill="none" stroke-width="1.55"><path d="m100 8 40 31-40 37-40-37zM60 39l38-12 42 12-37 15zM100 8l-2 19m2-19 3 46m-5-27 2 49m3-22-3 22" /><g fill="#b8d3c1"><circle cx="100" cy="8" r="4"/><circle cx="140" cy="39" r="4"/><circle cx="100" cy="76" r="4"/><circle cx="60" cy="39" r="4"/><circle cx="98" cy="27" r="4"/><circle cx="103" cy="54" r="4"/></g><circle cx="100" cy="40" r="5" fill="#4a8070"/></g>',
    '<g fill="none" stroke-width="2.5"><path d="M22 41h36m30-25h30m-30 25h30m-30 25h30m32-57h33m-33 31h33m-33 33h33" stroke="#a65931"/><path d="m58 41 30-25m-30 25h30M58 41l30 25m30-50 32-7m-32 32 32-1m-32 26 32 7" stroke="#ad8469" stroke-width="1.2" stroke-dasharray="3 3"/></g>',
    '<path d="'+(()=>{let path="";for(let i=0;i<=220;i++){let y=0;for(const c of [32,62,92,122,152,182])for(const j of [-3,0,3]){const t=(i-c-j)/1.3;y+=t*Math.exp(-t*t/2)*(j===0?27:16);}path+=(i?"L":"M")+i+" "+(41+y).toFixed(1);}return path;})()+'" fill="none" stroke="#3d6585" stroke-width="1.65"/>'
  ];
  function card(i,ref,title,url){
    return '<a class="explorecard" href="#'+url+'"><div class="artpanel '+["","amber","blue"][i]+'"><svg aria-hidden="true" viewBox="0 0 218 84">'+drawings[i]+'</svg></div><div class="cardbody"><span class="cardref">'+ref+'</span><h3>'+title+'</h3></div></a>';
  }
  function home(){
    return '<section class="hero"><div class="herotext"><div class="hero-meta">Cap. 11 · Wertz y Bolton</div><h1>Iones de metales de transición I</h1><div class="heroactions"><a class="primary" href="#inicio/lectura">'+icon("play")+'Iniciar clase</a><a class="outline" href="#11-3">'+icon("cube")+'Simulador 3D</a></div></div><div class="heroscene"><div class="sceneMount" id="portada3d"></div></div></section>'+
      '<div class="homeheading"><h2>Demostraciones</h2><a class="titlelink" href="#figuras">'+icon("atlas")+'Atlas de figuras</a></div><div class="cards">'+
      card(0,"11-3 a 11-5","Campo cristalino","11-3")+
      card(1,"11-6","Hamiltoniano de espín","11-6")+
      card(2,"11-8","Estructura fina e hiperfina","11-8")+
      '</div><details class="home-index-drawer"><summary>Recorrido del capítulo (11-1 a Problemas)</summary><div class="routegrid">'+
      [['§','Introducción','inicio/lectura'],...units.map(x=>[x[0],x[1],x[0]]),['P','Problemas','problemas']].map(x=>'<a class="routeline" href="#'+x[2]+'"><span class="navcode">'+x[0]+'</span>'+x[1]+icon("next")+'</a>').join("")+'</div></details>';
  }
  function openFigure(n,trigger){
    previousFocus=trigger;
    $("#dialogTitle").textContent="Figura 11-"+n+" · "+figures[n-1];
    $("#dialogFigure").src=figFile(n);$("#dialogFigure").alt=figures[n-1];
    $("#dialogCaption").textContent="Wertz y Bolton · Capítulo 11. Figura original reproducida del PDF del curso.";
    $("#figureDialog").showModal();$("#closeFigure").focus();
  }
  $("#closeFigure").onclick=()=>$("#figureDialog").close();
  $("#figureDialog").addEventListener("close",()=>previousFocus?.focus());
  $("#figureDialog").onclick=e=>{if(e.target===$("#figureDialog"))$("#figureDialog").close();};
  let filter="todas";
  function renderFigures(){
    const list=$(".figlist");
    list.innerHTML=figures.map((name,i)=>{const n=i+1,key=figUnit(n);
      if(filter!=="todas"&&filter!==key)return "";
      return '<article class="figitem"><button class="figopen" type="button" aria-label="Ampliar figura 11-'+n+' · '+name+'" data-figure="'+n+'"><img loading="lazy" alt="'+name+'" src="'+figFile(n)+'"></button><div class="figinfo"><div class="figref">Figura 11-'+n+'</div><h2>'+name+'</h2><a href="#'+key+'/fig-11-'+n+'">Ver en contexto</a></div></article>';
    }).join("");
    for(const btn of list.querySelectorAll("[data-figure]"))btn.onclick=()=>openFigure(Number(btn.dataset.figure),btn);
  }
  function atlas(){
    main.innerHTML='<div class="unitmeta">Recursos de clase · Figuras 11-1 a 11-25</div><h1 class="unittitle">Atlas de figuras</h1><p class="sectionlead">Amplía una figura del original o ábrela junto a la explicación y las ecuaciones de su sección.</p><div class="filterbar"><label for="filter">Sección</label><select id="filter"><option value="todas">Todas las secciones</option>'+[...new Set(figures.map((_,i)=>figUnit(i+1)))].map(x=>'<option value="'+x+'">'+(unit(x)?x+' · '+unit(x)[1]:'Problemas')+'</option>').join('')+'</select></div><div class="figlist"></div>';
    $("#filter").value=filter;$("#filter").onchange=e=>{filter=e.target.value;renderFigures();};renderFigures();
  }
  function tabs(id,reading){
    return '<nav class="tabs" aria-label="Vista de la sección"><a '+(!reading?'class="active" aria-current="page"':'')+' href="#'+id+'">'+icon(id==="inicio"?"home":"cube")+(id==="inicio"?"Vista general":"Demostración 3D")+'</a><a class="tab-support'+(reading?' active':'')+'"'+(reading?' aria-current="page"':'')+' href="#'+id+'/lectura">'+icon("book")+'Derivación y texto de apoyo</a></nav>';
  }
  const saved = new Map();
  function read(id){
    const el=$(".readwrap");
    if(!saved.has(id)){
      const node=document.createElement("div");
      window.lectura11(node,id);
      saved.set(id,node);
    }
    el.append(saved.get(id));
  }
  function cockpitBar(id,title,pdfPage,hasSupport){
    const keys=['inicio',...units.map(x=>x[0]),'problemas'],i=keys.indexOf(id),next=keys[i+1];
    const code=unit(id)?id:id==='problemas'?'Prob.':'Cap. 11';
    return '<header class="cockpit-bar"><div class="cockpit-id"><span class="cockpit-code">'+code+'</span><h1 class="cockpit-title">'+title+'</h1></div><nav class="cockpit-actions" aria-label="Herramientas de sección">'+
      (hasSupport?'<a class="cockpit-btn" href="#'+id+'/lectura" aria-label="Derivación y texto de apoyo">'+icon("book")+'Texto</a>':'')+
      '<a class="cockpit-btn" href="'+original+'#page='+(pdfPage-257)+'" aria-label="Original p. '+pdfPage+'">'+icon("atlas")+'p. '+pdfPage+'</a>'+
      (next?'<a class="cockpit-btn cockpit-next" href="#'+next+'">'+(unit(next)?next:'Prob.')+icon("next")+'</a>':'')+
      '</nav></header>';
  }
  function pager(id){
    const keys=['inicio',...units.map(x=>x[0]),'problemas'],i=keys.indexOf(id),next=keys[i+1];
    return '<div class="nextrow"><a class="softbtn" href="'+original+'#page='+((unit(id)?.[4]??(id==="problemas"?310:258))-257)+'">'+icon("book")+'Original</a>'+
      (next?'<a class="softbtn" href="#'+next+'">'+(unit(next)?next+' · '+unit(next)[1]:'Problemas')+icon("next")+'</a>':'')+'</div>';
  }
  function highlight(target){
    requestAnimationFrame(()=>{
      const dest=document.getElementById(target);
      if(!dest)return;
      for(let a=dest.parentElement;a&&a!==main;a=a.parentElement)if(a.tagName==="DETAILS")a.open=true;
      if(dest.tagName==="DETAILS")dest.open=true;
      dest.scrollIntoView({block:"start"});dest.classList.add("jump-highlight");
      setTimeout(()=>dest.classList.remove("jump-highlight"),2200);
    });
  }
  function render(){
    const hash=location.hash.slice(1);
    if(hash==="contenido"){main.focus();return;}
    const [key="inicio",target]=hash.split("/");
    const id=unit(key)||extras[key]?key:"inicio";
    const u=unit(id),reading=Boolean(target)||["problemas","cobertura"].includes(id);
    document.body.classList.toggle("cockpit-view",Boolean((u&&!reading)||id==="problemas"));
    closeNav();
    for(const a of document.querySelectorAll(".navitem")){
      if(a.dataset.page===id)a.setAttribute("aria-current","page");else a.removeAttribute("aria-current");
    }
    $("#crumb").textContent=u?id+" · "+u[1]:id==="inicio"?"Capítulo 11":extras[id];
    document.title=(u?u[1]:id==="inicio"?"Iones de metales de transición I":extras[id])+" · Atlas ESR";
    if(current?.id===id && current.reading && reading && target && target!=="lectura"){highlight(target);return;}
    current={id,reading};
    if(id==="figuras"){atlas();}
    else if(id==="inicio"&&!reading){
      main.innerHTML=home();window.orbitalPortada($("#portada3d"));
    }else if(!reading && u){
      main.innerHTML=cockpitBar(id,u[1],u[4],true)+'<div class="modulewrap cockpit-stage"></div>';
      if(["11-3","11-4","11-5"].includes(id))window.labOrbital($(".modulewrap"),id);
      else if(id==="11-8")window.labEspectros($(".modulewrap"));
      else if(id.startsWith("11-7"))window.labCasos($(".modulewrap"),id);
      else window.labEspin($(".modulewrap"),id);
    }else if(id==="problemas"){
      main.innerHTML=cockpitBar(id,"Problemas 11-1 a 11-13",310,false)+'<div class="readwrap"></div>';
      read(id);
    }else{
      const title=u?u[2]:id==="cobertura"?extras[id]:"Iones de metales de transición I";
      const lead=id==="cobertura"?"Localiza cada elemento del capítulo en la lectura, la demostración o el original.":"";
      main.innerHTML='<header><div class="unitmeta">'+(u?'Sección '+id+' · Pág. '+u[4]:id==='inicio'?'Introducción · Págs. 258–259':'Recursos de clase · Capítulo 11')+'</div><h1 class="unittitle">'+title+'</h1>'+(lead?'<p class="sectionlead">'+lead+'</p>':'')+'</header>'+
        (u||id==="inicio"?tabs(id,reading):"")+'<div class="readwrap"></div>'+(id==="cobertura"?"":pager(id));
      read(id);
    }
    window.scrollTo(0,0);
    if(target && target!=="lectura")highlight(target);
  }
  document.addEventListener("click",e=>{
    const a=e.target.closest("a");if(!a)return;
    const href=a.getAttribute("href");
    if(!e.ctrlKey&&!e.metaKey&&!e.shiftKey&&a.id!=="folio-pdf"&&href?.includes("capitulos_pdf/11_Capitulo_11_Transition_Metal_Ions_I.pdf")){
      e.preventDefault();openFolio(257+Number(href.match(/[#&]page=(\d+)/)?.[1]||1),a);return;
    }
    if(href==="#contenido"){e.preventDefault();main.focus();return;}
    if(href && href===location.hash && href.startsWith("#")){e.preventDefault();closeNav();if(href.includes("/")&&!href.endsWith("/lectura"))highlight(href.split("/")[1]);else window.scrollTo(0,0);}
  });
  window.addEventListener("hashchange",render);
  render();
})();
