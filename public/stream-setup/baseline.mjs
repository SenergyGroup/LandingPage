// Original, account-free simulation. No camera, microphone, network or media files.
const CHAT = [
  ['PixelPal', 'Hey everyone! Happy to be here.', '#c4a7ff'],
  ['CozyCrew', 'The little lanterns are my favorite.', '#78e0ce'],
  ['NightOwl', 'What a cozy place to explore.', '#f2bf78'],
  ['RetroFan', 'The little island is lovely ✦', '#f8a5c4'],
  ['BlueBird', 'A cozy game and good company.', '#8fc9ff'],
  ['SnackSquad', 'Tea is ready. What did I miss?', '#d5e69a'],
  ['PixelPal', 'The soundtrack in my head is so good.', '#c4a7ff'],
  ['CozyCrew', 'We believe in the tiny explorer!', '#78e0ce'],
  ['NightOwl', 'Taking the scenic route today.', '#f2bf78'],
  ['RetroFan', 'This is my favorite internet corner.', '#f8a5c4']
];
const ALERTS = [
  ['PixelPal', 'just followed!'], ['CozyCrew', 'joined the community!'],
  ['NightOwl', 'is cheering you on!'], ['RetroFan', 'just followed!']
];
const escape = value => String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
const line = ([name,message,color]) => `<div class="chat-message"><b style="color:${color}">${escape(name)}</b><span>${escape(message)}</span></div>`;

export function baselineMarkup(id,context='game') {
  if (['game','screen','creative'].includes(id)) {
    const kind=['screen','creative'].includes(id)?id:['screen','creative','retro'].includes(context)?context:'game';
    const label={game:'Original Lantern Bay island adventure gameplay simulation',retro:'Original Lantern Bay 4:3 island adventure gameplay simulation',screen:'Fictional Fieldnotes project board screen share',creative:'Original digital painting workbench simulation'}[kind];
    return `<canvas width="${kind==='retro'?720:960}" height="540" data-demo-game data-demo-context="${kind}" role="img" aria-label="${label}"></canvas>`;
  }
  if (id === 'camera') return cameraMarkup();
  if (id === 'guest1'||id==='guest2') return cameraMarkup(id==='guest1'?1:2);
  if (id === 'chat') return `<div class="baseline-chat" role="log" aria-live="off" aria-label="Fictional chat preview"><small>CHAT · sample messages</small><div data-chat-lines style="display:flex;flex-direction:column;justify-content:flex-end;gap:15px;flex:1;min-height:0;overflow:hidden">${CHAT.slice(0,5).map(line).join('')}</div></div>`;
  if (id === 'alerts') return '<div class="baseline-alert" aria-label="Fictional follower alert"><span class="alert-symbol" aria-hidden="true">✦</span><div><b data-alert-name>PixelPal</b><span data-alert-message>just followed!</span><small style="display:block;margin-top:5px">Thanks for being here.</small></div></div>';
  if (id === 'goal') return '<div class="baseline-goal" role="progressbar" aria-label="Fictional follower goal" aria-valuemin="0" aria-valuemax="50" aria-valuenow="42"><div class="goal-fill" style="width:84%"></div><div class="goal-copy"><span>Community goal</span><b data-goal-value>42 / 50</b></div></div>';
  return '';
}

