"""Construye el lector de Wertz y Bolton a partir de la traducción TeX del proyecto.
Requiere Python, Node y KaTeX durante la regeneración. La web generada funciona sin ellos.
Uso: python generar_lectura.py [ruta-a-katex.min.js]
"""
from pathlib import Path
import collections, re, html, sys, json, subprocess, os, unicodedata
HERE=Path(__file__).resolve().parent
ROOT=HERE.parents[1]
source=next(ROOT.glob('11*ES.tex')).read_text(encoding='utf8')
source=source[source.index('Los iones de metales de transición, tierras raras'):source.index(r'\section*{PROBLEMAS}')]
source=re.sub(r'(?<!\\)%[^\n]*','',source)
sections={'inicio':('Introducción',258,259),'11-1':('Iones gaseosos',259,261),'11-2':('Degeneración orbital',261,265),'11-3':('Potencial cristalino',265,267),'11-4':('Operadores del campo',267,269),'11-5':('Estados P, D y F',269,277),'11-6':('Hamiltoniano de espín',278,283),'11-7':('Estados fundamentales orbitalmente no degenerados',283,287),'11-7a':('Casos D',287,289),'11-7b':('Casos F',289,303),'11-8':('Iones en estado S',303,310),'problemas':('Problemas',310,312)}
manifest=json.loads((ROOT/'figures_cap11/figures_manifest.json').read_text(encoding='utf8'))
figpages={int(f['id'].split('_')[-1]):f['book_page'] for f in manifest['figures']}
tabpages=[260,264,269,277,283,294]
items=[]
body={}
notes=[]
maths=[]
math_index={}
held=[]
current='inicio'
eqranges=[(2,260),(4,263),(10,266),(18,268),(21,269),(24,270),(25,271),(26,272),(29,273),(30,274),(31,276),(35,278),(39,279),(41,280),(45,281),(49,282),(50,283),(53,287),(54,288),(55,289),(57,290),(59,291),(61,292),(65,295),(67,296),(68,298),(70,301),(71,301),(74,302),(79,303),(80,304),(82,305),(83,309)]
def eqpage(tag):
 n=int(re.match(r'11-(\d+)',tag)[1])
 return next(page for limit,page in eqranges if n<=limit)
def add(kind,label,id,desc='',page=None,section=None):
 sec=section or current
 items.append([kind,label,sec,id,desc,page or f'{sections[sec][1]}–{sections[sec][2]}'])
def grab(s,pos):
 assert s[pos]=='{',s[pos:pos+50]
 lev=1
 for j in range(pos+1,len(s)):
  if s[j] in '{}' and (j==0 or s[j-1]!='\\'):
   lev+=1 if s[j]=='{' else -1
   if lev==0:return s[pos+1:j],j+1
 raise ValueError(s[pos:pos+100])
def cmd(s,pat,func):
 rx=re.compile(pat)
 pos=0
 while (m:=rx.search(s,pos)):
  arg,end=grab(s,m.end()-1);new=func(arg);s=s[:m.start()]+new+s[end:];pos=m.start()+len(new)
 return s
def keep(v):
 key=f'⟬{len(held)}⟭';held.append(v);return key
def mat(s,d=False):
 s=s.strip().replace(r"\sideset{}{'}\sum",r"\mathop{\sum}\nolimits'").replace(r'\nonumber','').replace(r'\footnotemark','')
 s=re.sub(r'\\makebox\[[^\]]+\](?:\[[^\]]*\])?\{\$(.*?)\$\}',r'{\1}',s,flags=re.S)
 s=re.sub(r'\\makebox\[[^\]]+\](?:\[[^\]]*\])?\{(.*?)\}',r'{\1}',s,flags=re.S)
 s=re.sub(r'\\multicolumn\{(\d+)\}\{[^}]*\}\{((?:[^{}]|\{[^{}]*\})*)\}',lambda m:m[2]+(' & '*(int(m[1])-1)),s)
 s=re.sub(r'\\cline\{[^}]+\}','',s)
 s=s.replace(r'\begin{array}{@{}c@{}}',r'\begin{array}{c}').replace('@{}','')
 s=re.sub(r'\\renewcommand\{\\arraystretch\}\{[^}]+\}','',s)
 s=re.sub(r'\\\\\[[\d.]+(?:pt|em|ex)\]',r'\\\\',s)
 key=(s,d)
 if key not in math_index:math_index[key]=len(maths);maths.append(key)
 return f'⟪{math_index[key]}⟫'
