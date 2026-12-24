import { getStore } from '@netlify/blobs';

const REGION = 'ap-southeast-1';
const replies = () => getStore({ name: 'christmas-wishes', consistency: 'strong', region: REGION });
const headers = {
  'Content-Type': 'application/json; charset=utf-8',
  'Cache-Control': 'no-store',
  'X-Content-Type-Options': 'nosniff',
};
const json = (value, status = 200) => new Response(JSON.stringify(value), { status, headers });

export default async req => {
  if (req.method === 'GET') {
    const store = replies();
    const { blobs } = await store.list({ prefix: 'reply/' });
    const entries = [];
    for (const { key } of blobs) {
      const entry = await store.get(key, { type: 'json', consistency: 'strong' });
      if (entry) entries.push(entry);
    }
    entries.sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));
    return json(entries.slice(0, 120));
  }
  if (req.method === 'POST') {
    let data;
    try { data = await req.json(); } catch { return json({ error: '请求格式无效' }, 400); }
    const message = String(data.message || '').trim().slice(0, 220);
    const author = String(data.author || '星光旅人').trim().slice(0, 40) || '星光旅人';
    if (!message) return json({ error: '请写下回信内容' }, 400);
    const entry = { id: crypto.randomUUID(), author, message, wishId: String(data.wishId || '').slice(0, 90), createdAt: new Date().toISOString() };
    await replies().setJSON(`reply/${entry.id}.json`, entry);
    return json(entry, 201);
  }
  return new Response('Method Not Allowed', { status: 405, headers: { Allow: 'GET, POST' } });
};
