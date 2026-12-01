// Read-only inspection/export. Sending and inbox verification are explicit operator actions.
import dotenv from 'dotenv';
import Database from 'better-sqlite3';
import { fileURLToPath } from 'node:url';
import { commissionPayload } from '../commission-notifications.mjs';
dotenv.config();
const args = process.argv.slice(2);
if (args.length && (args.length !== 2 || args[0] !== '--export')) throw new Error('Usage: node scripts/commission-notifications.mjs [--export REQUEST_ID]');
const db = new Database(process.env.DB_PATH || fileURLToPath(new URL('../data.sqlite', import.meta.url)), { readonly:true, fileMustExist:true });
try {
  if (args.length) {
    const request = db.prepare('SELECT * FROM custom_requests WHERE id=?').get(args[1]);
    if (!request) throw new Error('Request not found');
    console.log(JSON.stringify(commissionPayload(request,process.env.COMMISSION_FORM_URL || 'https://landingpage-yjg8.onrender.com/custom')));
  } else {
    const rows = db.prepare(`SELECT r.id,r.created_at,r.name,r.pieces,n.status AS notification_status,n.attempts,n.last_error
      FROM custom_requests r LEFT JOIN commission_notifications n ON n.request_id=r.id ORDER BY r.created_at DESC LIMIT 50`).all();
    console.log(JSON.stringify(rows,null,2));
  }
} finally { db.close(); }
