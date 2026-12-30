import http from 'node:http';
import https from 'node:https';
import crypto from 'node:crypto';

const PORT = process.env.PORT || 3000;
const CALENDAR_URL = process.env.CALENDAR_URL || 'https://alice.btc.calendar.opentimestamps.org/digest';
const BOT_TOKEN = process.env.BOT_TOKEN || '';
const SITE_URL = 'https://' + 'humanmade-audio' + '.github.io/';

function stampHash(hashBuf) {
  return new Promise((resolve, reject) => {
    const u = new URL(CALENDAR_URL);
    const req = https.request({
      hostname: u.hostname,
      port: 443,
      path: u.pathname,
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        'Accept': 'application/vnd.opentimestamps.v1',
        'User-Agent': 'OpenTimestamps-Client',
        'Content-Length': hashBuf.length
      }
    }, (res) => {
      const chunks = [];
      res.on('data', (c) => chunks.push(c));
      res.on('end', () => {
        if (res.statusCode >= 200 && res.statusCode < 300) {
          const header = Buffer.from([
            0x00, 0x4f, 0x70, 0x65, 0x6e, 0x54, 0x69, 0x6d, 0x65, 0x73, 0x74, 0x61, 0x6d, 0x70, 0x73,
            0x00, 0x00, 0x50, 0x72, 0x6f, 0x6f, 0x66, 0x00, 0xbf, 0x89, 0xe2, 0xe8, 0x84, 0xe8, 0x92, 0x94,
            0x01, 0x08
          ]);
          resolve(Buffer.concat([header, hashBuf, Buffer.concat(chunks)]));
        } else {
          reject(new Error('Calendar HTTP ' + res.statusCode));
        }
      });
    });
    req.on('error', reject);
    req.write(hashBuf);
    req.end();
  });
}

function tgCall(method, payload) {
  return new Promise((resolve, reject) => {
    const data = JSON.stringify(payload || {});
    const req = https.request({
      hostname: 'api.telegram.org',
      port: 443,
      path: `/bot${BOT_TOKEN}/${method}`,
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(data)
      }
    }, (res) => {
      let body = '';
      res.on('data', (c) => (body += c));
      res.on('end', () => {
        try { resolve(JSON.parse(body)); } catch (e) { reject(e); }
      });
    });
    req.on('error', reject);
    req.write(data);
    req.end();
  });
}

function downloadTgFile(filePath) {
  const fileUrl = 'https://' + 'api.telegram.org' + '/file/bot' + BOT_TOKEN + '/' + filePath;
  return new Promise((resolve, reject) => {
    https.get(fileUrl, (res) => {
      const chunks = [];
      res.on('data', (c) => chunks.push(c));
      res.on('end', () => resolve(Buffer.concat(chunks)));
    }).on('error', reject);
  });
}

function sendOtsDocument(chatId, otsBuf, fileName, caption) {
  return new Promise((resolve, reject) => {
    const boundary = '----HMABoundary' + Date.now();
    const head = Buffer.from(
      `--${boundary}\r\nContent-Disposition: form-data; name="chat_id"\r\n\r\n${chatId}\r\n` +
      `--${boundary}\r\nContent-Disposition: form-data; name="caption"\r\n\r\n${caption}\r\n` +
      `--${boundary}\r\nContent-Disposition: form-data; name="document"; filename="${fileName}.ots"\r\nContent-Type: application/octet-stream\r\n\r\n`
    );
    const tail = Buffer.from(`\r\n--${boundary}--\r\n`);
    const body = Buffer.concat([head, otsBuf, tail]);

    const req = https.request({
      hostname: 'api.telegram.org',
      port: 443,
      path: `/bot${BOT_TOKEN}/sendDocument`,
      method: 'POST',
      headers: {
        'Content-Type': `multipart/form-data; boundary=${boundary}`,
        'Content-Length': body.length
      }
    }, (res) => {
      res.on('data', () => {});
      res.on('end', resolve);
    });
    req.on('error', reject);
    req.write(body);
    req.end();
  });
}