function cameraMarkup(variant=0) {
  let markup=`<svg class="camera-demo" data-playing="false" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 540" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Illustrated fictional ${variant?'guest':'host'}, not a live camera feed">
  <defs><linearGradient id="demo-room" x2="0" y2="1"><stop stop-color="#51647b"/><stop offset="1" stop-color="#273c50"/></linearGradient><linearGradient id="demo-window" x2="0" y2="1"><stop stop-color="#172b50"/><stop offset="1" stop-color="#ba91a9"/></linearGradient></defs>
  <rect width="960" height="540" fill="url(#demo-room)"/><path d="M0 360H960V540H0Z" fill="#263b4b"/>
  <rect x="63" y="52" width="255" height="246" rx="5" fill="#203549"/><rect x="77" y="66" width="227" height="218" fill="url(#demo-window)"/>
  <circle cx="236" cy="114" r="27" fill="#ffe7bb"/><circle cx="250" cy="105" r="26" fill="#354362"/>
  <path d="M78 235L134 187 186 232 242 169 304 216V283H78Z" fill="#395967"/><path d="M78 265L155 228 217 269 304 220V283H78Z" fill="#284c55"/>
  <path d="M190 66V284M77 174H304" stroke="#203549" stroke-width="11"/>
  <path d="M52 302H329" stroke="#c9ad98" stroke-width="12"/>
  <path d="M72 35H313" stroke="#d3af95" stroke-width="6"/>
  <path d="M90 38Q75 124 65 170M297 38Q314 126 326 170" stroke="#c0a79e" stroke-width="28" fill="none"/>
  <rect x="759" y="89" width="130" height="13" rx="3" fill="#d0b394"/><rect x="771" y="40" width="13" height="49" fill="#d8bd85"/><rect x="786" y="31" width="18" height="58" fill="#89bab0"/><rect x="808" y="44" width="12" height="45" fill="#e5a4a1"/>
  <rect x="829" y="48" width="43" height="41" rx="3" fill="#233a4e"/><path d="m841 67 8-9 11 16" stroke="#d0c18f" stroke-width="4" fill="none"/>
  <rect x="733" y="224" width="175" height="12" rx="3" fill="#d0b394"/><path d="M781 223V170M781 197Q752 193 754 174Q777 175 781 197M782 184Q803 176 804 157Q781 160 782 184" stroke="#80b6a2" stroke-width="9" fill="none"/><path d="M759 207H802L795 233H766Z" fill="#cf9986"/>
  <rect x="828" y="175" width="54" height="49" rx="6" fill="#f1cf92"/><path d="M837 198H872M854 182V216" stroke="#bd9569" stroke-width="5"/>
  <path d="M428 532V277Q435 165 565 165Q701 166 714 285V532Z" fill="#1c2b40" stroke="#708298" stroke-width="12"/>
  <path d="M374 526Q385 364 463 344L558 328 654 349Q726 375 753 526Z" fill="#8984c3"/><path d="M491 340L552 400 614 340" fill="#c4b1dd"/><path d="M511 354L554 385 596 351" fill="#7955a4"/>
  <path d="M544 387V473M567 387V473" stroke="#d8c7e8" stroke-width="6" stroke-linecap="round"/>
  <path d="M415 405Q427 441 422 487M695 405Q683 443 692 487" fill="none" stroke="#7772b0" stroke-width="8" stroke-linecap="round"/>
  <g class="head"><path d="M514 303V347Q554 381 597 346V298Z" fill="#ba7a65"/><ellipse cx="555" cy="237" rx="98" ry="112" fill="#d49a7b"/>
  <path d="M458 239Q429 132 509 111Q605 71 647 150Q680 193 648 258L635 204Q602 208 572 164Q527 208 476 196Z" fill="#242937"/>
  <path d="M458 234Q421 213 430 258Q437 292 462 278M646 231Q678 213 674 258Q670 291 646 277" fill="#c98b6f"/>
  <path d="M444 223V196Q446 111 552 108Q658 108 665 199V226" fill="none" stroke="#171e2b" stroke-width="18"/>
  <rect x="432" y="215" width="32" height="65" rx="14" fill="#a4bcba" stroke="#263844" stroke-width="6"/><rect x="646" y="215" width="31" height="65" rx="14" fill="#a4bcba" stroke="#263844" stroke-width="6"/>
  <path d="M486 223Q505 212 522 221M584 222Q605 212 622 223" stroke="#543d37" stroke-width="7" fill="none" stroke-linecap="round"/>
  <g class="blink" style="transform-box:fill-box;transform-origin:center"><ellipse cx="507" cy="245" rx="7" ry="10" fill="#302b33"/><ellipse cx="603" cy="245" rx="7" ry="10" fill="#302b33"/></g>
  <path d="M551 248L542 278 559 281" stroke="#b97862" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M525 302Q555 323 585 300" fill="none" stroke="#854b4a" stroke-width="6" stroke-linecap="round"/><path d="M648 271Q642 314 597 315" fill="none" stroke="#263844" stroke-width="6"/><rect x="584" y="309" width="27" height="12" rx="5" fill="#263844"/></g>
  <path d="M0 492H960V540H0Z" fill="#bd9176"/><path d="M0 501H960" stroke="#d9ad8e" stroke-width="8"/>
  <path d="M347 490L364 452H449L467 490Z" fill="#28384c"/><rect x="390" y="367" width="28" height="103" rx="13" fill="#1a2a3d"/><rect x="380" y="363" width="47" height="77" rx="23" fill="#a4b4bd" stroke="#26384b" stroke-width="7"/><path d="M390 378H416M390 389H416M390 400H416M390 411H416" stroke="#536778" stroke-width="3"/>
  <rect x="112" y="426" width="69" height="66" rx="8" fill="#e4c292"/><path d="M182 437Q220 435 208 466Q201 480 181 476" fill="none" stroke="#e4c292" stroke-width="12"/><path d="M128 451L146 440 163 453 145 465Z" fill="#638d80"/>
  <rect x="20" y="19" width="230" height="34" rx="4" fill="#142131cc"/><text x="35" y="42" fill="#e2eced" font-family="Arial,sans-serif" font-size="18" letter-spacing="2">ILLUSTRATED DEMO</text>
  </svg>`;
  markup=markup.replaceAll('demo-room',`demo-room-${variant}`).replaceAll('demo-window',`demo-window-${variant}`);
  if(variant){
    const palette=variant===1?{'#51647b':'#617773','#273c50':'#354e4b','#8984c3':'#5b9494','#7772b0':'#477c80','#c4b1dd':'#b2d3c6','#7955a4':'#46766d','#d49a7b':'#e2b798','#ba7a65':'#c4967e','#c98b6f':'#d3a586','#242937':'#60483c'}:{'#51647b':'#6e637a','#273c50':'#473c53','#8984c3':'#b57c6c','#7772b0':'#996156','#c4b1dd':'#dfb6a4','#7955a4':'#955c55','#d49a7b':'#a97259','#ba7a65':'#8e5f4b','#c98b6f':'#99664f','#242937':'#2e2733'};
    for(const [from,to]of Object.entries(palette))markup=markup.replaceAll(from,to);
    markup=markup.replace('ILLUSTRATED DEMO','ILLUSTRATED GUEST').replace('width="230" height="34"','width="250" height="34"');
  }
  return markup;
}

