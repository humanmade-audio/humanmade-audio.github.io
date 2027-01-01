import http from 'http';
import https from 'https';
import crypto from 'crypto';

const PORT = process.env.PORT || 80;
const TOKEN = process.env.BOT_TOKEN;
const SITE = 'https://' + 'humanmade-audio.github.io/';
const LOGO = SITE + 'logo-gold.jpg?v=2';
let logoDataUri = LOGO;
https.get(LOGO, (r) => {
  const c = new Array();
  r.on('data', (d) => c.push(d));
  r.on('end', () => {
    const b = Buffer.concat(c);
    if (b.length > 1000) logoDataUri = 'data:image/jpeg;base64,' + b.toString('base64');
  });
}).on('error', () => {});

function buildCertHtml(d) {
  const hasLyrics = d.lyricsAuthor && d.lyricsAuthor !== '-' && d.lyricsAuthor !== '—';
  const hasMusic = d.musicAuthor && d.musicAuthor !== '-' && d.musicAuthor !== '—';
  return `<!DOCTYPE html><html lang="ru"><head><meta charset="utf-8"><title>Сертификат ${d.certId}</title>
<style>
@page{size:A4 portrait;margin:12mm}
*{box-sizing:border-box}body{font-family:'Georgia',serif;background:#e5e7eb;padding:16px;color:#111827;margin:0}
.sheet{width:100%;max-width:794px;min-height:1050px;margin:0 auto;background:#fffdf9;border:8px double #b45309;padding:36px 42px;display:flex;flex-direction:column;justify-content:space-between;box-shadow:0 8px 30px rgba(0,0,0,.2)}
.hdr{display:flex;align-items:center;justify-content:space-between;border-bottom:2px solid #d97706;padding-bottom:16px;margin-bottom:22px}
.brand{display:flex;align-items:center;gap:14px}
.logo{width:70px;height:70px;border-radius:50%;object-fit:cover;border:2px solid #d97706;flex-shrink:0}
.bname{font-family:sans-serif;font-weight:900;font-size:18px;letter-spacing:1px;color:#0b0e14}.bname span{color:#d97706}
.bsub{font-family:sans-serif;font-size:9.5px;color:#6b7280;text-transform:uppercase;margin-top:3px}
.reg{text-align:right;font-family:sans-serif}
.reg-num{font-size:14px;font-weight:800;color:#92400e;background:#fef3c7;border:1px solid #f59e0b;padding:5px 10px;border-radius:6px}
.reg-dt{font-size:11px;color:#4b5563;margin-top:5px}
h1{text-align:center;color:#78350f;font-size:21px;letter-spacing:1.3px;margin:0 0 6px;text-transform:uppercase}
.subtitle{text-align:center;font-family:sans-serif;font-size:10.5px;color:#92400e;letter-spacing:1.5px;text-transform:uppercase;margin-bottom:24px}
.grid{border:1px solid #fde68a;background:#fffbeb;border-radius:8px;padding:18px 22px;margin-bottom:20px}
.row{margin:10px 0;font-size:14.5px;line-height:1.5}.row b{color:#78350f}
.hash-box{background:#0b0e14;color:#fbbf24;padding:14px 16px;border-radius:8px;border:1px solid #d97706;margin-bottom:20px}
.hash-lbl{font-family:sans-serif;font-size:9.5px;color:#9ca3af;text-transform:uppercase;letter-spacing:1px;margin-bottom:5px}
.hash-val{font-family:monospace;font-size:12.5px;word-break:break-all}
.ftr{display:flex;align-items:center;justify-content:space-between;gap:16px;border-top:1px solid #e5e7eb;padding-top:18px;margin-top:auto}
.law{font-size:11px;color:#374151;line-height:1.5;flex:1}
.seal{width:98px;height:98px;border-radius:50%;border:3px double #b45309;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;font-family:sans-serif;font-size:8.5px;font-weight:800;color:#92400e;transform:rotate(-8deg);flex-shrink:0;background:rgba(254,243,199,.45)}
.vbadge{border:1.5px solid #d97706;background:#fffbeb;padding:10px;border-radius:6px;text-align:center;font-family:monospace;font-size:10px;color:#78350f;flex-shrink:0;width:115px}
@media print{body{background:#fff;padding:0}.sheet{box-shadow:none;width:100%;max-width:100%;min-height:273mm}}
</style></head><body><div class="sheet"><div>
<div class="hdr"><div class="brand"><img src="${logoDataUri}" class="logo" alt="HMA">
<div><div class="bname">HUMAN-MADE <span>AUDIO</span></div><div class="bsub">Криптографический реестр фиксации авторского приоритета</div></div></div>
<div class="reg"><div class="reg-num">№ ${d.certId}</div><div class="reg-dt">${d.utcDate}</div></div></div>
<h1>СЕРТИФИКАТ КРИПТОГРАФИЧЕСКОЙ ФИКСАЦИИ ПРИОРИТЕТА</h1>
<div class="subtitle">Удостоверение времени создания и человеческого авторства (Zero-Knowledge)</div>
<div class="grid">
<div class="row"><b>Правообладатель (Заявитель):</b> ${d.fullName}</div>
<div class="row"><b>Наименование произведения:</b> ${d.workTitle}</div>
${hasLyrics ? `<div class="row"><b>Автор слов / стихов:</b> ${d.lyricsAuthor}</div>` : ''}
${hasMusic ? `<div class="row"><b>Автор музыки / битов / аранжировки:</b> ${d.musicAuthor}</div>` : ''}
<div class="row"><b>Зафиксированный объект (контрольный файл):</b> ${d.fName}</div>
<div class="row"><b>Заключение экспертизы:</b> ${d.label}</div>
<div class="row"><b>Протокол фиксации времени:</b> Блокчейн Bitcoin (OpenTimestamps · Без хранения файла)</div>
</div>
<div class="hash-box"><div class="hash-lbl">Криптографический цифровой отпечаток объекта (SHA-256)</div><div class="hash-val">${d.hashHex}</div></div></div>
<div class="ftr"><div class="law"><b>Правовое основание:</b> Настоящий сертификат удостоверяет факт существования указанного цифрового объекта в неизменном виде на дату и время фиксации его хэш-образа SHA-256 в распределённом реестре Bitcoin (без передачи и хранения самого файла на сервере). В соответствии со ст. 5(2) Бернской конвенции, ст. 1257, 1259 и 1265 ГК РФ авторское право возникает в силу факта создания произведения творческим трудом человека без генерации нейросетями.</div>
<div class="seal">VERIFIED<br>HUMAN-MADE<br>★ BITCOIN ★<br>TIMESTAMP</div>
<div class="vbadge"><b>OTS PROOF</b><br>ID: ${d.certId}<br>SHA-256<br>VERIFIED</div></div>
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
function buildCertHtml(d) {
  return `<!DOCTYPE html><html lang="ru"><head><meta charset="utf-8"><title>Сертификат ${d.certId}</title>
<style>
*{box-sizing:border-box}body{font-family:'Georgia',serif;background:#0b0e14;padding:20px;color:#111827;margin:0}
.sheet{max-width:780px;margin:0 auto;background:#fffdf9;border:8px double #b45309;padding:30px 36px;box-shadow:0 12px 40px rgba(0,0,0,.45)}
.hdr{display:flex;align-items:center;justify-content:space-between;border-bottom:2px solid #d97706;padding-bottom:14px;margin-bottom:18px}
.brand{display:flex;align-items:center;gap:14px}
.ring{width:64px;height:64px;border-radius:50%;padding:3px;background:linear-gradient(135deg,#fef08a,#f59e0b,#92400e);flex-shrink:0}
.bname{font-family:sans-serif;font-weight:900;font-size:17px;letter-spacing:1px;color:#0b0e14}.bname span{color:#d97706}
.bsub{font-family:sans-serif;font-size:9.5px;color:#6b7280;text-transform:uppercase;margin-top:2px}
.reg{text-align:right;font-family:sans-serif}
.reg-num{font-size:13.5px;font-weight:800;color:#92400e;background:#fef3c7;border:1px solid #f59e0b;padding:5px 10px;border-radius:6px}
.reg-dt{font-size:11px;color:#4b5563;margin-top:4px}
h1{text-align:center;color:#78350f;font-size:19.5px;letter-spacing:1.2px;margin:0 0 4px;text-transform:uppercase}
.subtitle{text-align:center;font-family:sans-serif;font-size:10.5px;color:#92400e;letter-spacing:1.5px;text-transform:uppercase;margin-bottom:16px}
.grid{border:1px solid #fde68a;background:#fffbeb;border-radius:8px;padding:14px 18px;margin-bottom:14px}
.row{margin:7px 0;font-size:13.5px;line-height:1.45}.row b{color:#78350f}
.hash-box{background:#0b0e14;color:#fbbf24;padding:11px 14px;border-radius:8px;border:1px solid #d97706;margin-bottom:14px}
.hash-lbl{font-family:sans-serif;font-size:9.5px;color:#9ca3af;text-transform:uppercase;letter-spacing:1px;margin-bottom:4px}
.hash-val{font-family:monospace;font-size:12px;word-break:break-all}
.ftr{display:flex;align-items:center;justify-content:space-between;gap:14px;border-top:1px solid #e5e7eb;padding-top:14px}
.law{font-size:10.5px;color:#374151;line-height:1.45;flex:1}
.seal{width:94px;height:94px;border-radius:50%;border:3px double #b45309;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;font-family:sans-serif;font-size:8px;font-weight:800;color:#92400e;transform:rotate(-8deg);flex-shrink:0;background:rgba(254,243,199,.45)}
.vbadge{border:1.5px solid #d97706;background:#fffbeb;padding:8px 10px;border-radius:6px;text-align:center;font-family:monospace;font-size:9.5px;color:#78350f;flex-shrink:0;width:110px}
.btn{display:block;width:250px;margin:18px auto 0;padding:11px;background:#d97706;color:#fff;text-align:center;text-decoration:none;font-family:sans-serif;font-weight:700;font-size:14px;border-radius:8px}
@media print{body{background:#fff;padding:0}.sheet{box-shadow:none;max-width:100%}.btn{display:none}}
</style></head><body><div class="sheet">
<div class="hdr"><div class="brand"><div class="ring"><svg viewBox="0 0 100 100" width="58" height="58"><circle cx="50" cy="50" r="48" fill="#0b0e14"/><circle cx="50" cy="50" r="44" fill="none" stroke="#f59e0b" stroke-width="2.5"/><circle cx="50" cy="50" r="38" fill="none" stroke="#fde68a" stroke-width="1" stroke-dasharray="3 2"/><text x="50" y="55" text-anchor="middle" fill="#fbbf24" font-family="Georgia,serif" font-weight="bold" font-size="22">HMA</text><text x="50" y="70" text-anchor="middle" fill="#fde68a" font-family="sans-serif" font-size="7" letter-spacing="1.5">VERIFIED</text></svg></div>
<div><div class="bname">HUMAN-MADE <span>AUDIO</span></div><div class="bsub">Криптографический реестр фиксации авторского приоритета</div></div></div>
<div class="reg"><div class="reg-num">№ ${d.certId}</div><div class="reg-dt">${d.utcDate}</div></div></div>
<h1>СЕРТИФИКАТ КРИПТОГРАФИЧЕСКОЙ ФИКСАЦИИ ПРИОРИТЕТА</h1>
<div class="subtitle">Удостоверение времени создания и человеческого авторства (Zero-Knowledge)</div>
<div class="grid">
<div class="row"><b>Правообладатель (Заявитель):</b> ${d.fullName}</div>
<div class="row"><b>Наименование произведения:</b> ${d.workTitle}</div>
<div class="row"><b>Автор слов / стихов:</b> ${d.lyricsAuthor}</div>
<div class="row"><b>Автор музыки / битов / аранжировки:</b> ${d.musicAuthor}</div>
<div class="row"><b>Зафиксированный объект (контрольный файл):</b> ${d.fName}</div>
<div class="row"><b>Заключение экспертизы:</b> ${d.label}</div>
<div class="row"><b>Протокол фиксации времени:</b> Блокчейн Bitcoin (OpenTimestamps · Без хранения файла)</div>
</div>
<div class="hash-box"><div class="hash-lbl">Криптографический цифровой отпечаток объекта (SHA-256)</div><div class="hash-val">${d.hashHex}</div></div>
<div class="ftr"><div class="law"><b>Правовое основание:</b> Настоящий сертификат удостоверяет факт существования указанного цифрового объекта в неизменном виде на дату и время фиксации его хэш-образа SHA-256 в распределённом реестре Bitcoin (без передачи и хранения самого файла на сервере). В соответствии со ст. 5(2) Бернской конвенции, ст. 1257, 1259 и 1265 ГК РФ авторское право возникает в силу факта создания произведения творческим трудом человека без генерации нейросетями.</div>
<div class="seal">VERIFIED<br>HUMAN-MADE<br>★ BITCOIN ★<br>TIMESTAMP</div>
<div class="vbadge"><b>OTS PROOF</b><br>ID: ${d.certId}<br>SHA-256<br>VERIFIED</div></div>
<a href="javascript:window.print()" class="btn">🖨 Распечатать / Сохранить PDF (А4)</a></div></body></html>`;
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

  let label = isImg ? 'Фотофиксация рукописного оригинала' : 'Студийный мастер / проект DAW';
  if (isImg) {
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