function verifyHumanEvidence(buf) {
  if (!buf || buf.length < 16) {
    return { ok: false, reasonRu: 'Файл пустой или повреждён.', reasonEn: 'File is empty or corrupted.' };
  }
  const h4 = buf.subarray(0, 4).toString('hex');
  const h3 = buf.subarray(0, 3).toString('hex');
  const h12 = buf.subarray(0, 12).toString('ascii');

  const isJpg = h3 === 'ffd8ff';
  const isPng = h4 === '89504e47';
  const isWebp = h12.startsWith('RIFF') && h12.endsWith('WEBP');
  if (isJpg || isPng || isWebp) {
    return { ok: true, labelRu: 'Фотофиксация рукописи (Оригинал изображения)', labelEn: 'Manuscript Photo Proof (Original Image)' };
  }

  const isWav = h12.startsWith('RIFF') && h12.endsWith('WAVE');
  const isFlac = h4 === '664c6143';
  const isMidi = h4 === '4d546864';
  if (isWav || isFlac || isMidi) {
    return { ok: true, labelRu: 'Студийный мастер / MIDI-партитура', labelEn: 'Studio Lossless Master / MIDI Score' };
  }

  if (h4 === '504b0304') {
    const rawStr = buf.toString('latin1').toLowerCase();
    const hasDaw = /\.(flp|als|rpp|logicx|ptx|cpr|cubase|aup3)\b/.test(rawStr);
    const stemMatches = rawStr.match(/\.(wav|flac|aiff)\b/g) || [];
    if (hasDaw || stemMatches.length >= 3) {
      return { ok: true, labelRu: 'Архив студийных исходников (DAW / Мультитрек)', labelEn: 'Studio Source Archive (DAW / Multitrack)' };
    }
    return {
      ok: false,
      reasonRu: 'Внутри ZIP-архива не найдены файлы проекта DAW (.flp, .als, .rpp и др.) или минимум 3 дорожки WAV/FLAC.',
      reasonEn: 'No DAW project files (.flp, .als, .rpp, etc.) or at least 3 WAV/FLAC stems found inside the ZIP archive.'
    };
  }

  return {
    ok: false,
    reasonRu: 'Одиночный MP3/OGG или голый текстовый файл не подтверждают авторство (легко генерируются ИИ).\n\nПришлите:\n• Для стихов/текстов — фото рукописного черновика на бумаге (отправьте «Как файл» в JPG/PNG);\n• Для музыки — ZIP-архив с проектом DAW / стемами или студийный WAV / FLAC / MIDI.',
    reasonEn: 'Single MP3/OGG or plain text files do not prove human authorship (easily AI-generated).\n\nPlease send:\n• For lyrics/poetry — a photo of your handwritten draft on paper (send "As File" in JPG/PNG);\n• For music — a ZIP archive with DAW project / stems, or studio WAV / FLAC / MIDI.'
  };
}

