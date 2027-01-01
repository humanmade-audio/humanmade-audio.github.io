import http from 'http';
import https from 'https';
import crypto from 'crypto';

const PORT = process.env.PORT || 80;
const TOKEN = process.env.BOT_TOKEN;

function stamp(h32) {
  return new Promise((res, rej) => {
    const req = https.request({
      hostname: 'alice.btc.calendar.' + 'opentimestamps.org',
      path: '/digest',
      method: 'POST',
      headers: { 'Content-Type': 'application/octet-stream', 'Content-Length': 32 }
    }, (r) => {
      const c = [];
      r.on('data', (d) => c.push(d));
      r.on('end', () => {
        const hdr = Buffer.from('004f70656e54696d657374616d7073000050726f6f6600bf89e2e884e892940108', 'hex');
        res(Buffer.concat([hdr, h32, Buffer.concat(c)]));
      });
    });
    req.on('error', rej);
    req.write(h32);
    req.end();
  });
}

http.createServer((req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') { res.writeHead(204); return res.end(); }
  if (req.method === 'POST' && req.url === '/digest') {
    const c = [];
    req.on('data', (d) => c.push(d));
    return req.on('end', async () => {
      try {
        const b = Buffer.concat(c);
        if (b.length !== 32) { res.writeHead(400); return res.end('Bad hash'); }
        const ots = await stamp(b);
        res.writeHead(200, { 'Content-Type': 'application/octet-stream' });
        res.end(ots);
      } catch (e) { res.writeHead(502); res.end('Error'); }
    });
  }
  res.writeHead(200, { 'Content-Type': 'text/plain' });
  res.end('OK');
}).listen(PORT);
