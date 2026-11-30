// Run from this website checkout when the approved local product sources change.
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {demoCatalog} from '../stream-setup-demos.mjs';
import {renderProductDemo} from './stream-setup-demo-source.mjs';
const directory=new URL('../assets/stream-setup-demos/',import.meta.url);
fs.mkdirSync(directory,{recursive:true});
const files=[];
for(const family of demoCatalog)for(const part of Object.keys(family.parts)){
  const html=renderProductDemo(family.id,part)?.replace(/\r\n/g,'\n');
  if(!html)throw new Error('Missing approved preview: '+family.id+'/'+part);
  const name=family.id+'--'+part+'.html';
  fs.writeFileSync(new URL(name,directory),html);
  files.push({name,sha256:createHash('sha256').update(html).digest('hex'),bytes:Buffer.byteLength(html)});
}
fs.writeFileSync(new URL('manifest.json',directory),JSON.stringify({version:1,files},null,2)+'\n');
console.log('Packaged '+files.length+' offline previews ('+files.reduce((n,f)=>n+f.bytes,0)+' bytes).');
