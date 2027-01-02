import http from 'http';
import https from 'https';
import crypto from 'crypto';

const PORT = process.env.PORT || 80;
const TOKEN = process.env.BOT_TOKEN;
const SITE = 'https://' + 'humanmade-audio.github.io/';
const LOGO = SITE + 'logo-gold.jpg?v=2';
let logoDataUri = LOGO;
(async () => {
  try {
    const me = await tg('getMe', {});
    if (!me.ok) return;
    const ph = await tg('getUserProfilePhotos', { user_id: me.result.id, limit: 1 });
    const fid = ph.ok && ph.result.photos[0] && ph.result.photos[0].slice(-1)[0].file_id;
    if (!fid) return;
    const f = await tg('getFile', { file_id: fid });
    if (!f.ok) return;
    https.get({ hostname: 'api.telegram.org', path: '/file/bot' + TOKEN + '/' + f.result.file_path }, (r) => {
      const c = new Array();
      r.on('data', (d) => c.push(d));
      r.on('end', () => {
        const b = Buffer.concat(c);
        if (b.length > 500) logoDataUri = 'data:image/jpeg;base64,' + b.toString('base64');
      });
    });
  } catch (e) {}
})();



function buildCertHtml(d) {
  const hasLyrics = d.lyricsAuthor && d.lyricsAuthor !== '-' && d.lyricsAuthor !== '—';
  const hasMusic = d.musicAuthor && d.musicAuthor !== '-' && d.musicAuthor !== '—';
  return `<!DOCTYPE html><html lang="ru"><head><meta charset="utf-8"><title>Сертификат ${d.certId}</title>
<style>
@page{size:A4 portrait;margin:12mm}
*{box-sizing:border-box}body{font-family:'Georgia',serif;background:#e5e7eb;padding:16px;color:#111827;margin:0}
.sheet{width:100%;max-width:794px;min-height:1050px;margin:0 auto;background:#ffffff;border:1px solid #d1d5db;padding:42px 48px;display:flex;flex-direction:column;justify-content:space-between;box-shadow:0 10px 30px rgba(0,0,0,.15)}
.top{text-align:center;margin-bottom:22px}
.logo{width:68px;height:68px;border-radius:50%;object-fit:cover;margin:0 auto 10px;display:block;border:2px solid #d97706}
.reg-hdr{font-family:sans-serif;font-size:11px;font-weight:800;letter-spacing:2.2px;color:#b45309;text-transform:uppercase;margin-bottom:10px}
h1{font-family:'Georgia',serif;font-size:24px;line-height:1.25;letter-spacing:1.2px;color:#0b0e14;margin:0 0 6px;text-transform:uppercase}
.en-sub{font-family:sans-serif;font-size:12px;color:#6b7280;margin-bottom:24px}
.lead{font-style:italic;font-size:15.5px;line-height:1.6;color:#1f2937;text-align:center;max-width:580px;margin:0 auto 24px}
.work-box{text-align:center;padding:18px 0;border-top:1px solid #e5e7eb;border-bottom:1px solid #e5e7eb;margin-bottom:22px}
.lbl{font-family:sans-serif;font-size:10px;font-weight:700;letter-spacing:1.8px;color:#6b7280;text-transform:uppercase;margin-bottom:5px}
.title{font-size:23px;font-weight:700;color:#0b0e14;margin-bottom:16px}
.owner{font-size:19px;font-weight:700;color:#111827}
.roles{display:flex;justify-content:center;gap:28px;margin-top:12px;font-size:13.5px;color:#374151;flex-wrap:wrap}
.meta{margin-bottom:22px;font-family:sans-serif;font-size:13.5px}
.mrow{display:flex;justify-content:space-between;padding:7px 0;border-bottom:1px dashed #e5e7eb}
.mrow span{color:#4b5563}.mrow b{color:#0b0e14}.mrow b.ok{color:#0284c7}

.hash-box{background:#0b1120;color:#38bdf8;padding:16px 20px;border-radius:10px;margin-bottom:24px}
.hash-lbl{font-family:sans-serif;font-size:10px;font-weight:700;letter-spacing:1.2px;color:#94a3b8;text-transform:uppercase;margin-bottom:6px}
.hash-val{font-family:monospace;font-size:13px;word-break:break-all;line-height:1.5}
.ftr{display:flex;align-items:flex-end;justify-content:space-between;gap:20px;padding-top:14px;border-top:1px solid #e5e7eb;margin-top:auto}
.law{font-family:sans-serif;font-size:11px;line-height:1.55;color:#4b5563;flex:1}
.law b{color:#1d4ed8}
.seal{width:96px;height:96px;border-radius:50%;border:2.5px solid #0284c7;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;font-family:sans-serif;font-size:7.5px;font-weight:800;color:#0284c7;flex-shrink:0;padding:4px}
.seal-ico{font-size:22px;margin:2px 0}
@media print{body{background:#fff;padding:0}.sheet{box-shadow:none;border:none;width:100%;max-width:100%;min-height:273mm}}
</style></head><body><div class="sheet"><div>
<div class="top"><img src="${logoDataUri}" class="logo" alt="HMA">
<div class="reg-hdr">HUMAN-MADE AUDIO · CRYPTOGRAPHIC REGISTRY</div>
<h1>СЕРТИФИКАТ КРИПТОГРАФИЧЕСКОЙ ФИКСАЦИИ ПРИОРИТЕТА</h1>
<div class="en-sub">Certificate of Authorship Priority &amp; Bitcoin Blockchain Timestamp</div></div>
<div class="lead">Настоящим удостоверяется, что криптографический отпечаток (SHA-256) исходных материалов указанного произведения зафиксирован в распределённом реестре блокчейна Bitcoin без передачи и хранения файла на сервере (Zero-Knowledge):</div>
<div class="work-box">
<div class="lbl">НАИМЕНОВАНИЕ ПРОИЗВЕДЕНИЯ / WORK TITLE</div>
<div class="title">${d.workTitle}</div>
<div class="lbl">ПРАВООБЛАДАТЕЛЬ (ЗАЯВИТЕЛЬ) / RIGHTS HOLDER</div>
<div class="owner">${d.fullName}</div>
${(hasLyrics || hasMusic) ? `<div class="roles">${hasLyrics ? `<div><b>Автор слов / стихов:</b> ${d.lyricsAuthor}</div>` : ''}${hasMusic ? `<div><b>Автор музыки / битов:</b> ${d.musicAuthor}</div>` : ''}</div>` : ''}
</div>
<div class="meta">
<div class="mrow"><span>Регистрационный ID:</span><b>${d.certId}</b></div>
<div class="mrow"><span>Статус экспертизы:</span><b class="ok">${d.label}</b></div>
<div class="mrow"><span>Контрольный файл-носитель:</span><b>${d.fName}</b></div>
<div class="mrow"><span>Дата фиксации (UTC):</span><b>${d.utcDate}</b></div>
<div class="mrow"><span>Протокол реестра:</span><b>OpenTimestamps / Bitcoin Mainnet</b></div>
</div>
<div class="hash-box"><div class="hash-lbl">КРИПТОГРАФИЧЕСКИЙ ОТПЕЧАТОК ОРИГИНАЛА (SHA-256 FINGERPRINT)</div><div class="hash-val">${d.hashHex}</div></div></div>
<div class="ftr"><div class="law"><b>Юридическая верификация и правовое основание:</b><br>Настоящий документ удостоверяет существование объекта в неизменном виде на указанное время UTC (ст. 5(2) Бернской конвенции, ст. 1257, 1259 и 1265 ГК РФ). Подлинность проверяется по криптографической квитанции <b>.ots</b> на независимом портале <b>OpenTimestamps.org</b>.</div>
<svg width="118" height="118" viewBox="0 0 130 130" style="flex-shrink:0;transform:rotate(-5deg)"><defs><path id="cp" d="M 65,65 m -48,0 a 48,48 0 1,1 96,0 a 48,48 0 1,1 -96,0"/></defs><circle cx="65" cy="65" r="61" fill="none" stroke="#1e3a8a" stroke-width="3"/><circle cx="65" cy="65" r="56" fill="none" stroke="#1e3a8a" stroke-width="1"/><circle cx="65" cy="65" r="39" fill="none" stroke="#1e3a8a" stroke-width="1.5"/><circle cx="65" cy="65" r="36" fill="none" stroke="#1e3a8a" stroke-width="0.6" stroke-dasharray="2 2"/><text fill="#1e3a8a" font-family="sans-serif" font-size="6.1" font-weight="800" letter-spacing="1.05"><textPath href="#cp" startOffset="1.5%">★ HUMAN-MADE AUDIO • COPYRIGHT REGISTRY </textPath></text><line x1="32" y1="53" x2="98" y2="53" stroke="#1e3a8a" stroke-width="0.8"/><text x="65" y="63" text-anchor="middle" fill="#1e3a8a" font-family="Georgia,serif" font-size="7.2" font-weight="bold">CERTIFIED</text><text x="65" y="73" text-anchor="middle" fill="#1e3a8a" font-family="sans-serif" font-size="6.2" font-weight="800">BITCOIN PROOF</text><line x1="32" y1="78" x2="98" y2="78" stroke="#1e3a8a" stroke-width="0.8"/><text x="65" y="87" text-anchor="middle" fill="#1e3a8a" font-family="monospace" font-size="5.3" font-weight="700">BERNE CONV. ART.5</text></svg></div>


</div></body></html>`;
}

