# Último paso de generar_lectura.py. Emite MathML estático, índice y lector.
katex=Path(sys.argv[1]) if len(sys.argv)>1 else Path(sys.executable).parent/'share/jupyter/lab/staging/node_modules/katex/dist/katex.min.js'
compiled=subprocess.run(['node',str(HERE/'compilar_matematica.cjs'),str(katex)],input=json.dumps(maths),stdout=subprocess.PIPE,check=True,encoding='utf8')
result=json.loads(compiled.stdout)
if result['failures']:
 for idx,tex,msg in result['failures']:
  print(idx,tex[:80].encode('ascii','replace').decode(),msg[:240].encode('ascii','replace').decode())
 raise ValueError(f"{len(result['failures'])} fórmulas pendientes")
from bs4 import BeautifulSoup
section_names={k:v[0] for k,v in sections.items()}
examples=[
 ('11-1','Ti³⁺ y V³⁺','más sencillos',259),('11-2','Jerarquías débil, intermedia y fuerte','caso 1',262),('11-6','Centro V₁ en MgO','MgO',280),
 ('11-7','d⁴ en campo octaédrico','Tanabe',285),('11-7','Absorción óptica de Cu³⁺ en Al₂O₃','absorción',286),
 ('11-7a','3d¹ tetraédrico y cúbico con distorsión','tetraédrico',287),('11-7a','Ftalocianina de cobalto','ftalocianina',288),
 ('11-7a','Complejo nitrosilo de hierro','Fe(CN)',288),('11-7a','Ag²⁺ en ácido nítrico','HNO',289),('11-7a','Iones 3d⁴','exhibirá el mismo desdoblamiento',289),
 ('11-7b','Ni²⁺ en MgO','MgO',292),('11-7b','Ti²⁺ en ZnS','ZnS',293),('11-7b','Comparación de factores g tetraédricos','Tabla',294),
 ('11-7b','Cu³⁺ en Al₂O₃','trigonal',296),('11-7b','3d² tetraédrico con distorsión','tetraédrica con una distorsión tetragonal',297),
 ('11-7b','Cr³⁺ en MgO','temperatura ambiente',299),('11-7b','3d⁷ tetraédrico de alto espín','alto espín',300),('11-7b','3d³ con distorsión tetragonal','ortorrómbica',301),
 ('11-8','Fe³⁺ en SrTiO₃','SrTiO',307),('11-8','Mn²⁺ en MgO','quintetes',308),('11-8','Estados d⁵ con distorsión débil y fuerte','espín ficticio',309)]
for sec in list(body):
 text=re.sub(r'⟪(\d+)⟫',lambda m:result['output'][int(m[1])],body[sec])
 soup=BeautifulSoup(text,'html.parser')
 for i,(s,label,term,page) in enumerate(examples):
  if s!=sec:continue
  elem=next((el for el in soup.find_all(['p','h3','figure','section']) if term.casefold() in el.get_text(' ',strip=True).casefold()),None)
  if elem is None:
   nums={'Ti³⁺ y V³⁺':None,'Complejo nitrosilo de hierro':None,'Iones 3d⁴':None,'3d² tetraédrico con distorsión':None,'Fe³⁺ en SrTiO₃':21,'Mn²⁺ en MgO':22}
   if nums.get(label):elem=soup.find(id='fig-11-'+str(nums[label]))
  if elem is None: 
   elem=soup.find(['p','h3','section'])
   print('Revisar ancla de ejemplo',label)
  ident='ejemplo-'+str(i+1);mark=soup.new_tag('span',id=ident);elem.insert_before(mark)
  add('Ejemplo',label,ident,'',page,sec)
 body[sec]=str(soup)
add('Figura','Fig. 11-25','fig-11-25','Ion d¹ en campo octaédrico con distorsión trigonal.',311,'problemas')
for n in range(1,14):
 add('Problema',f'Problema 11-{n}',f'problema-11-{n}','',310 if n<=4 else 311 if n<=9 else '311–312' if n==10 else 312,'problemas')
add('Tabla sin numerar','Campos de resonancia de Cu³⁺','datos-11-10','Ocho posiciones experimentales a 9.042 GHz.',312,'problemas')
for sec,(name,a,b) in sections.items():
 add('Sección',name,'lectura' if sec!='problemas' else '','',f'{a}–{b}',sec)