export function createBaselineController(root) {
  let destroyed=false,playing=false,frame=0,lastTime=0,elapsed=0,lastChat=0,lastAlert=0,lastGoal=0;
  let chatIndex=5,alertIndex=0,goal=42,alertUntil=4500;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const source=id=>root.querySelector(`.scene-source[data-source="${id}"][data-baseline="true"]`);
  const part=(id,selector)=>source(id)?.querySelector(selector);
  const canvas=part('game','canvas[data-demo-game]')||root.querySelector('.scene-source[data-baseline="true"] canvas[data-demo-game]');
  const context=canvas?.getContext('2d',{alpha:false});

  function draw() { if(context){const renderer={screen:drawScreen,creative:drawCreative,retro:drawRetro}[canvas.dataset.demoContext]||drawGame;renderer(context,reduced.matches?0:elapsed/1000);} }
  function pulse(id,className) {
    const node=source(id); if(!node||!playing||reduced.matches)return;
    node.classList.remove(className); void node.offsetWidth; node.classList.add(className);
  }
  function chat() {
    const lines=part('chat','[data-chat-lines]'); if(!lines)return;
    lines.insertAdjacentHTML('beforeend',line(CHAT[chatIndex++%CHAT.length]));
    while(lines.children.length>8)lines.firstElementChild.remove();
    pulse('chat','chat-pulse');
  }
  function alert() {
    const wrapper=part('alerts','.baseline-alert');if(!wrapper)return;
    const [name,message]=ALERTS[alertIndex++%ALERTS.length];
    wrapper.querySelector('[data-alert-name]').textContent=name;
    wrapper.querySelector('[data-alert-message]').textContent=message;
    wrapper.style.opacity='1';alertUntil=elapsed+4500;pulse('alerts','pulse');
  }
  function setGoal(value) {
    goal=value;const wrapper=part('goal','.baseline-goal');if(!wrapper)return;
    wrapper.setAttribute('aria-valuenow',String(goal));
    wrapper.querySelector('[data-goal-value]').textContent=`${goal} / 50`;
    wrapper.querySelector('.goal-fill').style.width=`${goal*2}%`;
  }
  function updateMotion() {
    root.querySelectorAll('.scene-source[data-baseline="true"]').forEach(node=>{node.dataset.playing=String(playing&&!reduced.matches);});
    root.querySelectorAll('.scene-source[data-baseline="true"] .camera-demo').forEach(camera=>{camera.dataset.playing=String(playing&&!reduced.matches);});
    const fill=part('goal','.goal-fill');if(fill)fill.style.transition=playing&&!reduced.matches?'width .4s ease':'none';
  }
  function tick(now) {
    if(!playing||destroyed)return;
    elapsed+=lastTime?Math.min(now-lastTime,100):0;lastTime=now;
    if(elapsed-lastChat>=2800){chat();lastChat=elapsed;}
    if(elapsed-lastAlert>=10500){alert();lastAlert=elapsed;}
    if(elapsed-lastGoal>=6800){setGoal(goal>=50?24:Math.min(50,goal+2));lastGoal=elapsed;}
    const wrapper=part('alerts','.baseline-alert');if(wrapper&&elapsed> alertUntil)wrapper.style.opacity='0';
    if(!reduced.matches)draw();
    frame=requestAnimationFrame(tick);
  }
  function setPlaying(value) {
    if(destroyed)return;playing=Boolean(value);lastTime=0;cancelAnimationFrame(frame);updateMotion();
    if(playing)frame=requestAnimationFrame(tick);
  }
  function action(name) {
    if(destroyed)return;
    if(name==='chat')chat();
    else if(name==='alert')alert();
    else if(name==='goal')setGoal(goal>=50?24:Math.min(50,goal+2));
    else if(name==='reset'){
      elapsed=lastChat=lastAlert=lastGoal=0;lastTime=0;chatIndex=5;alertIndex=0;alertUntil=4500;
      const lines=part('chat','[data-chat-lines]');if(lines)lines.innerHTML=CHAT.slice(0,5).map(line).join('');
      setGoal(42);alert();draw();
    }
  }
  function changeMotion(){updateMotion();draw();}
  reduced.addEventListener('change',changeMotion);updateMotion();draw();
  return {action,setPlaying,destroy(){destroyed=true;playing=false;cancelAnimationFrame(frame);reduced.removeEventListener('change',changeMotion);updateMotion();}};
}

function drawRetro(ctx,t) { drawGame(ctx,t,true); }

