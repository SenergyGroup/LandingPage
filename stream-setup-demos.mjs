// Fixed, self-contained sample previews. Production never reads the product workspace.
import fs from 'node:fs';
import {fileURLToPath} from 'node:url';

const part=(slug,width,height,note)=>({slug,width,height,aspect:width/height,note});
const messengerParts={
  chat:part('sku-legacy-17-retro-messenger',392,652,'Native responsive chat. Changing the viewport reflows messages; no image stretching.'),
  alerts:part('sku-mk-01-alert-popups',440,160,'Native popup keeps its own compact size inside a transparent browser viewport.'),
  goal:part('sku-mk-05-goal-bars',680,144,'Native file-transfer goal; a compact centered panel, with transparent margins.'),
  frame:part('sku-mk-07-game-frame',960,540,'Native transparent frame follows the viewport; chrome retains its own proportions.')
};
export const demoCatalog=[
  {id:'messenger',name:'Retro Messenger',description:'Buddy-list chat, sign-on popups and file-transfer goals.',productId:'sku-mk-kit-full',parts:messengerParts},
  {id:'win95',name:'Windows 95',description:'Square-friendly Chat.exe with classic gray window chrome.',productId:'sku-w95-kit-full',parts:{...messengerParts,chat:part('sku-legacy-01-windows95',480,480,'Square starting viewport. Native rows wrap as the window changes; height changes how many messages fit.')},note:'The existing Win95 kit shares its alerts, goal and game frame with the Messenger kit.'},
  {id:'xp',name:'Windows XP',description:'Luna-blue chat, notification balloons and green copy progress.',productId:'sku-xp-kit-full',parts:{
    chat:part('sku-legacy-02-windowsxp',480,480,'Square starting viewport. Real Luna chat chrome and native message wrapping.'),
    alerts:part('sku-xp-01-alert-popups',480,180,'Actual XP notification popup, parked at the edge of its transparent viewport.'),
    goal:part('sku-xp-05-goal-bars',680,180,'Native XP file-copy panel with incremental progress animation.'),
    frame:part('sku-xp-07-game-frame',960,540,'Actual Luna frame; resize changes the transparent interior, not a stretched image.')
  }},
  {id:'irc',name:'IRC Minimal',description:'Monospace chat, terminal notices and a file-transfer counter.',productId:'sku-06-irc-minimal',parts:{
    chat:part('sku-06-irc-minimal',500,600,'Native IRC chat reflows at the chosen viewport, using its bundled IBM Plex Mono font.'),
    alerts:part('sku-irc-01-alert-popups',560,170,'Actual terminal notice popup. The viewport includes transparent breathing room.'),
    goal:part('sku-irc-05-goal-bars',680,160,'Native transfers panel and counter, using the original IRC typography.'),
    frame:part('sku-irc-07-game-frame',960,540,'Native terminal frame follows the viewport with a transparent content area.')
  },note:'Chat is linked to its existing listing. Matching IRC components are shown separately; they are not included with the chat listing.'},
  {id:'mp3',name:'Retro MP3',description:'Download-list chat, lime progress bars and the LimeLink music player.',productId:'sku-mp3-kit-full',parts:{
    chat:part('sku-mp3-xp-chat',600,480,'Original MP3 kit chat with its Luna title bar and download rows.'),
    alerts:part('sku-mp3-01-alert-popups',560,260,'Original MP3 download notification.'),
    goal:part('sku-mp3-05-goal-bars',680,180,'Original MP3 download progress goal.'),
    frame:part('sku-mp3-07-game-frame',960,540,'Original MP3 now-playing frame.'),
    music:part('sku-limelink-music',600,270,'LimeLink compact player. Connect your own Windows helper after export.'),
    'music-library':part('sku-limelink-music',800,650,'LimeLink full library. Use the full player URL from your Windows helper after export.')
  },note:'LimeLink runs through your own Windows music helper.'}
];

const scenePrefixes={messenger:'mk',win95:'mk',xp:'xp',irc:'irc',mp3:'mp3'};
for(const family of demoCatalog)for(const [key,suffix]of Object.entries({starting:'02-starting-soon',brb:'03-brb-scene',ending:'04-ending-scene'})){
  family.parts[key]=part(`sku-${scenePrefixes[family.id]}-${suffix}`,1920,1080,'Original full-canvas kit scene. Paste your installed scene URL into OBS.');
}

// Conservative minimum native viewports, checked with the real product DOM.
// These keep product chrome intact; smaller scene boxes should scale the native
// viewport proportionally instead of cropping its header, controls or footer.
const minimumViewports={
  messenger:{chat:[320,240],alerts:[440,160],goal:[400,144],frame:[320,180]},
  win95:{chat:[320,240],alerts:[440,160],goal:[400,144],frame:[320,180]},
  xp:{chat:[320,260],alerts:[480,260],goal:[480,180],frame:[400,225]},
  irc:{chat:[320,240],alerts:[560,220],goal:[480,180],frame:[480,270]},
  mp3:{chat:[480,320],alerts:[560,260],goal:[480,180],frame:[480,270],music:[600,270],'music-library':[800,650]}
};
for(const family of demoCatalog)for(const [key,definition]of Object.entries(family.parts)){
  [definition.minWidth,definition.minHeight]=minimumViewports[family.id][key]||[1920,1080];
  definition.width=Math.max(definition.width,definition.minWidth);
  definition.height=Math.max(definition.height,definition.minHeight);
  definition.aspect=definition.width/definition.height;
}

const cache=new Map();
export function renderProductDemo(style,partName){
  const family=demoCatalog.find(item=>item.id===style);
  if(!family||!Object.hasOwn(family.parts,partName))return null;
  const key=style+'--'+partName;
  if(!cache.has(key))cache.set(key,fs.readFileSync(fileURLToPath(new URL('./assets/stream-setup-demos/'+key+'.html',import.meta.url)),'utf8'));
  return cache.get(key);
}