pdf='../capitulos_pdf/11_Capitulo_11_Transition_Metal_Ions_I.pdf'
def booklink(pg):return pdf+'#page='+str(int(str(pg).split('–')[0])-257)
def href(item):return '#'+item[2]+('/'+item[3] if item[3] else '')
def group(k):return [x for x in items if x[2]==k]
def table(rows):
 return '<div class="lb-table-scroll"><table><thead><tr><th>Elemento</th><th>Contenido</th><th>Original · pág.</th></tr></thead><tbody>'+''.join('<tr><td><a href="'+href(it)+'">'+html.escape(it[1])+'</a></td><td>'+html.escape(it[4] or it[0])+'</td><td><a href="'+booklink(it[5])+'" target="_blank">'+str(it[5])+'</a></td></tr>' for it in rows)+'</tbody></table></div>'
def mdstr(s):return str(s).replace('|','∣').replace('\n',' ')
md=['# Matriz de cobertura · Capítulo 11','','Wertz y Bolton · páginas 258–312 del libro. La numeración de página del PDF del capítulo comienza en 1. Las filas con un intervalo remiten al apartado completo.','','[Abrir matriz en el aula](../index.html#cobertura)','']
for sec in sections:
 md+=['## '+sec+' · '+sections[sec][0],'','| Elemento | Ubicación en el aula | Original · página |','|---|---|---|']
 for it in group(sec):md.append(f'| {mdstr(it[0])} | [{mdstr(it[1])}](../index.html{href(it)}) {mdstr(it[4])} | [{it[5]}](../{booklink(it[5])}) |')
 md.append('')
(HERE/'cobertura.md').write_text('\n'.join(md)+'\n',encoding='utf8')
maphtml='<div class="lb-map"><p>Despliega una sección para consultar sus ecuaciones, figuras, tablas, ejemplos, notas y referencias. El enlace de la última columna abre el original en la página indicada.</p>'+''.join('<details><summary>'+html.escape(sec+' · '+name[0] if sec!='inicio' else name[0])+f' · pp. {name[1]}–{name[2]}</summary>'+table(group(sec))+'</details>' for sec,name in sections.items())+'</div>'
cotejo={
 '11-1':'La tabla 11-1 del original recoge S, L, J, degeneración, término y ejemplos. Las constantes de acoplamiento espín-órbita del ion libre se encuentran en la tabla 11-4.',
 '11-2':'La ecuación (11-3) conserva el signo impreso. Con la convención p = −iℏ∇ se escribe Lz = −iℏ(x∂y − y∂x). El resultado de (11-4), esperanza orbital nula para un singlete orbital real, se mantiene con ambas convenciones.',
 '11-3':'El encabezado de 11-3 aparece en la página 263. La tabla 11-2 ocupa las dos páginas siguientes y se consulta en la lectura de 11-2.',
 '11-4':'La séptima fila de la tabla 11-3 imprime 35z² en un polinomio de cuarto grado. El término homogéneo de grado cuatro compatible con el operador de Stevens es 35z⁴.',
 '11-5':'La tabla 11-4 conserva la entrada impresa del campo rómbico para d⁸. El término orbital F tiene siete componentes en total. Para interpretar las multiplicidades conviene distinguir las filas de degeneración orbital y las de espín.'}
for sec,article in body.items():
 a,b=sections[sec][1:];idx=[it for it in group(sec) if it[0] in ('Ecuación','Figura','Tabla','Ejemplo')]
 note=cotejo.get(sec)
 body[sec]='<div class="lb-readtools"><a href="'+booklink(a)+'" target="_blank">Original · pp. '+str(a)+'–'+str(b)+'</a><button type="button" class="lb-ampliar" aria-pressed="false">Ampliar lectura</button></div>'+('<details class="lb-index"><summary>Localizar en esta sección</summary><div class="lb-indexlinks">'+''.join('<a href="'+href(it)+'">'+html.escape(it[1])+'</a>' for it in idx)+'</div></details>' if idx else '')+('<aside class="lb-cotejo"><strong>Nota de cotejo.</strong> '+note+'</aside>' if note else '')+'<article class="lb-article">'+article+'</article>'
code='"use strict";\\n'.replace('\\n','\n')+'(() => {\\n'.replace('\\n','\n')+'const paginas = '+json.dumps(body|{'cobertura':maphtml},ensure_ascii=False)+';\n'+'''
window.lectura11 = (el, section) => {
  if (section === 'problemas') { window.problemas11(el); return; }
  el.classList.add('lectura-wb');
  el.innerHTML = paginas[section] || '';
  const size = el.querySelector('.lb-ampliar');
  if(size) size.onclick = () => {
    const active = el.classList.toggle('pr-amplia');
    size.setAttribute('aria-pressed',String(active));
    size.textContent = active ? 'Tamaño inicial' : 'Ampliar lectura';
  };
};
})();'''
(HERE/'lectura.js').write_text(code,encoding='utf8')
print('Generación completa:',len(items),'ubicaciones;',len(maths),'fórmulas distintas.')
