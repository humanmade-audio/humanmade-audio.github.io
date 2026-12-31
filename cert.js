(function () {
  var GATEWAY_URL = 'https://amvera.tech';
  var BOT_HANDLE = '@humanmade_supportbot';
  var BOT_LINK = 'https://t.me';

  // 1. Прячем битые/пустые рамки картинок и поправляем шапку на мобильном
  var style = document.createElement('style');
  style.textContent = [
    '@media (max-width: 640px) {',
    '  header nav, nav a { display: none !important; }',
    '  header { display: flex !important; align-items: center !important; justify-content: space-between !important; gap: 8px !important; }',
    '  header a:first-child, header > div:first-child { white-space: nowrap !important; font-size: 14px !important; }',
    '}'
  ].join('\n');
  document.head.appendChild(style);

  function hideBrokenMedia() {
    document.querySelectorAll('img').forEach(function (img) {
      if (!img.complete || img.naturalWidth === 0) {
        var box = img.closest('div');
        if (box && box.querySelectorAll('img').length === 1 && !box.innerText.trim()) {
          box.style.display = 'none';
        } else {
          img.style.display = 'none';
        }
      }
    });
  }
  hideBrokenMedia();
  setTimeout(hideBrokenMedia, 600);

  // 2. Обновляем подпись поддерживаемых форматов в рамке загрузки
  document.querySelectorAll('p, div, span').forEach(function (el) {
    if (el.children.length === 0 && el.textContent && el.textContent.indexOf('Поддерживаются:') !== -1) {
      el.textContent = 'Поддерживаются: фото рукописей (.jpg, .png), архивы DAW (.zip, .flp, .als, .rpp), студийные мастера (.wav, .flac, .mid)';
    }
  });

  // 3. Плашка строгого допуска и приватности Zero-Knowledge перед полем загрузки
  var fileInput = document.querySelector('input[type="file"]');
  if (fileInput && !document.getElementById('hma-zk-banner')) {
    var banner = document.createElement('div');
    banner.id = 'hma-zk-banner';
    banner.style.cssText = 'margin:14px 0;padding:12px 14px;border-radius:10px;background:rgba(245,158,11,0.08);border:1px solid rgba(245,158,11,0.35);color:#e5e7eb;font-size:13px;line-height:1.5;text-align:left;';
    banner.innerHTML =
      '<div style="font-weight:700;color:#fbbf24;margin-bottom:4px;">🛡️ Строгий стандарт допуска + 100% Zero-Knowledge</div>' +
      '<div>• <b>Приватность:</b> файл <u>не загружается на сервер</u> — браузер вычисляет SHA-256 отпечаток локально на вашем устройстве.</div>' +
      '<div style="margin-top:4px;">• <b>Что проходит проверку:</b> фото рукописного черновика (JPG/PNG/WEBP), студийный мастер (WAV/FLAC/MIDI) или ZIP-архив с проектом DAW (.flp, .als, .rpp) / 3+ стемами. Одиночные MP3 и голые TXT отклоняются.</div>';
    var dropZone = fileInput.closest('div');
    if (dropZone && dropZone.parentNode) {
      dropZone.parentNode.insertBefore(banner, dropZone);
    }
  }

  // 4. Строгая проверка Magic Bytes при выборе файла
  function checkMagicBytes(buf) {
    var u8 = new Uint8Array(buf);
    if (u8.length < 16) {
      return { ok: false, msg: 'Файл пустой или повреждён.' };
    }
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

  if (fileInput) {
    fileInput.addEventListener('change', function (e) {
      var file = e.target.files && e.target.files[0];
      if (!file) return;
      var reader = new FileReader();
      reader.onload = function (ev) {
        var res = checkMagicBytes(ev.target.result);
        if (!res.ok) {
          e.stopImmediatePropagation();
          fileInput.value = '';
          window.__hmaVerified = false;
          alert('⛔️ Сертификация отклонена:\n\n' + res.msg);
        } else {
          window.__hmaVerified = true;
          window.__hmaProofType = res.type;
        }
      };
      reader.readAsArrayBuffer(file);
    }, true);
  }

  // 5. Подвал сайта с актуальным ботом @humanmade_supportbot
  var footer = document.querySelector('footer');
  if (footer) {
    footer.innerHTML =
      '© 2026 Human-Made Audio · Криптографический реестр авторского права<br><br>' +
      'Открытый бета-запуск · Автономный бот фиксации и поддержки в Telegram: ' +
      '<a href="' + BOT_LINK + '" target="_blank" style="color:#f59e0b;font-weight:700;text-decoration:none;">' + BOT_HANDLE + '</a>';
  }
})();
