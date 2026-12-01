// Inspect without sending by default. Recover a specific saved request with --send <id>.
import dotenv from 'dotenv';
import Database from 'better-sqlite3';
import { fileURLToPath } from 'node:url';
import { createCommissionNotifier } from '../commission-notifications.mjs';

dotenv.config();
const args = process.argv.slice(2);
const send = args[0] === '--send';
if (args.length && (!send || !args[1] || args.length > 3 || (args[2] && args[2] !== '--retry-uncertain'))) {
  throw new Error('Usage: node scripts/commission-notifications.mjs [--send REQUEST_ID [--retry-uncertain]]');
}
const db = new Database(process.env.DB_PATH || fileURLToPath(new URL('../data.sqlite', import.meta.url)), { readonly: !send, fileMustExist: true });
try {
  if (!send) {
    const hasQueue = db.prepare("SELECT name FROM sqlite_master WHERE name='commission_notifications'").get();
    const rows = hasQueue
      ? db.prepare(`SELECT r.id,r.created_at,r.name,r.pieces,n.status AS notification_status,n.attempts,n.last_error
          FROM custom_requests r LEFT JOIN commission_notifications n ON n.request_id=r.id ORDER BY r.created_at DESC LIMIT 50`).all()
      : db.prepare('SELECT id,created_at,name,pieces FROM custom_requests ORDER BY created_at DESC LIMIT 50').all();
    console.log(JSON.stringify(rows, null, 2));
  } else {
    const id = args[1];
    if (!db.prepare('SELECT id FROM custom_requests WHERE id=?').get(id)) throw new Error('Request ID not found');
    const notifier = createCommissionNotifier({ db,
      recipient: process.env.COMMISSION_EMAIL || 'contact.senergy.group@gmail.com',
      formUrl: process.env.COMMISSION_FORM_URL || 'https://landingpage-yjg8.onrender.com/custom', pieces: [] });
    if (!notifier.configured) throw new Error('Missing or invalid notification configuration');
    notifier.enqueue(id);
    if (args.includes('--retry-uncertain')) {
      db.prepare(`UPDATE commission_notifications SET status='pending',attempts=0,next_attempt_at=NULL
        WHERE request_id=? AND status IN ('uncertain','failed')`).run(id);
    }
    await notifier.flush({ requestId: id });
    const result = db.prepare('SELECT request_id,status,attempts,last_error FROM commission_notifications WHERE request_id=?').get(id);
    console.log(JSON.stringify(result, null, 2));
    if (result.status !== 'accepted') process.exitCode = 1;
  }
} finally {
  db.close();
}
