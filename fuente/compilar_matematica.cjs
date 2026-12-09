/* Conversión fuera de línea. KaTeX solo se necesita para regenerar los archivos. */
const fs = require("fs");
const katex = require(process.argv[2]);
const input = JSON.parse(fs.readFileSync(0,"utf8"));
const failures = [];
const output = input.map(([tex,display],i) => {
  try {
    return katex.renderToString(tex,{output:"mathml",displayMode:display,throwOnError:true,strict:"ignore",macros:{"\\P":"\\text{¶}","\\S":"\\text{§}","\\ddag":"\\ddagger","\\dag":"\\dagger"}}).replace(/^<span class="katex(?:-display)?">/,"").replace(/<\/span>$/,"");
  } catch(e){failures.push([i,tex,String(e)]);return "";}
});
process.stdout.write(JSON.stringify({output,failures}));