function drawGame(ctx,t,retro=false) {
  // Original vector scenery, painted live. Shapes and lighting stay crisp when
  // the scene is resized; nothing here is a recorded game or a product asset.
  const W=960,H=540,TAU=Math.PI*2;
  ctx.clearRect(0,0,W,H);ctx.imageSmoothingEnabled=true;
  // A true 720×540 camera on the same world keeps the whole island in frame.
  // Only the world framing changes: no axis scaling, bars, or stretched shapes.
  if(retro){ctx.save();ctx.translate(-120,0);}
  const path=(d,fill,stroke,width=1)=>{const p=new Path2D(d);if(fill){ctx.fillStyle=fill;ctx.fill(p);}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke(p);}};
  const ellipse=(x,y,rx,ry,fill)=>{ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,TAU);ctx.fillStyle=fill;ctx.fill();};
  const circle=(x,y,r,fill)=>ellipse(x,y,r,r,fill);
  const line=(x1,y1,x2,y2,color,width=1)=>{ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.strokeStyle=color;ctx.lineWidth=width;ctx.lineCap='round';ctx.stroke();};
  const round=(x,y,w,h,r,fill)=>{ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fillStyle=fill;ctx.fill();};
  const gradient=(x1,y1,x2,y2,stops)=>{const g=ctx.createLinearGradient(x1,y1,x2,y2);stops.forEach(([at,color])=>g.addColorStop(at,color));return g;};
  const glow=(x,y,r,color)=>{const g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,'#ffe4a000');circle(x,y,r,g);};

  ctx.fillStyle=gradient(0,0,0,H,[[0,'#a9c9ce'],[.36,'#d6d8c2'],[.62,'#75aaa7'],[1,'#366d83']]);ctx.fillRect(0,0,W,H);
  glow(732,99,160,'#fff3cb90');circle(732,99,36,'#fff0cf');
  // Misty headlands and tiny faraway islands establish depth before the shore.
  path('M0 174Q88 110 156 157T315 170Q370 115 428 160T608 169Q682 112 758 156T960 156V264H0Z','#a0bec0');
  path('M0 211Q56 174 117 195Q163 145 226 190Q290 183 321 221L288 255H0Z','#80a9ad');
  path('M722 226Q790 168 842 196Q898 155 960 204V270H738Z','#82a7a9');
  ellipse(131,234,101,16,'#6d9a9c');path('M47 232Q72 210 107 216L122 197 143 220Q194 210 219 234Z','#789c91');
  ellipse(869,248,77,13,'#6a9999');path('M807 247Q840 224 863 225L878 205 887 234Q913 225 929 247Z','#73998d');
  path('M121 198V173L130 168 139 172V220Z','#d6d1b4');path('M118 173L130 164 143 171Z','#6e8284');
  circle(130,176,3,'#fff1b8');
  // Soft cloud bands drift slowly, rather than pulling attention from overlays.
  for(let i=0;i<4;i++){
    const x=((i*278+100+t*2.6)%1200)-110,y=81+(i%2)*52;
    ctx.globalAlpha=.27;ellipse(x,y,74,8,'#ffffff');ellipse(x-22,y-6,37,11,'#ffffff');ellipse(x+24,y-9,32,12,'#ffffff');ctx.globalAlpha=1;
  }
  // Ocean glints use continuous curved strokes and calm, staggered phase offsets.
  for(let i=0;i<64;i++){
    const x=(i*157+23)%1000-20,y=257+(i*37%271),length=7+(i*11%29),phase=Math.sin(t*.8+i*.87);
    ctx.globalAlpha=.08+.08*(phase+1)/2;
    path(`M${x} ${y}q${length/2} ${1.3*phase} ${length} 0`,null,'#e5f3df',1.4);
  }
  ctx.globalAlpha=1;
  ellipse(513,408,291,62,'#234f6c20');ellipse(516,403,251,38,'#214e672b');

  // The island has a rounded grassy crown over stratified, mossy stone.
  path('M199 298C209 270 260 248 315 229C362 190 419 186 476 205C541 177 621 187 681 220C741 229 788 268 797 306L785 348C776 388 706 423 642 442C566 478 448 468 388 449C303 438 235 402 208 364Z',gradient(0,270,0,470,[[0,'#506c69'],[.5,'#557371'],[1,'#375862']]));
  path('M214 332Q319 408 452 423T785 322L776 373Q703 428 621 447Q428 474 264 398Z','#426465');
  path('M228 345Q331 402 444 414T773 338',null,'#91a18b55',3);
  for(const [x,y,w,h]of [[270,372,23,15],[318,399,33,17],[377,423,26,14],[439,440,40,13],[525,446,31,10],[631,426,28,13],[703,396,32,16],[751,363,17,19]]){
    path(`M${x-w} ${y}q${w} -${h} ${w*2} 0l-${w*.2} ${h}h-${w*1.4}Z`,'#6b858077');
    path(`M${x-w+3} ${y}q${w-3} -${h*.6} ${w*1.7} 0`,null,'#a7b19740',1.5);
  }
  const crown='M196 296C218 262 260 249 319 225C366 189 421 185 476 203C539 176 622 186 681 219C740 227 788 266 798 301C781 348 713 382 643 406C564 442 449 437 387 416C300 406 228 369 196 325Z';
  path(crown,gradient(260,190,650,420,[[0,'#b3c58c'],[.45,'#90b18a'],[1,'#6f9c86']]),'#bfd0a1',3);
  path('M205 324Q305 396 397 407Q520 448 645 397Q752 359 789 306',null,'#527f6c',7);
  path('M209 318Q309 390 400 402Q520 438 643 392Q745 357 785 302',null,'#b7cc99',3);
  // Quiet texture remains organic, not a grid of repeated tiles.
  for(let i=0;i<64;i++){
    const x=264+(i*83%445),y=246+(i*47%150);
    if((x<405&&y>278&&y<367)||(x>390&&x<590&&y>275&&y<344))continue;
    const c=i%3?'#d1d4a766':'#477d6960';ellipse(x,y,2+(i%3),1.1,c);
  }
  // A winding limestone trail leads the eye from the jetty to the cottage.
  path('M252 342C323 372 391 360 440 329C477 308 510 295 565 279',null,'#607f7133',46);
  path('M252 338C323 368 391 356 440 325C477 304 510 291 565 275',null,'#ddc7a1',36);
  path('M252 332C323 362 391 350 440 319C477 298 510 285 565 269',null,'#ecd8b1',22);
  for(const [x,y,r]of [[278,346,9],[307,351,11],[344,353,9],[380,343,10],[414,329,8],[449,311,10],[478,301,9],[510,288,9],[539,280,8]]){
    ellipse(x,y+3,r+2,r*.46,'#b9a586');ellipse(x,y,r,r*.43,'#ebd7b1');line(x-r*.6,y-1,x+r*.4,y-1,'#fff0cc',1);
  }
  // The crossing sits above water; each board follows the same perspective.
  path('M138 383L250 328 281 345 168 402Z','#5b6259');
  for(let i=0;i<12;i++){
    const x=145+i*9.3,y=380-i*4.55;
    path(`M${x} ${y}l26 14 8-4-26-14Z`,i%3?'#b79c76':'#c9af84');
    line(x+4,y+1,x+22,y+11,'#dfc79a66',1);
  }
  for(const [x,y]of [[145,382],[184,363],[223,344],[170,396],[209,377],[248,358]]){
    line(x,y+9,x,y-19,'#58675d',5);line(x-1,y-16,x-1,y-22,'#d0bc8b',5);
  }
  path('M145 363Q183 353 223 325M170 377Q209 367 248 339',null,'#d8c29b',2.5);
  // A clear pool spills off the right edge in soft ribbons.
  path('M696 306Q713 292 741 299Q763 304 769 326Q751 345 719 340Q698 332 696 306Z','#669fa1',null);
  path('M704 310Q725 300 746 308Q758 315 758 326Q734 334 710 326Z','#a1ccc1',null);
  path('M743 327C752 353 754 391 748 416L774 425C780 392 774 353 764 327Z',gradient(0,326,0,425,[[0,'#d2ece0'],[.55,'#96cbd0'],[1,'#abd6d0aa']]));
  for(let i=0;i<6;i++){
    const x=747+i*3.4,dy=(t*30+i*16)%80;
    path(`M${x} ${336+dy}q4 13 2 25`,null,'#f3f9e9aa',1.3);
  }
  ellipse(760,426,31,8,'#b4dace55');
  for(let i=0;i<6;i++)ellipse(746+i*5,422+Math.sin(t*2+i)*3,5,2.3,'#e0f0dcaa');
  for(let i=0;i<3;i++){
    const r=19+((t*10+i*13)%43);ctx.globalAlpha=(1-(r-19)/43)*.35;
    ctx.beginPath();ctx.ellipse(760,430,r,r*.24,0,0,TAU);ctx.strokeStyle='#e6f4dd';ctx.lineWidth=1.3;ctx.stroke();
  }ctx.globalAlpha=1;

  function tree(x,y,size,tint=0){
    const sway=Math.sin(t*.65+x)*1.8;
    ellipse(x+9,y+3,size*.55,size*.16,'#355d6155');
    path(`M${x-5} ${y}l2-${size*.65} 7-2 4 ${size*.67}Z`,'#6d7560');
    line(x,y-7,x-13,y-size*.55,'#78816b',3);
    const colors=tint?['#6b9793','#8eb1a0','#aac5a8']:['#548c7d','#74a28b','#9ebc94'];
    for(const [dx,dy,r,c]of [[0,-.75,.55,0],[-.34,-1.02,.43,1],[.35,-1,.43,0],[0,-1.34,.46,1],[-.1,-1.5,.29,2]]){
      ellipse(x+dx*size+sway,y+dy*size,r*size,r*size*.85,colors[c]);
    }
    path(`M${x-size*.42+sway} ${y-size*1.05}q${size*.15} -${size*.32} ${size*.42} -${size*.23}`,null,'#bed2a65c',3);
  }
  tree(307,278,51,1);tree(351,246,65);tree(414,231,45,1);tree(718,273,56);tree(759,305,42,1);
  // Small stone retaining wall and garden behind the house.
  path('M493 262L558 228 680 277 656 290Z','#788c7d');
  for(let i=0;i<8;i++){const x=495+i*20,y=262+i*3.2;ellipse(x,y,12,6,'#a6ad94');ellipse(x-2,y-2,9,3,'#c4c5a9');}

  // Original isometric cottage: two wall planes, a gable and terracotta tiles.
  ellipse(605,285,96,26,'#3b69653d');
  path('M530 180L600 215V295L530 260Z','#e8d6b1');
  path('M600 215L680 175V255L600 295Z','#c5b992');
  path('M530 180L565 151 600 215Z','#f2dfb9');
  path('M520 180L559 142 649 101 610 139Z','#c88c75');
  path('M559 142L649 101 692 175 600 222Z','#b87566');
  path('M559 142L600 222L692 175',null,'#8b6156',4);
  path('M559 142L649 101L692 175',null,'#e7ae8b',3);
  for(let row=1;row<5;row++){
    const sy=142+row*15,sx=559+row*8.2;
    line(sx,sy,sx+90,sy-42,'#dba58a',1.4);
    for(let col=1;col<6;col++)line(sx+col*14.8,sy-col*6.9,sx+col*14.8+7,sy-col*6.9+13,'#a56b61',1);
  }
  path('M622 128V99L635 92 648 98V126L635 133Z','#c8bba1');path('M622 99L635 105V133L622 128Z','#afaa91');path('M620 97L635 89 650 97 635 105Z','#eee0bc');
  for(let i=0;i<3;i++){
    const drift=(t*.32+i*.31)%1;ctx.globalAlpha=(1-drift)*.17;
    ellipse(635+drift*26,91-drift*55,8+drift*12,5+drift*9,'#fff6dd');
  }ctx.globalAlpha=1;
  // Porch door, glowing windows and a handmade sign, all on their wall planes.
  path('M552 222Q565 209 578 235V282L552 269Z','#6e8a80');
  path('M557 231Q566 222 573 237V248L557 240Z','#ffe1a0');line(565,228,565,245,'#8d9c7d',2);circle(573,259,2,'#edc68a');
  path('M616 229L642 216V242L616 255Z','#637d72');path('M620 230L639 220V239L620 249Z','#f1d495');line(630,225,630,244,'#889078',2);
  path('M650 212L671 201V225L650 237Z','#6b8175');path('M653 213L668 205V223L653 231Z','#edcf92');
  path('M547 271L578 287 587 282 556 266Z','#c1baa1');path('M541 278L579 297 587 289 551 271Z','#d7c9aa');
  path('M608 269L644 250V258L608 277Z','#816f59');
  for(let i=0;i<5;i++){circle(613+i*6,264-i*3,4,i%2?'#e5a68e':'#f1c695');line(613+i*6,269-i*3,613+i*6,264-i*3,'#567d67',2);}

  // Lanterns create warm points along the path, with restrained breathing light.
  function lantern(x,y){
    ellipse(x+5,y+1,10,4,'#365d6740');line(x,y,x,y-39,'#61766c',4);line(x,y-40,x+13,y-40,'#61766c',3);
    glow(x+13,y-29,19,'#ffe0a033');round(x+7,y-38,12,18,3,'#806d52');round(x+9,y-35,8,12,2,'#ffe3a0');line(x+7,y-40,x+19,y-40,'#b1a17c',3);
  }
  lantern(284,319);lantern(402,314);lantern(519,270);lantern(682,355);
  // A few clumps of flowers, round shrubs and pale stepping stones.
  for(const [x,y,r]of [[277,301,16],[322,391,22],[386,390,17],[457,228,17],[649,376,20],[694,318,14],[496,402,15]]){
    ellipse(x,y+4,r*1.1,r*.35,'#527d6f45');circle(x,y-5,r,'#7da78a');circle(x-r*.4,y-r*.35,r*.58,'#a1be98');
    for(let j=0;j<4;j++){const fx=x-9+(j*7%21),fy=y-8+(j*5%11);circle(fx,fy,2.8,j%2?'#efd9a2':'#e7b1a1');circle(fx,fy,1,'#fff0bd');}
  }
  for(let i=0;i<13;i++){
    const x=345+(i*29%280),y=373+(i*11%37);
    line(x,y,x+Math.sin(t*.7+i)*1.2,y-7,'#52836c',1.6);circle(x,y-8,2.4,i%3?'#d9d3a0':'#c49cb5');
  }
  // The little courier follows a short section of the curved path.
  const walk=Math.sin(t*.32),px=452+walk*39,py=323-walk*20,bob=Math.sin(t*4.2)*1.4,step=Math.sin(t*4.2)*2.4;
  ellipse(px,py+3,15,5,'#536f5f66');
  line(px-5,py-9,px-7+step,py,'#514e53',5);line(px+4,py-9,px+6-step,py,'#514e53',5);
  ellipse(px-7+step,py,5,2.7,'#e6cda4');ellipse(px+6-step,py,5,2.7,'#e6cda4');
  path(`M${px-9} ${py-25+bob}q9-6 18 0l5 19q-14 6-28 0Z`,'#cf835d');
  path(`M${px-9} ${py-23+bob}q-11 2-11 14l10 4Z`,'#6c8c82');round(px-20,py-21+bob,10,14,4,'#9eb09a');
  circle(px,py-32+bob,10,'#e3b78e');path(`M${px-10} ${py-35+bob}q2-13 15-10q9 3 7 14Z`,'#526f6a');
  ellipse(px+2,py-34+bob,15,4,'#b8c5a4');ellipse(px,py-40+bob,9,7,'#b8c5a4');
  circle(px+5,py-30+bob,1.5,'#4f5151');path(`M${px-10} ${py-24+bob}q10 5 21 0`,null,'#e7bd83',4);
  const scarfX=px-13+Math.sin(t*2)*3;path(`M${px-9} ${py-23+bob}L${scarfX-9} ${py-19+bob}l4 5 8-5Z`,'#e7bd83');
  // One tiny companion provides scale without a noisy stream of collectibles.
  const bx=px+31,by=py+4+Math.sin(t*2)*1.2;ellipse(bx,by+3,8,2.5,'#55776744');ellipse(bx,by-1,6,5,'#eddec1');circle(bx+4,by-5,4,'#f4e9cf');line(bx+2,by-8,bx+1,by-14,'#f4e9cf',3);line(bx+6,by-8,bx+8,by-13,'#f4e9cf',3);circle(bx+6,by-5,1,'#6e715d');
  // Floating motes and a quiet foreground branch finish the illustrated depth.
  for(let i=0;i<7;i++){const x=320+i*51+Math.sin(t*.7+i)*4,y=268+(i*23%101)+Math.cos(t*.9+i)*6;glow(x,y,8,'#fff0b026');circle(x,y,1.2,'#fff0bb');}
  ctx.globalAlpha=.72;path('M0 540Q59 451 98 448M38 503Q104 496 152 461',null,'#2c5867',9);
  for(const [x,y,a]of [[38,488,-.5],[60,472,.3],[83,458,-.4],[94,491,.3],[122,478,-.5]]){
    ctx.save();ctx.translate(x,y);ctx.rotate(a);ellipse(0,0,26,8,'#427b80');line(-17,0,19,0,'#6e9b92',1);ctx.restore();
  }ctx.globalAlpha=1;

  // Compact game HUD: enough context to feel live, with room for stream widgets.
  if(retro)ctx.restore();
  round(24,22,195,57,13,'#254b52d9');circle(47,48,12,'#d6c394');path('M42 51L47 39 52 51 47 48Z','#426962');
  ctx.fillStyle='#fff1cd';ctx.font='600 16px Arial,sans-serif';ctx.fillText('LANTERN BAY',68,46);
  ctx.fillStyle='#c6d8c8';ctx.font='11px Arial,sans-serif';ctx.fillText('Original gameplay demo',68,64);
  if(retro){ctx.save();ctx.translate(-240,0);}
  round(751,22,185,57,13,'#254b52c9');ctx.fillStyle='#e9e8ca';ctx.font='12px Arial,sans-serif';ctx.fillText('A LETTER FOR THE KEEPER',767,42);
  circle(771,60,3,'#e1bb7c');line(778,60,898,60,'#72958d',2);line(778,60,827+Math.sin(t*.15)*7,60,'#e0c496',2);
  ctx.fillStyle='#c8d9cd';ctx.font='11px Arial,sans-serif';ctx.fillText('01',911,64);
  if(retro)ctx.restore();
}

