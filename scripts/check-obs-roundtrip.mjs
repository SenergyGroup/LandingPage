// Read-only comparison against the collection OBS has saved after a real import.
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
const [expectedPath,actualPath,reportPath]=process.argv.slice(2);
if(!expectedPath||!actualPath)throw new Error('Usage: node scripts/check-obs-roundtrip.mjs expected.json obs-saved.json [report.json]');
const expected=JSON.parse(fs.readFileSync(expectedPath)),actual=JSON.parse(fs.readFileSync(actualPath));
const expectedScene=expected.sources.find(s=>s.id==='scene'),actualScene=actual.sources.find(s=>s.id==='scene');
assert.equal(actual.current_scene,expected.current_scene);
assert.equal(actual.sources.filter(s=>s.id==='scene').length,1);
const items=actualScene.settings.items;
assert.equal(items.length,expectedScene.settings.items.length);
const fields=['visible','locked','align','bounds_type','bounds_align','bounds_crop','crop_left','crop_right','crop_top','crop_bottom'];
const geometry=['pos','pos_rel','scale_ref','scale','scale_rel','bounds','bounds_rel'];
const measurements=[];
for(const [index,item]of expectedScene.settings.items.entries()){
  const got=items[index];assert.equal(got.name,item.name,'source stacking changed');
  for(const field of fields)assert.equal(got[field],item[field],`${got.name}: ${field}`);
  for(const field of geometry)for(const axis of ['x','y'])assert.ok(Math.abs(got[field][axis]-item[field][axis])<0.02,`${got.name}: ${field}.${axis}`);
  const expectedSource=expected.sources.find(s=>s.uuid===item.source_uuid),actualSource=actual.sources.find(s=>s.uuid===got.source_uuid);
  assert.equal(actualSource.id,expectedSource.id);
  if(actualSource.id==='browser_source'){
    assert.equal(actualSource.settings.url,'about:blank');
    assert.equal(actualSource.settings.width,expectedSource.settings.width);assert.equal(actualSource.settings.height,expectedSource.settings.height);
  }
  if(actualSource.id==='window_capture')assert.equal(actualSource.settings.window,'','screen target must remain unconfigured');
  if(actualSource.id==='text_gdiplus_v3'){
    for(const field of ['text','extents','extents_cx','extents_cy','align','valign'])assert.equal(actualSource.settings[field],expectedSource.settings[field],`${got.name}: ${field}`);
    assert.equal(actualSource.settings.font.size,expectedSource.settings.font.size);
  }
  measurements.push({name:got.name,type:actualSource.id,visible:got.visible,position:got.pos,bounds:got.bounds,boundsType:got.bounds_type,cropToBounds:got.bounds_crop,
    ...(actualSource.id==='browser_source'?{viewport:{width:actualSource.settings.width,height:actualSource.settings.height}}:{})});
}
assert.equal(actual.DesktopAudioDevice1,undefined);assert.equal(actual.AuxAudioDevice1,undefined);
const report={testedObs:'33.0.3',platform:'Windows',method:'UI import, select collection, compare OBS saved readback',
  exportSha256:createHash('sha256').update(fs.readFileSync(expectedPath)).digest('hex'),
  scene:actual.current_scene,items:items.length,geometryTolerancePixels:0.02,geometryAndOrder:'PASS',visibility:'PASS',nativeTypes:'PASS',browserViewports:'PASS',emptyWidgetUrls:'PASS',nativeText:'PASS',globalAudioAbsent:'PASS',measurements};
if(reportPath)fs.writeFileSync(reportPath,JSON.stringify(report,null,2));
console.log(JSON.stringify({...report,measurements:undefined},null,2));
