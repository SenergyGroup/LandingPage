// Diagnostic files only. Never expose these local calibration files as downloads.
import fs from 'node:fs';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {exportCollection} from '../stream-setup-export.mjs';
const root=fileURLToPath(new URL('../',import.meta.url));
const out=path.join(root,'.preview','relocated');fs.mkdirSync(out,{recursive:true});
// Reuse the parent project's Pillow-equipped Python; no package installation.
const python=path.resolve(root,'..','.venv','Scripts','python.exe');
execFileSync(python,[path.join(root,'scripts','create-crop-card.py'),path.join(out,'crop-640x480.png')]);
for(const [key,options]of Object.entries({neutral:{},sidebar:{preset:'sidebar',camera:'right'},chatting:{preset:'chatting'},off:{camera:'off',chat:false,alerts:false,goal:false,frame:false}})){
  const collection=exportCollection(options);collection.name=`Senergy QA ${key}`;
  fs.writeFileSync(path.join(out,`${key}.json`),JSON.stringify(collection,null,2));
}
// Exact final sample copied to a second folder, without any assets alongside it.
fs.copyFileSync(path.join(root,'docs','stream-setup','senergy-gameplay.json'),path.join(out,'senergy-gameplay.json'));
const crop=exportCollection();crop.name='Senergy QA crop 4x3';
const camera=crop.sources.find(s=>s.id==='dshow_input');camera.id='image_source';camera.versioned_id='image_source';camera.settings={file:path.join(out,'crop-640x480.png').replaceAll('\\','/')};
fs.writeFileSync(path.join(out,'crop.json'),JSON.stringify(crop,null,2));
console.log('Prepared isolated neutral, sidebar, chatting, off and crop diagnostics.');
