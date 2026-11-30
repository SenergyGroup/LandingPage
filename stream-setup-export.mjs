import fs from 'node:fs';
import {randomUUID} from 'node:crypto';
import {layout,guideLayers,PRESETS} from './public/stream-setup/layout.mjs';

// Captured from OBS 33.0.3, portable Windows, using its native Color source.
const reference=JSON.parse(fs.readFileSync(new URL('./tests/fixtures/obs/33.0.3-generated.json',import.meta.url),'utf8'));
const sourceReference=reference.sources.find(s=>s.id==='color_source');
const sceneReference=reference.sources.find(s=>s.id==='scene');
const itemReference=sceneReference.settings.items[0];
const clone=object=>structuredClone(object);
const colorValue=hex=>(0xff000000 | parseInt(hex.slice(5,7)+hex.slice(3,5)+hex.slice(1,3),16))>>>0;

export function exportCollection(input={}) {
  const model=layout(input), sources=[],items=[];
  function add(name,id,settings,slot,{versioned=id,visible=slot.visible,fit='contain'}={}) {
    const source={...clone(sourceReference),name,uuid:randomUUID(),id,versioned_id:versioned,settings,hotkeys:{},mixers:0,muted:true};
    const item={...clone(itemReference),name,source_uuid:source.uuid,id:items.length+1,locked:true,visible,
      pos:{x:slot.x,y:slot.y},pos_rel:{x:(2*slot.x-1920)/1080,y:2*slot.y/1080-1},
      bounds:{x:slot.width,y:slot.height},bounds_rel:{x:2*slot.width/1080,y:2*slot.height/1080},
      bounds_type:fit==='cover'?3:2,bounds_crop:fit==='cover',bounds_align:0,
      scale_ref:{x:1920,y:1080},scale:{x:1,y:1},scale_rel:{x:1,y:1}};
    sources.push(source);items.push(item);
  }
  for(const layer of guideLayers(model)) {
    if(layer.id==='title-guide'){
      const slot=model.slots.find(s=>s.id==='title');
      add('Scene message · edit this text','text_gdiplus',{text:slot.text,font:{face:'Arial',size:slot.fontSize,flags:1},color:0xffffff,opacity:100,outline:false,extents:true,extents_cx:slot.width,extents_cy:slot.height,align:'center',valign:'center'},slot,{versioned:'text_gdiplus_v3'});
      continue;
    }
    const prefix=layer.id==='background'?'Background':layer.id.includes('-frame-')?'Frame':'Guide';
    add(`${prefix} · ${layer.id}`,'color_source',{color:colorValue(layer.color),width:layer.width,height:layer.height},layer,{versioned:'color_source_v3'});
    if(!layer.id.endsWith('-guide')) continue;
    const slot=model.slots.find(slot=>`${slot.id}-guide`===layer.id);
    // Text remains native and can be hidden together with its guide in OBS.
    const inset=Math.min(16,Math.max(4,(slot.height-44)/2));
    const textSlot={...slot,x:slot.x+16,y:slot.y+inset,width:slot.width-32,height:Math.min(44,slot.height-inset*2)};
    add(`Guide label · ${slot.id}`,'text_gdiplus',{text:slot.label,font:{face:'Arial',size:24,flags:1},color:0xffffff,opacity:100,outline:false,extents:true,extents_cx:textSlot.width,extents_cy:textSlot.height,align:'center',valign:'center'},textSlot,{versioned:'text_gdiplus_v3'});
    if(slot.type==='window_capture')add('Screen · choose your window','window_capture',{window:'',cursor:true,client_area:true,capture_audio:false},slot);
    else if(slot.id==='game') add('Game · choose your window','game_capture',{capture_mode:'window',window:'',capture_cursor:true,capture_audio:false},slot);
    else if(slot.id==='camera') add('Camera · choose your device','dshow_input',{video_device_id:'',audio_device_id:'',use_custom_audio_device:false},slot,{fit:'cover'});
    else add(`${slot.label} · paste your live URL`,'browser_source',{url:'about:blank',width:slot.viewportWidth,height:slot.viewportHeight,fps:30,reroute_audio:false,shutdown:true},slot,{fit:slot.fit});
  }
  const scene={...clone(sceneReference),name:model.sceneName,uuid:randomUUID(),hotkeys:{},settings:{id_counter:items.length,custom_size:false,items}};
  const collection={...clone(reference),name:`Senergy · ${PRESETS[model.options.preset].name}`,sources:[...sources,scene],scene_order:[{name:model.sceneName}],current_scene:model.sceneName,current_program_scene:model.sceneName,modules:{}};
  return collection;
}
