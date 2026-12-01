import { test } from 'node:test';
import assert from 'node:assert/strict';
import Database from 'better-sqlite3';
import { createCommissionNotifier } from '../commission-notifications.mjs';

function fixture(t, fetchImpl) {
  const db = new Database(':memory:');
  t.after(() => db.close());
  db.exec(`CREATE TABLE custom_requests (id TEXT PRIMARY KEY, name TEXT, email TEXT,
    channel_url TEXT,platform TEXT,pieces TEXT,style_notes TEXT,reference_links TEXT,created_at TEXT)`);
  let clock = Date.parse('2026-11-30T12:00:00Z');
  const options = { db, recipient:'owner@example.invalid', formUrl:'https://store.example.invalid/custom',
    pieces:[{key:'alerts', label:'Custom Alert Set'}], fetchImpl, now:()=>clock,
    logger:{info(){},error(){}} };
  const notifier = createCommissionNotifier(options);
  return { db, notifier, options, advance: () => { clock += 24*60*60000; },
    add(id) { db.prepare('INSERT INTO custom_requests VALUES (?,?,?,?,?,?,?,?,?)').run(id,'Test Customer','customer@example.invalid','https://twitch.tv/test','both','alerts','Purple with stars','https://example.invalid/reference','2026-11-30T12:00:00Z'); notifier.enqueue(id); },
    status: id => db.prepare('SELECT * FROM commission_notifications WHERE request_id=?').get(id) };
}

test('two requests from the same email each notify the fixed owner, with complete details; accepted work is not resent', async t => {
  const calls = [];
  const f = fixture(t, async (url, options) => { calls.push({url, ...options}); return Response.json({success:'true'}); });
  f.add('first'); f.add('second');
  await Promise.all([f.notifier.flush(), f.notifier.flush()]);
  await f.notifier.flush();
  assert.equal(calls.length,2);
  for (const [index,call] of calls.entries()) {
    assert.equal(call.url,'https://formsubmit.co/ajax/owner%40example.invalid');
    const body = JSON.parse(call.body);
    assert.equal(body._replyto,'customer@example.invalid');
    assert.equal(body.Pieces,'Custom Alert Set');
    assert.equal(body['Style notes'],'Purple with stars');
    assert.equal(body._url,'https://store.example.invalid/custom');
    assert.equal(call.headers.Referer,'https://store.example.invalid/custom');
    assert.equal(body['Request ID'],index===0?'first':'second');
    assert.equal(body._autoresponse,undefined);
    assert.equal(f.status(body['Request ID']).status,'accepted');
  }
});

test('activation-required replies are visible and do not cause repeated activation emails', async t => {
  let calls=0;
  const f=fixture(t,async()=>{calls++;return Response.json({success:'false',message:'This form needs Activation.'});});
  f.add('activation'); await f.notifier.flush(); f.advance(); await f.notifier.flush();
  assert.equal(calls,1);
  assert.equal(f.status('activation').status,'awaiting_activation');
});

test('explicit provider failures retain the request, back off, and stop after five attempts', async t => {
  let calls=0;
  const f=fixture(t,async()=>{calls++;return Response.json({success:false},{status:503});});
  f.add('failed');
  await f.notifier.flush(); await f.notifier.flush();
  assert.equal(calls,1);
  for(let i=0;i<6;i++){f.advance();await f.notifier.flush();}
  assert.equal(calls,5);
  assert.equal(f.status('failed').status,'failed');
  assert.equal(f.db.prepare('SELECT COUNT(*) AS count FROM custom_requests').get().count,1);
});

test('pending notifications survive a worker restart and can then succeed', async t => {
  const f=fixture(t,async()=>Response.json({success:true}));
  f.add('pending');
  const restarted=createCommissionNotifier(f.options);
  await restarted.flush();
  assert.equal(f.status('pending').status,'accepted');
});

test('an ambiguous network failure is visible and is not automatically sent again', async t => {
  let calls=0;
  const f=fixture(t,async()=>{calls++;throw new Error('timeout');});
  f.add('timeout'); await f.notifier.flush(); f.advance(); await f.notifier.flush();
  assert.equal(calls,1);
  assert.equal(f.status('timeout').status,'uncertain');
});

test('restart during a send leaves an uncertain outcome for manual inbox review', async t => {
  const f=fixture(t,async()=>{assert.fail('must not retry interrupted sends');});
  f.add('interrupted');
  f.db.prepare("UPDATE commission_notifications SET status='sending' WHERE request_id='interrupted'").run();
  f.advance();
  await createCommissionNotifier(f.options).flush();
  assert.equal(f.status('interrupted').status,'uncertain');
});

test('another worker does not reclaim a send that is still active', async t => {
  const f=fixture(t,async()=>{assert.fail('must not claim an active send');});
  f.add('active');
  f.db.prepare("UPDATE commission_notifications SET status='sending' WHERE request_id='active'").run();
  await createCommissionNotifier(f.options).flush();
  assert.equal(f.status('active').status,'sending');
});

test('recovering one request does not send unrelated pending requests', async t => {
  const f=fixture(t,async()=>Response.json({success:true}));
  f.add('chosen'); f.add('other');
  await f.notifier.flush({requestId:'chosen'});
  assert.equal(f.status('chosen').status,'accepted');
  assert.equal(f.status('other').status,'pending');
});
