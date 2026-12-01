// Owner-only commission notifications. Customer requests remain authoritative in SQLite.
// FormSubmit is free and requires one-time activation of the recipient inbox.
export function createCommissionNotifier({ db, recipient, formUrl, pieces, fetchImpl = (...args) => fetch(...args), logger = console, now = () => Date.now() }) {
  db.exec(`CREATE TABLE IF NOT EXISTS commission_notifications (
    request_id TEXT PRIMARY KEY REFERENCES custom_requests(id),
    status TEXT NOT NULL DEFAULT 'pending',
    attempts INTEGER NOT NULL DEFAULT 0,
    next_attempt_at TEXT,
    accepted_at TEXT,
    last_error TEXT,
    updated_at TEXT NOT NULL
  )`);
  let running = false;
  const timestamp = () => new Date(now()).toISOString();
  const enqueue = (id) => db.prepare(`INSERT OR IGNORE INTO commission_notifications
    (request_id, status, updated_at) VALUES (?, 'pending', ?)`).run(id, timestamp());
  const configured = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(recipient || '') && /^https:\/\//.test(formUrl || '');

  async function flush({ requestId = null } = {}) {
    if (running || !configured) return;
    running = true;
    try {
      // A restarted worker cannot know whether an interrupted send was received.
      // Only expire stale claims: a separate recovery command must not disturb
      // the live worker's active HTTP request (bounded to 15 seconds).
      db.prepare(`UPDATE commission_notifications SET status='uncertain',
        last_error='Interrupted send; check inbox before retrying'
        WHERE status='sending' AND updated_at <= ?`)
        .run(new Date(now() - 60000).toISOString());
      const rows = db.prepare(`SELECT r.*, n.attempts FROM custom_requests r
        JOIN commission_notifications n ON n.request_id=r.id
        WHERE n.status IN ('pending','failed') AND n.attempts < 5
          AND (n.next_attempt_at IS NULL OR n.next_attempt_at <= ?)
          AND (? IS NULL OR r.id = ?)
        ORDER BY r.created_at LIMIT 10`).all(timestamp(), requestId, requestId);
      for (const request of rows) {
        // Atomic claim also protects against overlapping workers on the same database.
        const claimed = db.prepare(`UPDATE commission_notifications SET status='sending',
          attempts=attempts+1, updated_at=? WHERE request_id=? AND status IN ('pending','failed')`)
          .run(timestamp(), request.id);
        if (!claimed.changes) continue;
        const selected = request.pieces.split(',').map(key => pieces.find(p => p.key === key)?.label || key).join(', ');
        try {
          const response = await fetchImpl(`https://formsubmit.co/ajax/${encodeURIComponent(recipient)}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', Accept: 'application/json', Referer: formUrl },
            signal: AbortSignal.timeout(15000),
            body: JSON.stringify({
              _subject: `Senergy commission request: ${request.name.replace(/[\r\n]/g, ' ')} [${request.id}]`,
              _replyto: request.email,
              _template: 'table',
              _url: formUrl,
              name: request.name,
              email: request.email,
              'Request ID': request.id,
              'Submitted (UTC)': request.created_at,
              'Channel link': request.channel_url || 'Not provided',
              Platform: request.platform || 'Not specified',
              Pieces: selected,
              'Style notes': request.style_notes,
              References: request.reference_links || 'Not provided',
            }),
          });
          const data = await response.json();
          if (response.ok && /needs activation/i.test(String(data.message || ''))) {
            db.prepare(`UPDATE commission_notifications SET status='awaiting_activation',
              last_error='Activate this form using the owner inbox confirmation email', updated_at=?
              WHERE request_id=?`).run(timestamp(), request.id);
            logger.error(`[commission-email] ${request.id}: owner inbox activation required`);
            continue;
          }
          if (!response.ok || (data.success !== true && data.success !== 'true')) {
            // Do not store arbitrary provider responses, which may echo personal data.
            throw Object.assign(new Error(`Email provider rejected the request (HTTP ${response.status})`), { rejected: true });
          }
          // Accepted by the provider is not proof of inbox delivery. Activation may be pending.
          db.prepare(`UPDATE commission_notifications SET status='accepted', accepted_at=?,
            updated_at=?, last_error=NULL, next_attempt_at=NULL WHERE request_id=?`)
            .run(timestamp(), timestamp(), request.id);
          logger.info(`[commission-email] accepted ${request.id}`);
        } catch (error) {
          const rejected = error.rejected === true;
          const message = rejected ? error.message : 'Send outcome unknown; check inbox before retrying';
          const next = rejected ? new Date(now() + Math.min(60, 2 ** request.attempts) * 60000).toISOString() : null;
          db.prepare(`UPDATE commission_notifications SET status=?, last_error=?,
            next_attempt_at=?, updated_at=? WHERE request_id=?`)
            .run(rejected ? 'failed' : 'uncertain', message, next, timestamp(), request.id);
          logger.error(`[commission-email] ${request.id}: ${message}`);
        }
      }
    } finally {
      running = false;
    }
  }
  return { enqueue, flush, configured };
}
