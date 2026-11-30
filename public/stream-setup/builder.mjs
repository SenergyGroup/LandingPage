import {layout,normalize,PRESETS,VARIANTS,SOURCE_IDS,constrainBox} from './layout.mjs';
import {stageMarkup} from './preview.mjs';
import {baselineMarkup,createBaselineController} from './baseline.mjs';

const $=s=>document.querySelector(s),stage=$('#setup-stage'),world=$('#scene-world'),overlay=$('#selection-overlay');
const catalog=JSON.parse($('#demo-catalog').textContent),standard={id:'standard',name:'Standard widgets',description:'Simulated provider-style defaults.',parts:{}};
const families=[standard,...catalog],names={game:'Gameplay',camera:'Camera',chat:'Chat',alerts:'Alerts',goal:'Goal',guest1:'Guest 1',guest2:'Guest 2',title:'Message',scene:'Kit scene',music:'Music player'};
const videoIds=['game','camera','guest1','guest2'];
const widgetIds=['chat','alerts','goal','music','scene'];
const params=new URLSearchParams(location.search),reduced=matchMedia('(prefers-reduced-motion: reduce)');
let options=normalize({preset:params.get('preset'),variant:params.get('variant')}),styles={chat:'standard',alerts:'standard',goal:'standard',gameFrame:'standard',cameraFrame:'standard',guest1Frame:'standard',guest2Frame:'standard',scene:'standard',music:'mp3'};
let selected=options.preset==='breaks'?'title':'camera',modes={chat:'reflow',alerts:'reflow',goal:'reflow',scene:'scale',music:'scale'},locks={game:true,camera:true,chat:false,alerts:true,goal:true,guest1:true,guest2:true,title:false,scene:true,music:true};
let ratios=Object.fromEntries(layout(options).slots.map(s=>[s.id,s.width/s.height]));
let playing=false,clean=false,scale=1,drag=null,baseline=null,history=[],future=[],inspectionPlaying=false,inspectionController=null,inspectionZoom=false,inspectionDimensions=null;
const family=id=>families.find(s=>s.id===id)||standard;
const partFor=id=>videoIds.includes(id)?'frame':id==='scene'?options.variant:id==='music'&&options.musicView==='library'?'music-library':id;
const styleKey=id=>videoIds.includes(id)?id+'Frame':id;
const copy=value=>structuredClone(value);
const snapshot=()=>({options:copy(options),styles:copy(styles),modes:copy(modes),locks:copy(locks),ratios:copy(ratios)});
const slot=id=>layout(options).slots.find(s=>s.id===id);
const safeText=value=>String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
function emit(name,preset=options.preset){const detail={event:name,preset};window.senergyBuilderEvents||=[];window.senergyBuilderEvents.push(detail);if(window.senergyBuilderEvents.length>100)window.senergyBuilderEvents.shift();window.dispatchEvent(new CustomEvent('senergy:builder',{detail:{...detail}}));}
function remember(before=snapshot()){history.push(before);if(history.length>40)history.shift();future=[];syncHistory();}
function syncHistory(){$('#undo').disabled=!history.length;$('#redo').disabled=!future.length;}
function resetRatios(){ratios=Object.fromEntries(layout(options).slots.map(s=>[s.id,s.width/s.height]));}
function restore(state){options=normalize(state.options);styles=state.styles;modes=state.modes;locks=state.locks;ratios=state.ratios;render();}
function change(fn,message=''){remember();fn();render();$('#edit-status').textContent=message;$('#export-status').textContent='';}
function setBox(id,box,{resize=false}={}){
  const current=slot(id),next=constrainBox(box);options.boxes||={};
  if(widgetIds.includes(id)){
    const definition=family(stylePart(id)).parts[partFor(id)];
    next.viewportWidth=Math.max(definition?.minWidth||64,resize&&modes[id]==='reflow'?next.width:current.viewportWidth);
    next.viewportHeight=Math.max(definition?.minHeight||48,resize&&modes[id]==='reflow'?next.height:current.viewportHeight);
  }
  options.boxes[id]=next;
}
function adaptViewports(){for(const id of widgetIds)if(slot(id))setBox(id,slot(id),{resize:true});}
function setPane(pane){
  $('.editor-grid').dataset.pane=pane;
  document.querySelectorAll('[data-library]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.library===pane)));
  for(const id of ['layouts','styles','edit'])$(id==='layouts'?'#layout-library':id==='styles'?'#style-library':'#edit-library').hidden=id!==pane;
  $('#tool-panel').scrollTop=0;
}
function startingOptions(preset,variant){return normalize({preset,variant,...(preset==='sidebar'?{camera:'right'}:{})});}
function configureExtras(style=styles.chat){
  const kit=family(style);
  if(options.preset==='breaks'&&kit.parts[options.variant]){styles.scene=style;options.scene=true;options.title=false;options.chat=false;}
  else if(options.preset==='breaks'){if(typeof options.scene==='boolean')options.scene=false;options.title=true;options.chat=options.variant!=='brb';}
  if(kit.parts.music){styles.music=style;options.music=options.preset!=='breaks';}
  else if(typeof options.music==='boolean')options.music=false;
}
function applyLayout(preset,variant){
  change(()=>{options={...startingOptions(preset,variant),musicView:options.musicView};configureExtras();resetRatios();adaptViewports();selected=options.preset==='breaks'?(options.scene?'scene':'title'):options.camera==='off'?'game':'camera';},'Layout applied. Undo restores your arrangement.');
  emit('preset_selected');
}
function fitProduct(id){
  const s=slot(id),p=family(stylePart(id)).parts[partFor(id)];if(!p)return;
  modes[id]='reflow';ratios[id]=p.width/p.height;
  setBox(id,{...s,x:s.x+(s.width-p.width)/2,y:s.y>540?s.y+s.height-p.height:s.y,width:p.width,height:p.height},{resize:true});
}
function needsNativeSize(id){
  const s=slot(id),p=family(stylePart(id)).parts[partFor(id)];
  return !!p&&[['width',p.width],['height',p.height],['viewportWidth',Math.max(p.width,p.minWidth||0)],['viewportHeight',Math.max(p.height,p.minHeight||0)]].some(([key,value])=>Math.abs(s[key]-value)>1);
}
function placeCamera(value,reposition=false){
  const current=slot('camera');
  options.layoutSide||=options.camera==='right'?'right':'left';
  options.camera=value;
  if(reposition&&value!=='off')setBox('camera',{...current,x:value==='left'?48:1920-current.width-48});
}
function fitRatio(box,ratio,maxWidth=1920,maxHeight=1080){
  const width=Math.max(Math.max(64,48*ratio),Math.min(box.width,maxWidth,maxHeight*ratio));
  return {...box,width,height:width/ratio};
}
function stylePart(id){return styles[styleKey(id)]||'standard';}
function send(frame,action){frame.contentWindow?.postMessage({type:'senergy-demo',action},'*');}
function allFrames(action){world.querySelectorAll('iframe').forEach(f=>send(f,action));}
window.addEventListener('message',event=>{
  if(event.data?.type!=='senergy-demo-ready')return;
  const frame=[...document.querySelectorAll('#scene-world iframe, #inspection-stage iframe')].find(f=>f.contentWindow===event.source);
  if(frame)send(frame,(frame.closest('#inspection-stage')?inspectionPlaying:playing)?'play':'pause');
});
function iframe(style,part){return `<iframe title="${safeText(family(style).name)} ${part} fictional demo" src="/stream-setup/demo/${style}/${part}" sandbox="allow-scripts" tabindex="-1" loading="eager" referrerpolicy="no-referrer"></iframe>`;}
function mountSources(){
  let rebuilt=false;
  const model=layout(options),active=new Set(model.slots.map(s=>s.id));
  world.querySelectorAll('[data-source]').forEach(n=>{if(!active.has(n.dataset.source)){n.remove();rebuilt=true;}});
  for(const [layer,s]of model.slots.entries()){
    let node=world.querySelector(`[data-source="${s.id}"]`);
    if(!node){node=document.createElement('div');node.className='scene-source';node.dataset.source=s.id;node.tabIndex=0;node.setAttribute('role','button');world.append(node);}
    const style=stylePart(s.id),product=family(style).parts[partFor(s.id)];
    const key=[s.id,style,partFor(s.id),options.frame,s.context,s.text,s.fontSize].join(':');
    if(node.dataset.key!==key){
      rebuilt=true;node.dataset.key=key;
      const native=videoIds.includes(s.id),genuine=!native&&style!=='standard'&&product;
      node.dataset.baseline=String(!genuine);
      node.innerHTML=`<div class="source-visual">${s.id==='title'?`<div class="scene-message" style="font-size:${s.fontSize}px">${safeText(s.text)}</div>`:genuine?iframe(style,partFor(s.id)):baselineMarkup(s.id,s.context||'game')}</div>${native&&options.frame?(style!=='standard'&&product?`<div class="product-frame">${iframe(style,'frame')}</div>`:'<div class="basic-frame"></div>'):''}`;
    }
    node.dataset.visible=String(s.visible);node.dataset.playing=String(playing);node.tabIndex=s.visible&&!clean?0:-1;
    node.setAttribute('aria-label',`${names[s.id]}, ${s.width} by ${s.height} pixels. Use arrow keys to move.`);
    Object.assign(node.style,{left:s.x+'px',top:s.y+'px',width:s.width+'px',height:s.height+'px',zIndex:layer});
    // A Browser Source's viewport can differ from its display bounds. Keep both.
    const visual=node.querySelector('.source-visual'),frame=visual.querySelector('iframe');
    if(frame){const ratio=Math.min(s.width/s.viewportWidth,s.height/s.viewportHeight);Object.assign(frame.style,{width:s.viewportWidth+'px',height:s.viewportHeight+'px',transform:`translate(${(s.width-s.viewportWidth*ratio)/2}px,${(s.height-s.viewportHeight*ratio)/2}px) scale(${ratio})`});}
    else if(!videoIds.includes(s.id)&&s.id!=='title'){
      const content=visual.firstElementChild,ratio=Math.min(s.width/s.viewportWidth,s.height/s.viewportHeight);
      Object.assign(content.style,{width:s.viewportWidth+'px',height:s.viewportHeight+'px',transformOrigin:'top left',transform:`translate(${(s.width-s.viewportWidth*ratio)/2}px,${(s.height-s.viewportHeight*ratio)/2}px) scale(${ratio})`});
    }
    node.querySelectorAll('.product-frame iframe').forEach(f=>{const factor=Math.max(1,(product?.minWidth||0)/s.width,(product?.minHeight||0)/s.height);Object.assign(f.style,{width:s.width*factor+'px',height:s.height*factor+'px',transform:`scale(${1/factor})`});});
  }
  if(rebuilt){baseline?.destroy();baseline=createBaselineController(world);baseline.setPlaying(playing);}
  updateScale();
}
function updateScale(){scale=stage.clientWidth/1920;world.style.transform=`scale(${scale})`;drawSelection();}
new ResizeObserver(updateScale).observe(stage);
function drawSelection(){
  overlay.replaceChildren();if(clean||!$('#guides').checked)return;
  const s=slot(selected);if(!s?.visible)return;
  const box=document.createElement('div');box.className='selection-box';
  Object.assign(box.style,{left:s.x*scale+'px',top:s.y*scale+'px',width:s.width*scale+'px',height:s.height*scale+'px'});
  box.innerHTML=`<span class="selection-tag" style="${s.y*scale<24?'top:2px;left:2px':''}">${names[selected]} · ${Math.round(s.width)} × ${Math.round(s.height)}</span>${['nw','ne','sw','se'].map(c=>`<button class="resize-handle" data-corner="${c}" aria-label="Resize ${names[selected]} ${c} corner; arrow keys change size"></button>`).join('')}`;
  overlay.append(box);
  const tag=box.querySelector('.selection-tag'),tw=tag.getBoundingClientRect().width;
  tag.style.left=Math.max(-s.x*scale,Math.min(0,stage.clientWidth-s.x*scale-tw-2))+'px';
  if(drag&&$('#snap').checked)overlay.insertAdjacentHTML('beforeend','<div class="alignment-guide vertical"></div><div class="alignment-guide horizontal"></div>');
}
function renderLibrary(){
  $('#scene-category').value=options.preset;
  $('#variant-cards').innerHTML=VARIANTS[options.preset].map(v=>`<button class="variant-card" data-variant="${v.id}" aria-pressed="${v.id===options.variant}">${stageMarkup(layout(startingOptions(options.preset,v.id)))}<strong>${v.name}</strong></button>`).join('');
  const applied=new Set(layout(options).slots.filter(s=>s.visible&&s.id!=='title').map(s=>stylePart(s.id)));
  $('#style-cards').innerHTML=families.map(f=>`<button class="style-card" data-style="${f.id}" aria-pressed="${applied.size===1&&applied.has(f.id)}"><span class="style-swatch" aria-hidden="true">${{standard:'Aa',messenger:':)',win95:'95',xp:'XP',irc:'#',mp3:'♫'}[f.id]}</span><span><b>${f.name}</b></span></button>`).join('');
  const original=layout({...options,boxes:undefined}).slots;
  const edited=layout(options).slots.some((s,i)=>['x','y','width','height'].some(k=>s[k]!==original[i][k]));
  $('#layout-name').textContent=VARIANTS[options.preset].find(v=>v.id===options.variant).name+(edited?' · edited':'');
  $('#canvas-title').textContent=$('#layout-name').textContent;$('#category-label').textContent=PRESETS[options.preset].name.toUpperCase();
  $('#fit-widgets-card').hidden=!widgetIds.some(id=>slot(id)?.visible&&needsNativeSize(id));
  $('#matching-products').innerHTML=catalog.filter(f=>f.href).map(f=>`<a data-product="${f.id}" href="${safeText(f.href)}" target="_blank" rel="noopener noreferrer">${f.name}${f.id==='irc'?' chat':' kit'}</a>`).join('');
}
function renderSources(){
  $('#source-list').innerHTML=layout(options).slots.map(s=>`<div class="source-chip" data-selected="${s.id===selected}" data-visible="${s.visible}"><button data-select="${s.id}" aria-pressed="${s.id===selected}">${names[s.id]}</button><button data-toggle="${s.id}" class="visibility-button" aria-label="${s.visible?'Hide':'Show'} ${names[s.id]}" aria-pressed="${s.visible}">${s.visible?'◉':'○'}</button></div>`).join('');
  $('#show-frames').checked=options.frame;
}
function syncInspector(){
  const s=slot(selected),part=partFor(selected),style=family(stylePart(selected)),definition=style.parts[part],widget=widgetIds.includes(selected);
  $('#selected-title').textContent=names[selected];$('#selected-type').textContent=selected==='title'?'Editable OBS text':selected==='scene'?'Full-canvas kit scene':selected==='music'?'LimeLink music player':s.type==='window_capture'?'Shared application window':selected==='game'?'Native game capture':selected==='camera'?'Native video capture':selected.startsWith('guest')?'Personal guest-feed URL in OBS':'Browser Source';
  $('#title-editor').hidden=selected!=='title';$('.piece-style').hidden=selected==='title';if(selected==='title'){$('#scene-message').value=s.text;$('#message-sizing').textContent=s.fontSize<24?'Text is very small. Enlarge the message box for better readability.':`Text fits automatically · ${s.fontSize} px in OBS`;}
  $('#music-view-field').hidden=selected!=='music';$('#music-view').value=options.musicView||'compact';
  for(const key of ['x','y','width','height'])$('#box-'+key).value=Math.round(s[key]);
  $('#lock-aspect').checked=locks[selected]||modes[selected]==='scale';$('#lock-aspect').disabled=modes[selected]==='scale';
  $('#widget-sizing').hidden=!widget;$('#resize-mode').value=modes[selected]||'reflow';
  $('#resize-explainer').textContent=modes[selected]==='scale'?'Keeps the widget viewport fixed. The whole widget scales, including its text.':'Changes the widget viewport. Text wraps naturally; the design reflows.';
  $('#viewport-readout').textContent=`Viewport ${s.viewportWidth} × ${s.viewportHeight} → scene ${Math.round(s.width)} × ${Math.round(s.height)}`;
  $('.camera-placement').hidden=selected!=='camera';$('#camera').value=options.camera;
  $('#source-style').innerHTML=families.filter(f=>(f.id==='standard'&&!['scene','music'].includes(selected))||f.parts[part]).map(f=>`<option value="${f.id}" ${f.id===style.id?'selected':''}>${f.name}${part==='frame'?' frame':''}</option>`).join('');
  const protectedFit=widget&&modes[selected]==='reflow'&&(s.viewportWidth>s.width||s.viewportHeight>s.height);
  $('#style-note').textContent=[definition?.note||'Connect your own source in OBS.',protectedFit?`This design uses a minimum viewport of ${definition?.minWidth||64} × ${definition?.minHeight||64}. It is fitted proportionally into your smaller box so the artwork stays complete.`: '',style.note||'',s.width<260&&widget?'Use Close-up to check small text.':''].filter(Boolean).join(' ');
  $('#recommended-shape').disabled=!definition;$('#matching-piece').hidden=!style.href;
  $('#piece-fit').hidden=!definition||(!protectedFit&&Math.abs(s.width-definition.width)<2&&Math.abs(s.height-definition.height)<2);
  $('#fit-reason').textContent=protectedFit?'The design is fitted into a compact box. Give it room, or open a close-up.':`Try this design’s native ${definition?.width||''} × ${definition?.height||''} starting size.`;
  if(style.href)$('#matching-piece').href=style.href;
}
function render(){if(!slot(selected))selected=layout(options).slots.find(s=>s.visible)?.id||'camera';names.game=slot('game').type==='window_capture'?'Screen':'Gameplay';renderLibrary();mountSources();renderSources();syncInspector();syncHistory();syncPlayback();}
function choose(id,open=true,scroll=false){selected=id;renderSources();syncInspector();drawSelection();if(open&&$('.editor-grid').dataset.pane!=='edit')setPane('edit');if(scroll&&matchMedia('(max-width:720px)').matches)$('#editor').scrollIntoView({block:'start'});}
function syncPlayback(){
  $('#play-demo').textContent=playing?'Pause scene':'Play scene';$('#play-demo').setAttribute('aria-pressed',String(playing));$('#scene-state').textContent=playing?'DEMO PLAYING':'DEMO PAUSED';
  $('[data-demo-event=music]').hidden=!slot('music')?.visible;
  world.querySelectorAll('.scene-source').forEach(n=>n.dataset.playing=String(playing));
}
function setPlaying(value){playing=value;baseline?.setPlaying(value);allFrames(value?'play':'pause');syncPlayback();}
window.addEventListener('message',event=>{if(event.source===parent&&event.origin===location.origin&&event.data?.type==='senergy-builder-window'&&event.data.action==='pause'){setPlaying(false);inspectionPause();}});

$('#scene-category').addEventListener('change',e=>applyLayout(e.target.value));
$('#variant-cards').addEventListener('click',e=>{const b=e.target.closest('[data-variant]');if(b)applyLayout(options.preset,b.dataset.variant);});
document.querySelectorAll('[data-library]').forEach(b=>b.addEventListener('click',()=>setPane(b.dataset.library)));
$('#style-cards').addEventListener('click',e=>{const b=e.target.closest('[data-style]');if(!b)return;change(()=>{Object.keys(styles).filter(k=>!['scene','music'].includes(k)).forEach(k=>styles[k]=b.dataset.style);configureExtras(b.dataset.style);resetRatios();adaptViewports();if(options.scene)selected='scene';},'Look applied. Positions and sizes are unchanged; native viewports keep each design complete.');});
$('#source-style').addEventListener('change',e=>change(()=>{styles[styleKey(selected)]=e.target.value;if(widgetIds.includes(selected))setBox(selected,slot(selected),{resize:true});},'Style changed for this piece. Shape and position are preserved.'));
$('#music-view').addEventListener('change',e=>change(()=>{options.musicView=e.target.value;fitProduct('music');modes.music='scale';locks.music=true;},'Player view changed. Drag a corner to resize it.'));
$('#source-list').addEventListener('click',e=>{
  const pick=e.target.closest('[data-select]'),toggle=e.target.closest('[data-toggle]');if(pick)choose(pick.dataset.select,true,true);
  if(toggle){const id=toggle.dataset.toggle;change(()=>{if(id==='camera'){const s=slot('camera');placeCamera(options.camera==='off'?(s.x+s.width/2>960?'right':'left'):'off');}else options[id]=!slot(id).visible;});}
});
$('#show-frames').addEventListener('change',e=>change(()=>options.frame=e.target.checked));
$('#camera').addEventListener('change',e=>change(()=>placeCamera(e.target.value,true),'Camera placement updated. Other sources stay put.'));
$('#lock-aspect').addEventListener('change',e=>{remember();locks[selected]=e.target.checked;if(locks[selected]){const s=slot(selected);ratios[selected]=s.width/s.height;}});
$('#resize-mode').addEventListener('change',e=>change(()=>{modes[selected]=e.target.value;const s=slot(selected);if(e.target.value==='reflow'){setBox(selected,s,{resize:true});}else{locks[selected]=true;ratios[selected]=s.width/s.height;}}));
for(const key of ['x','y','width','height'])$('#box-'+key).addEventListener('change',e=>{
  const value=Number(e.target.value);if(!Number.isFinite(value)){syncInspector();return;}
  change(()=>{const s=slot(selected);let box={...s,[key]:value};if(['width','height'].includes(key)&&(locks[selected]||modes[selected]==='scale')){if(key==='height')box.width=value*ratios[selected];box=fitRatio(box,ratios[selected]);}setBox(selected,box,{resize:['width','height'].includes(key)});},'Source updated. Values are kept inside the canvas.');
});
document.querySelectorAll('[data-shape]').forEach(b=>b.addEventListener('click',()=>change(()=>{const s=slot(selected),ratio={wide:16/9,square:1,tall:3/4}[b.dataset.shape];modes[selected]='reflow';ratios[selected]=ratio;setBox(selected,fitRatio(s,ratio),{resize:true});},'Shape changed. Widget text reflows to the new viewport.')));
$('#recommended-shape').addEventListener('click',()=>change(()=>fitProduct(selected),'Native size applied. Undo restores the previous size.'));
$('#fit-widgets').addEventListener('click',()=>{const ids=widgetIds.filter(id=>slot(id)?.visible&&needsNativeSize(id));if(ids.length)change(()=>{for(const id of ids)fitProduct(id);},'Native widget sizes applied. Undo restores your arrangement.');});
$('#scene-message').addEventListener('change',e=>change(()=>options.message=e.target.value,'Scene message updated.'));
document.querySelectorAll('[data-nudge]').forEach(b=>b.addEventListener('click',()=>change(()=>{const s=slot(selected),d=b.dataset.nudge;setBox(selected,{...s,x:s.x+(d==='left'?-10:d==='right'?10:0),y:s.y+(d==='up'?-10:d==='down'?10:0)});})));
$('#reset-source').addEventListener('click',()=>change(()=>{if(options.boxes)delete options.boxes[selected];const s=slot(selected);ratios[selected]=s.width/s.height;setBox(selected,s,{resize:true});},'This source is back at its layout position.'));
$('#reset-layout').addEventListener('click',()=>{applyLayout(options.preset,options.variant);$('.more-options').open=false;});
$('#undo').addEventListener('click',()=>{if(!history.length)return;future.push(snapshot());restore(history.pop());$('#edit-status').textContent='Change undone.';});
$('#redo').addEventListener('click',()=>{if(!future.length)return;history.push(snapshot());restore(future.pop());$('#edit-status').textContent='Change restored.';});
$('#guides').addEventListener('change',drawSelection);
$('#preview-mode').addEventListener('click',()=>{clean=!clean;$('.editor-grid').classList.toggle('is-preview',clean);$('#preview-mode').setAttribute('aria-pressed',String(clean));$('#preview-mode').textContent=clean?'Back to editing':'Full preview';world.querySelectorAll('.scene-source').forEach(n=>n.tabIndex=clean?-1:n.dataset.visible==='true'?0:-1);updateScale();});
$('#play-demo').addEventListener('click',()=>setPlaying(!playing));
document.querySelectorAll('[data-demo-event]').forEach(b=>b.addEventListener('click',()=>{baseline?.action(b.dataset.demoEvent);allFrames(b.dataset.demoEvent);$('.event-menu').open=false;}));
document.addEventListener('visibilitychange',()=>{if(document.hidden)setPlaying(false);});reduced.addEventListener('change',()=>setPlaying(false));

function inspectionPause(){inspectionPlaying=false;inspectionController?.setPlaying(false);$('#inspection-stage').querySelectorAll('iframe').forEach(f=>send(f,'pause'));$('#inspection-play').textContent='Play this source';}
function sizeInspection(){
  if(!inspectionDimensions)return;const {width,height}=inspectionDimensions;
  const ratio=inspectionZoom?1:Math.min((Math.min(820,innerWidth-24)-32)/width,Math.min(620,innerHeight*.55)/height);
  Object.assign($('#inspection-stage').style,{width:width*ratio+'px',height:height*ratio+'px'});
  const node=$('#inspection-stage').firstElementChild;if(node)node.style.transform=`scale(${ratio})`;
  $('#inspection-zoom').textContent=inspectionZoom?'Fit to view':'Actual size';$('#inspection-zoom').setAttribute('aria-pressed',String(inspectionZoom));
  const viewport=$('#inspection-scroll');
  $('#inspection-pan-hint').hidden=!(inspectionZoom&&(viewport.scrollWidth>viewport.clientWidth+1||viewport.scrollHeight>viewport.clientHeight+1));
}
$('#inspect-source').addEventListener('click',()=>{
  setPlaying(false);inspectionPause();const s=slot(selected),container=$('#inspection-stage'),node=world.querySelector(`[data-source="${selected}"]`).cloneNode(true);
  node.removeAttribute('tabindex');node.removeAttribute('role');node.dataset.visible='true';
  if(node.dataset.baseline==='true'&&selected!=='title'){const visual=node.querySelector('.source-visual'),sizing=visual.firstElementChild?.style.cssText||'';visual.innerHTML=baselineMarkup(selected,s.context||'game');visual.firstElementChild.style.cssText=sizing;}
  const widget=widgetIds.includes(selected),width=widget?s.viewportWidth:s.width,height=widget?s.viewportHeight:s.height;
  if(widget){Object.assign(node.style,{width:width+'px',height:height+'px'});const content=node.querySelector('.source-visual').firstElementChild;Object.assign(content.style,{width:width+'px',height:height+'px',transform:'none'});}
  container.replaceChildren(node);inspectionDimensions={width,height};inspectionZoom=false;sizeInspection();
  inspectionController?.destroy();inspectionController=createBaselineController(container);
  $('#inspection-title').textContent=names[selected]+' · '+family(stylePart(selected)).name;
  $('#inspection-size').textContent=`Viewport ${s.viewportWidth} × ${s.viewportHeight} · on canvas ${Math.round(s.width)} × ${Math.round(s.height)}`;
  $('#inspection-event').hidden=!widget||selected==='scene';$('#inspection-event').textContent=selected==='music'?'Next track':'Send a demo event';$('#source-preview').showModal();
});
$('#inspection-zoom').addEventListener('click',()=>{inspectionZoom=!inspectionZoom;sizeInspection();});window.addEventListener('resize',()=>{if($('#source-preview').open)sizeInspection();});
$('#close-inspection').addEventListener('click',()=>$('#source-preview').close());
$('#source-preview').addEventListener('close',()=>{inspectionPause();inspectionController?.destroy();inspectionController=null;$('#inspection-stage').replaceChildren();});
$('#inspection-play').addEventListener('click',()=>{inspectionPlaying=!inspectionPlaying;inspectionController?.setPlaying(inspectionPlaying);$('#inspection-stage').querySelectorAll('iframe').forEach(f=>send(f,inspectionPlaying?'play':'pause'));$('#inspection-play').textContent=inspectionPlaying?'Pause this source':'Play this source';});
$('#inspection-event').addEventListener('click',()=>{const action=selected==='alerts'?'alert':selected;inspectionController?.action(action);$('#inspection-stage').querySelectorAll('iframe').forEach(f=>send(f,action));});
document.addEventListener('visibilitychange',()=>{if(document.hidden)inspectionPause();});reduced.addEventListener('change',inspectionPause);

function beginDrag(e){
  if(clean||e.button!==0)return;
  const handle=e.target.closest('[data-corner]'),node=e.target.closest('[data-source]');if(!handle&&!node)return;
  const id=handle?selected:node.dataset.source;choose(id);
  drag={id,corner:handle?.dataset.corner,startX:e.clientX,startY:e.clientY,box:{...slot(id)},before:snapshot(),pointer:e.pointerId};
  stage.setPointerCapture(e.pointerId);e.preventDefault();drawSelection();
}
stage.addEventListener('pointerdown',beginDrag);
stage.addEventListener('pointermove',e=>{
  if(!drag||drag.pointer!==e.pointerId)return;
  const dx=(e.clientX-drag.startX)/scale,dy=(e.clientY-drag.startY)/scale,origin=drag.box,box={...origin};
  const snap=v=>$('#snap').checked?Math.round(v/8)*8:Math.round(v);
  if(!drag.corner){box.x=snap(origin.x+dx);box.y=snap(origin.y+dy);}
  else{
    const west=drag.corner.includes('w'),north=drag.corner.includes('n');
    box.width=Math.max(64,snap(origin.width+(west?-dx:dx)));box.height=Math.max(48,snap(origin.height+(north?-dy:dy)));
    const maxWidth=west?origin.x+origin.width:1920-origin.x,maxHeight=north?origin.y+origin.height:1080-origin.y;
    if(locks[drag.id]||modes[drag.id]==='scale'){
      const ratio=ratios[drag.id];
      if(Math.abs(dx)>=Math.abs(dy))box.height=box.width/ratio;else box.width=box.height*ratio;
      Object.assign(box,fitRatio(box,ratio,maxWidth,maxHeight));
    }
    else{box.width=Math.min(box.width,maxWidth);box.height=Math.min(box.height,maxHeight);}
    box.x=west?origin.x+origin.width-box.width:origin.x;box.y=north?origin.y+origin.height-box.height:origin.y;
  }
  setBox(drag.id,box,{resize:!!drag.corner});mountSources();syncInspector();
});
function endDrag(e){if(!drag||e.pointerId!==drag.pointer)return;const {before,id,corner}=drag;drag=null;if(JSON.stringify(before.options)!==JSON.stringify(options))remember(before);render();const focus=corner?overlay.querySelector(`[data-corner="${corner}"]`):world.querySelector(`[data-source="${id}"]`);focus?.focus({preventScroll:true});$('#edit-status').textContent='Canvas arrangement updated.';}
stage.addEventListener('pointerup',endDrag);stage.addEventListener('pointercancel',e=>{if(!drag)return;const before=drag.before;drag=null;restore(before);});
stage.addEventListener('keydown',e=>{
  if(clean||!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key))return;
  const source=e.target.closest('[data-source]');if(source)selected=source.dataset.source;
  const amount=e.shiftKey?10:1,dx=e.key==='ArrowLeft'?-amount:e.key==='ArrowRight'?amount:0,dy=e.key==='ArrowUp'?-amount:e.key==='ArrowDown'?amount:0,corner=e.target.closest('[data-corner]')?.dataset.corner,resize=!!corner;
  e.preventDefault();change(()=>{const s=slot(selected);let box={...s};if(resize){box.width+=dx;box.height+=dy;if(locks[selected]||modes[selected]==='scale'){if(!dx)box.width=box.height*ratios[selected];box=fitRatio(box,ratios[selected]);}}else{box.x+=dx;box.y+=dy;}setBox(selected,box,{resize});});
  if(corner)overlay.querySelector(`[data-corner="${corner}"]`)?.focus();
});
world.addEventListener('focusin',e=>{const n=e.target.closest('[data-source]');if(n)choose(n.dataset.source);});
document.addEventListener('keydown',e=>{if(/INPUT|SELECT|TEXTAREA/.test(e.target.tagName))return;if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'){e.preventDefault();$(e.shiftKey?'#redo':'#undo').click();}});
$('#download-setup').addEventListener('click',async()=>{
  const button=$('#download-setup'),status=$('#export-status'),chosen=copy(options);button.disabled=true;
  try{const response=await fetch('/stream-setup/export',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(chosen)});if(!response.ok)throw new Error();
    const blob=await response.blob(),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=`senergy-${chosen.preset}-obs.json`;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);emit('export_downloaded',chosen.preset);status.textContent='JSON sent to your browser. Import it in OBS, then connect your own devices and live widget URLs.';
  }catch{status.textContent='The download could not be prepared. Please try again.';}finally{button.disabled=false;}
});
$('#matching-products').addEventListener('click',e=>{if(e.target.closest('a'))emit('product_clicked');});$('#matching-piece').addEventListener('click',()=>emit('product_clicked'));
// Read-only inspection for local acceptance; contains only allowlisted geometry/style IDs.
Object.defineProperty(window,'senergyCanvasState',{get:()=>({...snapshot(),selected,playing,model:layout(options)})});
render();emit('builder_opened');
