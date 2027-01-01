import http from 'http';
import https from 'https';
import crypto from 'crypto';

const PORT = process.env.PORT || 80;
const BOT_TOKEN = process.env.BOT_TOKEN;
const pendingTexts = new Map();

function postBinary(hostname, path, buf) {
  return new Promise((resolve, reject) => {
    const req = https.request({
      hostname, path, method: 'POST',
      headers: {
        'Content-Type': 'application/octet-stream',
        'Content-Length': buf.length,
        'User-Agent': 'HumanMadeAudio-Gateway/1.0'
      },
      timeout: 15000
    }, (res) => {
      const chunks = [];
      res.on('data', (c) => chunks.push(c));
      res.on('end', () => {
        if (res.statusCode >= 200 && res.statusCode < 300) resolve(Buffer.concat(chunks));
        else reject(new Error('HTTP ' + res.statusCode));
      });
    });
    req.on('error', reject);
    req.on('timeout', () => { req.destroy(); reject(new Error('Timeout')); });
    req.write(buf);
    req.end();
  });
}

async function stampHash(hash32) {
  const cals = [
    'alice.btc.calendar.' + 'opentimestamps.org',
    'bob.btc.calendar.' + 'opentimestamps.org',
    'btc.calendar.' + 'catallaxy.com'
  ];
  for (const cal of cals) {
    try {
      const sig = await postBinary(cal, '/digest', hash32);
      const hdr = Buffer.from('004f70656e54696d657374616d7073000050726f6f6600bf89e2e884e892940108', 'hex');
      return Buffer.concat([hdr, hash32, sig]);
    } catch (e) {}
  }
  throw new Error('Calendars unreachable');
}

function ocrImage(buf, ext) {
  return new Promise((resolve) => {
    const mime = ext === 'png' ? 'image/png' : 'image/jpeg';
    const b64 = `data:${mime};base64,${buf.toString('base64')}`;
    const postData = 'apikey=helloworld&language=rus&OCREngine=2&base64Image=' + encodeURIComponent(b64);
    const req = https.request({
      hostname: 'api.' + 'ocr.space',
      path: '/parse/image',
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        'Content-Length': Buffer.byteLength(postData)
      },
      timeout: 20000
    }, (res) => {
      const chunks = [];
      res.on('data', (c) => chunks.push(c));
      res.on('end', () => {
        try {
          const json = JSON.parse(Buffer.concat(chunks).toString());
          const txt = (json.ParsedResults && json.ParsedResults[0] && json.ParsedResults[0].ParsedText) || '';
          resolve(txt);
        } catch (e) { resolve(''); }
      });
    });
    req.on('error', () => resolve(''));
    req.on('timeout', () => { req.destroy(); resolve(''); });
    req.write(postData);
    req.end();
  });
}

function tgApi(method, payload) {
  return new Promise((resolve, reject) => {
    const data = Buffer.from(JSON.stringify(payload));
    const req = https.request({
      hostname: 'api.' + 'telegram.org',
      path: '/bot' + BOT_TOKEN + '/' + method,
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Content-Length': data.length }
    }, (res) => {
      const chunks = [];
      res.on('data', (c) => chunks.push(c));
      res.on('end', () => {
        try { resolve(JSON.parse(Buffer.concat(chunks).toString())); }
        catch (e) { reject(e); }
      });
    });
    req.on('error', reject);
    req.write(data);
    req.end();
  });
}

function tgSendDoc(chatId, fileBuf, filename, caption) {
  return new Promise((resolve, reject) => {
    const bnd = '----HMA' + Date.now();
    const head = Buffer.from(
      `--${bnd}\r\nContent-Disposition: form-data; name="chat_id"\r\n\r\n${chatId}\r\n` +
      `--${bnd}\r\nContent-Disposition: form-data; name="caption"\r\n\r\n${caption}\r\n` +
      `--${bnd}\r\nContent-Disposition: form-data; name="parse_mode"\r\n\r\nHTML\r\n` +
      `--${bnd}\r\nContent-Disposition: form-data; name="document"; filename="${filename}"\r\nContent-Type: application/octet-stream\r\n\r\n`
    );
    const tail = Buffer.from(`\r\n--${bnd}--\r\n`);
    const body = Buffer.concat([head, fileBuf, tail]);
    const req = https.request({
      hostname: 'api.' + 'telegram.org',
      path: '/bot' + BOT_TOKEN + '/sendDocument',
      method: 'POST',
      headers: { 'Content-Type': `multipart/form-data; boundary=${bnd}`, 'Content-Length': body.length }
    }, (res) => { res.on('data', () => {}); res.on('end', resolve); });
    req.on('error', reject);
    req.write(body);
    req.end();
  });
}