function drawingTools(ctx){
  return {
    round(x,y,w,h,r,color){ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fillStyle=color;ctx.fill();},
    text(value,x,y,size=14,color='#344949',weight='400'){ctx.font=`${weight} ${size}px Arial,sans-serif`;ctx.fillStyle=color;ctx.fillText(value,x,y);},
    ellipse(x,y,rx,ry,color){ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);ctx.fillStyle=color;ctx.fill();},
    path(d,color,stroke,width=1){const p=new Path2D(d);if(color){ctx.fillStyle=color;ctx.fill(p);}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke(p);}}
  };
}

function drawScreen(ctx,t){
  const {round,text,ellipse,path}=drawingTools(ctx);
  ctx.clearRect(0,0,960,540);ctx.imageSmoothingEnabled=true;
  ctx.fillStyle='#edf1ec';ctx.fillRect(0,0,960,540);
  ctx.fillStyle='#243e44';ctx.fillRect(0,0,960,42);
  round(15,12,18,18,4,'#a7c5ae');path('M20 17H28M20 21H26M20 25H28',null,'#36564d',1.5);
  text('Fieldnotes',42,27,15,'#eef1e2','600');text('Weekend launch / Project board',182,27,12,'#b5cbc4');
  text('FICTIONAL SCREEN SHARE',773,26,10,'#b5cbc4');
  ctx.fillStyle='#e0e7de';ctx.fillRect(0,42,159,498);
  text('OUR LITTLE STUDIO',19,78,10,'#647a6e','600');
  for(const [i,label]of ['Overview','Project board','Notes & ideas','Reference library'].entries()){
    const y=109+i*37;if(i===1)round(10,y-22,139,32,6,'#c5d8c6');
    round(20,y-11,12,12,3,i===1?'#456f5e':'#97ab9d');text(label,43,y,12,i===1?'#2b5042':'#64766d',i===1?'600':'400');
  }
  text('COLLECTIONS',19,300,10,'#788b7f','600');
  for(const [i,label]of ['Spring journal','The garden shop','Community night'].entries()){ellipse(25,327+i*29,3,3,['#c69a89','#91ab8e','#9da6ba'][i]);text(label,39,331+i*29,11,'#63796d');}
  round(14,461,131,58,8,'#f0f3ea');text('Good things take time.',25,483,11,'#53735e');text('Make room for the idea.',25,502,10,'#7c8e7d');
  text('A little launch, together.',184,87,25,'#2c4846','600');
  text('A shared place for sketches, plans and the next good idea.',185,110,12,'#73857c');
  round(797,64,136,35,7,'#345f50');text('+  New idea',827,86,12,'#f4f3df','600');
  for(let i=0;i<3;i++){ellipse(720+i*19,82,12,12,['#baa5bb','#9ebdba','#dfbd9b'][i]);text(['A','R','J'][i],716+i*19,86,10,'#fff','600');}
  text('Board',185,146,12,'#345d50','600');text('Timeline',253,146,12,'#85948b');text('Files',333,146,12,'#85948b');
  ctx.fillStyle='#b4cdb8';ctx.fillRect(184,156,48,3);ctx.fillStyle='#d5dfd3';ctx.fillRect(184,160,749,1);
  const columns=[{x:183,title:'A little inspiration',count:'3',color:'#b69bb1'},{x:440,title:'Making it happen',count:'2',color:'#d1af78'},{x:697,title:'Ready to share',count:'2',color:'#7da58c'}];
  for(const column of columns){
    ellipse(column.x+5,186,4,4,column.color);text(column.title,column.x+17,190,12,'#52695c','600');text(column.count,column.x+218,190,11,'#8a9a8d');
  }
  function card(x,y,w,h,title,subtitle,tag,color){
    round(x,y+2,w,h,9,'#c6d3c733');round(x,y,w,h,9,'#fffef7');text(title,x+14,y+25,14,'#36534b','600');
    text(subtitle,x+14,y+47,11,'#839086');round(x+14,y+h-34,72,21,5,color);text(tag,x+24,y+h-19,9,'#557064','600');
    ellipse(x+w-26,y+h-23,10,10,'#c7d6c6');text('A',x+w-30,y+h-19,9,'#587565','600');
  }
  card(183,208,238,198,'A softer kind of welcome','A first look for the little garden shop','DESIGN','#efe2e9');
  // A tiny original color study on the inspiration card.
  round(197,266,210,87,7,'#e7e2cf');ellipse(253,307,45,31,'#b0c1a5');ellipse(306,302,38,32,'#d2b3a2');ellipse(346,319,35,24,'#879e8a');
  path('M209 342Q256 282 286 341Q330 281 394 342Z','#f5eed6');
  card(183,418,238,102,'A note to our neighbors','Friendly words, a simple invitation','WRITING','#e8eddf');
  card(440,208,238,126,'Build the first collection','Six pieces. One thoughtful story.','IN PROGRESS','#f1e5ca');
  round(455,279,205,5,3,'#e8eadc');round(455,279,121+Math.sin(t*.23)*5,5,3,'#a1b797');
  card(440,348,238,172,'The details make the day','Packaging, thank-you cards & care','DESIGN','#efe2e9');
  for(let i=0;i<3;i++){round(455+i*66,407,54,52,5,['#d9cdb3','#c4d2bb','#d1b8b7'][i]);path(`M${467+i*66} 438l14-16 10 16Z`,'#f7f0df');}
  card(697,208,237,115,'A name that feels like home','A small studio with a big welcome','DONE','#dcebdd');
  card(697,337,237,142,'The color story','Sage, clay and the morning light','DONE','#dcebdd');
  for(let i=0;i<5;i++)ellipse(721+i*39,406,13,13,['#536f61','#94ad91','#d0bea0','#cc9b8c','#e8dec3'][i]);
  text('Saved just now',817,522,10,'#82958a');
  // One fictional collaborator cursor gives life without fake account activity.
  const x=580+Math.sin(t*.29)*26,y=292+Math.cos(t*.36)*9;
  path(`M${x} ${y}l4 17 4-6 7-3Z`,'#b17c92','#fff7ee',1);round(x+12,y+15,45,19,4,'#b17c92');text('Riley',x+20,y+28,10,'#fff');
}

