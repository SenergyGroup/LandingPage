import { randomBytes, createHash } from 'node:crypto';

// FormSubmit's supported browser flow avoids the provider's datacenter challenge.
// Save first; never automatically replay a send with an unknown outcome.
export function commissionPayload(request, formUrl, pieces = []) {
  return {
    _subject: `Senergy commission request: ${request.name.replace(/[\r\n]/g, ' ')} [${request.id}]`,
    _replyto: request.email, _template: 'table', _url: formUrl,
    name: request.name, email: request.email,
    'Request ID': request.id, 'Submitted (UTC)': request.created_at,
    'Channel link': request.channel_url || 'Not provided',
    Platform: request.platform || 'Not specified',
    Pieces: request.pieces.split(',').map(key => pieces.find(p => p.key === key)?.label || key).join(', '),
    'Style notes': request.style_notes, References: request.reference_links || 'Not provided',
  };
}

export function createCommissionNotifier({ db, recipient, formUrl, pieces = [], now = () => Date.now() }) {
  db.exec(`CREATE TABLE IF NOT EXISTS commission_notifications (
    request_id TEXT PRIMARY KEY REFERENCES custom_requests(id),
    status TEXT NOT NULL DEFAULT 'pending', attempts INTEGER NOT NULL DEFAULT 0,
    next_attempt_at TEXT, accepted_at TEXT, last_error TEXT, updated_at TEXT NOT NULL
  )`);
  const columns = db.prepare('PRAGMA table_info(commission_notifications)').all().map(c => c.name);
  for (const name of ['receipt_hash', 'receipt_expires_at']) {
    if (!columns.includes(name)) db.exec(`ALTER TABLE commission_notifications ADD COLUMN ${name} TEXT`);
  }
  const timestamp = () => new Date(now()).toISOString();
  const hash = token => createHash('sha256').update(token).digest('hex');
  const configured = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(recipient || '') && /^https:\/\//.test(formUrl || '');
  function prepare(requestId) {
    if (!configured) throw new Error('Invalid commission notification configuration');
    const request = db.prepare('SELECT * FROM custom_requests WHERE id=?').get(requestId);
    if (!request) throw new Error('Commission request not found');
    const token = randomBytes(32).toString('hex');
    db.prepare(`INSERT INTO commission_notifications
      (request_id,status,updated_at,receipt_hash,receipt_expires_at)
      VALUES (?,'browser_pending',?,?,?)`).run(requestId,timestamp(),hash(token),new Date(now()+3600000).toISOString());
    return { requestId, token, endpoint: `https://formsubmit.co/ajax/${encodeURIComponent(recipient)}`,
      payload: commissionPayload(request, formUrl, pieces),
      thanksUrl: `/custom/thanks?name=${encodeURIComponent(request.name.split(' ')[0])}` };
  }
  function credentials(requestId, token) {
    return typeof requestId === 'string' && typeof token === 'string' && /^[a-f0-9]{64}$/.test(token);
  }
  function claim(requestId, token) {
    if (!credentials(requestId, token)) return false;
    return db.prepare(`UPDATE commission_notifications SET status='sending',attempts=attempts+1,updated_at=?
      WHERE request_id=? AND receipt_hash=? AND receipt_expires_at>? AND status='browser_pending'`)
      .run(timestamp(),requestId,hash(token),timestamp()).changes === 1;
  }
  function complete(requestId, token, status) {
    const messages = { accepted:null, awaiting_activation:'Owner inbox activation required',
      failed:'Email provider rejected the browser submission', uncertain:'Send outcome unknown; check inbox before retrying' };
    if (!credentials(requestId, token) || !Object.hasOwn(messages,status)) return false;
    return db.prepare(`UPDATE commission_notifications SET status=?,last_error=?,updated_at=?,accepted_at=?,receipt_hash=NULL
      WHERE request_id=? AND receipt_hash=? AND receipt_expires_at>? AND status='sending'`)
      .run(status,messages[status],timestamp(),status==='accepted'?timestamp():null,requestId,hash(token),timestamp()).changes === 1;
  }
  return { prepare, claim, complete, configured };
}
