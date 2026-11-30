// The only geometry model. All numbers are pixels on a 1920 x 1080 canvas.
export const CANVAS = Object.freeze({width:1920,height:1080});
export const PRESETS = Object.freeze({
  gameplay: {name:'Gameplay Focus', description:'Let the game take the stage.'},
  sidebar: {name:'Camera + Chat Sidebar', description:'A little room for your regulars.'},
  chatting: {name:'Just Chatting', description:'You and your community, front and center.'},
  sharing: {name:'Share & Create',description:'Present a window, react, teach or make something.'},
  guests: {name:'Guests & Interviews',description:'Make room for another voice.'},
  breaks: {name:'Stream Breaks',description:'A proper welcome, pause and sign-off.'}
});
export const VARIANTS = Object.freeze({
  gameplay:[{id:'classic',name:'Classic corners',description:'A small camera and tall chat for relaxed gameplay.'},{id:'square',name:'Compact conversation',description:'A square chat leaves more of the game in view.'},{id:'top',name:'Clear lower HUD',description:'Keep the lower HUD clear. Chat and goal start hidden.',defaults:{chat:false,goal:false}},{id:'minimal',name:'Camera only',description:'For competitive games: more game, fewer distractions.',defaults:{chat:false,goal:false,frame:false}},{id:'nocam',name:'Game only',description:'An unobstructed game for walkthroughs and no-camera streams.',defaults:{camera:'off',chat:false,alerts:false,goal:false,frame:false}},{id:'retro',name:'Retro 4:3',description:'Keep the whole retro game. Put camera and chat in the spare space.'}],
  sidebar:[{id:'classic',name:'Balanced sidebar',description:'Game on one side; you and chat on the other.'},{id:'square',name:'Square chat stack',description:'Room for a square widget and a wider camera.'},{id:'wide',name:'Community column',description:'A wider column for expressive chat designs.'},{id:'bottom',name:'Bottom companion bar',description:'Keep the game above a camera, chat and goal strip.'}],
  chatting:[{id:'classic',name:'Conversation stage',description:'A large camera with a dedicated chat column.'},{id:'square',name:'Side by side',description:'Give a square chat space beside your camera.'},{id:'full',name:'Camera takes over',description:'Full-canvas camera with overlays in the corners.'},{id:'portrait',name:'Portrait + community',description:'A portrait camera and spacious chat for a conversation-first stream.'}],
  sharing:[{id:'classic',name:'Screen + presenter',description:'Tutorials and demos: a large shared window with a small presenter.'},{id:'reaction',name:'Reaction split',description:'Content and your reaction share the stage.'},{id:'creative',name:'Creative desk',description:'A spacious art or coding window with a dedicated community column.'},{id:'focus',name:'Focus session',description:'Share your work with a quiet camera and minimal interruptions.',defaults:{chat:false,alerts:false}}],
  guests:[{id:'classic',name:'Two-person conversation',description:'Equal space for a host and one remote guest.'},{id:'panel',name:'Three-person panel',description:'A host and two guests, with a shared chat below.'},{id:'presentation',name:'Present together',description:'A shared window above the host and guest.'}],
  breaks:[{id:'starting',name:'Starting soon',description:'Welcome early arrivals with a message and chat.',defaults:{camera:'off',alerts:false,goal:false}},{id:'brb',name:'Be right back',description:'A clear pause screen. Camera and screen capture start hidden.',defaults:{camera:'off',alerts:false,goal:false,chat:false}},{id:'ending',name:'Thanks for watching',description:'Wrap up with a sign-off and room for the last chat messages.',defaults:{camera:'off',alerts:false,goal:false}}]
});
export const SOURCE_IDS=['game','camera','chat','alerts','goal','guest1','guest2','title','scene','music'];
export const DEFAULTS = Object.freeze({preset:'gameplay',variant:'classic',camera:'left',size:'medium',chat:true,alerts:true,goal:true,frame:true});
const finite=n=>typeof n==='number'&&Number.isFinite(n);
const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
export function constrainBox(box) {
  const width=Math.round(clamp(box.width,64,1920)),height=Math.round(clamp(box.height,48,1080));
  return {x:Math.round(clamp(box.x,0,1920-width)),y:Math.round(clamp(box.y,0,1080-height)),width,height};
}
export function messageFontSize(text,width,height){
  // Conservative shared metrics keep editable text inside both browser and GDI+ extents.
  const measure=(word,size)=>[...word].reduce((sum,c)=>sum+(/[il1.,'!|]/.test(c)?.32:/[MW@#%]/.test(c)?.96:c.charCodeAt(0)>255?1:.64)*size,0);
  const available=Math.max(1,width-28),room=Math.max(1,height-28),words=String(text).split(/\s+/);
  for(let size=80;size>=1;size--){
    let lines=1,row=0,tooWide=false;
    for(const word of words){const w=measure(word,size);if(w>available){tooWide=true;break;}if(row&&row+w+size*.35>available){lines++;row=w;}else row+=(row?size*.35:0)+w;}
    if(!tooWide&&lines*size*1.35<=room)return size;
  }
  return 1;
}
export function normalize(input={}) {
  if(!input||typeof input!=='object')input={};
  const out={...DEFAULTS};
  if(Object.hasOwn(PRESETS,input.preset)) out.preset=input.preset;
  out.variant=VARIANTS[out.preset][0].id;
  if(VARIANTS[out.preset].some(v=>v.id===input.variant))out.variant=input.variant;
  Object.assign(out,VARIANTS[out.preset].find(v=>v.id===out.variant).defaults||{});
  if(['off','left','right'].includes(input.camera)) out.camera=input.camera;
  // Keep the composition's handedness when only moving/hiding the webcam.
  if(['left','right'].includes(input.layoutSide))out.layoutSide=input.layoutSide;
  if(['small','medium','large'].includes(input.size)) out.size=input.size;
  for(const key of ['chat','alerts','goal','frame']) if(typeof input[key]==='boolean')out[key]=input[key];
  if(typeof input.game==='boolean')out.game=input.game;
  if(typeof input.message==='string')out.message=input.message.replace(/[\u0000-\u001f\u007f]/g,' ').trim().slice(0,100);
  for(const key of ['guest1','guest2','title','scene','music'])if(typeof input[key]==='boolean')out[key]=input[key];
  if(['compact','library'].includes(input.musicView))out.musicView=input.musicView;
  if(input.boxes&&typeof input.boxes==='object'){
    out.boxes={};
    for(const id of SOURCE_IDS){
      if(!Object.hasOwn(input.boxes,id))continue;
      const box=input.boxes[id];
      if(!box||!['x','y','width','height'].every(k=>Object.hasOwn(box,k)&&finite(box[k])))continue;
      out.boxes[id]=constrainBox(box);
      for(const k of ['viewportWidth','viewportHeight'])if(Object.hasOwn(box,k)&&finite(box[k]))out.boxes[id][k]=Math.round(clamp(box[k],64,3840));
    }
  }
  return out;
}
export function layout(input={}) {
  const options=normalize(input), {preset,camera,size}=options,side=options.layoutSide||camera;
  const box=(id,label,x,y,width,height,visible=true,fit='contain')=>({id,label,x,y,width,height,visible,fit});
  let game,cam,chat,alerts,goal;
  if(preset==='gameplay') {
    const width={small:320,medium:400,large:480}[size];
    game=box('game','GAME CAPTURE',0,0,1920,1080);
    cam=box('camera','YOUR CAMERA',side==='right'?1920-width-48:48,1080-width*9/16-48,width,width*9/16,camera!=='off','cover');
    chat=box('chat','CHAT',side==='right'?48:1480,280,392,652,options.chat);
    alerts=box('alerts','ALERTS',620,48,680,144,options.alerts);
    goal=box('goal','GOAL',620,944,680,96,options.goal);
  } else if(preset==='sidebar') {
    const sidebarX=side==='left'?32:1496, mainX=side==='left'?456:32;
    const width={small:320,medium:368,large:392}[size];
    game=box('game','GAME CAPTURE',mainX,108,1432,805.5);
    cam=box('camera','YOUR CAMERA',sidebarX+(392-width)/2,64,width,width*9/16,camera!=='off','cover');
    chat=box('chat','CHAT',sidebarX,320,392,652,options.chat);
    alerts=box('alerts','ALERTS',mainX+376,128,680,144,options.alerts);
    goal=box('goal','GOAL',mainX+376,944,680,96,options.goal);
  } else {
    const width={small:1120,medium:1280,large:1360}[size];
    const mainX=side==='right'?496:32;
    game=box('game','GAME CAPTURE',0,0,1920,1080,false);
    cam=box('camera','YOUR CAMERA',mainX+(1392-width)/2,132,width,width*9/16,camera!=='off','cover');
    chat=box('chat','CHAT',side==='right'?48:1480,160,392,652,options.chat);
    alerts=box('alerts','ALERTS',mainX+356,32,680,144,options.alerts);
    goal=box('goal','GOAL',mainX+356,944,680,96,options.goal);
  }
  const slots=[game,cam,chat,alerts,goal],set=(id,values)=>Object.assign(slots.find(s=>s.id===id),values);
  const right=side==='right';
  if(preset==='gameplay'&&options.variant==='square')set('chat',{x:right?48:1452,y:564,width:420,height:420});
  if(preset==='gameplay'&&options.variant==='top'){
    set('camera',{y:48});set('chat',{y:400,height:584});
  }
  if(preset==='sidebar'&&options.variant!=='classic'){
    const wide=options.variant==='wide',column=wide?512:432,main=wide?1280:1408,sideX=side==='left'?32:1888-column,mainX=side==='left'?column+64:32;
    set('game',{x:mainX,y:100,width:main,height:main*9/16});
    const cw=Math.round(column*({small:.75,medium:.9,large:1}[size]));
    set('camera',{x:sideX+(column-cw)/2,y:48,width:cw,height:cw*9/16});
    set('chat',{x:sideX,y:wide?376:340,width:column,height:wide?608:432});
    set('alerts',{x:mainX+(main-680)/2});set('goal',{x:mainX+(main-680)/2});
  }
  if(preset==='chatting'&&options.variant==='square'){
    set('camera',{x:right?752:48,y:192,width:1120,height:630});
    set('chat',{x:right?48:1232,y:192,width:640,height:640});
    set('alerts',{x:right?972:268});set('goal',{x:right?972:268});
  }
  if(preset==='chatting'&&options.variant==='full'){
    set('camera',{x:0,y:0,width:1920,height:1080});set('chat',{x:right?48:1480,y:304});set('alerts',{x:620});set('goal',{x:620});
  }
  if(preset==='gameplay'&&options.variant==='retro'){
    set('game',{x:48,y:48,width:1280,height:960,context:'retro'});set('camera',{x:1384,y:48,width:480,height:270});
    set('chat',{x:1384,y:368,width:480,height:480});set('alerts',{x:448,y:64,width:480,height:260});set('goal',{x:1384,y:884,width:480,height:144});
  }
  if(preset==='sidebar'&&options.variant==='bottom'){
    set('game',{x:304,y:24,width:1312,height:738});set('camera',{x:48,y:794,width:400,height:225});
    set('chat',{x:488,y:794,width:872,height:240});set('alerts',{x:720,y:48,width:480,height:260});set('goal',{x:1400,y:830,width:472,height:180});
  }
  if(preset==='chatting'&&options.variant==='portrait'){
    set('camera',{x:80,y:60,width:720,height:960});set('chat',{x:880,y:220,width:960,height:620});
    set('alerts',{x:1110,y:32,width:480,height:180});set('goal',{x:1020,y:880,width:680,height:180});
  }
  if(preset==='sharing'){
    set('game',{label:'SHARED WINDOW',type:'window_capture',visible:true,x:40,y:40,width:1440,height:810,context:options.variant==='creative'?'creative':'screen'});
    set('camera',{x:1520,y:48,width:360,height:270});set('chat',{x:1520,y:358,width:360,height:480});set('alerts',{x:520,y:60,width:480,height:260});set('goal',{x:420,y:880,width:680,height:180});
    if(options.variant==='reaction'){set('game',{x:40,y:160,width:1120,height:630});set('camera',{x:1200,y:160,width:680,height:510});set('chat',{x:1200,y:710,width:680,height:320});set('goal',{x:260,y:840});}
    if(options.variant==='creative'){set('game',{x:40,y:40,width:1344,height:1008});set('camera',{x:1424,y:40,width:456,height:256});set('chat',{x:1424,y:336,width:456,height:480});set('goal',{x:1424,y:856,width:456,height:180});}
    if(options.variant==='focus'){set('game',{x:40,y:40,width:1840,height:920});set('camera',{x:1504,y:742,width:336,height:252});set('goal',{x:80,y:840,width:680,height:180});}
  }
  if(preset==='guests'){
    set('game',{label:'SHARED WINDOW',type:'window_capture',visible:options.variant==='presentation',context:'screen',x:320,y:32,width:1280,height:720});
    set('camera',{x:64,y:192,width:864,height:486});
    slots.push({...box('guest1','GUEST 1',992,192,864,486,options.guest1!==false,'cover'),viewportWidth:960,viewportHeight:540});
    set('chat',{x:480,y:720,width:960,height:304});set('alerts',{x:720,y:24,width:480,height:160});set('goal',{x:64,y:830,width:360,height:180});
    if(options.variant==='panel'){
      set('camera',{x:48,y:240,width:576,height:324});set('guest1',{x:672,y:240,width:576,height:324});
      slots.push({...box('guest2','GUEST 2',1296,240,576,324,options.guest2!==false,'cover'),viewportWidth:960,viewportHeight:540});
      set('chat',{x:480,y:624,width:960,height:400});set('goal',{x:64,y:740,width:360,height:180});
    }
    if(options.variant==='presentation'){set('camera',{x:320,y:792,width:360,height:202});set('guest1',{x:720,y:792,width:360,height:202});set('chat',{x:1640,y:160,width:240,height:680});set('goal',{x:1120,y:820,width:480,height:180});}
  }
  if(preset==='breaks'){
    set('game',{visible:false});set('camera',{x:48,y:800,width:400,height:225});set('chat',{x:1320,y:240,width:520,height:600});
    const text=options.message||({starting:'Starting soon',brb:'Be right back',ending:'Thanks for watching'}[options.variant]);
    slots.push({...box('title','SCENE MESSAGE',96,350,1120,280,options.title!==false),text});
    if(options.variant==='brb')set('title',{x:400,y:400,width:1120,height:280});
    if(typeof options.scene==='boolean')slots.unshift({...box('scene','KIT SCENE',0,0,1920,1080,options.scene),viewportWidth:1920,viewportHeight:1080});
  }
  if(typeof options.music==='boolean'){const [w,h]=options.musicView==='library'?[800,650]:[600,270];slots.push({...box('music','MUSIC PLAYER',48,Math.min(500,1032-h),w,h,options.music),viewportWidth:w,viewportHeight:h});}
  if(typeof options.game==='boolean')set('game',{visible:options.game});
  // New arrangements give compact product widgets enough room to be legible.
  if(!['classic','square','top','wide','full'].includes(options.variant)&&!['sharing','guests','breaks'].includes(preset)){
    if(goal.height<144)set('goal',{y:Math.min(goal.y,900),height:144});
    if(alerts.height<180)set('alerts',{height:180});
  }
  for(const slot of slots){
    if(options.boxes?.[slot.id])Object.assign(slot,options.boxes[slot.id]);
    slot.viewportWidth=slot.viewportWidth??Math.round(slot.width);slot.viewportHeight=slot.viewportHeight??Math.round(slot.height);
    if(slot.id==='title')slot.fontSize=messageFontSize(slot.text,slot.width,slot.height);
  }
  return {canvas:CANVAS,options,slots,sceneName:preset==='breaks'?VARIANTS.breaks.find(v=>v.id===options.variant).name:'Live'};
}
export const PALETTE={background:'#111b2e',game:'#23334a',camera:'#36536a',guest1:'#36536a',guest2:'#36536a',title:'#111b2e',scene:'#23334a',music:'#36502f',chat:'#243d43',alerts:'#4b365a',goal:'#3b493b',frame:'#c4d4de',text:'#ffffff'};

// Native color/text guide cards, below the real sources. No external assets.
export function guideLayers(model) {
  const layers=[{id:'background',color:PALETTE.background,x:0,y:0,width:1920,height:1080,visible:true}];
  for(const slot of model.slots) {
    if(model.options.frame && slot.visible && !['title','scene'].includes(slot.id)) {
      // Four native strips leave the interior transparent after guides are hidden.
      const edges=[['top',slot.x-4,slot.y-4,slot.width+8,4],['bottom',slot.x-4,slot.y+slot.height,slot.width+8,4],['left',slot.x-4,slot.y,4,slot.height],['right',slot.x+slot.width,slot.y,4,slot.height]];
      for(const [edge,x,y,w,h]of edges){
        const left=Math.max(0,x),top=Math.max(0,y),right=Math.min(1920,x+w),bottom=Math.min(1080,y+h);
        if(right>left&&bottom>top)layers.push({...slot,id:`${slot.id}-frame-${edge}`,color:PALETTE.frame,x:left,y:top,width:right-left,height:bottom-top});
      }
    }
    layers.push({...slot,id:`${slot.id}-guide`,color:PALETTE[slot.id]});
  }
  return layers;
}