def plaintext(s):
 s=unicodedata.normalize('NFC',s)
 return re.sub(r'\s+',' ',re.sub(r'\\[a-zA-Z]+|[{}$\\]','',s)).strip()
def inline(s):
 s=s.strip()
 def foot(v):
  n=len(notes)+1;ident='nota-'+str(n);notes.append([ident,'']);notes[-1][1]=inline(v)
  prefix=plaintext(v)[:95]
  add('Nota y referencia' if re.search(r'\b(18|19)\d\d\b',v) else 'Nota',f'Nota {n}',ident,prefix)
  return keep(f'<sup class="lb-note-ref"><a href="#{current}/{ident}" aria-label="Nota {n}">[{n}]</a></sup>')
 s=cmd(s,r'\\footnote(?:text)?\{',foot)
 s=re.sub(r'\\footnotemark(?:\[[^\]]*\])?', '',s)
 s=re.sub(r'(?<!\\)\$(.+?)(?<!\\)\$',lambda m:keep(mat(m[1])),s,flags=re.S)
 for command,tag in [('textit','i'),('emph','em'),('textbf','strong'),('textsuperscript','sup'),('textnormal','span')]:
  s=cmd(s,'\\\\'+command+r'\{',lambda x:keep('<'+tag+'>'+inline(x)+'</'+tag+'>'))
 s=re.sub(r'\\ref\{(tab|fig):([\d-]+)\}',r'\2',s)
 s=re.sub(r'\\([\'"~])\{?([a-zA-Z])\}?',lambda m:unicodedata.normalize('NFC',m[2]+{"'":'\u0301','"':'\u0308','~':'\u0303'}[m[1]]),s)
 for a,b in [(r'\&','&'),(r'\%','%'),(r'\quad',' '),(r'\,',' '),(r'\ ',' '),(r'\dag','†'),(r'\ddag','‡'),(r'\P','¶'),(r'\S','§'),('---','—'),('--','–'),("''",'”'),('\x60\x60','“'),('~',' '),(r'\\','\n')]:s=s.replace(a,b)
 s=s.replace('{','').replace('}','')
 return html.escape(s,quote=False).strip()
def expand(text):
 while '⟬' in text:text=re.sub(r'⟬(\d+)⟭',lambda m:held[int(m[1])],text)
 return text
def labelhtml(ids):
 return ''.join(f'<a href="#{current}/eq-{t}">({t})</a>' for t in ids)
def blockeq(m):
 env=m[1];v=m[2];ids=re.findall(r'\\tag\{([^}]+)\}',v)
 for t in ids:add('Ecuación',f'({t})','eq-'+t,'',eqpage(t))
 v=re.sub(r'\\tag\{[^}]+\}','',v)
 if env.startswith('align'):v=r'\begin{aligned}'+v+r'\end{aligned}'
 aliases=''.join(f'<span id="eq-{t}"></span>' for t in ids)
 if ids and ids[0][-1]=='a':aliases+='<span id="eq-'+ids[0][:-1]+'"></span>'
 return '\n\n'+keep(f'<div class="lb-equation">{aliases}<div class="lb-mathscroll" tabindex="0" aria-label="Expresión matemática">{mat(v,True)}</div><div class="lb-eqlabel">{labelhtml(ids)}</div></div>')+'\n\n'
