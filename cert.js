(function () {
  var GATEWAY_URL = 'https://' + 'hma-ots-radmuzin.msk1.amvera.tech/digest';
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
          '<span style="font-size:20px;line-height:1;">\uD83D\uDEE1\uFE0F</span>' +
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

  // 2. Убираем две лишние синеватые иллюстрации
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

  document.querySelectorAll('section > div, main > div').forEach(function (box) {
    if (box.offsetHeight > 60 && !box.innerText.trim() && box.querySelectorAll('input, button, canvas, svg').length === 0) {
      box.style.display = 'none';
    }
  });

  // 3. Чистые обложки карточек без наложенных печатей (остаётся только родная на Neon Horizon)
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

  // 4. Памятка по фиксации и 100% Zero-Knowledge перед зоной загрузки
  var fileInput = document.querySelector('input[type="file"]');
  if (fileInput && !document.getElementById('hma-zk-banner')) {
    var banner = document.createElement('div');
    banner.id = 'hma-zk-banner';
    banner.style.cssText = 'margin:14px 0;padding:12px 14px;border-radius:10px;background:rgba(245,158,11,0.08);border:1px solid rgba(245,158,11,0.35);color:#e5e7eb;font-size:13px;line-height:1.5;text-align:left;';
    banner.innerHTML =
      '<div style="font-weight:700;color:#fbbf24;margin-bottom:4px;">\uD83D\uDEE1\uFE0F Памятка по фиксации + 100% Zero-Knowledge</div>' +
      '<div>• <b>Приватность:</b> ваш файл <u>не загружается на сервер</u> — браузер вычисляет SHA-256 отпечаток локально на вашем устройстве.</div>' +
      '<div style="margin-top:4px;">• <b>Допуск к сертификации:</b> фото рукописного черновика (JPG/PNG/WEBP), студийный мастер (WAV/FLAC/MIDI) или ZIP-архив с проектом DAW (.flp, .als, .rpp и др.) / 3+ стемами. Одиночные MP3 и голые TXT отклоняются.</div>';
    var dropZone = fileInput.closest('div');
    if (dropZone && dropZone.parentNode) {
      dropZone.parentNode.insertBefore(banner, dropZone);
    }
  }

  // 5. Проверка Magic Bytes + расчёт SHA-256 + блокчейн-фиксация и сертификат А4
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
          '<div style="font-weight:700;color:#34d399;margin-bottom:4px;">\u2705 Проверка пройдена: ' + res.type + '</div>' +
          '<div><b>Файл:</b> ' + file.name + '</div>' +
          '<div style="margin-top:4px;"><b>SHA-256:</b> <code style="color:#fbbf24;">' + hashHex + '</code></div>';
      };
      reader.readAsArrayBuffer(file);
    }, true);
  }

  function addRow(parent, label, val) {
    var p = parent.ownerDocument.createElement('p');
    p.style.cssText = 'margin:8px 0;font-size:15px;line-height:1.5;';
    var b = parent.ownerDocument.createElement('b');
    b.textContent = label + ' ';
    p.appendChild(b);
    p.appendChild(parent.ownerDocument.createTextNode(val));
    parent.appendChild(p);
  }

  function openA4Certificate(work, authorName, workTitle, roleName) {
    var certId = 'HMA-' + work.hashHex.slice(0, 8).toUpperCase();
    var w = window.open('', '_blank');
    if (!w) {
      alert('Разрешите всплывающие окна, чтобы открыть печатный сертификат А4.');
      return;
    }
    var doc = w.document;
    doc.open();
    doc.write('<!doctype html><html lang="ru"><head><meta charset="utf-8"><title>Сертификат ' + certId + '</title></head><body style="font-family:Georgia,serif;background:#f3f4f6;padding:20px;"></body></html>');
    doc.close();

    var box = doc.createElement('div');
    box.style.cssText = 'max-width:760px;margin:0 auto;background:#fff;border:6px double #b45309;padding:36px 40px;color:#111827;';

    var top = doc.createElement('div');
    top.style.cssText = 'text-align:center;border-bottom:2px solid #d97706;padding-bottom:16px;margin-bottom:20px;';
    var brand = doc.createElement('div');
    brand.style.cssText = 'font-size:13px;letter-spacing:2px;color:#b45309;font-weight:bold;';
    brand.textContent = 'HUMAN-MADE AUDIO · РЕЕСТР АВТОРСКОГО ПРАВА';
    var h1 = doc.createElement('h1');
    h1.style.cssText = 'font-size:24px;margin:10px 0 6px;';
    h1.textContent = 'СВИДЕТЕЛЬСТВО О ДЕПОНИРОВАНИИ И ПРОВЕРКЕ АВТОРСТВА';
    var sub = doc.createElement('div');
    sub.style.cssText = 'font-size:13px;color:#4b5563;';
    sub.textContent = 'Регистрационный номер: ' + certId + ' · Дата: ' + work.dateUtc;
    top.appendChild(brand);
    top.appendChild(h1);
    top.appendChild(sub);
    box.appendChild(top);

    addRow(box, 'Автор / Правообладатель:', authorName + ' (' + roleName + ')');
    addRow(box, 'Название произведения:', workTitle);
    addRow(box, 'Исходный файл-носитель:', work.fileName);
    addRow(box, 'Результат экспертизы:', work.proofType);

    var hashBox = doc.createElement('div');
    hashBox.style.cssText = 'background:#fef3c7;border:1px solid #f59e0b;padding:12px;font-family:monospace;font-size:13px;word-break:break-all;margin:18px 0;border-radius:6px;';
    hashBox.textContent = 'SHA-256 (OpenTimestamps / Bitcoin): ' + work.hashHex;
    box.appendChild(hashBox);

    var lawBox = doc.createElement('div');
    lawBox.style.cssText = 'font-size:12.5px;color:#374151;background:#f9fafb;padding:14px;border-left:4px solid #d97706;line-height:1.55;margin-top:16px;';
    lawBox.textContent = 'Настоящим удостоверяется, что цифровой отпечаток исходных материалов зафиксирован в распределённом реестре Bitcoin через протокол OpenTimestamps (.ots). Согласно ст. 5(2) Бернской конвенции (181 страна-участница), авторское право возникает в силу факта создания произведения и не требует обязательной госрегистрации.';
    box.appendChild(lawBox);

    var btnWrap = doc.createElement('div');
    btnWrap.style.cssText = 'text-align:center;margin-top:24px;';
    var printBtn = doc.createElement('button');
    printBtn.style.cssText = 'background:#d97706;color:#fff;border:none;padding:12px 24px;font-size:15px;font-weight:bold;border-radius:8px;cursor:pointer;';
    printBtn.textContent = 'Сохранить как PDF / Распечатать А4';
    printBtn.onclick = function () { w.print(); };
    btnWrap.appendChild(printBtn);
    box.appendChild(btnWrap);

    doc.body.appendChild(box);
  }

  // Привязываем кнопку "Зафиксировать в блокчейне"
  document.querySelectorAll('button').forEach(function (btn) {
    if (btn.textContent && btn.textContent.indexOf('Зафиксировать в блокчейне') !== -1) {
      btn.addEventListener('click', async function (e) {
        e.preventDefault();
        e.stopImmediatePropagation();
        if (!currentWork) {
          alert('Сначала выберите подтверждающий файл на Шаге 1 (фото рукописи JPG/PNG, студийный WAV/FLAC/MIDI или ZIP-архив с проектом DAW).');
          return;
        }
        var inputs = Array.from(document.querySelectorAll('input[type="text"], input:not([type])'));
        var select = document.querySelector('select');
        var authorName = (inputs[0] && inputs[0].value.trim()) || 'Автор (Human-Made Creator)';
        var workTitle = (inputs[1] && inputs[1].value.trim()) || currentWork.fileName;
        var roleName = (select && select.options[select.selectedIndex] && select.options[select.selectedIndex].text) || 'Автор';

        var origText = btn.textContent;
        btn.textContent = 'Фиксация в блокчейне Bitcoin...';
        btn.disabled = true;
        try {
          var resp = await fetch(GATEWAY_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/octet-stream' },
            body: hexToBytes(currentWork.hashHex)
          });
          if (!resp.ok) throw new Error('HTTP ' + resp.status);
          var otsArrayBuf = await resp.arrayBuffer();
          var blob = new Blob([otsArrayBuf], { type: 'application/octet-stream' });
          var a = document.createElement('a');
          a.href = URL.createObjectURL(blob);
          a.download = currentWork.fileName + '.ots';
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);

          openA4Certificate(currentWork, authorName, workTitle, roleName);
        } catch (err) {
          alert('Ошибка соединения со шлюзом OpenTimestamps. Попробуйте ещё раз или отправьте файл в бот ' + BOT_HANDLE);
        } finally {
          btn.textContent = origText;
          btn.disabled = false;
        }
      }, true);
    }
  });

  // 6. Актуальный подвал с рабочей ссылкой на @humanmade_supportbot
  var footer = document.querySelector('footer');
  if (footer) {
    footer.innerHTML =
      '© 2026 Human-Made Audio · Криптографический реестр авторского права<br><br>' +
      'Открытый бета-запуск · Автономный бот фиксации и поддержки в Telegram: ' +
      '<a href="' + BOT_LINK + '" target="_blank" style="color:#f59e0b;font-weight:700;text-decoration:none;">' + BOT_HANDLE + '</a>';
  }
})();
