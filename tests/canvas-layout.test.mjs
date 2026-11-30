import test from 'node:test';
import assert from 'node:assert/strict';
import {CANVAS,PRESETS,VARIANTS,SOURCE_IDS,normalize,constrainBox,messageFontSize,layout} from '../public/stream-setup/layout.mjs';
import {exportCollection} from '../stream-setup-export.mjs';

const rect=s=>({x:s.x,y:s.y,width:s.width,height:s.height});
function inside(box,label){
  for(const key of ['x','y','width','height'])assert.ok(Number.isFinite(box[key]),`${label}: ${key} is finite`);
  assert.ok(box.x>=0&&box.y>=0&&box.width>0&&box.height>0,`${label}: positive rectangle`);
  assert.ok(box.x+box.width<=CANVAS.width&&box.y+box.height<=CANVAS.height,`${label}: rectangle stays inside canvas (${JSON.stringify(box)})`);
}
function liveItem(collection,id){
  const prefixes={camera:'Camera ·',chat:'CHAT ·',alerts:'ALERTS ·',goal:'GOAL ·',guest1:'GUEST 1 ·',guest2:'GUEST 2 ·',title:'Scene message ·',scene:'KIT SCENE ·',music:'MUSIC PLAYER ·'};
  const source=collection.sources.find(s=>id==='game'?['game_capture','window_capture'].includes(s.id):s.name.startsWith(prefixes[id]));
  assert.ok(source,`native source exists for ${id}`);
  const item=collection.sources.find(s=>s.id==='scene').settings.items.find(i=>i.source_uuid===source.uuid);
  assert.ok(item,`scene item exists for ${id}`);
  return {source,item};
}

test('24 curated variations keep every native source inside the canvas across 3456 control combinations',()=>{
  assert.deepEqual(Object.keys(PRESETS),['gameplay','sidebar','chatting','sharing','guests','breaks']);
  assert.deepEqual(Object.fromEntries(Object.entries(VARIANTS).map(([key,variants])=>[key,variants.length])),{gameplay:6,sidebar:4,chatting:4,sharing:4,guests:3,breaks:3});
  assert.equal(Object.values(VARIANTS).flat().length,24);
  let checked=0;
  for(const [preset,variants]of Object.entries(VARIANTS))for(const {id:variant}of variants)
    for(const camera of ['off','left','right'])for(const size of ['small','medium','large'])for(let mask=0;mask<16;mask++){
      const input={preset,variant,camera,size,chat:!!(mask&1),alerts:!!(mask&2),goal:!!(mask&4),frame:!!(mask&8)};
      const model=layout(input),collection=exportCollection(input);
      assert.equal(model.options.variant,variant);
      for(const slot of model.slots){
        inside(slot,`${preset}/${variant}/${slot.id}`);
        const {source,item}=liveItem(collection,slot.id);
        const kind=slot.type??({game:'game_capture',camera:'dshow_input',title:'text_gdiplus'}[slot.id]??'browser_source');
        assert.equal(source.id,kind,`${preset}/${variant}/${slot.id}: native kind`);
        assert.deepEqual(item.pos,{x:slot.x,y:slot.y});
        assert.deepEqual(item.bounds,{x:slot.width,y:slot.height});
        assert.equal(item.visible,slot.visible);
        if(source.id==='browser_source'){
          assert.equal(source.settings.width,slot.viewportWidth);
          assert.equal(source.settings.height,slot.viewportHeight);
          assert.equal(source.settings.url,'about:blank');
        }
      }
      checked++;
    }
  assert.equal(checked,3456);
});

test('classic defaults retain the previously imported neutral sample rectangles',()=>{
  assert.deepEqual(layout().slots.map(s=>({id:s.id,...rect(s)})),[
    {id:'game',x:0,y:0,width:1920,height:1080},
    {id:'camera',x:48,y:807,width:400,height:225},
    {id:'chat',x:1480,y:280,width:392,height:652},
    {id:'alerts',x:620,y:48,width:680,height:144},
    {id:'goal',x:620,y:944,width:680,height:96}
  ]);
});

