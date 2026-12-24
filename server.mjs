import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import {fileURLToPath} from 'node:url';

const root = path.dirname(fileURLToPath(import.meta.url));
const dataDir = path.join(root, 'data');
const uploadDir = path.join(dataDir, 'uploads');
const dataFile = path.join(dataDir, 'wishes.json');
const replyFile = path.join(dataDir, 'replies.json');
await fs.mkdir(uploadDir, {recursive:true});
try { await fs.access(dataFile); } catch { await fs.writeFile(dataFile, '[]'); }
try { await fs.access(replyFile); } catch { await fs.writeFile(replyFile, '[]'); }
const mime = {'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.webp':'image/webp','.svg':'image/svg+xml','.ico':'image/x-icon'};
const readEntries = async () => JSON.parse(await fs.readFile(dataFile, 'utf8'));
const writeEntries = async x => fs.writeFile(dataFile, JSON.stringify(x, null, 2));
const server = http.createServer(async (req,res) => {
  try {
    const url = new URL(req.url, 'http://localhost');
    if (url.pathname === '/api/replies' && req.method === 'GET') {
      const list = JSON.parse(await fs.readFile(replyFile, 'utf8'));
      res.writeHead(200, {'Content-Type':'application/json; charset=utf-8','Access-Control-Allow-Origin':'*'}); res.end(JSON.stringify(list)); return;
    }
    if (url.pathname === '/api/replies' && req.method === 'POST') {
      const chunks = []; for await (const chunk of req) chunks.push(chunk);
      let data; try { data = JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}'); } catch { res.writeHead(400); res.end('请求格式无效'); return; }
      const message = String(data.message || '').trim().slice(0,220);
      const author = String(data.author || '星光旅人').trim().slice(0,40) || '星光旅人';
      if (!message) { res.writeHead(400); res.end('请写下回信内容'); return; }
      const entry = {id:crypto.randomUUID(),author,message,wishId:String(data.wishId||'').slice(0,90),createdAt:new Date().toISOString()};
      const entries = JSON.parse(await fs.readFile(replyFile, 'utf8')); entries.unshift(entry); await fs.writeFile(replyFile, JSON.stringify(entries, null, 2));
      res.writeHead(201, {'Content-Type':'application/json; charset=utf-8'}); res.end(JSON.stringify(entry)); return;
    }
    if (url.pathname === '/api/wishes' && req.method === 'GET') {
      res.writeHead(200, {'Content-Type':'application/json; charset=utf-8','Access-Control-Allow-Origin':'*'}); res.end(JSON.stringify(await readEntries())); return;
    }
    if (url.pathname === '/api/wishes' && req.method === 'POST') {
      const chunks = []; for await (const chunk of req) chunks.push(chunk);
      const form = await new Request('http://localhost'+req.url, {method:'POST',headers:req.headers,body:Buffer.concat(chunks)}).formData();
      const message = String(form.get('message') || '').trim().slice(0,240);
      const author = String(form.get('author') || '冬夜来信').trim().slice(0,40) || '冬夜来信';
      const file = form.get('photo');
      if (!message && !(file && file.size)) { res.writeHead(400); res.end('请写祝福或选择照片'); return; }
      let photo = '';
      if (file && file.size) {
        if (file.size > 4 * 1024 * 1024) { res.writeHead(413); res.end('图片不能超过 4MB'); return; }
        const ext = (file.type === 'image/png' ? '.png' : file.type === 'image/webp' ? '.webp' : file.type === 'image/jpeg' ? '.jpg' : '');
        if (!ext) { res.writeHead(415); res.end('仅支持 JPG、PNG、WEBP 图片'); return; }
        const name = `${Date.now()}-${crypto.randomUUID()}${ext}`;
        await fs.writeFile(path.join(uploadDir,name), Buffer.from(await file.arrayBuffer())); photo = `/uploads/${name}`;
      }
      const entry = {id:crypto.randomUUID(),author,message,photo,createdAt:new Date().toISOString()};
      const entries = await readEntries(); entries.unshift(entry); await writeEntries(entries.slice(0,300));
      res.writeHead(201, {'Content-Type':'application/json; charset=utf-8'}); res.end(JSON.stringify(entry)); return;
    }
    let filePath;
    if (url.pathname.startsWith('/uploads/')) filePath = path.join(uploadDir, path.basename(url.pathname));
    else { const p = decodeURIComponent(url.pathname === '/' ? '/index.html' : url.pathname); filePath = path.join(root,p); }
    if (!filePath.startsWith(root)) { res.writeHead(403);res.end('Forbidden');return; }
    const body = await fs.readFile(filePath);
    res.writeHead(200, {'Content-Type':mime[path.extname(filePath)] || 'application/octet-stream','Cache-Control':'no-cache'}); res.end(body);
  } catch (e) { res.writeHead(404, {'Content-Type':'text/plain; charset=utf-8'}); res.end('Not found'); }
});
const port = Number(process.env.PORT || 18766);
server.listen(port, '0.0.0.0', () => {
  const nets = os.networkInterfaces();
  const ips = Object.values(nets).flat().filter(x=>x && x.family==='IPv4' && !x.internal).map(x=>x.address);
  console.log(`Christmas tree: http://localhost:${port}`);
  for (const ip of ips) console.log(`LAN: http://${ip}:${port}`);
});