def center(m):
 v=m[1];label=re.search(r'\\label\{(tab|fig):11-(\d+)\}',v)
 cap=''
 if r'\captionof' in v:
  cap=grab(v,re.search(r'\\captionof\{(?:figure|table)\}\{',v).end()-1)[0]
 if label and label[1]=='fig':
  n=int(label[2]);id=f'fig-11-{n}';add('Figura',f'Fig. 11-{n}',id,plaintext(cap)[:140],figpages[n])
  return '\n\n'+keep(f'<figure id="{id}"><a href="../figures_cap11/fig_11_{n}.png" target="_blank" rel="noopener"><img loading="lazy" alt="Figura 11-{n}" src="../figures_cap11/fig_11_{n}.png"></a><figcaption><b>Fig. 11-{n}.</b> {inline(cap)}</figcaption></figure>')+'\n\n'
 if '\\begin{tabular}' not in v:return ''
 pos=v.index('\\begin{tabular}')+len('\\begin{tabular}');_,pos=grab(v,pos)
 end=v.index('\\end{tabular}',pos);data=v[pos:end]
 data=re.sub(r'\\(?:toprule|midrule|bottomrule|hline)\b|\\cmidrule(?:\([^)]*\))?\{\d+-\d+\}','',data)
 rows=[]
 for row in re.split(r'\\\\(?:\[[^\]]+\])?',data):
  if not row.strip():continue
  cells=[]
  for cell in re.split(r'(?<!\\)&',row):
   cell=cell.strip();span=1
   if cell.startswith(r'\multicolumn'):
    align,pos=grab(cell,len(r'\multicolumn'));_,pos=grab(cell,pos);cell,_=grab(cell,pos);span=int(align)
   cells.append(f'<td colspan="{span}">{inline(cell)}</td>')
  rows.append('<tr>'+''.join(cells)+'</tr>')
 tail=v[end+13:]
 tail=re.sub(r'\\(?:end|begin)\{minipage\}(?:\{[^}]+\})?|\\vspace\{[^}]+\}|\\(?:par|raggedright|footnotesize|scriptsize)\b','',tail)
 tail=re.sub(r'^[\s}]+','',tail)
 title='';id=''
 if label:
  n=int(label[2]);id=f'tabla-11-{n}';title=f'<h3>Tabla 11-{n}. {inline(cap)}</h3>';add('Tabla',f'Tabla 11-{n}',id,plaintext(cap),tabpages[n-1],'11-2' if n==2 else current)
 else:
  id='datos-hund' if current=='11-1' else 'datos-coordinacion';title='<h3>'+('Números cuánticos de V³⁺' if current=='11-1' else 'Arreglos de cargas')+'</h3>'
  add('Tabla sin numerar', 'V³⁺ y los números cuánticos' if current=='11-1' else 'Número de cargas y simetría',id,'',259 if current=='11-1' else 265)
 block=f'<section id="{id}">{title}<div tabindex="0" class="lb-table-scroll" aria-label="Tabla desplazable"><table><tbody>'+''.join(rows)+'</tbody></table></div>'+('<p class="lb-note">'+inline(tail)+'</p>' if tail.strip() else '')+'</section>'
 if id=='tabla-11-2':
  global second_table
  second_table=block;return '\n\n'
 return '\n\n'+keep(block)+'\n\n'
def render(text):
 global notes
 notes=[]
 text=cmd(text,r'\\analyticalcard\{',lambda v:'')
 text=re.sub(r'\\begin\{center\}(.*?)\\end\{center\}',center,text,flags=re.S)
 text=re.sub(r'\\begin\{(equation|align\*?)\}(.*?)\\end\{\1\}',blockeq,text,flags=re.S)
 text=re.sub(r'\\\[(.*?)\\\]',lambda m:'\n\n'+keep('<div class="lb-equation"><div class="lb-mathscroll" tabindex="0">'+mat(m[1],True)+'</div></div>')+'\n\n',text,flags=re.S)
 text=re.sub(r'\\renewcommand\{\\arraystretch\}\{[^}]+\}|\\setlength\{[^}]+\}\{[^}]+\}|\\(?:small|medskip|noindent|footnotesize)\b|\\vspace\{[^}]+\}','',text)
 text=re.sub(r'(?m)^\s*[{}]\s*$','\n',text)
 text=text.replace(r'\begin{enumerate}','\n\n').replace(r'\end{enumerate}','\n\n')
 seq=0
 def item(m):
  nonlocal seq
  seq+=1
  return '\n\n'+str(seq)+'. '
 text=re.sub(r'\\item\s+',item,text)
 text=cmd(text,r'\\paragraph\{',lambda v:'\n\n'+keep('<h3>'+inline(v)+'</h3>')+'\n\n')
 paras=[]
 for para in re.split(r'\n\s*\n',text):
  para=para.strip()
  if not para:continue
  if re.fullmatch(r'⟬\d+⟭',para):paras.append(para)
  else:paras.append('<p>'+inline(para)+'</p>')
 if notes:
  paras.append('<h3>Notas y referencias</h3><ol class="lb-note">'+''.join(f'<li id="{id}">{content}</li>' for id,content in notes)+'</ol>')
 return expand('\n'.join(paras))
split=re.split(r'\\(?:sub)?section\*\{(11-\d+[ab]?)\s+\\quad[^\n]*\}',source)
for i in range(0,len(split),2):
 current='inicio' if i==0 else split[i-1];body[current]=render(split[i])
body['11-2']+=expand(second_table)
if __name__=='__main__':
 exec((HERE/'terminar_lectura.py').read_text(encoding='utf8'))

