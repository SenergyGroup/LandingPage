import fs from 'node:fs';
import {createHash} from 'node:crypto';
import test from 'node:test';
import assert from 'node:assert/strict';
import {demoCatalog,renderProductDemo} from '../stream-setup-demos.mjs';

test('packaged demo catalog resolves five families, original scene trios and LimeLink',()=>{
  assert.equal(demoCatalog.length,5);
  assert.ok(demoCatalog.some(family=>family.parts.chat.width===family.parts.chat.height));
  for(const family of demoCatalog)for(const [part,definition]of Object.entries(family.parts)){
    assert.ok(definition.width>0&&definition.height>0);
    const html=renderProductDemo(family.id,part);
    if(part.startsWith('music'))assert.match(html,/limeLinkPreview/);
    else {assert.match(html,/onWidgetLoad/);assert.match(html,/onEventReceived/);}
    assert.match(html,/senergy-demo-ready/);
    assert.match(html,/event.source!==parent/);
    assert.match(html,/connect-src 'none'/);
    assert.doesNotMatch(html,/<script\b[^>]+src=/i);
    assert.doesNotMatch(html,/@import\s/i);
    assert.doesNotMatch(html,/streamelements\.com\/overlay\//);
  }
});

test('kit scenes keep the original family sources and MP3 includes its actual player',()=>{
  for(const family of demoCatalog)for(const variant of ['starting','brb','ending'])assert.ok(family.parts[variant].slug);
  const messenger=demoCatalog.find(f=>f.id==='messenger'),win95=demoCatalog.find(f=>f.id==='win95');
  for(const variant of ['starting','brb','ending'])assert.equal(win95.parts[variant].slug,messenger.parts[variant].slug);
  const mp3=demoCatalog.find(f=>f.id==='mp3');
  assert.equal(mp3.parts.chat.slug,'sku-mp3-xp-chat');
  assert.equal(mp3.parts.music.slug,'sku-limelink-music');
  const html=renderProductDemo('mp3','music');
  assert.match(html,/window.LIMELINK_DEMO=true/);assert.match(html,/data:image\/svg\+xml;base64/);
  assert.match(html,/window.fetch=async/);assert.doesNotMatch(html,/<(?:link|script)[^>]+(?:src|href)=["'][^"']+["']/i);
});

test('unknown and prototype-path demo selectors cannot access a source',()=>{
  for(const [style,part]of [['../../.env','chat'],['messenger','../../.env'],['__proto__','chat'],['messenger','__proto__'],['messenger','constructor']])assert.equal(renderProductDemo(style,part),null);
});

test('compact and full players use genuine distinct modes and a populated sample library',()=>{
  assert.match(renderProductDemo('mp3','music'),/classList.toggle\('compact',true\)/);
  assert.match(renderProductDemo('mp3','music-library'),/classList.toggle\('compact',false\)/);
  assert.match(renderProductDemo('mp3','music-library'),/history:tracks.map/);
  const large=demoCatalog.find(f=>f.id==='mp3').parts['music-library'];
  assert.equal(large.width,800);assert.equal(large.height,650);
});

test('every production preview matches its portable release manifest',()=>{
  const root=new URL('../assets/stream-setup-demos/',import.meta.url);
  const manifest=JSON.parse(fs.readFileSync(new URL('manifest.json',root),'utf8'));
  assert.equal(manifest.files.length,demoCatalog.reduce((n,f)=>n+Object.keys(f.parts).length,0));
  for(const file of manifest.files){
    const data=fs.readFileSync(new URL(file.name,root));
    assert.equal(data.length,file.bytes);
    assert.equal(createHash('sha256').update(data).digest('hex'),file.sha256,file.name);
  }
});
