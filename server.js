import http from 'http';
import https from 'https';
import crypto from 'crypto';

const PORT = process.env.PORT || 80;
const TOKEN = process.env.BOT_TOKEN;
const SITE = 'https://github.io';
const mem = new Map();
const words = (s) => (s || '').toLowerCase().match(/[а-яёa-z]{3,}/g) || [];

function sim(a, b) {
  const w1 = words(a), w2 = words(b);
  if (w1.length < 3 || w2.length < 2) return 0;
  const s2 = new Set(w2); let h = 0;
  w1.forEach((w) => { if (s2.has(w)) h++; });
  return h / Math.min(w1.length, w2.length);
}

function stamp(h32) {
  return new Promise((res, rej) => {
    const req = https.request({
      hostname: 'alice.btc.calendar.opentimestamps.org', path: '/digest', method: 'POST',
      headers: { 'Content-Type': 'application/octet-stream', 'Content-Length': 32 }
    }, (r) => {
      const c = []; r.on('data', (d) => c.push(d));
      r.on('end', () => {
        const hdr = Buffer.from('004f70656e54696d657374616d7073000050726f6f6600bf89e2e884e892940108', 'hex');
        res(Buffer.concat([hdr, h32, Buffer.concat(c)]));
      });
    });
    req.on('error', rej); req.write(h32); req.end();
  });
}

function tg(m, body) {
  return new Promise((res) => {
    const d = Buffer.from(JSON.stringify(body));
    const req = https.request({
      hostname: 'api.telegram.org', path: '/bot' + TOKEN + '/' + m, method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Content-Length': d.length }
    }, (r) => {
      const c = []; r.on('data', (x) => c.push(x));
      r.on('end', () => { try { res(JSON.parse(Buffer.concat(c).toString())); } catch (e) { res({}); } });
    });
    req.on('error', () => res({})); req.write(d); req.end();
  });
}

function ocr(buf, ext) {
  return new Promise((res) => {
    const b64 = 'data:image/' + (ext === 'png' ? 'png' : 'jpeg') + ';base64,' + buf.toString('base64');
    const data = 'apikey=helloworld&language=rus&OCREngine=2&base64Image=' + encodeURIComponent(b64);
    const req = https.request({
      hostname: 'api.ocr.space', path: '/parse/image', method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded', 'Content-Length': Buffer.byteLength(data) },
      timeout: 20000
    }, (r) => {
      const c = []; r.on('data', (d) => c.push(d));
      r.on('end', () => { try { res(JSON.parse(Buffer.concat(c).toString()).ParsedResults[0].ParsedText || ''); } catch (e) { res(''); } });
    });
    req.on('error', () => res('')); req.on('timeout', () => { req.destroy(); res(''); }); req.write(data); req.end();
  });
}
function sendDoc(id, buf, name, cap) {
  return new Promise((res) => {
    const b = '----HMA' + Date.now();
    const kb = JSON.stringify({ inline_keyboard: [[{ text: '🖨 Оформить и распечатать сертификат А4', url: SITE }]] });
    const head = Buffer.from(
      `--${b}\r\nContent-Disposition: form-data; name="chat_id"\r\n\r\n${id}\r\n` +
      `--${b}\r\nContent-Disposition: form-data; name="caption"\r\n\r\n${cap}\r\n` +
      `--${b}\r\nContent-Disposition: form-data; name="parse_mode"\r\n\r\nHTML\r\n` +
      `--${b}\r\nContent-Disposition: form-data; name="reply_markup"\r\n\r\n${kb}\r\n` +
      `--${b}\r\nContent-Disposition: form-data; name="document"; filename="${name}"\r\nContent-Type: application/octet-stream\r\n\r\n`
    );
    const body = Buffer.concat([head, buf, Buffer.from(`\r\n--${b}--\r\n`)]);
    const req = https.request({
      hostname: 'api.telegram.org', path: '/bot' + TOKEN + '/sendDocument', method: 'POST',
      headers: { 'Content-Type': 'multipart/form-data; boundary=' + b, 'Content-Length': body.length }
    }, (r) => { r.on('data', () => {}); r.on('end', res); });
    req.on('error', res); req.write(body); req.end();
  });
}

