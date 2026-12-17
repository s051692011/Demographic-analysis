// Compile the original Vue SFCs into a classic-script bundle for direct file:// preview.
// Run inside source/ after npm install: node build-population.cjs
const fs = require('node:fs'), path = require('node:path');
const {parse,compileScript} = require('@vue/compiler-sfc');
const babel = require('@babel/parser');
const base=path.join(__dirname,'population');
const names=['constants.js','ComicBarPanel.vue','PopulationBars.vue','PopulationFlow.vue','PopulationComic.vue'];
const modules=[];
for(const file of names){
 const source=fs.readFileSync(path.join(base,file),'utf8');
 const code=file.endsWith('.vue')?compileScript(parse(source,{filename:file}).descriptor,{id:file,inlineTemplate:true,isProd:true}).content:source;
 const ast=babel.parse(code,{sourceType:'module'});const edits=[];const exp=[];
 for(const n of ast.program.body){
  if(n.type==='ImportDeclaration'){
   const s=n.source.value;let value=s==='vue'?'window.Vue':s==='d3'?'window.d3':s==='./population.json'?'populationData':s.endsWith('.css')?'null':`modules[${JSON.stringify(s.replace(/^\.\//,'').replace(/^constants$/,'constants.js'))}]`;
   const lines=n.specifiers.map(sp=>{if(sp.type==='ImportNamespaceSpecifier')return `const ${sp.local.name} = ${value};`;if(sp.type==='ImportDefaultSpecifier')return `const ${sp.local.name} = ${value}${s.endsWith('.vue')?'.default':''};`;return `const ${sp.local.name} = ${value}.${sp.imported.name};`;});
   edits.push([n.start,n.end,lines.join('\n')]);
  }else if(n.type==='ExportDefaultDeclaration'){
   edits.push([n.start,n.declaration.start,'exports.default = ']);
  }else if(n.type==='ExportNamedDeclaration' && n.declaration){
   edits.push([n.start,n.declaration.start,'']);for(const d of n.declaration.declarations||[])exp.push(d.id.name);
  }
 }
 let transformed=code;for(const [a,b,c] of edits.sort((x,y)=>y[0]-x[0]))transformed=transformed.slice(0,a)+c+transformed.slice(b);
 modules.push(`modules[${JSON.stringify(file)}] = (() => { const exports = {};\n${transformed}\n${exp.map(x=>`exports.${x} = ${x};`).join('\n')}\nreturn exports; })();`);
}
const result=`/* Generated from original Vue components; see source/build-population.cjs. */\n(() => {\nconst populationData = ${fs.readFileSync(path.join(base,'population.json'),'utf8')};\nconst modules = {};\n${modules.join('\n')}\nwindow.populationComponents = { bars: modules['PopulationBars.vue'].default, flow: modules['PopulationFlow.vue'].default, comic: modules['PopulationComic.vue'].default };\n})();\n`;
fs.writeFileSync(path.join(__dirname,'../assets/population.bundle.js'),result);
fs.copyFileSync(path.join(base,'population.css'),path.join(__dirname,'../assets/population.css'));
