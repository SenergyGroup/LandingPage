// Build-time only. Compile owned products into self-contained, offline sample previews.
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {demoCatalog} from '../stream-setup-demos.mjs';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../..');

const scriptSafe=s=>String(s).replace(/<\/script/gi,'<\\/script');
const json=s=>JSON.stringify(s).replaceAll('<','\\u003c');
const stripRemoteMarkup=s=>s.replace(/<script\b[^>]*src\s*=[^>]*>[\s\S]*?<\/script\s*>/gi,'').replace(/<link\b[^>]*href\s*=[^>]*>/gi,'');
const replaceTokens=(text,data)=>text.replace(/\{([a-zA-Z][a-zA-Z0-9_]*)\}/g,(all,key)=>Object.hasOwn(data,key)?String(data[key]):all);

// Freeze native product timeouts as well as CSS animations. The demo controller
// uses the captured timers, so postMessage controls continue to work while paused.
const clockScript=String.raw`
(() => {
  const nativeSet=window.setTimeout.bind(window),nativeClear=window.clearTimeout.bind(window);
  const timers=new Map();let serial=0,paused=false;
  const realNow=performance.now.bind(performance),realDate=Date.now.bind(Date);let pausedAt=0,pausedTime=0;
  const offset=()=>pausedTime+(paused?realNow()-pausedAt:0);
  Date.now=()=>realDate()-offset();
  Object.defineProperty(performance,'now',{value:()=>realNow()-offset()});
  function schedule(timer){timer.due=performance.now()+timer.remaining;timer.native=nativeSet(()=>{
    if(!timers.has(timer.id))return;
    if(!timer.interval)timers.delete(timer.id);
    try{if(typeof timer.fn==='function')timer.fn(...timer.args);}finally{
      if(timer.interval&&timers.has(timer.id)){timer.remaining=timer.delay;if(!paused)schedule(timer);}
    }
  },timer.remaining);}
  function add(fn,delay,args,interval){const timer={id:++serial,fn,delay:Math.max(1,Number(delay)||0),remaining:Math.max(1,Number(delay)||0),args,interval};timers.set(timer.id,timer);if(!paused)schedule(timer);return timer.id;}
  window.setTimeout=(fn,delay,...args)=>add(fn,delay,args,false);
  window.setInterval=(fn,delay,...args)=>add(fn,delay,args,true);
  window.clearTimeout=window.clearInterval=id=>{const timer=timers.get(id);if(timer){nativeClear(timer.native);timers.delete(id);}};
  window.__senergyClock={
    later:nativeSet,cancel:nativeClear,
    clearPending(){timers.forEach(timer=>nativeClear(timer.native));timers.clear();},
    pause(){if(paused)return;pausedAt=realNow();paused=true;timers.forEach(timer=>{nativeClear(timer.native);timer.remaining=Math.max(1,timer.due-performance.now());});document.documentElement.dataset.paused='true';document.getAnimations().forEach(a=>a.pause());},
    resume(){if(!paused)return;pausedTime+=realNow()-pausedAt;paused=false;document.documentElement.dataset.paused='false';timers.forEach(schedule);document.getAnimations().forEach(a=>a.play());}
  };
  // Offline harness: account APIs and font loaders never contact a service.
  window.WebFont={load(){}};
  window.fetch=async()=>({ok:true,status:200,json:async()=>({}),text:async()=>''});
  window.SE_API={store:{get:async()=>null,set:async()=>null}};
})();`;