test('the original sidebar and chatting classics retain their reference geometry',()=>{
  assert.deepEqual(layout({preset:'sidebar'}).slots.map(s=>({id:s.id,...rect(s)})),[
    {id:'game',x:456,y:108,width:1432,height:805.5},
    {id:'camera',x:44,y:64,width:368,height:207},
    {id:'chat',x:32,y:320,width:392,height:652},
    {id:'alerts',x:832,y:128,width:680,height:144},
    {id:'goal',x:832,y:944,width:680,height:96}
  ]);
  assert.deepEqual(layout({preset:'chatting'}).slots.map(s=>({id:s.id,...rect(s)})),[
    {id:'game',x:0,y:0,width:1920,height:1080},
    {id:'camera',x:88,y:132,width:1280,height:720},
    {id:'chat',x:1480,y:160,width:392,height:652},
    {id:'alerts',x:388,y:32,width:680,height:144},
    {id:'goal',x:388,y:944,width:680,height:96}
  ]);
});

test('custom browser viewport remains independent of its on-canvas display size',()=>{
  const input={boxes:{chat:{x:900,y:520,width:200,height:200,viewportWidth:400,viewportHeight:400}}};
  const slot=layout(input).slots.find(s=>s.id==='chat');
  assert.deepEqual(rect(slot),{x:900,y:520,width:200,height:200});
  assert.equal(slot.viewportWidth,400);assert.equal(slot.viewportHeight,400);
  const {source,item}=liveItem(exportCollection(input),'chat');
  assert.equal(source.settings.width,400);assert.equal(source.settings.height,400);
  assert.deepEqual(item.bounds,{x:200,y:200});
  assert.equal(item.bounds_type,2);assert.equal(item.bounds_crop,false);
});

test('camera-only visibility and positioning preserve the composition side in preview and export',()=>{
  for(const [preset,variants]of Object.entries(VARIANTS))for(const {id:variant}of variants)for(const layoutSide of ['left','right']){
    const original=layout({preset,variant,camera:layoutSide}).slots;
    for(const camera of ['left','right','off']){
      const input={preset,variant,layoutSide,camera},model=layout(input),collection=exportCollection(input);
      for(const slot of model.slots.filter(s=>s.id!=='camera')){
        assert.deepEqual(slot,original.find(s=>s.id===slot.id));
        const {item}=liveItem(collection,slot.id);
        assert.deepEqual(item.pos,{x:slot.x,y:slot.y});
        assert.deepEqual(item.bounds,{x:slot.width,y:slot.height});
        assert.equal(item.visible,slot.visible);
      }
      assert.equal(model.slots.find(s=>s.id==='camera').visible,camera!=='off');
    }
  }
  assert.equal(normalize({layoutSide:'invalid'}).layoutSide,undefined);
});

test('custom camera retains outer bounds and centered crop while disabled sources remain hidden',()=>{
  const boxes={camera:{x:999,y:30,width:320,height:320},chat:{x:0,y:0,width:400,height:400}};
  const collection=exportCollection({boxes,camera:'off',chat:false,alerts:false,goal:false,frame:false});
  const {source,item}=liveItem(collection,'camera');
  assert.equal(source.id,'dshow_input');assert.deepEqual(item.pos,{x:999,y:30});assert.deepEqual(item.bounds,{x:320,y:320});
  assert.equal(item.bounds_type,3);assert.equal(item.bounds_align,0);assert.equal(item.bounds_crop,true);
  for(const id of ['camera','chat','alerts','goal'])assert.equal(liveItem(collection,id).item.visible,false);
  assert.equal(collection.sources.some(s=>s.name.startsWith('Frame ·')),false);
  assert.doesNotMatch(JSON.stringify(collection),/https?:|\.mp4|\.webp|DesktopAudioDevice|AuxAudioDevice/);
});

