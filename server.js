import http from 'node:http';
import https from 'node:https';
import crypto from 'node:crypto';

const PORT = process.env.PORT || 3000;
const CALENDAR_URL = process.env.CALENDAR_URL || 'https://opentimestamps.org';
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
          ? `⚖️ <b>Юридическая сила (181 страна мира)</b>\n\n• По <b>ст. 5(2) Бернской конвенции</b> авторское право возникает автоматически в момент создания произведения и не требует госрегистрации.\n• В спорах решающее значение имеет <b>приоритет во времени</b>.\n• Криптографическая квитанция <code>.ots</code> в блокчейне Bitcoin математически доказывает существование ваших исходников на конкретную дату и не может быть подделана задним числом.`
          : `⚖️ <b>Legal Validity (181 Countries)</b>\n\n• Under <b>Berne Convention Art. 5(2)</b>, copyright arises automatically upon creation without formalities.\n• In disputes, <b>proof of prior existence</b> is decisive.\n• A Bitcoin OpenTimestamps (<code>.ots</code>) receipt mathematically proves your source files existed at a specific date and cannot be backdated.`
      });
    } else if (cb.data === 'verify') {
      await tgCall('sendMessage', {
        chat_id: cId,
        parse_mode: 'HTML',
        text: ru
          ? `🔍 <b>Как проверить квитанцию .ots</b>\n\n1. Сохраните полученный файл <code>.ots</code> и ваш оригинальный файл.\n2. Откройте независимый портал <b>opentimestamps.org</b>.\n3. Перетащите туда файл <code>.ots</code> и оригинал — система сверит хэш с блоком Bitcoin.\n\n⏳ <i>Примечание: окончательное подтверждение в блоке Bitcoin занимает 1–2 часа после создания квитанции.</i>`
          : `🔍 <b>How to Verify Your .ots Receipt</b>\n\n1. Keep your <code>.ots</code> receipt together with your exact original file.\n2. Open the independent portal <b>opentimestamps.org</b>.\n3. Drop both files to verify the anchor in the Bitcoin blockchain.\n\n⏳ <i>Note: Final Bitcoin block confirmation takes ~1–2 hours after timestamping.</i>`
      });
    }
    return;
  }

  const msg = u.message;
  if (!msg || !msg.chat) return;
  const chatId = msg.chat.id;
  const isRu = (msg.from && msg.from.language_code === 'ru') || /[а-яё]/i.test(msg.text || '');

  const fileObj = msg.document || msg.audio || msg.voice;
  if (fileObj) {
    await tgCall('sendMessage', {
      chat_id: chatId,
      text: isRu
        ? '⏳ Вычисляю SHA-256 отпечаток и фиксирую время существования файла в сети Bitcoin...'
        : '⏳ Computing SHA-256 fingerprint and anchoring timestamp in Bitcoin...'
    });
    try {
      const info = await tgCall('getFile', { file_id: fileObj.file_id });
      const fileBuf = await downloadTgFile(info.result.file_path);
      const hashBuf = crypto.createHash('sha256').update(fileBuf).digest();
      const hashHex = hashBuf.toString('hex');
      const otsBuf = await stampHash(hashBuf);
      const fName = (fileObj.file_name || 'track_' + Date.now()).replace(/[\\/:*?"<>|\r\n]/g, '_');

      const cap = isRu
        ? `✅ Квитанция OpenTimestamps готова!\n\nSHA-256:\n${hashHex}\n\nПодтверждает существование файла не позднее текущего момента (ст. 5(2) Бернской конвенции).\nПечать сертификата А4: ${SITE_URL}`
        : `✅ OpenTimestamps receipt ready!\n\nSHA-256:\n${hashHex}\n\nProves file existence no later than now (Berne Convention Art. 5(2)).\nPrint A4 Certificate: ${SITE_URL}`;
      await sendOtsDocument(chatId, otsBuf, fName, cap);
    } catch (e) {
      await tgCall('sendMessage', {
        chat_id: chatId,
        text: isRu ? '⚠️ Ошибка при обращении к календарю Bitcoin. Попробуйте ещё раз.' : '⚠️ Calendar error. Please try again.'
      });
    }
    return;
  }

  const reply = isRu
    ? `🛡️ <b>HUMAN-MADE AUDIO</b>\n<i>Криптографический реестр авторского права</i>\n\nЗафиксируйте существование трека, текста или архива исходников в блокчейне <b>Bitcoin</b> за 3 секунды.\n\n<b>Два способа фиксации:</b>\n1️⃣ <b>Прямо здесь:</b> отправьте аудио, текст или <code>.zip</code> в этот чат — я сразу вычислю <b>SHA-256</b> и пришлю квитанцию <code>.ots</code>.\n2️⃣ <b>На сайте (Zero-Knowledge):</b> если не хотите отправлять файлы в сеть, посчитайте хэш локально в браузере и распечатайте <b>сертификат А4</b>.\n\n👇 <i>Пришлите файл сюда или выберите раздел:</i>`
    : `🛡️ <b>HUMAN-MADE AUDIO</b>\n<i>Cryptographic Copyright Registry</i>\n\nAnchor the existence of your track, lyrics, or source archive in the <b>Bitcoin</b> blockchain in 3 seconds.\n\n<b>Two ways to timestamp:</b>\n1️⃣ <b>Right here:</b> send an audio file, lyrics, or <code>.zip</code> to this chat — I will compute its <b>SHA-256</b> and return an <code>.ots</code> receipt.\n2️⃣ <b>On the Website (Zero-Knowledge):</b> keep files 100% offline in your browser and print an official <b>A4 Certificate</b>.\n\n👇 <i>Send a file here or choose an option:</i>`;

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