function controllerScript(partName,fieldData){return `
(() => {
  const fields=${json(fieldData)},part=${json(partName)},clock=window.__senergyClock;
  let playing=false,tick=null,settle=null,counter=0,chatIndex=0;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const lines=[['PixelPal','hey everyone!'],['CozyCrew','this layout feels so good'],['NightOwl','one more round?'],['ByteBuddy','one more is always the plan'],['RetroFan','just got here — hi chat!'],['PixelPal','welcome in, we saved you a seat'],['CozyCrew','that was such a close finish'],['NightOwl','I brought snacks for the whole chat'],['ByteBuddy','the corner camera is perfect here'],['RetroFan','ggs! ✨']];
  function dispatch(listener,event){window.dispatchEvent(new CustomEvent('onEventReceived',{detail:{listener,event}}));}
  function init(){
    if(typeof window.loadFontsViaLink==='function')window.loadFontsViaLink=()=>{};
    window.dispatchEvent(new CustomEvent('onWidgetLoad',{detail:{fieldData:fields,channel:{username:'senergy_demo',id:'local-demo',providerId:'local-demo'},session:{data:{'follower-total':{count:42},'subscriber-total':{count:42}}}}}));
  }
  function chat(){const [who,text]=lines[chatIndex++%lines.length];dispatch('message',{data:{displayName:who,nick:who,userId:'demo-'+who,msgId:'canvas-'+(++counter),text,sanitized:'',badges:[],emotes:[]}});}
  function alert(){dispatch(counter%3===2?'subscriber-latest':'follower-latest',{name:lines[counter%lines.length][0],displayName:lines[counter%lines.length][0],activityId:'canvas-alert-'+(++counter),amount:1});}
  function goal(){if(typeof window.goalCurrent==='number'&&window.goalCurrent>=50)init();dispatch('follower-latest',{name:lines[counter%lines.length][0],displayName:lines[counter%lines.length][0],activityId:'canvas-goal-'+(++counter)});}
  function freeze(){
    // Offscreen iframes can defer their first paint. Settle entry animations so
    // a paused style picker never presents an apparently empty chat/window.
    document.getAnimations().forEach(animation=>{const name=animation.animationName||'';if(name&&!/out|blink|cursor/i.test(name)&&Number.isFinite(animation.effect?.getComputedTiming().endTime)){try{animation.finish();}catch{}}});
    clock.pause();
  }
  function pause(){playing=false;clock.cancel(tick);clock.cancel(settle);tick=null;freeze();}
  function step(){if(part==='chat')chat();else if(part==='alerts')alert();else if(part==='goal')goal();}
  function queue(){clock.cancel(tick);if(!playing)return;tick=clock.later(()=>{if(!playing)return;step();queue();},part==='alerts'?6800:part==='goal'?2600:2100);}
  function play(){playing=true;clock.cancel(settle);clock.resume();queue();}
  function one(action){clock.cancel(settle);clock.resume();if(action==='chat'&&part==='chat')chat();if(action==='alert'&&part==='alerts'){
    // A paused seed card must not hold new test events behind its frozen timer.
    clock.clearPending();if(typeof window.resetAlerts==='function')window.resetAlerts();else{window.alertQueue=[];window.isShowing=false;const stage=document.querySelector('.alert-stage');if(stage)stage.replaceChildren();}alert();
  }if(action==='goal'&&part==='goal')goal();if(!playing)settle=clock.later(freeze,reduced.matches?80:650);}
  window.addEventListener('message',event=>{
    if(event.source!==parent||event.data?.type!=='senergy-demo')return;
    const action=event.data.action;
    if(action==='play')play();else if(action==='pause')pause();else if(action==='reset')location.reload();else if(['chat','alert','goal'].includes(action))one(action);
  });
  reduced.addEventListener('change',pause);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();});
  init();
  if(part==='chat')for(let i=0;i<9;i++)chat();
  else if(part==='alerts')alert();
  settle=clock.later(()=>{if(!playing)freeze();document.documentElement.dataset.demoReady='true';parent.postMessage({type:'senergy-demo-ready'},'*');},650);
})();
`;}

export function renderProductDemo(style,partName){
  const family=demoCatalog.find(item=>item.id===style),definition=family&&Object.hasOwn(family.parts,partName)?family.parts[partName]:null;
  if(!definition)return null;
  if(partName==='music'||partName==='music-library')return renderMusicDemo(partName==='music-library'?'library':'compact');
  const sourceDir=path.join(root,'widgets',definition.slug,'streamelements');
  const required=['html.txt','css.txt','js.txt','data.txt'];
  if(!required.every(file=>fs.existsSync(path.join(sourceDir,file))))return null;
  const read=file=>fs.readFileSync(path.join(sourceDir,file),'utf8');
  const fields={...JSON.parse(read('data.txt')),enable7tv:'off',enableBttv:'off',enableFfz:'off',pronouns:'off',autoFade:'off',soundEnabled:'off',showClock:'off',showSheen:'off',fontName:style==='irc'?'IBM Plex Mono':'',followSoundUrl:'',subSoundUrl:'',tipSoundUrl:'',cheerSoundUrl:'',raidSoundUrl:''};
  if(partName==='chat')Object.assign(fields,{msgLimit:'on',msgLimitAmount:18,fontSize:18,namesSize:18,alertsEnabled:'off',windowTitle:style==='messenger'?'RetroStreamer - Instant Message':'Chat.exe',warningName:'RetroStreamer',uiScale:1});
  if(partName==='alerts')Object.assign(fields,{fontSize:18,holdSeconds:4.2,gapSeconds:.5,maxQueue:3,uiScale:1});
  if(partName==='goal')Object.assign(fields,{goalTarget:50,startCount:42,useSession:'off'});
  if(partName==='frame'&&style!=='mp3')Object.assign(fields,{windowTitle:style==='irc'?'#stream · now playing':'Live.exe',statusText:'Live preview',showClock:'off'});
  const html=stripRemoteMarkup(replaceTokens(read('html.txt'),fields));
  const css=replaceTokens(read('css.txt'),fields).replace(/@import\s+(?:url\([^;]+\)|['"][^'"]+['"])[^;]*;/gi,'');
  const js=read('js.txt');
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data:; font-src data:; media-src 'none'; connect-src 'none'; base-uri 'none'; form-action 'none'"><title>${family.name} ${partName} · sample preview</title><style>html,body{margin:0;padding:0;width:100%;height:100%;background:transparent;overflow:hidden}${css}</style><style>html[data-paused=true] *,html[data-paused=true] *::before,html[data-paused=true] *::after{animation-play-state:paused!important}@media(prefers-reduced-motion:reduce){*,*::before,*::after{animation-duration:0.001ms!important;animation-iteration-count:1!important;transition-duration:0.001ms!important}}</style><script>${scriptSafe(clockScript)}</script></head><body>${html}<script>${scriptSafe(js)}</script><script>${scriptSafe(controllerScript(partName,fields))}</script></body></html>`;
}

