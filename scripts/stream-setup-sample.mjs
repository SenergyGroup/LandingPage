import fs from 'node:fs';
import {exportCollection} from '../stream-setup-export.mjs';
import {layout} from '../public/stream-setup/layout.mjs';
const destination=new URL('../docs/stream-setup/',import.meta.url);
fs.mkdirSync(destination,{recursive:true});
fs.writeFileSync(new URL('senergy-gameplay.json',destination),JSON.stringify(exportCollection(),null,2));
fs.writeFileSync(new URL('gameplay-layout.json',destination),JSON.stringify(layout(),null,2));
console.log('Wrote neutral gameplay sample and shared layout specification.');
