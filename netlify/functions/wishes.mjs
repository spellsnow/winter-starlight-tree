import { getStore } from '@netlify/blobs';

const REGION = 'ap-southeast-1';
const MAX_PHOTO = 4 * 1024 * 1024;
const wishes = () => getStore({ name: 'christmas-wishes', consistency: 'strong', region: REGION });
const photos = () => getStore({ name: 'christmas-photos', consistency: 'strong', region: REGION });

const headers = {
  'Content-Type': 'application/json; charset=utf-8',
  'Cache-Control': 'no-store',
  'X-Content-Type-Options': 'nosniff',
};

const json = (value, status = 200) => new Response(JSON.stringify(value), { status, headers });

function detectImage(buf) {
  if (buf.length > 3 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) {
    return { ext: 'jpg', mime: 'image/jpeg' };
  }
  if (buf.length > 8 && buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) {
    return { ext: 'png', mime: 'image/png' };
  }
  if (buf.length > 12 && buf.subarray(0, 4).toString() === 'RIFF' && buf.subarray(8, 12).toString() === 'WEBP') {
    return { ext: 'webp', mime: 'image/webp' };
  }
  return null;
}

export default async req => {
  const url = new URL(req.url);

  if (req.method === 'GET') {
    const photoName = url.searchParams.get('photo');
    if (photoName) {
      const name = photoName.replace(/^\/+/, '');
      if (!/^[a-z0-9-]+\.(jpg|png|webp)$/i.test(name)) return new Response('Not Found', { status: 404 });
      const blob = await photos().get(`photo/${name}`, { type: 'arrayBuffer', consistency: 'strong' });
      if (!blob) return new Response('Not Found', { status: 404 });
      const ext = name.split('.').pop().toLowerCase();
      const mime = ext === 'png' ? 'image/png' : ext === 'webp' ? 'image/webp' : 'image/jpeg';
      return new Response(blob, {
        headers: {
          'Content-Type': mime,
          'Cache-Control': 'public, max-age=31536000, immutable',
          'X-Content-Type-Options': 'nosniff',
        },
      });
    }

    const store = wishes();
    const { blobs } = await store.list({ prefix: 'wish/' });
    const entries = [];
    for (const { key } of blobs) {
      const entry = await store.get(key, { type: 'json', consistency: 'strong' });
      if (entry) entries.push(entry);
    }
    entries.sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));
    return json(entries.slice(0, 300));
  }

  if (req.method === 'POST') {
    let form;
    try {
      form = await req.formData();
    } catch {
      return json({ error: '请求格式无效' }, 400);
    }

    const message = String(form.get('message') || '').trim().slice(0, 240);
    const author = (String(form.get('author') || '冬夜来信').trim().slice(0, 40) || '冬夜来信');
    const file = form.get('photo');
    const hasPhoto = file && typeof file === 'object' && typeof file.arrayBuffer === 'function' && file.size > 0;

    if (!message && !hasPhoto) return json({ error: '请写祝福或选择照片' }, 400);

    let photo = '';
    if (hasPhoto) {
      if (file.size > MAX_PHOTO) return json({ error: '图片不能超过 4MB' }, 413);
      const buf = Buffer.from(await file.arrayBuffer());
      const type = detectImage(buf);
      if (!type) return json({ error: '仅支持 JPG、PNG、WEBP 图片' }, 415);
      const id = crypto.randomUUID();
      const name = `${id}.${type.ext}`;
      const bytes = buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength);
      await photos().set(`photo/${name}`, bytes);
      photo = `/api/wishes?photo=${encodeURIComponent(name)}`;
    }

    const entry = {
      id: crypto.randomUUID(),
      author,
      message,
      photo,
      createdAt: new Date().toISOString(),
    };
    await wishes().setJSON(`wish/${entry.id}.json`, entry);
    return json(entry, 201);
  }

  return new Response('Method Not Allowed', { status: 405, headers: { Allow: 'GET, POST' } });
};