function dlTgFile(filePath) {
  return new Promise((resolve, reject) => {
    https.get({
      hostname: 'api.' + 'telegram.org',
      path: '/file/bot' + BOT_TOKEN + '/' + filePath
    }, (res) => {
      const chunks = [];
      res.on('data', (c) => chunks.push(c));
      res.on('end', () => resolve(Buffer.concat(chunks)));
    }).on('error', reject);
  });
}
function getWords(txt) {
  return (txt || '').toLowerCase().match(/[а-яёa-z]{3,}/g) || [];
}

function compareTexts(a, b) {
  const wA = getWords(a), wB = getWords(b);
  if (wA.length < 3 || wB.length < 2) return 0;
  const setB = new Set(wB);
  let hits = 0;
  wA.forEach((w) => { if (setB.has(w)) hits++; });
  return hits / Math.min(wA.length, wB.length);
}

function checkMagic(buf) {
  if (!buf || buf.length < 16) return { ok: false, reason: 'Файл пустой или повреждён.' };
  const h4 = buf.slice(0, 4).toString('hex');
  const h3 = buf.slice(0, 3).toString('hex');
  const riff = buf.slice(0, 4).toString('ascii');
  const t4 = buf.slice(8, 12).toString('ascii');

  if (h3 === 'ffd8ff' || h4 === '89504e47' || (riff === 'RIFF' && t4 === 'WEBP')) {
    return { ok: true, kind: 'image', label: 'Фотофиксация рукописи (Оригинал изображения)' };
  }
  if ((riff === 'RIFF' && t4 === 'WAVE') || h4 === '664c6143' || h4 === '4d546864') {
    return { ok: true, kind: 'audio', label: 'Студийный мастер / MIDI-партитура' };
  }
  if (h4 === '504b0304') {
    const raw = buf.slice(0, Math.min(buf.length, 3000000)).toString('latin1').toLowerCase();
    const hasDaw = /\.(flp|als|rpp|logicx|ptx|cpr|cubase|aup3)\b/.test(raw);
    const stems = raw.match(/\.(wav|flac|aiff)\b/g) || [];
    if (hasDaw || stems.length >= 3) {
      return { ok: true, kind: 'daw', label: 'Архив студийных исходников (DAW / Мультитрек)' };
    }
    return { ok: false, reason: 'В ZIP не найдены файлы проекта DAW (.flp, .als, .rpp) или 3 дорожки WAV/FLAC.' };
  }
  return { ok: false, reason: 'Одиночный MP3/OGG или голый TXT без рукописи не подтверждают живое авторство.' };
}

