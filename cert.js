(function () {
  var GATEWAY_URL = 'https://amvera.tech';
  var BOT_HANDLE = '@humanmade_supportbot';
  var BOT_LINK = 'https://' + 't.me/' + 'humanmade_supportbot';

  // 1. Ровная шапка с подзаголовком "Криптографический реестр авторского права"
  var header = document.querySelector('header');
  if (header) {
    header.style.cssText = 'display:flex;align-items:center;justify-content:space-between;gap:10px;padding:12px 16px;background:#0b0e14;border-bottom:1px solid rgba(255,255,255,0.08);position:sticky;top:0;z-index:50;';
    var brandBox = header.querySelector('a:first-child, div:first-child');
    if (brandBox) {
      brandBox.innerHTML =
        '<div style="display:flex;align-items:center;gap:8px;">' +
          '<span style="font-size:20px;line-height:1;">🛡️</span>' +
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

  // 2. Убираем две лишние синеватые иллюстрации (демо-скриншот под зоной загрузки и синюю карточку Midnight Synths)
  document.querySelectorAll('img').forEach(function (img) {
    var src = (img.getAttribute('src') || '').toLowerCase();
    var alt = (img.getAttribute('alt') || '').toLowerCase();
    var box = img.closest('div');
    var txt = box ? box.innerText : '';
    var isExampleCover = /Neon Horizon|Silence|Beatsmith Pro|North Wind/i.test(txt);

    if (!isExampleCover && (src.indexOf('mockup') !== -1 || src.indexOf('preview') !== -1 || src.indexOf('demo') !== -1 || src.indexOf('midnight') !== -1 || alt.indexOf('midnight') !== -1)) {
      img.style.display = 'none';
      if (box && !box.innerText.trim() && box.querySelectorAll('input, button, canvas').length === 0) {
        box.style.display = 'none';
      }
    }
  });

  // Скрываем пустую тёмную рамку внизу первого экрана, если там нет текста и кнопок
  document.querySelectorAll('section > div, main > div').forEach(function (box) {
    if (box.offsetHeight > 60 && !box.innerText.trim() && box.querySelectorAll('input, button, canvas, svg').length === 0) {
      box.style.display = 'none';
    }
  });

  // 3. Показываем чистые обложки карточек и убираем наложенные печати (остаётся только родная на Neon Horizon)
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

  // В карточке "The North Wind" меняем (.pdf) на (JPG/PNG)
  document.querySelectorAll('p, div, span').forEach(function (el) {
    if (el.children.length === 0 && el.textContent && el.textContent.indexOf('Текст (.pdf)') !== -1) {
      el.textContent = el.textContent.replace('Текст (.pdf)', 'Рукопись (JPG/PNG)');
    }
  });

  // 4. Памятка по фиксации и 100% Zero-Knowledge перед зоной загрузки
  var fileInput = document.querySelector('input[type="file"]');
  if (fileInput && !document.getElementById('hma-zk-banner')) {
    var banner = document.createElement('div');
    banner.id = 'hma-zk-banner';
    banner.style.cssText = 'margin:14px 0;padding:12px 14px;border-radius:10px;background:rgba(245,158,11,0.08);border:1px solid rgba(245,158,11,0.35);color:#e5e7eb;font-size:13px;line-height:1.5;text-align:left;';
    banner.innerHTML =
      '<div style="font-weight:700;color:#fbbf24;margin-bottom:4px;">🛡️ Памятка по фиксации + 100% Zero-Knowledge</div>' +
      '<div>• <b>Приватность:</b> ваш файл <u>не загружается на сервер</u> — браузер вычисляет SHA-256 отпечаток локально на вашем устройстве.</div>' +
      '<div style="margin-top:4px;">• <b>Допуск к сертификации:</b> фото рукописного черновика (JPG/PNG/WEBP), студийный мастер (WAV/FLAC/MIDI) или ZIP-архив с проектом DAW (.flp, .als, .rpp и др.) / 3+ стемами. Одиночные MP3 и голые TXT отклоняются.</div>';
    var dropZone = fileInput.closest('div');
    if (dropZone && dropZone.parentNode) {
      dropZone.parentNode.insertBefore(banner, dropZone);
    }
  }

  // 5. Проверка Magic Bytes + расчёт SHA-256 + блокчейн-фиксация и печатный сертификат А4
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
      msg: 'Одиночный MP3/OGG или голый TXT не подтверждают авторство (легко генерируются ИИ).\n\nЗагрузите фото рукописи (JPG/PNG), студийный WAV/FLAC/MIDI или ZIP-архив с проектом DAW / стемами.'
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
          alert('⛔️ Сертификация отклонена:\n\n' + res.msg);
          return;
        }
        var digest = await crypto.subtle.digest('SHA-256', ev.target.result);
        var hashHex = bufToHex(digest);
        currentWork = {
          fileName: file.name,
          proofType: res.type,
          hashHex: hashHex,
          dateUtc: new Date().toISOString().replace('T', ' ').slice(0, 19) + ' UTC'
        };
        var statusBox = document.getElementById('hma-scan-result');
        if (!statusBox) {
          statusBox = document.createElement('div');
          statusBox.id = 'hma-scan-result';
          statusBox.style.cssText = 'margin:12px 0;padding:12px;border-radius:10px;background:rgba(16,185,129,0.1);border:1px solid rgba(16,185,129,0.4);color:#d1fae5;font-size:12.5px;text-align:left;word-break:break-all;';
          var dz = fileInput.closest('div');
          if (dz && dz.parentNode) dz.parentNode.insertBefore(statusBox, dz.nextSibling);
        }
        statusBox.innerHTML =
          '<div style="font-weight:700;color:#34d399;margin-bottom:4px;">✅ Проверка пройдена: ' + res.type + '</div>' +
          '<div><b>Файл:</b> ' + file.name + '</div>' +
          '<div style="margin-top:4px;"><b>SHA-256:</b> <code style="color:#fbbf24;">' + hashHex + '</code></div>';
      };
      reader.readAsArrayBuffer(file);
    }, true);
  }

  function openA4Certificate(work, authorName, workTitle, roleName) {
    var certId = 'HMA-' + work.hashHex.slice(0, 8).toUpperCase();
    var w = window.open('', '_blank');
    if (!w) {
      alert('Разрешите всплывающие окна в браузере, чтобы открыть печатный сертификат А4.');
      return;
    }
    w.document.write(
      '<!DOCTYPE html><html lang="ru"><head><meta charset="UTF-8"><title>Сертификат ' + certId + '</title>' +
      '<style>body{font-family:Georgia,serif;background:#f3f4f6;margin:0;padding:20px;}' +
      '.page{max-width:780px;margin:0 auto;background:#fff;border:6px double #b45309;padding:40px 44px;box-shadow:0 10px 30px rgba(0,0,0,0.12);color:#111827;}' +
      '.top{text-align:center;border-bottom:2px solid #d97706;padding-bottom:18px;margin-bottom:24px;}' +
      '.brand{font-size:14px;letter-spacing:3px;color:#b45309;font-weight:bold;text-transform:uppercase;}' +
      'h1{font-size:26px;margin:10px 0 6px;letter-spacing:1px;}' +
      '.sub{font-size:13px;color:#4b5563;}' +

