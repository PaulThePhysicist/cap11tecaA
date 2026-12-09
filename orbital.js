/* Atlas de campo cristalino. Las unidades de energía son relativas al término elegido. */
(() => {
  'use strict';
  const names = {
    xy:'d<sub>xy</sub>', xz:'d<sub>xz</sub>', yz:'d<sub>yz</sub>',
    x2:'d<sub>x²−y²</sub>', z2:'d<sub>z²</sub>',
    px:'p<sub>x</sub>', py:'p<sub>y</sub>', pz:'p<sub>z</sub>',
    A2:'A₂', T2:'T₂', T1:'T₁'
  };
  const members = {D:['xy','xz','yz','x2','z2'], P:['px','py','pz'], F:['A2','T2','T1']};
  const defaults = {term:'D',coord:'oct',occupation:1,orb:'xy',strain:0,axial:0,view:0.71,tilt:0.65,zoom:1,step:0,reveal:false,quiz:false};
  const model = {...defaults};
  const limit = (n,a,b)=>Math.max(a,Math.min(b,n));
  const signed = n => (n < -0.00001 ? '−' : n > 0.00001 ? '+' : '') + Math.abs(n).toFixed(3).replace('.',',');
  const angular = {
    xy:(x,y,z)=>2*x*y, xz:(x,y,z)=>2*x*z, yz:(x,y,z)=>2*y*z,
    x2:(x,y,z)=>x*x-y*y, z2:(x,y,z)=>(3*z*z-1)/2,
    px:x=>x, py:(x,y)=>y, pz:(x,y,z)=>z,
    A2:(x,y,z)=>3*Math.sqrt(3)*x*y*z, T2:(x,y,z)=>1.5*Math.sqrt(3)*z*(x*x-y*y),
    T1:(x,y,z)=>z*(5*z*z-3)/2
  };
  const gridCache = new Map();
  function geometry(name) {
    if (gridCache.has(name)) return gridCache.get(name);
    const rows=46,cols=88,points=[],faces=[];
    for (let i=0;i<=rows;i++) {
      const t=Math.PI*i/rows;
      for (let j=0;j<=cols;j++) {
        const p=2*Math.PI*j/cols,x=Math.sin(t)*Math.cos(p),y=Math.sin(t)*Math.sin(p),z=Math.cos(t);
        const a=angular[name](x,y,z),r=Math.abs(a);
        points.push([r*x,r*y,r*z,a]);
      }
    }
    for (let i=0;i<rows;i++) for(let j=0;j<cols;j++) {
      const k=i*(cols+1)+j;
      faces.push([k,k+1,k+cols+2,k+cols+1,i%4===0,j%6===0]);
    }
    const mesh={points,faces}; gridCache.set(name,mesh); return mesh;
  }
  function ligands(s) {
    if(s.coord==='free') return [];
    const a=1.32;
    if(s.coord==='tet') {
      const zScale = s.term === 'F' ? 1 : 1 - s.occupation * s.axial * 0.004;
      return [[1,1,zScale],[-1,-1,zScale],[-1,1,-zScale],[1,-1,-zScale]].map(v=>v.map(k=>k*a/Math.sqrt(3)));
    }
    return [[a,0,0],[-a,0,0],[0,a,0],[0,-a,0],[0,0,a*(1+s.strain/100)],[0,0,-a*(1+s.strain/100)]];
  }
  function scene(canvas,s) {
    const ctx=canvas.getContext('2d'),rect=canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const w=rect.width,h=rect.height,dpr=Math.min(devicePixelRatio||1,2);
    if(canvas.width!==Math.round(w*dpr)||canvas.height!==Math.round(h*dpr)){
      canvas.width=Math.round(w*dpr); canvas.height=Math.round(h*dpr);
    }
    ctx.setTransform(dpr,0,0,dpr,0,0); ctx.clearRect(0,0,w,h);
    const hero=canvas.parentElement.classList.contains('oc-hero');
    const scale=Math.min(w*(hero?.33:.285),h*(hero?.33:.284))*s.zoom;
    const ca=Math.cos(s.view),sa=Math.sin(s.view),ct=Math.cos(s.tilt),st=Math.sin(s.tilt);
    function project([x,y,z]) {
      const v=sa*x+ca*y;
      return [w*.5+scale*(ca*x-sa*y),h*.5-scale*(z*ct-v*st),z*st+v*ct];
    }
    const jobs=[];
    function segment(a,b,color,width=1,dash=[]) {
      const u=project(a),v=project(b);
      jobs.push({z:(u[2]+v[2])/2,draw(){
        ctx.strokeStyle=color;ctx.lineWidth=width;ctx.setLineDash(dash);
        ctx.beginPath();ctx.moveTo(u[0],u[1]);ctx.lineTo(v[0],v[1]);ctx.stroke();ctx.setLineDash([]);
      }});
    }
    const centers=ligands(s);
    centers.forEach((a,i)=>centers.slice(i+1).forEach((b)=>{
      if(s.coord==='tet'||Math.abs(a.reduce((n,x,j)=>n+x*b[j],0))<1e-6)segment(a,b,'rgba(161,208,216,.49)',1,[3,5]);
    }));
    const axes=[[1,0,0],[0,1,0],[0,0,1]];
    axes.forEach(a=>{
      segment(a.map(x=>x*-1.55),[0,0,0],'rgba(199,224,229,.36)',1,[2,4]);
      segment([0,0,0],a.map(x=>x*1.57),'rgba(220,239,238,.65)');
    });
    const mesh=geometry(s.orb),v=mesh.points.map(project);
    mesh.faces.forEach(([a,b,c,d,ilat,ilon])=>{
      const vs=[v[a],v[b],v[c],v[d]];
      const ax=v[b][0]-v[a][0],ay=v[b][1]-v[a][1],az=(v[b][2]-v[a][2])*scale;
      const bx=v[d][0]-v[a][0],by=v[d][1]-v[a][1],bz=(v[d][2]-v[a][2])*scale;
      let nx=ay*bz-az*by,ny=az*bx-ax*bz,nz=ax*by-ay*bx;
      if(nz<0){nx=-nx;ny=-ny;nz=-nz;}
      const mag=Math.hypot(nx,ny,nz);
      if(mag<.0001) return;
      const light=limit((-.38*nx-.66*ny+.64*nz)/mag,0,1);
      const spec=.13*Math.pow(light,8), phase=mesh.points[c][3]>=0;
      const dark=phase?[131,62,39]:[35,84,117],bright=phase?[245,157,93]:[126,206,237];
      const rgb=bright.map((k,i)=>Math.round(limit(dark[i]+(k-dark[i])*light+spec*150,0,255)));
      jobs.push({z:vs.reduce((n,p)=>n+p[2],0)/4,draw(){
        ctx.beginPath();ctx.moveTo(vs[0][0],vs[0][1]); for(let i=1;i<4;i++)ctx.lineTo(vs[i][0],vs[i][1]);ctx.closePath();
        ctx.fillStyle='rgb('+rgb.join(',')+')';ctx.fill();ctx.strokeStyle=ctx.fillStyle;ctx.lineWidth=.55;ctx.stroke();
        if(ilat||ilon){ctx.strokeStyle=phase?'rgba(121,65,44,.29)':'rgba(28,73,105,.35)';ctx.lineWidth=.65;
          ctx.beginPath();ctx.moveTo(vs[0][0],vs[0][1]);if(ilat)ctx.lineTo(vs[1][0],vs[1][1]);
          if(ilon){ctx.moveTo(vs[0][0],vs[0][1]);ctx.lineTo(vs[3][0],vs[3][1]);}ctx.stroke();}
      }});
    });
    centers.forEach(p=>{
      const [x,y,z]=project(p),r=limit(scale*.063,4,13);
      jobs.push({z,draw(){
        const g=ctx.createRadialGradient(x-r*.32,y-r*.4,r*.06,x,y,r);g.addColorStop(0,'#ffffff');g.addColorStop(.58,'#b8d9cf');g.addColorStop(1,'#59857c');
        ctx.fillStyle=g; ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();ctx.strokeStyle='#bcdad4';ctx.lineWidth=.7;ctx.stroke();
        ctx.strokeStyle='#24463e';ctx.lineWidth=1.3;ctx.beginPath();ctx.moveTo(x-r*.38,y);ctx.lineTo(x+r*.38,y);ctx.stroke();
      }});
    });
    jobs.sort((a,b)=>a.z-b.z).forEach(job=>job.draw());
    ctx.font='italic 16px Georgia';ctx.fillStyle='#e3ece8';ctx.textAlign='center';
    axes.forEach((axis,i)=>{
      const [x,y]=project(axis.map(k=>1.68*k));ctx.fillText(['x','y','z'][i],limit(x,9,w-9),limit(y+4,17,h-10));
    });
  }
  const geoCache3D = new Map();
  function orbitalMeshData3D(name) {
    if (geoCache3D.has(name)) return geoCache3D.get(name);
    const fn = angular[name];
    const pack = window.Motor3D.buildLobeMeshData(
      (th, ph) => fn(Math.sin(th) * Math.cos(ph), Math.sin(th) * Math.sin(ph), Math.cos(th)),
      52, 96, 1.0
    );
    geoCache3D.set(name, pack);
    return pack;
  }
  function orbitalGeometries3D(name) {
    const data = orbitalMeshData3D(name);
    const makeGeo = side => {
      if (!side) return null;
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(side.positions, 3));
      geo.setAttribute('normal', new THREE.Float32BufferAttribute(side.normals, 3));
      geo.setIndex(side.indices);
      return geo;
    };
    return { pos: makeGeo(data.pos), neg: makeGeo(data.neg) };
  }
  function attachCamera(canvas,s,reset) {
    const isHero=canvas.parentElement.classList.contains('oc-hero');
    if (window.Motor3D && window.THREE) {
      let lastKey = '';
      const stage = window.Motor3D.createStage(canvas, {
        view: s.view,
        tilt: s.tilt,
        zoom: s.zoom,
        minZoom: 0.65,
        maxZoom: 1.5,
        distance: isHero ? 5.65 : 5.95,
        fov: 35,
        onCameraChange(cam) {
          s.view = cam.view;
          s.tilt = cam.tilt;
          s.zoom = cam.zoom;
        },
        onReset() { reset(); }
      });
      if (stage.webgl) {
        function rebuildScene() {
          const key = `${s.orb}|${s.coord}|${s.strain}|${s.axial}|${s.occupation}|${s.term}`;
          if (key === lastKey) {
            stage.setCamera(s.view, s.tilt, s.zoom);
            return;
          }
          lastKey = key;
          stage.clear();
          const posMat = new THREE.MeshStandardMaterial({ color: 0xeb8849, roughness: 0.30, metalness: 0.08, side: THREE.DoubleSide });
          const negMat = new THREE.MeshStandardMaterial({ color: 0x62bce8, roughness: 0.30, metalness: 0.08, side: THREE.DoubleSide });
          const coreMat = new THREE.MeshStandardMaterial({ color: 0xe7c582, roughness: 0.25, metalness: 0.45 });
          window.Motor3D.addAxes(stage.root, 1.56, ['x', 'y', 'z']);
          const centers = ligands(s);
          const pairs = [];
          centers.forEach((a, i) => centers.slice(i + 1).forEach((b, off) => {
            if (s.coord === 'tet' || Math.abs(a.reduce((n, x, j) => n + x * b[j], 0)) < 1e-6) {
              pairs.push([i, i + 1 + off]);
            }
          }));
          if (pairs.length) window.Motor3D.addEdges(stage.root, centers, pairs, 0x8ccad4, 0.46);
          centers.forEach((p, idx) => {
            const isAxial = s.coord === 'oct' && idx >= 4 && s.strain !== 0;
            window.Motor3D.addLigand(stage.root, p, {
              radius: 0.115,
              color: isAxial ? (s.strain > 0 ? 0xf2b57e : 0x91d8e6) : 0xbce2d7
            });
          });
          stage.root.add(new THREE.Mesh(new THREE.SphereGeometry(0.085, 16, 16), coreMat));
          const geos = orbitalGeometries3D(s.orb);
          if (geos.pos) stage.root.add(new THREE.Mesh(geos.pos, posMat));
          if (geos.neg) stage.root.add(new THREE.Mesh(geos.neg, negMat));
          stage.setCamera(s.view, s.tilt, s.zoom);
        }
        const zoom = d => {
          s.zoom = limit(Math.round((s.zoom + d) * 100) / 100, .65, 1.5);
          stage.setCamera(s.view, s.tilt, s.zoom);
        };
        const rotate = (dx, dy) => {
          s.view += dx;
          s.tilt = limit(s.tilt + dy, -1.35, 1.35);
          stage.setCamera(s.view, s.tilt, s.zoom);
        };
        rebuildScene();
        return { draw: rebuildScene, zoom, rotate };
      }
    }
    let pointer=null,frame=0;
    const draw=()=>{if(frame)return;frame=requestAnimationFrame(()=>{frame=0;scene(canvas,s);});};
    const rotate=(dx,dy)=>{s.view+=dx;s.tilt=limit(s.tilt+dy,-1.48,1.48);draw();};
    const zoom=d=>{s.zoom=limit(Math.round((s.zoom+d)*100)/100,.65,1.5);draw();};
    canvas.onpointerdown=e=>{
      if(e.button!==0)return;
      pointer={id:e.pointerId,x:e.clientX,y:e.clientY};canvas.setPointerCapture(e.pointerId);
    };
    canvas.onpointermove=e=>{
      if(pointer?.id!==e.pointerId)return;
      rotate((e.clientX-pointer.x)*.011,(e.clientY-pointer.y)*.011);pointer.x=e.clientX;pointer.y=e.clientY;
    };
    canvas.onlostpointercapture=canvas.onpointercancel=canvas.onpointerup=()=>pointer=null;
    canvas.onkeydown=e=>{
      const turns={ArrowLeft:[-.12,0],ArrowRight:[.12,0],ArrowUp:[0,.10],ArrowDown:[0,-.10]};
      if(turns[e.key])rotate(...turns[e.key]);else if(e.key==='+'||e.key==='=')zoom(.1);
      else if(e.key==='-')zoom(-.1);else if(e.key==='Home')reset();else return;
      e.preventDefault(); e.stopPropagation();
    };
    const observer=new ResizeObserver(()=>{if(canvas.isConnected)draw();else observer.disconnect();});
    observer.observe(canvas); draw();
    return {draw,zoom,rotate};
  }
  function constants(s) {
    const family=s.occupation;
    const delta=s.coord==='free'?0:family*(s.coord==='tet'?-4/9:1);
    const alpha=s.coord==='free'||s.term==='F'?0:(s.coord==='tet'?s.axial/1000:family*s.strain*.006);
    return {delta,alpha};
  }
  function matrix(s) {
    const L={P:1,D:2,F:3}[s.term],Q=L*(L+1),{delta,alpha}=constants(s);
    const beta=delta/(L===3?30:6);
    return Array.from({length:2*L+1},(_,i)=>Array.from({length:2*L+1},(_,j)=>{
      const m=L-i;
      if(i===j)return beta/20*(35*m**4+(25-30*Q)*m*m-6*Q+3*Q*Q)+alpha*(3*m*m-Q);
      if(Math.abs(i-j)!==4)return 0;
      let p=1;
      for(let k=L-Math.max(i,j);k<L-Math.min(i,j);k++)p*=Math.sqrt(Q-k*(k+1));
      return beta*p/8;
    }));
  }
  function levels(s) {
    const {delta,alpha}=constants(s);
    const raw=s.term==='P'?[[0,1],[0,1],[0,-2]]:s.term==='F'?[[-1.2,0],[-.2,0],[.6,0]]:[[-.4,6],[-.4,-3],[-.4,-3],[.6,6],[.6,-6]];
    return members[s.term].map((id,i)=>({id,base:raw[i][0]*delta,val:raw[i][0]*delta+raw[i][1]*alpha,m:s.term==='F'&&id!=='A2'?3:1}));
  }
  function grouped(rows,key) {
    const all=[];
    rows.forEach(r=>{
      let g=all.find(item=>Math.abs(item.e-r[key])<1e-7);
      if(!g){g={e:r[key],ids:[],count:0};all.push(g);}
      g.ids.push(r.id);g.count+=r.m;
    });return all.sort((a,b)=>b.e-a.e);
  }
  function groupLabel(s,g) {
    if(s.coord==='free')return s.term;
    if(s.term==='F')return g.ids[0].replace('1','₁').replace('2','₂')+(s.coord==='oct'?'g':'');
    if(s.term==='P')return g.count===3?'P':g.ids.join(', ');
    if(g.count===3)return s.coord==='oct'?'t₂g':'t₂';
    if(g.count===2 && g.ids.includes('z2') && g.ids.includes('x2'))return s.coord==='oct'?'e_g':'e';
    return g.ids.map(id=>({xy:'dxy',xz:'dxz',yz:'dyz',x2:'dx²−y²',z2:'dz²'})[id]).join(', ');
  }
  function graph(s) {
    const rows=levels(s),gs=grouped(rows,'val'),bases=grouped(rows,'base');
    const m=s.term==='P'?.12:s.term==='D'?.92:1.43;
    const y=e=>120-90*e/m;
    const drawLine=(x1,y1,x2,y2,color,width,dash='')=>'<line x1="'+x1+'" y1="'+y1+'" x2="'+x2+'" y2="'+y2+'" stroke="'+color+'" stroke-width="'+width+'" stroke-dasharray="'+dash+'"/>';
    const high='#ae4929',normal='#284c60',muted='#8499a0';
    let svg=drawLine(20,120,350,120,'#b4c3c7',1,'2 5');
    svg+='<text x="16" y="19">W / U</text>';
    svg+=drawLine(22,120,71,120,normal,3);
    bases.forEach(g=>{svg+=drawLine(71,120,119,y(g.e),muted,1,'4 3');svg+=drawLine(119,y(g.e),164,y(g.e),normal,3);});
    const labels=gs.map(g=>y(g.e));
    for(let i=1;i<labels.length;i++)labels[i]=Math.max(labels[i],labels[i-1]+22);
    if(labels.at(-1)>223)for(let i=0;i<labels.length;i++)labels[i]-=labels.at(-1)-223;
    gs.forEach((g,i)=>{
      const active=g.ids.includes(s.orb),col=active?high:normal;
      const base=rows.find(r=>r.id===g.ids[0]).base;
      const text=groupLabel(s,g).replace('e_g','eg');
      svg+=drawLine(164,y(base),205,y(g.e),muted,1,'4 3')+drawLine(205,y(g.e),252,y(g.e),col,active?4:3);
      svg+=drawLine(252,y(g.e),266,labels[i],col,1);
      svg+='<g tabindex="0" role="button" aria-pressed="'+(active?'true':'false')+'" data-level="'+g.ids[0]+'" aria-label="Seleccionar '+text+(active?' (activo)':'')+'"><rect x="201" y="'+(labels[i]-11)+'" width="168" height="21" fill="transparent" /><text x="270" y="'+(labels[i]+5)+'" fill="'+col+'">'+text+' · '+g.count+'</text></g>';
    });
    return '<svg class="oc-plot" viewBox="0 0 382 267" role="group" aria-label="Niveles de energía calculados. Seleccione una línea.">'+svg+
      '<text x="18" y="255">Libre</text><text x="112" y="255">Cúbico</text><text x="202" y="255">Actual</text></svg>';
  }
  function matrixHtml(s) {
    const mat=matrix(s),L=(mat.length-1)/2;
    return '<div class="oc-scroll"><table class="oc-matrix"><caption>H / U · base compleja |L, M<sub>L</sub>⟩</caption><thead><tr><th>M<sub>L</sub></th>'+
      mat.map((_,j)=>'<th>'+ (L-j)+'</th>').join('')+'</tr></thead><tbody>'+
      mat.map((row,i)=>'<tr><th>'+(L-i)+'</th>'+row.map(n=>'<td class="'+(Math.abs(n)>1e-8?'oc-nonzero':'')+'">'+(Math.abs(n)>1e-8?signed(n):'0')+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
  }
  const stepTitles=['Sumar las cargas','Sustituir por operadores','Construir la matriz','Resolver los niveles'];
  function stepContent(s) {
    const {alpha,delta}=constants(s);
    const z=.25,points=ligands(s).map(v=>v.map(x=>x/1.32));
    const v=points.reduce((sum,[x,y,zj])=>sum-1/Math.hypot(x,y,zj-z),0);
    const orbit=s.term==='D'?'Δ = 6βc':s.term==='F'?'Δ = 30βc':'La parte cúbica es nula para L = 1.';
    const details=[
      'Cada ligando aporta q / |Rⱼ − r|. La suma da V(r), y multiplicarla por la carga electrónica da una energía repulsiva. En el punto de prueba r = (0, 0, d/4), el potencial de los ligandos dibujados vale <strong>'+signed(v)+'</strong> en unidades de |q|/d (convención del libro). En Oₕ ideal, el término constante 6q/d desplaza por igual los niveles. <a href="#11-3/lectura">Ecs. 11-5 a 11-10</a>.',
      'En un multiplete fijo se simetrizan los productos de operadores que no conmutan. Al sumar las seis permutaciones de x²z² se obtiene la Ec. 11-15. Los términos cúbicos contienen L<sub>z</sub>⁴, L<sub>z</sub>² y L<sub>±</sub>⁴; los últimos conectan M<sub>L</sub> con M<sub>L</sub> ± 4. En campo intermedio se trabaja con L. <a href="#11-4/lectura">Tabla 11-3 y Ecs. 11-11 a 11-21</a>.',
      'La diagonal suma el término cúbico y α<sub>t</sub>[3M<sub>L</sub>² − L(L + 1)]. Fuera de la diagonal quedan los productos de cuatro coeficientes de escalera multiplicados por β<sub>c</sub>/8. '+orbit+' En la configuración actual, α<sub>t</sub>/U = '+signed(alpha)+'. '+(s.term!=='P'?'Δ/U = '+signed(delta)+'. ':'')+'<a href="#11-5/lectura">Ver matrices del capítulo</a>.'+matrixHtml(s),
      'Imponer det(H − WI) = 0 da las energías del diagrama. '+(s.term==='D'?'El bloque M<sub>L</sub> = ±2 produce dos combinaciones con la misma y con opuesta fase, correspondientes a d<sub>x²−y²</sub> y d<sub>xy</sub>. Las correcciones axiales valen +6α<sub>t</sub> en ambas, −6α<sub>t</sub> en d<sub>z²</sub> y −3α<sub>t</sub> en d<sub>xz,yz</sub>. La separación del triplete inicial es |9α<sub>t</sub>|.':s.term==='P'?'En campo cúbico los tres valores son cero al restar el desplazamiento común. El término axial los separa en αₜ (doblete pₓ, pᵧ) y −2αₜ (singlete p_z).':'Tres bloques 2 × 2 y un elemento aislado dan T₁, T₂ y A₂, con energías 3Δ/5, −Δ/5 y −6Δ/5. Las degeneraciones 3 + 3 + 1 completan los siete estados.')+' <a href="#11-5/lectura">Derivación y determinantes originales</a>.'
    ];return details[s.step];
  }
  const opts=(arr,key)=>arr.map(([v,t])=>'<option value="'+v+'"'+(String(v)===String(key)?' selected':'')+'>'+t+'</option>').join('');
  const select=(what,title,arr,key)=>'<label>'+title+'<select data-action="'+what+'">'+opts(arr,key)+'</select></label>';
  function plotPanel(s,section) {
    const rows=levels(s),g=grouped(rows,'val').find(g=>g.ids.includes(s.orb));
    const secHint={'11-3':'V(r)','11-4':'Ô_k','11-5':'H/U'}[section]||'';
    const domainTag=s.term==='F'?'Calculado · L=3 aux.':s.occupation===-1?'Calculado · Hueco':'Calculado';
    return '<div class="oc-graphtop"><span>Fig. '+({P:'11-2',D:'11-4',F:'11-6'})[s.term]+(secHint?' · '+secHint:'')+'</span><span>'+domainTag+'</span></div>'+
      (s.quiz&&!s.reveal?'<div class="oc-concealed">¿Qué nivel quedará más bajo?</div>':graph(s)+
      '<div class="oc-value"><strong>'+names[s.orb]+' <span>·</span> '+signed(g.e)+' U</strong><span>Deg. '+g.count+'</span></div>');
  }
  function explanation(s) {
    if(s.coord==='free')return 'La simetría esférica conserva los '+(2*({P:1,D:2,F:3}[s.term])+1)+' componentes del término a la misma energía.';
    const gs=grouped(levels(s),'val'),low=gs.at(-1);
    if(s.term==='D'){
      const occ=s.occupation===1?'3d¹ / 3d⁶':'3d⁴ / 3d⁹ (signo invertido por huecos)';
      return 'El nivel inferior contiene '+low.ids.map(id=>names[id]).join(', ')+'. '+(s.coord==='oct'?'En el octaedro ('+occ+'), el signo del potencial determina qué grupo cúbico queda abajo.':'Los cuatro ligandos del tetraedro se sitúan entre los ejes; en '+occ+' el orden cúbico es opuesto al octaédrico.')+' La degeneración orbital inferior en este ajuste es '+low.count+'.';
    }
    if(s.term==='P')return 'La contribución cúbica de cuarto orden desaparece para L = 1. Una perturbación axial separa el singlete p_z y el doblete pₓ, pᵧ.';
    return 'La parte orbital de F tiene siete componentes. En el campo elegido la representación inferior es '+groupLabel(s,low)+' y tiene degeneración '+low.count+'. El armónico auxiliar dibujado reproduce sus rotaciones cúbicas.';
  }
  function mount(el,section) {
    const s=model;
    if(section==='11-3')s.step=0;
    else if(section==='11-4')s.step=1;
    else if(section==='11-5')s.step=2;
    el.innerHTML='<div class="oc-lab"><div class="oc-toolbar"><div class="oc-settings"></div><div class="oc-tactions"><button type="button" data-action="quiz" aria-pressed="'+s.quiz+'"></button><button type="button" data-action="reveal" aria-expanded="'+s.reveal+'"></button><button type="button" data-action="reset">Reiniciar</button></div></div>'+
      '<div class="oc-panels"><div class="oc-view"><div class="oc-viewtag"></div><canvas tabindex="0" aria-label="Modelo tridimensional. Arrastre para rotar. Use las flechas, más y menos; Inicio reinicia."></canvas><div class="oc-scenefoot"><span><i></i>+ <i></i>−</span><div><button data-action="less" aria-label="Alejar">−</button><button data-action="more" aria-label="Acercar">+</button></div></div></div><div class="oc-chart"></div></div>'+
      '<div class="oc-choices" aria-label="Funciones angulares"></div>'+
      '<div class="oc-question" hidden><p></p><div class="oc-answer"></div></div>'+
      '<div class="oc-drawers"><details class="oc-work"><summary>Matrices</summary><div class="oc-steps"></div><div class="oc-stepbody"></div></details><details class="oc-limit-wrap m3d-note-toggle"><summary>Límites</summary><p class="oc-limit"></p></details></div></div>';
    const root=el.querySelector('.oc-lab'),get=k=>root.querySelector('.oc-'+k);
    const camera=attachCamera(root.querySelector('canvas'),s,reset);
    function reset(){Object.assign(s,defaults);get('work').open=false;refresh();}
    function updateSelection(){
      get('choices').innerHTML=members[s.term].map(id=>'<button data-orb="'+id+'" aria-pressed="'+(id===s.orb)+'">'+names[id]+'</button>').join('');
      get('viewtag').innerHTML=names[s.orb]+' <span> / '+({oct:'Oₕ',tet:'Td',free:'Libre'})[s.coord]+'</span>';
      get('chart').innerHTML=plotPanel(s,section);camera.draw();
    }
    function refresh() {
      const distortion=s.coord==='oct'&&s.term!=='F',extra=s.coord==='tet'&&s.term!=='F';
      const ions=s.term==='D'?[[1,'3d¹/3d⁶'],[-1,'3d⁴/3d⁹']]:[[1,'3d³/3d⁸'],[-1,'3d²/3d⁷']];
      get('settings').innerHTML=select('term','Térm.',[['P','P (L=1)'],['D','D (L=2)'],['F','F (L=3)']],s.term)+
        select('coord','Sim.',[['free','Libre'],['oct','Octaedro'],['tet','Tetraedro']],s.coord)+
        (s.term==='P'?'':select('occupation','Config.',ions,s.occupation))+
        (distortion||extra?'<label class="oc-slider" title="'+(distortion?'Separación axial (d+ε)/d':'Perturbación axial αₜ/U')+'">Axial <output></output><input data-action="'+(distortion?'strain':'axial')+'" type="range" min="'+(distortion?'-6':'-36')+'" max="'+(distortion?'6':'36')+'" step="1" value="'+(distortion?s.strain:s.axial)+'"></label>':'');
      get('limit').innerHTML='<strong>U</strong> es la escala de referencia (cero en el baricentro). Los lóbulos se normalizan a pico unitario (d_{x²−y²}/d_{z²} real = √3/2). '+(s.occupation===-1&&s.term!=='P'?'En 3d⁴/3d⁹ y 3d²/3d⁷ el eje representa energía de término/hueco (signo opuesto al electrón individual). ':'')+(s.term==='F'?'Se dibujan armónicos auxiliares de L = 3 para visualizar las rotaciones cúbicas (impares; el término F de dⁿ es par). Modelo de término único válido para alto espín (Δ₀ &lt; P).':
        'El radio representa |Y| y el color el signo de fase. Modelo de término único válido para alto espín / campo débil–intermedio (Δ₀ &lt; P). '+(distortion?'Régimen de pequeña distorsión: |ε/d| ≤ 0,06, |αₜ/U| = 0,6 |ε/d| (para 3d¹, alargar en z reduce d_z² respecto a d_{x²−y²}).':extra?'La escala visual zScale = 1 − 4·m·(αₜ/U) (hasta ±14,4 %) mantiene la consistencia de signo entre deformación axial y niveles de electrón/hueco.':'Se omite el desplazamiento común de energía.'))+
        (s.coord==='tet'?' En tetraedro ideal el término cúbico vale −4/9 del octaédrico (sin etiqueta de paridad g).':'');
      get('question').querySelector('p').textContent=s.term==='D'?'¿Qué orbitales cambiarán de energía al mover los ligandos?':s.term==='P'?'¿Basta un campo octaédrico para separar los tres niveles?':'¿Cuál de los tres niveles será el fundamental al invertir la coordinación?';
      sync();
    }
    function sync(){
      const out=root.querySelector('output');
      if(out)out.textContent=s.coord==='oct'?(1+s.strain/100).toFixed(2).replace('.',','):signed(constants(s).alpha);
      updateSelection();
      get('question').hidden=!(s.quiz||s.reveal);
      get('answer').innerHTML=s.reveal?explanation(s):'';
      const quizBtn=root.querySelector('[data-action="quiz"]'), revBtn=root.querySelector('[data-action="reveal"]');
      quizBtn.textContent=s.quiz?'Diagrama':'Predicción';
      quizBtn.setAttribute('aria-pressed',String(s.quiz));
      revBtn.textContent=s.reveal?'Ocultar':'Explicar';
      revBtn.setAttribute('aria-expanded',String(s.reveal));
      get('steps').innerHTML=stepTitles.map((t,i)=>'<button aria-pressed="'+(s.step===i)+'" data-step="'+i+'">'+(i+1)+' · '+t+'</button>').join('');
      get('stepbody').innerHTML=stepContent(s);
    }
    root.addEventListener('input',e=>{
      if(e.target.type!=='range')return;
      const key=e.target.dataset.action;s[key]=Number(e.target.value);sync();
    });
    root.addEventListener('change',e=>{
      const key=e.target.dataset.action;if(e.target.tagName!=='SELECT')return;
      s[key]=key==='occupation'?Number(e.target.value):e.target.value;
      if(key==='term'){s.orb=members[s.term][0];s.occupation=1;if(s.term==='F'){s.strain=0;s.axial=0;}}
      refresh();root.querySelector('[data-action="'+key+'"]').focus({preventScroll:true});
    });
    function act(e) {
      const btn=e.target.closest('[data-action],[data-orb],[data-level],[data-step]');if(!btn)return;
      if(e.type==='keydown'){if(!btn.dataset.level||![' ','Enter'].includes(e.key))return;e.preventDefault();}
      if(btn.dataset.orb||btn.dataset.level){
        s.orb=btn.dataset.orb||btn.dataset.level;sync();
        const key=btn.dataset.orb?'orb':'level';root.querySelector('[data-'+key+'="'+s.orb+'"]')?.focus({preventScroll:true});return;
      }
      if(btn.dataset.step!==undefined){s.step=Number(btn.dataset.step);sync();root.querySelector('[data-step="'+s.step+'"]').focus({preventScroll:true});return;}
      switch(btn.dataset.action){
        case 'reset':reset();break;
        case 'less':camera.zoom(-.12);break;
        case 'more':camera.zoom(.12);break;
        case 'quiz':s.quiz=!s.quiz;s.reveal=false;sync();break;
        case 'reveal':s.reveal=!s.reveal;sync();break;
      }
    }
    root.addEventListener('click',act);root.addEventListener('keydown',act);refresh();
  }
  window.labOrbital=mount;
  window.orbitalPortada=el=>{
    const s={...defaults,orb:'x2',view:.51,tilt:.73};
    el.innerHTML='<div class="oc-hero"><canvas tabindex="0" aria-label="Orbital d x cuadrado menos y cuadrado en un octaedro. Arrastre para girar. Flechas para girar, más y menos para zoom, Inicio para restablecer."></canvas><button type="button" class="m3d-rot-btn" data-rot="portada" aria-pressed="false" title="Alternar rotación 3D">▶ Rotar</button><span class="oc-hero-orb">d<sub>x²−y²</sub></span><span class="oc-hero-caption">Arrastrar para girar</span></div>';
    const camera=attachCamera(el.querySelector('canvas'),s,()=>{Object.assign(s,{view:.51,tilt:.73,zoom:1});camera.draw();});
    const rotBtn=el.querySelector('[data-rot]');
    let anim=0,rot=false;
    rotBtn?.addEventListener('click',()=>{
      if(window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
      rot=!rot; rotBtn.setAttribute('aria-pressed',String(rot));
      rotBtn.textContent=rot?'⏸ Pausa':'▶ Rotar';
      if(rot){
        let last=performance.now();
        const tick=now=>{
          if(!rot||!el.isConnected){rot=false;return;}
          const dt=Math.min(0.05,(now-last)/1000); last=now;
          camera.rotate(dt*0.55,0);
          anim=requestAnimationFrame(tick);
        };
        anim=requestAnimationFrame(tick);
      }else if(anim){cancelAnimationFrame(anim);anim=0;}
    });
  };
})();
