// Steady reminders. Runs once an hour (see supabase/reminders.sql) and sends the phone notifications each
// person chose under Settings > Reminders. Also sends a test notification when the app asks for one.
// Secrets it needs (Edge Functions > Secrets): VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY, VAPID_SUBJECT, CRON_SECRET.
import { createClient } from 'npm:@supabase/supabase-js@2';
import webpush from 'npm:web-push@3.6.7';

const env = (k: string) => Deno.env.get(k) || '';
const cors = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-cron-secret', 'Access-Control-Allow-Methods': 'POST, OPTIONS' };
const json = (o: unknown, status = 200) => new Response(JSON.stringify(o), { status, headers: { ...cors, 'Content-Type': 'application/json' } });

// The key that lets this function read every person's reminder choices. Never leaves Supabase.
function adminKey() {
  if (env('SUPABASE_SERVICE_ROLE_KEY')) return env('SUPABASE_SERVICE_ROLE_KEY');
  try { const k = JSON.parse(env('SUPABASE_SECRET_KEYS') || '{}'); return k.default || Object.values(k)[0] || ''; } catch (_e) { return ''; }
}

// The date, hour and weekday where the person is.
function localNow(tz: string) {
  let parts: Record<string, string>;
  const read = (zone: string) => Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: zone, year: 'numeric', month: '2-digit', day: '2-digit', hour: 'numeric', hourCycle: 'h23', weekday: 'short' }).formatToParts(new Date()).map((p) => [p.type, p.value]));
  try { parts = read(tz || 'America/Chicago'); } catch (_e) { parts = read('America/Chicago'); }
  return { day: `${parts.year}-${parts.month}-${parts.day}`, hour: +parts.hour % 24, weekend: parts.weekday === 'Sat' || parts.weekday === 'Sun' };
}

const MOVE = ['Two minutes of moving is enough.', 'Stand, stretch, and take a short walk.', 'A quick lap or a few stretches will do.', 'Get up for a couple of minutes, then carry on.'];

// What is due this hour for one person. p is their saved choices, morn is the day they last did the morning check-in.
export function dueFor(p: any, morn: string, now: { day: string; hour: number; weekend: boolean }) {
  const out: { kind: string; title: string; body: string }[] = [];
  if (!p) return out;
  if (p.morning && now.hour === +p.mh && morn !== now.day) out.push({ kind: 'morning', title: 'Good morning', body: 'A quick check-in sets the pace for today.' });
  if (p.move && !now.weekend && now.hour > +p.from && now.hour <= +p.to && (now.hour - +p.from) % 2 === 0) out.push({ kind: 'move', title: 'Time to stand up', body: MOVE[now.hour % MOVE.length] });
  if (p.wind && now.hour === +p.wh) out.push({ kind: 'wind', title: 'Time to wind down', body: 'Start slowing down so sleep comes easier.' });
  return out;
}

async function sendTo(db: any, subs: any[], msg: unknown) {
  let sent = 0;
  for (const s of subs) {
    try { await webpush.sendNotification({ endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } }, JSON.stringify(msg), { TTL: 3600 }); sent++; }
    catch (e: any) { if (e.statusCode === 404 || e.statusCode === 410) await db.from('steady_push').delete().eq('endpoint', s.endpoint); }
  }
  return sent;
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  const db = createClient(env('SUPABASE_URL'), adminKey(), { auth: { persistSession: false } });
  if (!env('VAPID_PUBLIC_KEY') || !env('VAPID_PRIVATE_KEY')) return json({ ok: false, error: 'The reminder keys are not saved in Supabase yet.' }, 500);
  webpush.setVapidDetails(env('VAPID_SUBJECT') || 'mailto:steady@roveloper.com', env('VAPID_PUBLIC_KEY'), env('VAPID_PRIVATE_KEY'));

  // The hourly run carries the cron secret. Anything else must be a signed-in person asking for a test.
  if (req.headers.get('x-cron-secret') !== env('CRON_SECRET') || !env('CRON_SECRET')) {
    const token = (req.headers.get('Authorization') || '').replace(/^Bearer\s+/i, '');
    const { data } = await db.auth.getUser(token);
    if (!data || !data.user) return json({ ok: false, error: 'Not allowed' }, 401);
    const { data: subs } = await db.from('steady_push').select('*').eq('user_id', data.user.id);
    const sent = await sendTo(db, subs || [], { title: 'Steady', body: 'Reminders are working on this device.', tag: 'test' });
    return json({ ok: true, sent, devices: (subs || []).length });
  }

  const { data: subs } = await db.from('steady_push').select('*');
  const byUser: Record<string, any[]> = {};
  for (const s of subs || []) (byUser[s.user_id] = byUser[s.user_id] || []).push(s);
  const ids = Object.keys(byUser);
  let sent = 0;
  for (let i = 0; i < ids.length; i += 200) {
    const { data: rows } = await db.from('steady_state').select('user_id, push:data->profile->push, morn:data->>morn').in('user_id', ids.slice(i, i + 200));
    for (const r of rows || []) {
      const now = localNow(r.push && r.push.tz);
      for (const n of dueFor(r.push, r.morn || '', now)) {
        // The log stops the same reminder going out twice if the schedule ever fires twice in an hour.
        const { data: fresh } = await db.from('steady_sent').upsert({ user_id: r.user_id, key: `${n.kind}:${now.day}:${now.hour}` }, { onConflict: 'user_id,key', ignoreDuplicates: true }).select();
        if (!fresh || !fresh.length) continue;
        sent += await sendTo(db, byUser[r.user_id], { title: n.title, body: n.body, tag: n.kind });
      }
    }
  }
  await db.from('steady_sent').delete().lt('at', new Date(Date.now() - 3 * 864e5).toISOString());
  return json({ ok: true, sent });
});
