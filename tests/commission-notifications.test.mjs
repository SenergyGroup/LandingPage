import { test } from 'node:test';
import assert from 'node:assert/strict';
import Database from 'better-sqlite3';
import { createCommissionNotifier } from '../commission-notifications.mjs';
import { sendCommissionNotification } from '../public/commission-submit.js';

function fixture(t) {
  const db = new Database(':memory:'); t.after(()=>db.close());
  db.exec(`CREATE TABLE custom_requests (id TEXT PRIMARY KEY,name TEXT,email TEXT,channel_url TEXT,platform TEXT,pieces TEXT,style_notes TEXT,reference_links TEXT,created_at TEXT)`);
  let clock = Date.parse('2026-11-30T12:00:00Z');
  const options = { db,recipient:'owner@example.invalid',formUrl:'https://store.example.invalid/custom',pieces:[{key:'alerts',label:'Custom Alert Set'}],now:()=>clock };
  const notifier = createCommissionNotifier(options);
  return {db,notifier,options,advance:()=>{clock+=3600001;},
    add(id) {db.prepare('INSERT INTO custom_requests VALUES (?,?,?,?,?,?,?,?,?)').run(id,'Test Customer','customer@example.invalid','https://twitch.tv/test','both','alerts','Purple stars','https://example.invalid/reference','2026-11-30T12:00:00Z');return notifier.prepare(id);},
    status:id=>db.prepare('SELECT * FROM commission_notifications WHERE request_id=?').get(id)};
}

test('separate submissions from the same email retain complete details and independent single-use receipts',t=>{
  const f=fixture(t); const a=f.add('first');const b=f.add('second');
  assert.notEqual(a.token,b.token); assert.equal(a.payload._replyto,'customer@example.invalid');
  assert.equal(a.payload.Pieces,'Custom Alert Set');assert.equal(a.payload['Style notes'],'Purple stars');
  assert.equal(a.payload._url,'https://store.example.invalid/custom');assert.equal(b.payload['Request ID'],'second');
  assert.notEqual(f.status('first').receipt_hash,a.token);
  for(const d of [a,b]) {
    assert.equal(f.notifier.claim(d.requestId,d.token),true);
    assert.equal(f.notifier.claim(d.requestId,d.token),false);
    assert.equal(f.notifier.complete(d.requestId,d.token,'accepted'),true);
    assert.equal(f.notifier.complete(d.requestId,d.token,'failed'),false);
    assert.equal(f.status(d.requestId).status,'accepted');
  }
});

test('receipt callbacks cannot change another request, bypass claim, or use expired credentials',t=>{
  const f=fixture(t),a=f.add('first'),b=f.add('second');
  assert.equal(f.notifier.claim('second',a.token),false);
  assert.equal(f.notifier.claim('first','wrong'),false);
  assert.equal(f.notifier.complete('first',a.token,'accepted'),false);
  assert.equal(f.notifier.claim('first',a.token),true);
  assert.equal(f.notifier.complete('first',a.token,'invented'),false);
  f.advance(); assert.equal(f.notifier.complete('first',a.token,'accepted'),false);
  assert.equal(f.notifier.claim('second',b.token),false);
  assert.equal(f.db.prepare('SELECT COUNT(*) AS n FROM custom_requests').get().n,2);
});

test('pending receipts survive restart without automatic provider requests',t=>{
  const f=fixture(t),a=f.add('first');const restarted=createCommissionNotifier(f.options);
  assert.equal(restarted.claim('first',a.token),true);
  assert.equal(restarted.complete('first',a.token,'uncertain'),true);
  assert.equal(f.status('first').status,'uncertain');
});

test('browser submission claims first, sends once, and reports provider acceptance',async t=>{
  const f=fixture(t),a=f.add('first'),calls=[];
  const mock=async(url,options)=>{calls.push({url,...options});return url===a.endpoint?Response.json({success:'true'}):new Response(null,{status:204});};
  assert.equal(await sendCommissionNotification(a,mock),true);
  assert.deepEqual(calls.map(c=>c.url),['/custom/notification/claim',a.endpoint,'/custom/notification/result']);
  assert.deepEqual(JSON.parse(calls[1].body),a.payload);
  assert.equal(JSON.parse(calls[2].body).status,'accepted');
});

test('a rejected claim prevents duplicate email delivery',async t=>{
  const f=fixture(t),a=f.add('first');let calls=0;
  assert.equal(await sendCommissionNotification(a,async()=>{calls++;return new Response(null,{status:409});}),false);
  assert.equal(calls,1);
});

test('browser failures and activation are visible without automatic resends',async t=>{
  const f=fixture(t),a=f.add('first');
  for(const [result,status] of [[()=>Response.json({success:false}),'failed'],[()=>new Response('blocked',{status:403}),'failed'],[()=>Response.json({success:false,message:'This form needs activation'}),'awaiting_activation'],[()=>{throw new Error('timeout');},'uncertain']]) {
    const reports=[];let sends=0;
    assert.equal(await sendCommissionNotification(a,async(url,options)=>{
      if(url===a.endpoint){sends++;return result();}
      if(url.endsWith('/result'))reports.push(JSON.parse(options.body).status);
      return new Response(null,{status:204});
    }),false);
    assert.equal(sends,1);assert.deepEqual(reports,[status]);
  }
});

test('an accepted email is not sent again when the status callback connection fails',async t=>{
  const f=fixture(t),a=f.add('first');let sends=0;
  assert.equal(await sendCommissionNotification(a,async url=>{
    if(url===a.endpoint){sends++;return Response.json({success:true});}
    if(url.endsWith('/result'))throw new Error('offline');
    return new Response(null,{status:204});
  }),true);assert.equal(sends,1);
});
