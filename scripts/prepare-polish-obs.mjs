import fs from 'node:fs';
import {exportCollection} from '../stream-setup-export.mjs';
const dir=new URL('../docs/stream-setup/reviews/',import.meta.url);
for(const [file,options]of Object.entries({sharing:{preset:'sharing',variant:'creative'},guests:{preset:'guests',variant:'panel'},breaks:{preset:'breaks',variant:'brb',message:"Welcome in! Grab a drink and say hello in chat. We'll be live in just a few minutes!"}}))fs.writeFileSync(new URL('polish-'+file+'-export.json',dir),JSON.stringify(exportCollection(options),null,2));