test('finite custom rectangles clamp and round before preview and export',()=>{
  assert.deepEqual(constrainBox({x:-200,y:5000,width:320.2,height:240.2}),{x:0,y:840,width:320,height:240});
  assert.deepEqual(constrainBox({x:20,y:20,width:9999,height:9999}),{x:0,y:0,width:1920,height:1080});
  assert.deepEqual(constrainBox({x:9999,y:9999,width:-5,height:0}),{x:1856,y:1032,width:64,height:48});
  const input={boxes:Object.fromEntries(SOURCE_IDS.map(id=>[id,{x:99999,y:99999,width:0,height:-2,viewportWidth:9000,viewportHeight:1}]))};
  for(const slot of layout(input).slots){inside(slot,slot.id);assert.equal(slot.viewportWidth,3840);assert.equal(slot.viewportHeight,64);}
});

test('malformed custom geometry is ignored without numeric coercion or unsafe export values',()=>{
  for(const invalid of [NaN,Infinity,-Infinity,'400',null,undefined,{},[]])for(const key of ['x','y','width','height']){
    const good={x:90,y:90,width:400,height:400};
    const input={boxes:{chat:{...good,[key]:invalid}}};
    assert.equal(normalize(input).boxes?.chat,undefined,`${key}: ${String(invalid)}`);
    const result=exportCollection(input);
    for(const {id}of layout(input).slots){const {item}=liveItem(result,id);inside({x:item.pos.x,y:item.pos.y,width:item.bounds.x,height:item.bounds.y},id);}
  }
  for(const invalid of [NaN,Infinity,'400',null]){
    const options=normalize({boxes:{chat:{x:0,y:0,width:400,height:400,viewportWidth:invalid,viewportHeight:invalid}}});
    assert.equal(options.boxes.chat.viewportWidth,undefined);assert.equal(options.boxes.chat.viewportHeight,undefined);
  }
  for(const input of [null,undefined,4,'__proto__',[]])assert.doesNotThrow(()=>exportCollection(input));
  const unsafe=normalize(JSON.parse('{"preset":"__proto__","variant":"constructor","boxes":{"__proto__":{"polluted":true},"constructor":{"x":0,"y":0,"width":100,"height":100}}}'));
  assert.equal(unsafe.preset,'gameplay');assert.equal(unsafe.variant,'classic');assert.deepEqual(unsafe.boxes,{});assert.equal({}.polluted,undefined);
});

test('inherited rectangle properties are not accepted as customer layout input',()=>{
  const inheritedSource=Object.create({chat:{x:0,y:0,width:100,height:100}});
  assert.equal(normalize({boxes:inheritedSource}).boxes?.chat,undefined);
  const inheritedCoordinates=Object.create({x:0,y:0,width:100,height:100});
  assert.equal(normalize({boxes:{chat:inheritedCoordinates}}).boxes?.chat,undefined);
});

test('minimum-height custom slots also keep exported guide labels inside canvas',()=>{
  const boxes=Object.fromEntries(SOURCE_IDS.map(id=>[id,{x:1856,y:1032,width:64,height:48}]));
  for(const [preset,variants]of Object.entries(VARIANTS))for(const {id:variant}of variants){
    const collection=exportCollection({preset,variant,boxes});
    for(const item of collection.sources.find(s=>s.id==='scene').settings.items){
      inside({x:item.pos.x,y:item.pos.y,width:item.bounds.x,height:item.bounds.y},`${preset}/${variant}/${item.name}`);
    }
  }
});