function drawCreative(ctx,t){
  const {round,text,ellipse,path}=drawingTools(ctx);
  ctx.clearRect(0,0,960,540);ctx.imageSmoothingEnabled=true;
  ctx.fillStyle='#434b52';ctx.fillRect(0,0,960,540);ctx.fillStyle='#29343b';ctx.fillRect(0,0,960,43);
  round(16,12,18,18,4,'#d8b995');path('M20 25L28 17M23 26L29 20',null,'#5d6963',2);
  text('Sketchbook',44,27,15,'#edf0e8','600');text('Garden study / Fictional creative session',193,27,12,'#acbcb8');
  text('Brush 06',778,27,11,'#c8d4cc');ellipse(928,22,8,8,'#a5baa0');
  ctx.fillStyle='#35414a';ctx.fillRect(0,43,55,497);ctx.fillStyle='#35414a';ctx.fillRect(813,43,147,497);
  for(let i=0;i<7;i++){
    const y=75+i*44;if(i===0)round(9,y-15,36,32,6,'#687d7b');
    if(i===0)path(`M19 ${y+7}l13-18 4 3-13 18Z`,'#d9dfce');
    else if(i===1){ctx.strokeStyle='#adbbb9';ctx.lineWidth=2;ctx.strokeRect(20,y-7,15,15);}
    else if(i===2){ctx.beginPath();ctx.arc(28,y,8,0,Math.PI*2);ctx.strokeStyle='#adbbb9';ctx.stroke();}
    else{path(`M20 ${y+6}l8-13 8 13Z`,null,'#adbbb9',1.6);}
  }
  text('COLOR STORY',829,73,10,'#a8bdb5','600');
  for(let i=0;i<8;i++)ellipse(841+(i%3)*39,100+Math.floor(i/3)*35,12,12,['#507f75','#82a18c','#b3b99b','#deb6a8','#e6c78b','#c68b83','#efdfbc','#566c77'][i]);
  text('LAYERS',829,223,10,'#a8bdb5','600');
  for(const [i,label]of ['Petals & light','Garden stems','Warm paper'].entries()){
    const y=246+i*52;round(823,y-5,128,42,5,i===0?'#50655f':'#3c4b50');round(832,y+2,28,28,3,['#dfb8aa','#8fae9c','#e8dfc7'][i]);
    text(label,869,y+19,10,'#d2ddd4');
  }
  text('Brush size',829,429,10,'#a8bdb5');round(829,443,112,3,2,'#6e827b');ellipse(883,444,5,5,'#d6ddc9');
  text('Opacity',829,478,10,'#a8bdb5');round(829,492,112,3,2,'#6e827b');ellipse(931,493,5,5,'#d6ddc9');
  // Warm paper, with a fine soft shadow inside a generous artboard.
  round(163,69,550,433,2,'#18292d33');round(159,65,550,433,2,'#eee4cd');
  const paper=ctx.createLinearGradient(159,65,709,498);paper.addColorStop(0,'#f7edda');paper.addColorStop(1,'#e8dcc2');ctx.fillStyle=paper;ctx.fillRect(159,65,550,433);
  ellipse(439,303,175,151,'#e0d8ba66');
  // A quiet botanical study, original curved brush shapes rather than a bitmap.
  const stems=[{x:364,y:435,tox:332,toy:188,c:'#678e79'},{x:397,y:437,tox:439,toy:142,c:'#567f72'},{x:436,y:441,tox:525,toy:235,c:'#6d9380'},{x:405,y:436,tox:560,toy:332,c:'#86a38b'}];
  for(const s of stems){path(`M${s.x} ${s.y}Q${s.x-8} ${s.toy+78} ${s.tox} ${s.toy}`,null,s.c,4);}
  const leaves=[[355,344,-.6,47,15],[337,286,-.7,43,15],[329,231,-.8,32,12],[400,333,.5,53,16],[416,268,.4,44,15],[428,204,.5,32,11],[470,354,.4,48,15],[495,294,-.7,38,13],[490,389,.15,53,14],[541,351,.5,36,12]];
  for(const [i,[x,y,a,w,h]]of leaves.entries()){
    ctx.save();ctx.translate(x,y);ctx.rotate(a);path(`M-${w} 0Q-${w*.35} -${h*2} ${w*.5} 0Q-${w*.35} ${h*1.65} -${w} 0Z`,i%3?'#91aa8b':'#618c7d');path(`M-${w*.9} 0L${w*.3} 0`,null,'#c0c5a280',1.1);ctx.restore();
  }
  function bloom(x,y,size,colors){
    for(let i=0;i<7;i++){const a=i*Math.PI*2/7;ctx.save();ctx.translate(x+Math.cos(a)*size*.28,y+Math.sin(a)*size*.28);ctx.rotate(a);ellipse(size*.35,0,size*.55,size*.3,colors[i%colors.length]);ctx.restore();}
    ellipse(x,y,size*.25,size*.21,'#d1a365');
    for(let i=0;i<9;i++){const a=i*2.4;ellipse(x+Math.cos(a)*size*.15,y+Math.sin(a)*size*.13,1.5,1.2,'#f8dfaa');}
  }
  bloom(333,185,36,['#e2b6a7','#ebc6b1','#d5a395']);bloom(440,147,27,['#dfc284','#efd69f','#d8b87e']);bloom(527,234,43,['#d69e99','#dfb0a5','#eac2b1']);
  for(const [x,y]of [[295,367],[590,302],[565,163],[318,124],[531,420]]){
    ellipse(x,y,2,2,'#bfa77b');path(`M${x-5} ${y-8}l5-5 5 5-5 5Z`,null,'#c6bb9680',1);
  }
  text('a little room to grow',323,470,14,'#8f9c83');
  // The brush traces a small vein while the simulation runs, then rests nearby.
  const phase=(Math.sin(t*.24)+1)/2,x=467+phase*54,y=359-phase*25;
  ctx.beginPath();ctx.moveTo(467,359);ctx.quadraticCurveTo(480+phase*15,345, x,y);ctx.strokeStyle='#c4cda6';ctx.lineWidth=1.6;ctx.lineCap='round';ctx.stroke();
  ctx.beginPath();ctx.arc(x,y,7,0,Math.PI*2);ctx.strokeStyle='#58766b99';ctx.lineWidth=1;ctx.stroke();
  path(`M${x+3} ${y-4}l15-18 4 4-15 17Z`,'#866e5a');path(`M${x+3} ${y-4}l4 3-8 5Z`,'#d7c098');
  ctx.fillStyle='#2c383d';ctx.fillRect(55,517,758,23);text('Garden study',72,533,10,'#b0c2b9');text('Original illustrated workbench · sample activity',275,533,10,'#a5b8b0');text('100%',756,533,10,'#c2cec5');
}