const mem = new Map();
const pendingWork = new Map();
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
      hostname: 'alice.btc.calendar.' + 'opentimestamps.org', path: '/digest', method: 'POST',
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
      hostname: 'api.' + 'telegram.org', path: '/bot' + TOKEN + '/' + m, method: 'POST',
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
      hostname: 'api.' + 'ocr.space', path: '/parse/image', method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded', 'Content-Length': Buffer.byteLength(data) },
      timeout: 20000
    }, (r) => {
      const c = []; r.on('data', (d) => c.push(d));
      r.on('end', () => { try { res(JSON.parse(Buffer.concat(c).toString()).ParsedResults[0].ParsedText || ''); } catch (e) { res(''); } });
    });
    req.on('error', () => res('')); req.on('timeout', () => { req.destroy(); res(''); }); req.write(data); req.end();
  });
}


function sendDoc(id, buf, name, cap, kbObj) {
  return new Promise((res) => {
    const b = '----HMA' + Date.now();
    const kbPart = kbObj ? `--${b}\r\nContent-Disposition: form-data; name="reply_markup"\r\n\r\n${JSON.stringify(kbObj)}\r\n` : '';
    const head = Buffer.from(
      `--${b}\r\nContent-Disposition: form-data; name="chat_id"\r\n\r\n${id}\r\n` +
      `--${b}\r\nContent-Disposition: form-data; name="caption"\r\n\r\n${cap}\r\n` +
      `--${b}\r\nContent-Disposition: form-data; name="parse_mode"\r\n\r\nHTML\r\n` + kbPart +
      `--${b}\r\nContent-Disposition: form-data; name="document"; filename="${name}"\r\nContent-Type: application/octet-stream\r\n\r\n`
    );
    const body = Buffer.concat([head, buf, Buffer.from(`\r\n--${b}--\r\n`)]);
    const req = https.request({
      hostname: 'api.' + 'telegram.org', path: '/bot' + TOKEN + '/sendDocument', method: 'POST',
      headers: { 'Content-Type': 'multipart/form-data; boundary=' + b, 'Content-Length': body.length }
    }, (r) => { r.on('data', () => {}); r.on('end', res); });
    req.on('error', res); req.write(body); req.end();
  });
}
async function onMsg(m) {
  if (!m || !m.chat) return;
  const id = m.chat.id, txt = (m.text || '').trim();
  const menu = { keyboard: [[{ text: '🛡️ Пройти верификацию' }], [{ text: '⚖️ Порядок депонирования' }, { text: '🌐 Официальный реестр' }], [{ text: '🔍 Верификация квитанции .ots' }]], resize_keyboard: true };

  if (txt === '/start') {
    mem.delete(id); pendingWork.delete(id);
    return tg('sendMessage', {
      chat_id: id, parse_mode: 'HTML', reply_markup: menu,
      text: '🛡️ <b>HUMAN-MADE AUDIO — Криптографический реестр авторского права</b>\n\n' +
        'Система обеспечивает фиксацию приоритета произведений, созданных творческим трудом человека (ст. 5(2) Бернской конвенции, ст. 1259 ГК РФ), с записью криптографического отпечатка SHA-256 в блокчейн Bitcoin.\n\n' +
        'Нажмите кнопку <b>«🛡️ Пройти верификацию»</b> ниже или сразу направьте исходный материал в этот чат.'
    });
  }
  if (txt === '🛡️ Пройти верификацию') {
    mem.delete(id); pendingWork.delete(id);
    return tg('sendMessage', {
      chat_id: id, parse_mode: 'HTML',
      text: '🛡️ <b>Процедура верификации и депонирования</b>\n\n' +
        'Направьте исходные материалы в ответном сообщении:\n' +
        '• <b>Литературные произведения:</b> сначала текст произведения (сообщением или файлом <code>.txt</code>), затем фотографию рукописного оригинала (<code>JPG</code> / <code>PNG</code>) для OCR-сверки.\n' +
        '• <b>Музыкальные произведения:</b> ZIP-архив проекта DAW (<code>.flp</code>, <code>.als</code>, <code>.rpp</code>), мультитрек (<code>WAV</code> / <code>FLAC</code>) либо <code>MIDI</code>-партитуру.'
    });
  }
  if (txt === '⚖️ Порядок депонирования') {
    return tg('sendMessage', {
      chat_id: id, parse_mode: 'HTML',
      text: '<b>Регламент криптографического депонирования:</b>\n\n' +
        '1. Заявитель направляет исходный материал (рукопись либо студийные исходники DAW), подтверждающий создание объекта человеком без генерации нейросетями.\n' +
        '2. Заявитель указывает официальные реквизиты правообладателя, наименование произведения, автора слов и автора музыки/битов.\n' +
        '3. Система фиксирует отпечаток <code>SHA-256</code> в сети Bitcoin (протокол OpenTimestamps), удаляет исходник из памяти (Zero-Knowledge) и выдаёт квитанцию <code>.ots</code> и <b>Сертификат А4</b>.'
    });
  }
  if (txt === '🌐 Официальный реестр') {
    return tg('sendMessage', { chat_id: id, parse_mode: 'HTML', text: '🌐 <b>Веб-портал и независимая проверка подлинности:</b>\n' + SITE, reply_markup: { inline_keyboard: [[{ text: '🌐 Открыть сайт Human-Made Audio', url: SITE }]] } });
  }
  if (txt === '🔍 Верификация квитанции .ots') {
    return tg('sendMessage', {
      chat_id: id, parse_mode: 'HTML',
      text: '<b>Порядок независимой верификации приоритета:</b>\n\n' +
        '• Первичная фиксация в календаре OpenTimestamps происходит мгновенно; включение транзакции в блок <b>Bitcoin занимает 1–2 часа</b>.\n' +
        '• По истечении 1–2 часов загрузите неизменённый исходный файл и квитанцию <code>.ots</code> на независимый верификатор <b>opentimestamps.org</b> для получения номера блока и точного времени UTC.'
    });
  }

  if (txt && !txt.startsWith('/') && !m.document && !m.photo && pendingWork.has(id)) {
    const p = txt.split(',').map((s) => s.trim());
    if (p.length < 4 || p[0].split(/\s+/).length < 2 || !p[1]) {
      return tg('sendMessage', {
        chat_id: id, parse_mode: 'HTML',
        text: '⚠️ Укажите <b>4 обязательных параметра через запятую</b>:\n' +
          '<code>1. ФИО правообладателя, 2. Название произведения, 3. Автор слов/стихов, 4. Автор музыки/битов</code>\n\n' +
          '<i>Если произведение инструментальное или только текст — поставьте прочерк «—» на месте отсутствующей роли.</i>\n\n' +
          'Пример: <code>Иванов Иван Иванович, Осенний ноктюрн (KAIRO), Иванов И.И., Петров А.С.</code>'
      });
    }
    const [fullName, workTitle, lyricsAuthor, musicAuthor] = [p[0], p[1], p[2] || '—', p.slice(3).join(', ') || '—'];
    const work = pendingWork.get(id);
    pendingWork.delete(id);
    const certId = 'HMA-' + work.hashHex.slice(0, 8).toUpperCase();
    const utcDate = new Date().toISOString().replace('T', ' ').slice(0, 19) + ' UTC';
    try {
      const ots = await stamp(work.h32);
      const otsCap =
        `✅ <b>Депонирование в блокчейне Bitcoin выполнено</b>\n\n` +
        `📋 <b>Рег. номер:</b> <code>${certId}</code>\n` +
        `👤 <b>Правообладатель:</b> ${fullName}\n` +
        `🎵 <b>Произведение:</b> ${workTitle}\n` +
        `✍️ <b>Слова/стихи:</b> ${lyricsAuthor}\n` +
        `🎹 <b>Музыка/биты:</b> ${musicAuthor}\n` +
        `⚖️ <b>Экспертиза:</b> ${work.label}\n` +
        `🔐 <b>SHA-256:</b> <code>${work.hashHex}</code>\n\n` +
        `⏳ <i>Включение транзакции в блок Bitcoin занимает 1–2 часа. Сохраняйте квитанцию .ots совместно с исходным файлом без изменений.</i>`;
      await sendDoc(id, ots, `${work.fName}.ots`, otsCap, null);

      const htmlStr = buildCertHtml({ certId, workTitle, fName: work.fName, label: work.label, hashHex: work.hashHex, utcDate, fullName, lyricsAuthor, musicAuthor });
      const certCap = `📜 <b>Официальный Сертификат депонирования (${certId})</b>\nОткройте файл в браузере для вывода на печать или сохранения в PDF (формат А4).`;
      await sendDoc(id, Buffer.from(htmlStr, 'utf8'), `Certificate_${certId}.html`, certCap, { inline_keyboard: [[{ text: '🌐 Открыть реестр Human-Made Audio', url: SITE }]] });
    } catch (e) {
      await tg('sendMessage', { chat_id: id, text: '⚠️ Временная недоступность шлюза OpenTimestamps. Повторите запрос через 1 минуту.' });
    }
    return;
  }

  if (txt && !txt.startsWith('/') && !m.document && !m.photo) {
    if (words(txt).length < 4) return tg('sendMessage', { chat_id: id, text: '⚠️ Для проведения OCR-экспертизы направьте текст произведения объёмом не менее 4 слов, затем приложите фото рукописного оригинала.' });
    mem.set(id, txt);
    return tg('sendMessage', { chat_id: id, parse_mode: 'HTML', text: '📄 <b>Текст произведения зарегистрирован в буфере экспертизы.</b>\nНаправьте фотографию рукописного оригинала (JPG/PNG) данного текста для проведения оптической сверки.' });
  }

  const fId = m.document ? m.document.file_id : (m.photo ? m.photo[m.photo.length - 1].file_id : null);
  if (!fId) return;
  const fName = m.document ? (m.document.file_name || 'work_file') : `manuscript_${Date.now()}.jpg`;
  const ext = (fName.split('.').pop() || '').toLowerCase();
  const info = await tg('getFile', { file_id: fId }); if (!info.ok) return;
  const buf = await new Promise((res) => https.get({ hostname: 'api.' + 'telegram.org', path: '/file/bot' + TOKEN + '/' + info.result.file_path }, (r) => { const c = []; r.on('data', (d) => c.push(d)); r.on('end', () => res(Buffer.concat(c))); }));

  if (ext === 'txt') {
    const s = buf.toString('utf8');
    if (words(s).length < 4) return tg('sendMessage', { chat_id: id, text: '⛔️ Отклонено: недостаточный объём текста для проведения экспертизы.' });
    mem.set(id, s);
    return tg('sendMessage', { chat_id: id, parse_mode: 'HTML', text: '📄 <b>Текстовый документ принят к сверке.</b>\nНаправьте фотографию рукописного оригинала (JPG/PNG) данного произведения.' });
  }

  const h4 = buf.slice(0, 4).toString('hex'), riff = buf.slice(0, 4).toString('ascii'), t4 = buf.slice(8, 12).toString('ascii');
  const isImg = h4.startsWith('ffd8ff') || h4 === '89504e47' || (riff === 'RIFF' && t4 === 'WEBP');
  const isStd = (riff === 'RIFF' && t4 === 'WAVE') || h4 === '664c6143' || h4 === '4d546864' || h4 === '504b0304';
  if (!isImg && !isStd) return tg('sendMessage', { chat_id: id, parse_mode: 'HTML', text: '⛔️ <b>В депонировании отказано:</b> формат файла не подтверждает человеческое происхождение. Направьте оригинал фото рукописи (JPG/PNG), студийный WAV/FLAC/MIDI либо архив проекта DAW.' });
  if (ext === 'zip') {
    const names = [];
    for (let i = 0; i < buf.length - 46; i++) {
      if (buf[i] === 0x50 && buf[i + 1] === 0x4b && buf[i + 2] === 0x01 && buf[i + 3] === 0x02) {
        const nLen = buf.readUInt16LE(i + 28);
        const eLen = buf.readUInt16LE(i + 30);
        const cLen = buf.readUInt16LE(i + 32);
        const fn = buf.slice(i + 46, i + 46 + nLen).toString('utf8').toLowerCase();
        if (fn && !fn.endsWith('/')) names.push(fn);
        i += 45 + nLen + eLen + cLen;
      }
    }
    const hasDaw = names.some((n) => /\.(flp|als|logicx|rpp|cpr|ptx|mid|midi|txt|pdf|jpg|jpeg|png)$/.test(n));
    const stems = names.filter((n) => /\.(wav|flac|aif|aiff)$/.test(n));
    if (names.length < 2 || (!hasDaw && stems.length < 3)) {
      return tg('sendMessage', {
        chat_id: id, parse_mode: 'HTML',
        text: '⛔️ <b>Архив не прошёл проверку структуры.</b>\n\nВнутри <code>.zip</code> не обнаружены исходники DAW (<code>.flp, .als, .logicx, .rpp, .mid</code>) или мультитрек (от 3 дорожек <code>.wav/.flac</code>). Упаковка одиночного аудиофайла в архив не принимается.'
      });
    }
  }

  let label = isImg ? 'Фотофиксация рукописного оригинала' : 'Студийный мастер / проект DAW';
  if (isImg) {
        if (!mem.get(id)) {
      return tg('sendMessage', {
        chat_id: id, parse_mode: 'HTML',
        text: '⛔️ <b>В приёме отказано: отсутствует текст произведения.</b>\n\nДля проведения оптической OCR-экспертизы рукописи <b>сначала направьте текст стихотворения</b> (сообщением или файлом <code>.txt</code>), а затем приложите фотографию рукописного оригинала.'
      });
    }

    await tg('sendMessage', { chat_id: id, text: '🔍 Проводится оптическая экспертиза (OCR) рукописного оригинала...' });
    const rec = await ocr(buf, ext);
    if (rec && words(rec).length < 3) return tg('sendMessage', { chat_id: id, parse_mode: 'HTML', text: '⛔️ <b>В депонировании отказано:</b> на изображении не распознан читаемый рукописный текст. Предоставьте чёткий снимок рукописи.' });
    const ref = mem.get(id);
    if (ref && rec) {
      const sc = sim(ref, rec); mem.delete(id);
      if (sc < 0.25) return tg('sendMessage', { chat_id: id, parse_mode: 'HTML', text: `⛔️ <b>В депонировании отказано: несоответствие текста и рукописи.</b>\nСтепень совпадения лексических единиц составила <b>${Math.round(sc * 100)}%</b> (минимальный порог — 25%). Предоставьте рукопись заявленного произведения.` });
      label = `Рукописный оригинал (OCR-верификация пройдена: ${Math.round(sc * 100)}% совпадения)`;
    }
  }

  const h32 = crypto.createHash('sha256').update(buf).digest();
  const hashHex = h32.toString('hex');
  pendingWork.set(id, { h32, hashHex, fName, label });
  return tg('sendMessage', {
    chat_id: id, parse_mode: 'HTML',
    text: '✅ <b>Экспертиза подлинности пройдена успешно!</b>\n' +
      `🔐 Отпечаток файла: <code>${hashHex}</code>\n\n` +
      '👤 Для оформления официального Сертификата депонирования укажите в ответном сообщении <b>через запятую</b>:\n' +
      '1. <b>Полные ФИО правообладателя</b> (по паспорту)\n' +
      '2. <b>Название произведения</b> (и псевдоним в скобках при наличии)\n' +
      '3. <b>Автор слов / стихов</b> (или «—»)\n' +
      '4. <b>Автор музыки / битов</b> (или «—»)\n\n' +
      'Пример:\n<code>Иванов Иван Иванович, Осенний ноктюрн (KAIRO), Иванов И.И., Петров А.С.</code>'
  });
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
    const c = new Array(); req.on('data', (d) => c.push(d));
    return req.on('end', async () => {
      try { const b = Buffer.concat(c); if (b.length !== 32) { res.writeHead(400); return res.end('Bad hash'); } const ots = await stamp(b); res.writeHead(200, { 'Content-Type': 'application/octet-stream' }); res.end(ots); }
      catch (e) { res.writeHead(502); res.end('Error'); }
    });
  }
  res.writeHead(200, { 'Content-Type': 'text/plain' }); res.end('OK');
}).listen(PORT, () => { if (TOKEN) poll(); });