test('kit scenes and music export empty browser slots with independent viewports and visibility',()=>{
  const options={preset:'breaks',variant:'brb',scene:true,music:true,title:false,chat:false,boxes:{scene:{x:80,y:40,width:1600,height:900,viewportWidth:1920,viewportHeight:1080},music:{x:80,y:740,width:480,height:216,viewportWidth:600,viewportHeight:270}}};
  const model=layout(options),collection=exportCollection(options);
  for(const id of ['scene','music']){
    const s=model.slots.find(s=>s.id===id),{source,item}=liveItem(collection,id);
    assert.equal(source.id,'browser_source');assert.equal(source.settings.url,'about:blank');
    assert.equal(source.settings.width,s.viewportWidth);assert.equal(source.settings.height,s.viewportHeight);
    assert.deepEqual(item.pos,{x:s.x,y:s.y});assert.deepEqual(item.bounds,{x:s.width,y:s.height});
    assert.equal(item.visible,true);assert.equal(item.bounds_crop,false);assert.equal(source.muted,true);
    assert.equal(liveItem(exportCollection({...options,[id]:false}),id).item.visible,false);
  }
  assert.equal(liveItem(collection,'title').item.visible,false);
  assert.equal(liveItem(collection,'chat').item.visible,false);
  const items=collection.sources.find(s=>s.id==='scene').settings.items;
  assert.ok(items.indexOf(liveItem(collection,'scene').item)<items.indexOf(liveItem(collection,'music').item));
  assert.doesNotMatch(JSON.stringify(collection),/https?:|\.svg|limeLinkPreview|LIMELINK_DEMO/);
});

test('long break messages shrink to a usable font and preview and OBS keep the same chosen size',()=>{
  const brief='Starting soon';
  const paragraph='Welcome back friends. We are getting ready for another cozy adventure together. Thanks for joining!';
  const unbroken='W'.repeat(100);
  assert.equal(messageFontSize(brief,1120,280),80);
  assert.ok(messageFontSize(paragraph,1120,280)<80,'a long message must not retain the oversized headline font');
  assert.ok(messageFontSize(unbroken,1120,280)<messageFontSize(paragraph,1120,280),'an unbroken wide word needs more room than wrapped prose');
  for(const message of [brief,paragraph,unbroken,'歡迎來到今天的直播，一起聊聊今天發生的事。'.repeat(3)]){
    const sizes=[];
    for(const [width,height]of [[480,144],[800,220],[1120,280]]){
      const input={preset:'breaks',variant:'starting',message,boxes:{title:{x:48,y:48,width,height}}};
      const title=layout(input).slots.find(s=>s.id==='title');
      const {source,item}=liveItem(exportCollection(input),'title');
      assert.ok(Number.isInteger(title.fontSize)&&title.fontSize>=1&&title.fontSize<=80);
      assert.equal(source.settings.font.size,title.fontSize,'OBS must not silently return to 80 px');
      assert.equal(source.settings.text,title.text);
      assert.deepEqual(item.bounds,{x:width,y:height});
      assert.equal(source.settings.extents_cx,width);assert.equal(source.settings.extents_cy,height);
      sizes.push(title.fontSize);
    }
    assert.ok(sizes[0]<=sizes[1]&&sizes[1]<=sizes[2],'enlarging the text box must not reduce the selected font');
  }
});

test('both music player views export their native viewport while scaled bounds remain independent',()=>{
  for(const [musicView,width,height]of [['compact',600,270],['library',800,650]]){
    const input={music:true,musicView};
    const model=layout(input).slots.find(s=>s.id==='music');inside(model,'music');
    const {source,item}=liveItem(exportCollection(input),'music');
    assert.equal(source.settings.width,width);assert.equal(source.settings.height,height);
    assert.deepEqual(item.bounds,{x:width,y:height});assert.equal(source.settings.url,'about:blank');
    const scaled=liveItem(exportCollection({...input,boxes:{music:{x:120,y:96,width:width/2,height:height/2,viewportWidth:width,viewportHeight:height}}}),'music');
    assert.deepEqual(scaled.item.bounds,{x:width/2,y:height/2});assert.equal(scaled.source.settings.width,width);
  }
  assert.equal(normalize({musicView:'../../.env'}).musicView,undefined);
});