async function handleMsg(msg) {
  if (!msg || !msg.chat) return;
  const chatId = msg.chat.id;
  const text = (msg.text || '').trim();

  if (text === '/start') {
    pendingTexts.delete(chatId);
    await tgApi('sendMessage', {
      chat_id: chatId, parse_mode: 'HTML',
      text: '🛡️ <b>Human-Made Audio — Реестр живого авторства</b>\n\n' +
        '• ✍️ <b>Поэтам:</b> отправьте фото рукописи (JPG/PNG) или сначала текст, а следом — фото его рукописи для OCR-сверки.\n' +
        '• 🎹 <b>Музыкантам:</b> отправьте ZIP-архив с проектом DAW (.flp, .als, .rpp), мультитрек (3+ WAV/FLAC) или MIDI.'
    });
    return;
  }

  if (text && !text.startsWith('/') && !msg.document && !msg.photo) {
    if (getWords(text).length < 4) {
      await tgApi('sendMessage', { chat_id: chatId, text: '✍️ Отправьте текст (минимум 4 слова), затем прикрепите фото рукописи.' });
      return;
    }
    pendingTexts.set(chatId, text);
    await tgApi('sendMessage', { chat_id: chatId, parse_mode: 'HTML', text: '📝 <b>Текст принят для OCR-сверки!</b>\nТеперь отправьте <b>фото рукописи этого же стихотворения</b> (JPG/PNG).' });
    return;
  }
  let fileId = null, fileName = 'work_file';
  if (msg.document) { fileId = msg.document.file_id; fileName = msg.document.file_name || 'doc_file'; }
  else if (msg.photo && msg.photo.length > 0) { fileId = msg.photo[msg.photo.length - 1].file_id; fileName = `manuscript_${Date.now()}.jpg`; }
  else return;

  const ext = (fileName.split('.').pop() || '').toLowerCase();
  const info = await tgApi('getFile', { file_id: fileId });
  if (!info.ok) return;
  const buf = await dlTgFile(info.result.file_path);

  if (ext === 'txt') {
    const str = buf.toString('utf8');
    if (getWords(str).length < 4) {
      await tgApi('sendMessage', { chat_id: chatId, text: '⛔️ Текстовый файл слишком короткий.' });
      return;
    }
    pendingTexts.set(chatId, str);
    await tgApi('sendMessage', { chat_id: chatId, parse_mode: 'HTML', text: '📄 <b>Текстовый файл принят!</b>\nТеперь отправьте <b>фото рукописи на бумаге</b> (JPG/PNG) этого же произведения.' });
    return;
  }

  const chk = checkMagic(buf);
  if (!chk.ok) {
    await tgApi('sendMessage', { chat_id: chatId, parse_mode: 'HTML', text: `⛔️ <b>Сертификация отклонена:</b>\n${chk.reason}` });
    return;
  }

  if (chk.kind === 'image') {
    await tgApi('sendMessage', { chat_id: chatId, text: '🔍 Оптический сканер (OCR) проверяет рукопись на фото...' });
    const rec = await ocrImage(buf, ext);
    if (rec && getWords(rec).length < 3) {
      await tgApi('sendMessage', { chat_id: chatId, parse_mode: 'HTML', text: '⛔️ <b>Отклонено: на фото не распознан читаемый текст рукописи.</b>' });
      return;
    }
    const ref = pendingTexts.get(chatId);
    if (ref && rec) {
      const score = compareTexts(ref, rec);
      pendingTexts.delete(chatId);
      if (score < 0.25) {
        await tgApi('sendMessage', {
          chat_id: chatId, parse_mode: 'HTML',
          text: `⛔️ <b>Отклонено: текст на фото не совпадает с отправленным произведением!</b>\nСовпадение слов: <b>${Math.round(score * 100)}%</b> (нужно минимум 25%).`
        });
        return;
      }
      chk.label = `Фото рукописи + OCR-сверка с текстом (${Math.round(score * 100)}% совпадения)`;
    }
  }

  const h32 = crypto.createHash('sha256').update(buf).digest();
  try {
    const ots = await stampHash(h32);
    const cap = `✅ <b>Авторство зафиксировано в блокчейне Bitcoin!</b>\n\n📂 <b>Экспертиза:</b> ${chk.label}\n🔐 <b>SHA-256:</b> <code>${h32.toString('hex')}</code>\n\n⏳ <i>Включение хэша в блок Bitcoin занимает 1–2 часа. Сохраните файл .ots вместе с исходником без изменений.</i>`;
    await tgSendDoc(chatId, ots, `${fileName}.ots`, cap);
  } catch (err) {
    await tgApi('sendMessage', { chat_id: chatId, text: '⚠️ Временная ошибка календаря OpenTimestamps. Повторите через минуту.' });
  }
}

let offset = 0;
async function pollBot() {
  if (!BOT_TOKEN) return;
  try {
    const res = await tgApi('getUpdates', { offset, timeout: 25 });
    if (res.ok && Array.isArray(res.result)) {
      for (const u of res.result) {
        offset = u.update_id + 1;
        if (u.message) handleMsg(u.message).catch(() => {});
      }
    }
  } catch (e) {}
  setTimeout(pollBot, 500);
}

const server = http.createServer((req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') { res.writeHead(204); res.end(); return; }
  if (req.method === 'POST' && req.url === '/digest') {
    const chunks = [];
    req.on('data', (c) => chunks.push(c));
    req.on('end', async () => {
      try {
        const body = Buffer.concat(chunks);
        if (body.length !== 32) { res.writeHead(400); res.end('Invalid SHA-256'); return; }
        const ots = await stampHash(body);
        res.writeHead(200, { 'Content-Type': 'application/octet-stream' });
        res.end(ots);
      } catch (e) { res.writeHead(502); res.end('Gateway error'); }
    });
    return;
  }
  res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' });
  res.end('Human-Made Audio OTS Gateway & OCR Bot Active');
});

server.listen(PORT, () => { if (BOT_TOKEN) pollBot(); });