async function onMsg(m) {
  if (!m || !m.chat) return;
  const id = m.chat.id, txt = (m.text || '').trim();
  const menu = { keyboard: [[{ text: '📜 Инструкция' }, { text: '🌐 Сайт (Сертификат А4)' }], [{ text: '🔍 Как проверить .ots' }]], resize_keyboard: true };

  if (txt === '/start') { mem.delete(id); return tg('sendMessage', { chat_id: id, parse_mode: 'HTML', reply_markup: menu, text: '🛡️ <b>Human-Made Audio</b>\nОтправьте фото рукописи (JPG/PNG), ZIP с DAW или сначала текст стиха, а затем фото его рукописи для OCR-сверки.' }); }
  if (txt === '📜 Инструкция') return tg('sendMessage', { chat_id: id, parse_mode: 'HTML', text: '1️⃣ Отправьте фото рукописи или ZIP с DAW.\n2️⃣ Получите файл <code>.ots</code> и SHA-256.\n3️⃣ Откройте сайт и распечатайте сертификат А4.' });
  if (txt === '🌐 Сайт (Сертификат А4)') return tg('sendMessage', { chat_id: id, text: '🌐 Сайт и генератор сертификата А4: ' + SITE });
  if (txt === '🔍 Как проверить .ots') return tg('sendMessage', { chat_id: id, parse_mode: 'HTML', text: '⏳ Запись в блок Bitcoin занимает <b>1–2 часа</b>.\nЧерез 1–2 часа загрузите оригинал файла и <code>.ots</code> на <b>opentimestamps.org</b>.' });

  if (txt && !txt.startsWith('/') && !m.document && !m.photo) {
    if (words(txt).length < 4) return tg('sendMessage', { chat_id: id, text: '✍️ Отправьте минимум 4 слова, затем фото рукописи.' });
    mem.set(id, txt); return tg('sendMessage', { chat_id: id, text: '📝 Текст принят! Теперь отправьте фото рукописи этого же стиха.' });
  }
  const fId = m.document ? m.document.file_id : (m.photo ? m.photo[m.photo.length - 1].file_id : null);
  if (!fId) return;
  const fName = m.document ? (m.document.file_name || 'file') : `manuscript_${Date.now()}.jpg`;
  const ext = (fName.split('.').pop() || '').toLowerCase();
  const info = await tg('getFile', { file_id: fId }); if (!info.ok) return;
  const buf = await new Promise((res) => https.get({ hostname: 'api.telegram.org', path: '/file/bot' + TOKEN + '/' + info.result.file_path }, (r) => { const c = []; r.on('data', (d) => c.push(d)); r.on('end', () => res(Buffer.concat(c))); }));
  if (ext === 'txt') {
    const s = buf.toString('utf8'); if (words(s).length < 4) return tg('sendMessage', { chat_id: id, text: '⛔️ Текст слишком короткий.' });
    mem.set(id, s); return tg('sendMessage', { chat_id: id, text: '📄 Текстовый файл принят! Теперь отправьте фото рукописи этого произведения.' });
  }
  const h4 = buf.slice(0, 4).toString('hex'), riff = buf.slice(0, 4).toString('ascii'), t4 = buf.slice(8, 12).toString('ascii');
  const isImg = h4.startsWith('ffd8ff') || h4 === '89504e47' || (riff === 'RIFF' && t4 === 'WEBP');
  const isStd = (riff === 'RIFF' && t4 === 'WAVE') || h4 === '664c6143' || h4 === '4d546864' || h4 === '504b0304';
  if (!isImg && !isStd) return tg('sendMessage', { chat_id: id, text: '⛔️ Отклонено: нужен оригинал фото рукописи (JPG/PNG), WAV/FLAC/MIDI или ZIP с DAW.' });
  let label = isImg ? 'Фотофиксация рукописи' : 'Студийный мастер / DAW';
  if (isImg) {
    await tg('sendMessage', { chat_id: id, text: '🔍 Сканируем рукопись (OCR)...' });
    const rec = await ocr(buf, ext);
    if (rec && words(rec).length < 3) return tg('sendMessage', { chat_id: id, text: '⛔️ Отклонено: на фото не распознан читаемый текст.' });
    const ref = mem.get(id);
    if (ref && rec) {
      const sc = sim(ref, rec); mem.delete(id);
      if (sc < 0.25) return tg('sendMessage', { chat_id: id, parse_mode: 'HTML', text: `⛔️ <b>Отклонено: текст на фото не совпадает со стихом!</b> Совпадение: ${Math.round(sc * 100)}%.` });
      label = `Фото рукописи + OCR-сверка (${Math.round(sc * 100)}%)`;
    }
  }
  const h32 = crypto.createHash('sha256').update(buf).digest();
  try {
    const ots = await stamp(h32);
    await sendDoc(id, ots, `${fName}.ots`, `✅ <b>Зафиксировано в Bitcoin!</b>\n📂 ${label}\n🔐 <code>${h32.toString('hex')}</code>\n⏳ <i>Блок Bitcoin подтверждается за 1–2 часа.</i>`);
  } catch (e) { await tg('sendMessage', { chat_id: id, text: '⚠️ Ошибка календаря OTS, повторите через минуту.' }); }
}

let off = 0;
async function poll() {
  if (!TOKEN) return;
  const r = await tg('getUpdates', { offset: off, timeout: 25 });
  if (r.ok && r.result) for (const u of r.result) { off = u.update_id + 1; if (u.message) onMsg(u.message).catch(() => {}); }
  setTimeout(poll, 500);
}

http.createServer((req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*'); res.setHeader('Access-Control-Allow-Methods', 'POST, GET, OPTIONS'); res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') { res.writeHead(204); return res.end(); }
  if (req.method === 'POST' && req.url === '/digest') {
    const c = []; req.on('data', (d) => c.push(d));
    return req.on('end', async () => {
      try { const b = Buffer.concat(c); if (b.length !== 32) { res.writeHead(400); return res.end('Bad hash'); } const ots = await stamp(b); res.writeHead(200, { 'Content-Type': 'application/octet-stream' }); res.end(ots); }
      catch (e) { res.writeHead(502); res.end('Error'); }
    });
  }
  res.writeHead(200, { 'Content-Type': 'text/plain' }); res.end('OK');
}).listen(PORT, () => { if (TOKEN) poll(); });
