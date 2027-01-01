(function () {
  var GATEWAY_URL = 'https://' + 'hma-ots-radmuzin.msk1.amvera.tech/digest';
  var BOT_HANDLE = '@humanmade_supportbot';
  var BOT_LINK = 'https://' + 't.me/' + 'humanmade_supportbot';

  // Векторная версия вашего логотипа (золотой щит с пером и звуковой волной на графитовом фоне)
  var LOGO_SVG =
    '<svg viewBox="0 0 120 120" width="38" height="38" xmlns="http://www.w3.org/2000/svg" style="flex-shrink:0;border-radius:50%;box-shadow:0 0 12px rgba(245,158,11,0.35);">' +
      '<defs>' +
        '<linearGradient id="hmaGold" x1="0%" y1="0%" x2="100%" y2="100%">' +
          '<stop offset="0%" stop-color="#fde68a"/>' +
          '<stop offset="45%" stop-color="#f59e0b"/>' +
          '<stop offset="100%" stop-color="#b45309"/>' +
        '</linearGradient>' +
      '</defs>' +
      '<circle cx="60" cy="60" r="58" fill="#0b0e14" stroke="url(#hmaGold)" stroke-width="3"/>' +
      '<path d="M60 16 L96 30 V58 C96 81 79 98 60 106 C41 98 24 81 24 58 V30 Z" fill="#111827" stroke="url(#hmaGold)" stroke-width="4.5" stroke-linejoin="round"/>' +
      '<path d="M36 60 H44 L49 48 L55 72 L61 42 L67 74 L73 52 L78 60 H84" fill="none" stroke="url(#hmaGold)" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<path d="M76 31 C65 37 54 50 47 71 L45 78 L52 75 C67 68 76 53 79 36 C79 33 78 30 76 31 Z" fill="url(#hmaGold)" opacity="0.92"/>' +
      '<path d="M46 77 L74 35" stroke="#0b0e14" stroke-width="1.8" stroke-linecap="round"/>' +
    '</svg>';

  // 0. Ставим золотой логотип-щит также на иконку вкладки браузера (favicon)
  var favicon = document.querySelector('link[rel*="icon"]') || document.createElement('link');
  favicon.rel = 'icon';
  favicon.type = 'image/svg+xml';
  favicon.href = 'data:image/svg+xml,' + encodeURIComponent(LOGO_SVG);
  if (!favicon.parentNode) document.head.appendChild(favicon);

  // 1. Ровная шапка с фирменным золотым логотипом (щит + перо + волна) и подзаголовком
  var header = document.querySelector('header');
  if (header) {
    header.style.cssText = 'display:flex;align-items:center;justify-content:space-between;gap:10px;padding:10px 16px;background:#0b0e14;border-bottom:1px solid rgba(245,158,11,0.2);position:sticky;top:0;z-index:50;';
    var brandBox = header.querySelector('a:first-child, div:first-child');
    if (brandBox) {
      brandBox.innerHTML =
        '<div style="display:flex;align-items:center;gap:10px;">' +
          LOGO_SVG +
          '<div style="line-height:1.2;">' +
            '<div style="font-weight:800;font-size:15px;letter-spacing:0.4px;color:#ffffff;white-space:nowrap;">HUMAN-MADE <span style="color:#f59e0b;">AUDIO</span></div>' +
            '<div style="font-size:10.5px;color:#9ca3af;font-weight:500;white-space:nowrap;">Криптографический реестр авторского права</div>' +
          '</div>' +
        '</div>';
    }
    var ctaBtn = header.querySelector('button, a:last-child');
    if (ctaBtn && ctaBtn !== brandBox) {
      ctaBtn.style.cssText = 'background:#f59e0b;color:#0b0e14;font-weight:700;font-size:12px;padding:9px 12px;border-radius:8px;border:none;white-space:nowrap;flex-shrink:0;text-decoration:none;cursor:pointer;';
      ctaBtn.textContent = 'Зафиксировать';
    }
  }

  // 2. Убираем две лишние синеватые картинки: "MIDNIGHT_SYNTHS_PROJECT.ZIP" и карточку "HUMAN-MADE AUDIO / MIDNIGHT SYNTHS"
  function removeMidnightMockups() {
    document.querySelectorAll('img').forEach(function (img) {
      var src = (img.getAttribute('src') || '').toLowerCase();
      var alt = (img.getAttribute('alt') || '').toLowerCase();
      var box = img.closest('div');
      var txt = box ? box.innerText : '';
      var isExampleCard = /Neon Horizon|Silence|Beatsmith Pro|North Wind/i.test(txt);

      if (!isExampleCard && (
        src.indexOf('midnight') !== -1 ||
        src.indexOf('mockup') !== -1 ||
        src.indexOf('preview') !== -1 ||
        src.indexOf('demo') !== -1 ||
        src.indexOf('cert') !== -1 ||
        alt.indexOf('midnight') !== -1 ||
        alt.indexOf('human-made audio') !== -1 ||
        alt.indexOf('preview') !== -1
      )) {
        img.style.display = 'none';
        if (box && box.querySelectorAll('input, button, canvas').length === 0 && box.innerText.trim().length < 80) {
          box.style.display = 'none';
        }
      }
    });

    // Скрываем пустые рамки, оставшиеся после удаления этих двух картинок
    document.querySelectorAll('section > div, main > div').forEach(function (box) {
      if (box.offsetHeight > 50 && !box.innerText.trim() && box.querySelectorAll('input, button, canvas, svg').length === 0) {
        box.style.display = 'none';
      }
    });
  }
  removeMidnightMockups();
  setTimeout(removeMidnightMockups, 400);

  // 3. Оставляем чистые обложки карточек примеров (только родная печать на KAIRO — Neon Horizon)
  document.querySelectorAll('div').forEach(function (card) {
    var txt = card.innerText || '';
    if (card.children.length >= 2 && /Neon Horizon|Silence|Beatsmith Pro|North Wind/i.test(txt) && txt.length < 260) {
      var imgs = card.querySelectorAll('img');
      if (imgs.length > 0) {
        imgs[0].style.display = 'block';
        for (var j = 1; j < imgs.length; j++) {
          imgs[j].style.display = 'none';
        }
      }
    }
  });

  document.querySelectorAll('p, div, span').forEach(function (el) {
    if (el.children.length === 0 && el.textContent && el.textContent.indexOf('Текст (.pdf)') !== -1) {
      el.textContent = el.textContent.replace('Текст (.pdf)', 'Рукопись (JPG/PNG)');
    }
  });

  // 4. Памятка для фиксации в блокчейне и 100% Zero-Knowledge перед зоной выбора файла
  var fileInput = document.querySelector('input[type="file"]');
  if (fileInput && !document.getElementById('hma-zk-banner')) {
    var banner = document.createElement('div');
    banner.id = 'hma-zk-banner';
    banner.style.cssText = 'margin:14px 0;padding:13px 15px;border-radius:10px;background:rgba(245,158,11,0.09);border:1px solid rgba(245,158,11,0.4);color:#e5e7eb;font-size:13px;line-height:1.55;text-align:left;';
    banner.innerHTML =
      '<div style="font-weight:700;color:#fbbf24;margin-bottom:6px;display:flex;align-items:center;gap:6px;">' +
        '<span>📌 Памятка перед фиксацией в блокчейне Bitcoin</span>' +
      '</div>' +
      '<div>• <b>100% приватность (Zero-Knowledge):</b> ваш файл <u>никогда не загружается на сервер</u> — браузер вычисляет цифровой отпечаток SHA-256 прямо на вашем устройстве.</div>' +
      '<div style="margin-top:5px;">• <b>Какие файлы принимаются:</b> фото рукописного черновика на бумаге (<code>JPG</code>, <code>PNG</code>, <code>WEBP</code>), студийный мастер (<code>WAV</code>, <code>FLAC</code>, <code>MIDI</code>) или <code>ZIP</code>-архив с проектом DAW (<code>.flp</code>, <code>.als</code>, <code>.rpp</code> и др.) / минимум 3 стемами.</div>' +
      '<div style="margin-top:5px;">• <b>Важно сохранить 2 файла:</b> после фиксации сохраните скачанную крипто-квитанцию <code>.ots</code> <u>вместе с исходным файлом без изменений</u> — именно эта пара доказывает ваше авторство по ст. 5(2) Бернской конвенции.</div>';
    var dropZone = fileInput.closest('div');
    if (dropZone && dropZone.parentNode) {
      dropZone.parentNode.insertBefore(banner, dropZone);
    }
  }

  // 5. Проверка Magic Bytes + SHA-256 + фиксация в блокчейне + печатный сертификат А4
  var currentWork = null;

  function checkMagicBytes(buf) {
    var u8 = new Uint8Array(buf);
    if (u8.length < 16) return { ok: false, msg: 'Файл пустой или повреждён.' };
    var hex4 = Array.from(u8.slice(0, 4)).map(function (b) { return b.toString(16).padStart(2, '0'); }).join('');
    var hex3 = hex4.slice(0, 6);
    var ascii12 = String.fromCharCode.apply(null, Array.from(u8.slice(0, 12)));

    if (hex3 === 'ffd8ff' || hex4 === '89504e47' || (ascii12.slice(0, 4) === 'RIFF' && ascii12.slice(8, 12) === 'WEBP')) {
      return { ok: true, type: 'Фотофиксация рукописи (Оригинал изображения)' };
    }
    if ((ascii12.slice(0, 4) === 'RIFF' && ascii12.slice(8, 12) === 'WAVE') || hex4 === '664c6143' || hex4 === '4d546864') {
      return { ok: true, type: 'Студийный мастер / MIDI-партитура' };
    }
    if (hex4 === '504b0304') {
      var sliceLen = Math.min(u8.length, 2500000);
      var raw = '';
      for (var i = 0; i < sliceLen; i += 32768) {
        raw += String.fromCharCode.apply(null, Array.from(u8.subarray(i, Math.min(i + 32768, sliceLen))));
      }
      raw = raw.toLowerCase();
      var hasDaw = /\.(flp|als|rpp|logicx|ptx|cpr|cubase|aup3)\b/.test(raw);
      var stems = raw.match(/\.(wav|flac|aiff)\b/g) || [];
      if (hasDaw || stems.length >= 3) {
        return { ok: true, type: 'Архив студийных исходников (DAW / Мультитрек)' };
      }
      return { ok: false, msg: 'Внутри ZIP-архива не найдены файлы проекта DAW (.flp, .als, .rpp) или минимум 3 дорожки WAV/FLAC.' };
    }
    return {
      ok: false,
      msg: 'Одиночный MP3/OGG или голый TXT не подтверждают авторство. Загрузите фото рукописи (JPG/PNG), студийный WAV/FLAC/MIDI или ZIP-архив с проектом DAW / стемами.'
    };
  }

  function bufToHex(buffer) {
    return Array.from(new Uint8Array(buffer)).map(function (b) { return b.toString(16).padStart(2, '0'); }).join('');
  }

  function hexToBytes(hex) {
    var bytes = new Uint8Array(hex.length / 2);
    for (var i = 0; i < hex.length; i += 2) {
      bytes[i / 2] = parseInt(hex.substr(i, 2), 16);
    }
    return bytes;
  }

  if (fileInput) {
    fileInput.addEventListener('change', function (e) {
      var file = e.target.files && e.target.files[0];
      if (!file) return;
      var reader = new FileReader();
      reader.onload = async function (ev) {
        var res = checkMagicBytes(ev.target.result);
        if (!res.ok) {
          e.stopImmediatePropagation();
          fileInput.value = '';
          currentWork = null;
          alert('Сертификация отклонена: ' + res.msg);
          return;
        }
