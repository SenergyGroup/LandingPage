// Private local QA fixture; never write runtime harnesses into public/.
import fs from 'node:fs';
import path from 'node:path';
import {demoCatalog,renderProductDemo} from '../stream-setup-demos.mjs';
const out=path.resolve('.preview','product-demo-tests');fs.mkdirSync(out,{recursive:true});
let frames='';
for(const family of demoCatalog)for(const [part,size]of Object.entries(family.parts)){
  const name=`${family.id}-${part}`;
  fs.writeFileSync(path.join(out,`${name}.html`),renderProductDemo(family.id,part));
  frames+=`<section><h2>${name}</h2><iframe id="${name}" title="${name}" sandbox="allow-scripts" src="${name}.html" width="${size.width}" height="${size.height}"></iframe></section>`;
}
fs.writeFileSync(path.join(out,'index.html'),`<!doctype html><meta charset="utf-8"><style>body{background:#1d3349;color:white;font:16px Arial}section{display:inline-block;vertical-align:top;margin:16px}iframe{border:1px solid #718fa8;background:transparent}</style>${frames}`);
console.log('Prepared private product demo browser fixture.');
