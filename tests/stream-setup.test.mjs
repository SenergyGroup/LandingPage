import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {exportCollection} from '../stream-setup-export.mjs';
import {layout,normalize,VARIANTS,guideLayers} from '../public/stream-setup/layout.mjs';
import {stageMarkup} from '../public/stream-setup/preview.mjs';

function nativeSource(collection,slot){
  const kind=slot.type??({game:'game_capture',camera:'dshow_input',title:'text_gdiplus'}[slot.id]??'browser_source');
  const source=collection.sources.find(s=>s.id===kind&&(kind==='browser_source'?s.name.startsWith(`${slot.label} ·`):slot.id==='title'?s.name.startsWith('Scene message ·'):true));
  assert.ok(source,`native ${kind} exists for ${slot.id}`);
  return source;
}

test('all 3456 curated combinations preserve native kinds, scene names, stacking, bounds and visibility',()=>{
  let count=0;
  for(const [preset,variants]of Object.entries(VARIANTS))for(const {id:variant}of variants)for(const camera of ['off','left','right'])for(const size of ['small','medium','large'])for(let mask=0;mask<16;mask++){
    const options={preset,variant,camera,size,chat:!!(mask&1),alerts:!!(mask&2),goal:!!(mask&4),frame:!!(mask&8)};
    const model=layout(options),collection=exportCollection(options);
    const scene=collection.sources.find(s=>s.id==='scene'),items=scene.settings.items;
    assert.equal(collection.sources.filter(s=>s.id==='scene').length,1);
    assert.equal(new Set(collection.sources.map(s=>s.uuid)).size,collection.sources.length);
    assert.equal(scene.name,model.sceneName);
    assert.equal(collection.current_scene,model.sceneName);
    assert.equal(collection.current_program_scene,model.sceneName);
    assert.deepEqual(collection.scene_order,[{name:model.sceneName}]);
    const mainSource=nativeSource(collection,model.slots.find(s=>s.id==='game'));
    const mainItem=items.find(i=>i.source_uuid===mainSource.uuid);
    for(const slot of model.slots){
      assert.ok(slot.x>=0&&slot.y>=0&&slot.x+slot.width<=1920&&slot.y+slot.height<=1080,JSON.stringify({options,slot}));
      const source=nativeSource(collection,slot);
      const item=items.find(i=>i.source_uuid===source.uuid);
      assert.equal(item.visible,slot.visible);
      assert.equal(item.bounds.x,slot.width);assert.equal(item.bounds.y,slot.height);
      assert.ok(Math.abs((item.pos_rel.x*1080+1920)/2-slot.x)<0.001);
      assert.ok(Math.abs((item.pos_rel.y*1080+1080)/2-slot.y)<0.001);
      assert.equal(item.bounds_crop,slot.fit==='cover');
      assert.equal(item.bounds_type,slot.fit==='cover'?3:2);
      assert.equal(item.bounds_align,0);
      if(slot.id==='title'){
        assert.equal(source.settings.text,slot.text);
        assert.equal(source.versioned_id,'text_gdiplus_v3');
        assert.equal(source.settings.extents_cx,slot.width);
        assert.equal(source.settings.extents_cy,slot.height);
        assert.equal(items.some(i=>i.name==='Guide · title-guide'||i.name==='Guide label · title'),false);
        continue;
      }
      const guide=items.find(i=>i.name===`Guide · ${slot.id}-guide`);
      assert.equal(guide.visible,slot.visible);
      assert.ok(items.indexOf(guide)<items.indexOf(item));
      if(slot.id!=='game')assert.ok(items.indexOf(guide)>items.indexOf(mainItem));
    }
    const json=JSON.stringify(collection);
    assert.doesNotMatch(json,/https?:|file:|[A-Z]:\\|video_device_id":"[^\"]+|DesktopAudioDevice|AuxAudioDevice/);
    assert.equal(collection.sources.filter(s=>s.name.startsWith('Frame ·')).length,guideLayers(model).filter(l=>l.id.includes('-frame-')).length);
    for(const edge of guideLayers(model).filter(l=>l.id.includes('-frame-')))assert.ok(edge.width===4||edge.height===4,'frames must have transparent interiors');
    count++;
  }
  assert.equal(count,3456);
});

test('shared-window layouts export unconfigured Window Capture instead of Game Capture',()=>{
  for(const preset of ['sharing','guests'])for(const {id:variant}of VARIANTS[preset]){
    const options={preset,variant},model=layout(options),collection=exportCollection(options);
    const slot=model.slots.find(s=>s.id==='game'),source=nativeSource(collection,slot);
    assert.equal(slot.type,'window_capture');
    assert.equal(source.id,'window_capture');assert.equal(source.settings.window,'');
    assert.equal(source.settings.capture_audio,false);
    assert.equal(collection.sources.some(s=>s.id==='game_capture'),false);
    assert.equal(slot.visible,preset==='sharing'||variant==='presentation');
  }
});

test('guest feeds retain independent blank URLs, viewport dimensions, visibility and centered crop',()=>{
  for(const {id:variant}of VARIANTS.guests){
    const options={preset:'guests',variant},model=layout(options),collection=exportCollection(options);
    const guests=model.slots.filter(s=>s.id.startsWith('guest'));
    assert.equal(guests.length,variant==='panel'?2:1);
    for(const slot of guests){
      const source=nativeSource(collection,slot),item=collection.sources.find(s=>s.id==='scene').settings.items.find(i=>i.source_uuid===source.uuid);
      assert.equal(source.id,'browser_source');assert.equal(source.settings.url,'about:blank');
      assert.equal(source.settings.width,960);assert.equal(source.settings.height,540);
      assert.equal(source.settings.reroute_audio,false);assert.equal(source.muted,true);assert.equal(source.mixers,0);
      assert.equal(item.bounds_type,3);assert.equal(item.bounds_crop,true);assert.equal(item.bounds_align,0);
      assert.equal(item.visible,true);
    }
    const hidden=exportCollection({...options,guest1:false,guest2:false});
    for(const slot of guests){
      const source=nativeSource(hidden,slot);
      assert.equal(hidden.sources.find(s=>s.id==='scene').settings.items.find(i=>i.source_uuid===source.uuid).visible,false);
    }
  }
  const options={preset:'guests',variant:'panel',boxes:{guest2:{x:100,y:200,width:600,height:400,viewportWidth:800,viewportHeight:600}}};
  const model=layout(options),collection=exportCollection(options),slot=model.slots.find(s=>s.id==='guest2'),source=nativeSource(collection,slot);
  assert.equal(source.settings.width,800);assert.equal(source.settings.height,600);
  const item=collection.sources.find(s=>s.id==='scene').settings.items.find(i=>i.source_uuid===source.uuid);
  assert.deepEqual(item.bounds,{x:600,y:400});assert.deepEqual(item.pos,{x:100,y:200});
});

test('break defaults hide camera and capture while exporting an editable scene message, not a guide',()=>{
  for(const {id:variant,name}of VARIANTS.breaks){
    const options={preset:'breaks',variant},model=layout(options),collection=exportCollection(options);
    const scene=collection.sources.find(s=>s.id==='scene');
    assert.equal(model.sceneName,name);assert.equal(scene.name,name);
    for(const id of ['game','camera','alerts','goal']){
      const slot=model.slots.find(s=>s.id===id),source=nativeSource(collection,slot);
      assert.equal(slot.visible,false,`${variant}/${id} starts hidden`);
      assert.equal(scene.settings.items.find(i=>i.source_uuid===source.uuid).visible,false);
    }
    assert.equal(model.slots.find(s=>s.id==='chat').visible,variant!=='brb');
    const title=model.slots.find(s=>s.id==='title'),source=nativeSource(collection,title);
    assert.equal(title.text,name);assert.equal(source.settings.text,name);assert.equal(title.visible,true);
    const nonGuideItems=scene.settings.items.filter(i=>!i.name.startsWith('Guide'));
    assert.ok(nonGuideItems.some(i=>i.source_uuid===source.uuid&&i.visible),'message survives hiding setup guides');
    assert.equal(collection.sources.some(s=>s.name.startsWith('Frame · title-')),false);
  }
  const options={preset:'breaks',variant:'starting',message:'  Welcome\nback\u0000friends  ',title:false};
  const model=layout(options),collection=exportCollection(options),title=model.slots.find(s=>s.id==='title'),source=nativeSource(collection,title);
  assert.equal(title.text,'Welcome back friends');assert.equal(source.settings.text,title.text);
  assert.equal(collection.current_scene,'Starting soon');
  assert.equal(collection.sources.find(s=>s.id==='scene').settings.items.find(i=>i.source_uuid===source.uuid).visible,false);
  assert.equal(normalize({...options,message:'x'.repeat(200)}).message.length,100);
});

test('minimal and no-camera gameplay defaults express different useful visibility choices',()=>{
  const visible=variant=>Object.fromEntries(layout({preset:'gameplay',variant}).slots.map(s=>[s.id,s.visible]));
  assert.deepEqual(visible('minimal'),{game:true,camera:true,chat:false,alerts:true,goal:false});
  assert.deepEqual(visible('nocam'),{game:true,camera:false,chat:false,alerts:false,goal:false});
  assert.equal(layout({preset:'sharing',variant:'focus'}).slots.find(s=>s.id==='chat').visible,false);
  assert.equal(layout({preset:'sharing',variant:'focus'}).slots.find(s=>s.id==='alerts').visible,false);
});

test('untrusted options and preview-only styling cannot enter an export',()=>{
  const options=normalize({preset:'../../secret',camera:'__proto__',size:'massive',chat:'false',url:'https://private.invalid',theme:'messenger'});
  assert.equal(options.preset,'gameplay');assert.equal(options.chat,true);
  const output=JSON.stringify(exportCollection({...options,theme:'messenger',url:'https://private.invalid'}));
  assert.doesNotMatch(output,/private.invalid|messenger|paid|\.webp|\.mp4/);
  assert.doesNotMatch(stageMarkup(layout(), 'neutral'),/<image|<video/);
  assert.match(stageMarkup(layout(),'messenger'),/messenger\/chat.webp/);
});

test('camera fill math stays within a fixed slot across source resolutions',()=>{
  const {width,height}=layout().slots.find(s=>s.id==='camera');
  for(const [w,h]of [[1920,1080],[1280,720],[640,480],[1080,1920]]){
    const scale=Math.max(width/w,height/h),croppedX=(w*scale-width)/2,croppedY=(h*scale-height)/2;
    assert.ok(croppedX>=0&&croppedY>=0);
    assert.ok(Math.abs(w*scale-2*croppedX-width)<0.001);
    assert.ok(Math.abs(h*scale-2*croppedY-height)<0.001);
  }
});

test('reference was generated by target OBS and includes relative-coordinate fields',()=>{
  const fixture=JSON.parse(fs.readFileSync(new URL('./fixtures/obs/33.0.3-generated.json',import.meta.url)));
  const scene=fixture.sources.find(s=>s.id==='scene');
  assert.equal(scene.prev_ver,553648131);
  assert.ok(scene.settings.items[0].pos_rel);
  assert.deepEqual(scene.settings.items[0].scale_ref,{x:1920,y:1080});
  assert.equal(fixture.DesktopAudioDevice1,undefined);
});