async function handleUpdate(u) {
  const cb = u.callback_query;
  if (cb && cb.message) {
    const cId = cb.message.chat.id;
    const ru = cb.from && cb.from.language_code === 'ru';
    await tgCall('answerCallbackQuery', { callback_query_id: cb.id });
    if (cb.data === 'law') {
      await tgCall('sendMessage', {
        chat_id: cId,
        parse_mode: 'HTML',
        text: ru
          ? `⚖️ <b>Юридическая сила (181 страна мира)</b>\n\n• По <b>ст. 5(2) Бернской конвенции</b> авторское право возникает автоматически в момент создания произведения и не требует госрегистрации.\n• В спорах решающее значение имеет <b>приоритет во времени</b> и наличие <b>исходников / рукописей</b>.\n• Криптографическая квитанция <code>.ots</code> в блокчейне Bitcoin математически доказывает существование ваших материалов на конкретную дату.`
          : `⚖️ <b>Legal Validity (181 Countries)</b>\n\n• Under <b>Berne Convention Art. 5(2)</b>, copyright arises automatically upon creation without formalities.\n• In disputes, <b>proof of prior existence</b> and <b>source drafts/manuscripts</b> are decisive.\n• A Bitcoin OpenTimestamps (<code>.ots</code>) receipt mathematically proves your materials existed at a specific date.`
      });
    } else if (cb.data === 'verify') {
      await tgCall('sendMessage', {
        chat_id: cId,
        parse_mode: 'HTML',
        text: ru
          ? `🔍 <b>Как проверить квитанцию .ots</b>\n\n1. Сохраните полученный файл <code>.ots</code> и ваш оригинальный файл (фото рукописи или архив исходников).\n2. Откройте независимый портал <b>opentimestamps.org</b>.\n3. Перетащите туда файл <code>.ots</code> и оригинал — система сверит хэш с блоком Bitcoin.`
          : `🔍 <b>How to Verify Your .ots Receipt</b>\n\n1. Keep your <code>.ots</code> receipt together with your exact original file (manuscript photo or source archive).\n2. Open the independent portal <b>opentimestamps.org</b>.\n3. Drop both files to verify the anchor in the Bitcoin blockchain.`
      });
    }
    return;
  }

  const msg = u.message;
  if (!msg || !msg.chat) return;
  const chatId = msg.chat.id;
  const isRu = (msg.from && msg.from.language_code === 'ru') || /[а-яё]/i.test(msg.text || '');

  let fileObj = msg.document || msg.audio || msg.voice;
  let defaultName = 'source_' + Date.now();
  if (!fileObj && Array.isArray(msg.photo) && msg.photo.length > 0) {
    fileObj = msg.photo[msg.photo.length - 1];
    defaultName = 'manuscript_' + Date.now() + '.jpg';
  }

  if (fileObj) {
    await tgCall('sendMessage', {
      chat_id: chatId,
      text: isRu
        ? '🔍 Проверяю структуру файла (Magic Bytes) и подлинность исходников...'
        : '🔍 Inspecting file structure (Magic Bytes) and verifying source authenticity...'
    });
    try {
      const info = await tgCall('getFile', { file_id: fileObj.file_id });
      const fileBuf = await downloadTgFile(info.result.file_path);
      const fName = (fileObj.file_name || defaultName).replace(/[\\/:*?"<>|\r\n]/g, '_');

      const check = verifyHumanEvidence(fileBuf);
      if (!check.ok) {
        await tgCall('sendMessage', {
          chat_id: chatId,
          parse_mode: 'HTML',
          text: isRu
            ? `⛔️ <b>Сертификация отклонена</b>\n\n${check.reasonRu}`
            : `⛔️ <b>Certification Rejected</b>\n\n${check.reasonEn}`
        });
        return;
      }

      const hashBuf = crypto.createHash('sha256').update(fileBuf).digest();
      const hashHex = hashBuf.toString('hex');
      const otsBuf = await stampHash(hashBuf);
      const cap = isRu
        ? `✅ Проверка пройдена: ${check.labelRu}\n\nSHA-256:\n${hashHex}\n\nКвитанция .ots фиксирует существование материала в сети Bitcoin (ст. 5(2) Бернской конвенции).\nПечать сертификата А4: ${SITE_URL}`
        : `✅ Verification Passed: ${check.labelEn}\n\nSHA-256:\n${hashHex}\n\nYour .ots receipt anchors existence in Bitcoin (Berne Convention Art. 5(2)).\nPrint A4 Certificate: ${SITE_URL}`;
      await sendOtsDocument(chatId, otsBuf, fName, cap);
    } catch (e) {
      await tgCall('sendMessage', {
        chat_id: chatId,
        text: isRu ? '⚠️ Ошибка при проверке или обращении к календарю Bitcoin. Попробуйте ещё раз.' : '⚠️ Verification or Bitcoin calendar error. Please try again.'
      });
    }
    return;
  }

  const reply = isRu
    ? `🛡️ <b>HUMAN-MADE AUDIO</b>\n<i>Криптографический реестр живого авторства</i>\n\nМы сертифицируем только произведения с подтверждением реального создания человеком:\n• <b>Музыка / биты:</b> ZIP-архив с проектом DAW (<code>.flp</code>, <code>.als</code>, <code>.rpp</code>), мультитрек-стемы или студийный <code>WAV</code> / <code>FLAC</code> / <code>MIDI</code>.\n• <b>Стихи / тексты песен:</b> фотофиксация рукописного черновика на бумаге (отправьте фото <b>«Как файл»</b> в <code>JPG</code>/<code>PNG</code>).\n\n⛔️ <i>Одиночные MP3 и голые TXT-файлы отклоняются фильтром Magic Bytes.</i>\n\n👇 <i>Пришлите подтверждающий файл сюда или оформите сертификат А4 на сайте:</i>`
    : `🛡️ <b>HUMAN-MADE AUDIO</b>\n<i>Cryptographic Registry of Human Creation</i>\n\nWe certify only works with verifiable proof of human creation:\n• <b>Music / Beats:</b> ZIP archive with DAW project (<code>.flp</code>, <code>.als</code>, <code>.rpp</code>), multitrack stems, or studio <code>WAV</code> / <code>FLAC</code> / <code>MIDI</code>.\n• <b>Poetry / Lyrics:</b> Photo proof of a handwritten draft on paper (send photo <b>"As File"</b> in <code>JPG</code>/<code>PNG</code>).\n\n⛔️ <i>Single MP3s and plain TXT files are rejected by our Magic Bytes filter.</i>\n\n👇 <i>Send your proof file here or generate an A4 Certificate on the website:</i>`;

  const keyboard = {
    inline_keyboard: [
      [{ text: isRu ? '🌐 Открыть сайт и создать сертификат А4' : '🌐 Open Website & A4 Certificate', url: SITE_URL }],
      [
        { text: isRu ? '⚖️ Юридическая сила' : '⚖️ Legal Validity', callback_data: 'law' },
        { text: isRu ? '🔍 Проверка .ots' : '🔍 Verify .ots', callback_data: 'verify' }
      ]
    ]
  };

  await tgCall('sendMessage', {
    chat_id: chatId,
    text: reply,
    parse_mode: 'HTML',
    reply_markup: keyboard
  });
}

let offset = 0;
async function pollTelegram() {
  if (!BOT_TOKEN) return;
  try {
    const res = await tgCall('getUpdates', { offset, timeout: 25 });
    if (res && res.ok && Array.isArray(res.result)) {
      for (const u of res.result) {
        offset = u.update_id + 1;
        await handleUpdate(u);
      }
    }
  } catch (e) {}
  setTimeout(pollTelegram, 500);
}

const server = http.createServer((req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Accept');
  if (req.method === 'OPTIONS') { res.writeHead(204); res.end(); return; }

  if (req.method === 'POST') {
    const chunks = [];
    req.on('data', (c) => chunks.push(c));
    req.on('end', async () => {
      try {
        const raw = Buffer.concat(chunks);
        let hashBuf = raw;
        if (raw.length === 64 && /^[0-9a-fA-F]{64}$/.test(raw.toString('utf8'))) {
          hashBuf = Buffer.from(raw.toString('utf8'), 'hex');
        }
        const ots = await stampHash(hashBuf);
        res.writeHead(200, { 'Content-Type': 'application/octet-stream' });
        res.end(ots);
      } catch (e) {
        res.writeHead(502, { 'Content-Type': 'text/plain' });
        res.end(e.message);
      }
    });
    return;
  }

  res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' });
  res.end('HMA Russian OpenTimestamps Gateway Active');
});

server.listen(PORT, () => {
  console.log('HMA Gateway + Bot listening on', PORT);
  pollTelegram();
});