function renderMusicDemo(view){
  const dir=path.join(root,'prototypes/2026-11-21-widget-project/work/mp3-music/app/web');
  const read=file=>fs.readFileSync(path.join(dir,file),'utf8');
  const embedded=text=>text.replaceAll('demo-cover.svg','data:image/svg+xml;base64,'+Buffer.from(read('demo-cover.svg')).toString('base64')).replaceAll('mark.svg','data:image/svg+xml;base64,'+Buffer.from(read('mark.svg')).toString('base64'));
  const body=embedded(stripRemoteMarkup(read('music.html').match(/<body[^>]*>([\s\S]*?)<\/body>/i)[1]));
  const runtime=embedded(read('music.js'));
  const controller=`(() => {
    const clock=window.__senergyClock,api=window.limeLinkPreview,reduced=matchMedia('(prefers-reduced-motion: reduce)');
    const tracks=[['Midnight Downloads','Senergy Radio',224],['After Hours / Side B','The Bedroom Sessions',196],['One More Track Before We Go','Dialup Dreams',251],['All Our Friends Are Online','Local Disk',213]];
    let index=0,position=67,playing=false,timer=null;
    document.body.classList.toggle('compact',${json(view==='compact')});
    function render(){const [title,artist,duration]=tracks[index];api.render({player:{id:'demo-'+index,title,artist,duration,position,state:playing?'playing':'paused',album:'Shared Sessions',service:'Sample library',cover:${json('data:image/svg+xml;base64,'+Buffer.from(read('demo-cover.svg')).toString('base64'))},canPlay:true,canPrevious:true,canNext:true,canSeek:true,rating:5},history:tracks.map(([title,artist,duration],i)=>({id:'demo-'+i,title,artist,duration,rating:[5,4,5,3][i]}))});}
    function pause(){playing=false;clock.cancel(timer);render();clock.pause();}
    function queue(){clock.cancel(timer);if(!playing)return;timer=clock.later(()=>{position+=1;if(position>=tracks[index][2]){index=(index+1)%tracks.length;position=0;}render();queue();},1000);}
    window.addEventListener('message',event=>{if(event.source!==parent||event.data?.type!=='senergy-demo')return;const action=event.data.action;if(action==='play'){playing=true;clock.resume();render();queue();}else if(action==='pause')pause();else if(action==='music'){index=(index+1)%tracks.length;position=23;render();}else if(action==='reset')location.reload();});
    reduced.addEventListener('change',pause);document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();});
    pause();document.documentElement.dataset.demoReady='true';parent.postMessage({type:'senergy-demo-ready'},'*');
  })();`;
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data:; font-src data:; media-src 'none'; connect-src 'none'; base-uri 'none'; form-action 'none'"><title>LimeLink music player preview</title><style>${read('music.css')}html,body{width:100%;height:100%;overflow:hidden}html[data-paused=true] *,html[data-paused=true] *::before{animation-play-state:paused!important;transition:none!important}</style><script>${scriptSafe(clockScript)}window.LIMELINK_DEMO=true;</script></head><body>${body}<script>${scriptSafe(runtime)}</script><script>${scriptSafe(controller)}</script></body></html>`;
}
