(function () {
  var LOGO = 'logo.jpg?v=1';
  function el(tag, css, txt) {
    var d = document.createElement(tag);
    if (css) d.style.cssText = css;
    if (txt) d.textContent = txt;
    return d;
  }
  try {
    var ico = document.querySelector('link[rel*="icon"]') || document.createElement('link');
    ico.rel = 'icon';
    ico.href = LOGO;
    if (!ico.parentNode) document.head.appendChild(ico);
  } catch (e) {}

  try {
    var hdr = document.querySelector('header');
    if (hdr) {
      hdr.style.cssText = 'display:flex;align-items:center;justify-content:space-between;gap:8px;padding:8px 14px;background:#0b0e14;position:sticky;top:0;z-index:50;border-bottom:1px solid rgba(245,158,11,0.3);';
      var left = hdr.querySelector('a:first-child, div:first-child');
      if (left) {
        left.textContent = '';
        var row = el('div', 'display:flex;align-items:center;gap:10px;');
        var ring = el('div', 'width:44px;height:44px;border-radius:50%;padding:2px;background:linear-gradient(135deg,#fef08a,#f59e0b,#92400e);box-shadow:0 0 14px rgba(245,158,11,0.55);flex-shrink:0;');
        var im = document.createElement('img');
        im.src = LOGO;
        im.setAttribute('data-keep', '1');
        im.style.cssText = 'width:100%;height:100%;border-radius:50%;object-fit:cover;filter:saturate(1.45) brightness(1.08) contrast(1.06);display:block;';
        ring.appendChild(im);
        var box = el('div', 'line-height:1.2;');
        var t1 = el('div', 'font-weight:800;font-size:14px;color:#fff;white-space:nowrap;', 'HUMAN-MADE ');
        t1.appendChild(el('span', 'color:#f59e0b;', 'AUDIO'));
        box.appendChild(t1);
        box.appendChild(el('div', 'font-size:10px;color:#9ca3af;white-space:nowrap;', 'Криптографический реестр авторского права'));
        row.appendChild(ring);
        row.appendChild(box);
        left.appendChild(row);
      }
      var btn = hdr.querySelector('button, a:last-child');
      if (btn && btn !== left) {
        btn.style.cssText = 'background:#f59e0b;color:#0b0e14;font-weight:700;font-size:12px;padding:8px 11px;border-radius:8px;border:none;white-space:nowrap;flex-shrink:0;text-decoration:none;';
        btn.textContent = 'Зафиксировать';
      }
    }
  } catch (e) {}

  function fixText() {
    var w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null, false), n;
    while ((n = w.nextNode())) {
      if (n.nodeValue) {
        if (/напевк/i.test(n.nodeValue)) {
          n.nodeValue = n.nodeValue.replace(/напевку/gi, 'начитку').replace(/напевка/gi, 'начитка');
        }
        if (/свидетельств/i.test(n.nodeValue)) {
          n.nodeValue = n.nodeValue
            .replace(/Свидетельство/g, 'Сертификат')
            .replace(/свидетельство/g, 'сертификат')
            .replace(/СВИДЕТЕЛЬСТВО/g, 'СЕРТИФИКАТ');
        }
      }
    }
  }
  fixText();
  var sel = document.querySelector('select');
  if (sel) sel.addEventListener('change', function () { setTimeout(fixText, 50); });

  var inp = document.querySelector('input[type="file"]');
  var imgs = Array.from(document.querySelectorAll('img:not([data-keep])'));
  if (imgs[0]) { imgs[0].setAttribute('data-keep', '1'); imgs[0].style.display = 'block'; }
  document.querySelectorAll('div').forEach(function (c) {
    var t = c.innerText || '';
    if (c.children.length >= 2 && /Neon Horizon|Silence|Beatsmith Pro|North Wind/i.test(t) && t.length < 320) {
      var ci = c.querySelectorAll('img');
      if (ci[0]) { ci[0].setAttribute('data-keep', '1'); ci[0].style.display = 'block'; }
      for (var i = 1; i < ci.length; i++) ci[i].style.display = 'none';
    }
  });
  imgs.forEach(function (im) {
    if (im.getAttribute('data-keep') === '1') return;
    var box = im.closest('div'), p = box ? box.parentElement : null;
    if (/Neon Horizon|Silence|Beatsmith Pro|North Wind/i.test((p ? p.innerText : '') + ' ' + (box ? box.innerText : ''))) return;
    var after = inp && (inp.compareDocumentPosition(im) & Node.DOCUMENT_POSITION_FOLLOWING), bef = true;
    document.querySelectorAll('h2, h3').forEach(function (h) {
      if (/Прозрачные тарифы/i.test(h.textContent) && (h.compareDocumentPosition(im) & Node.DOCUMENT_POSITION_FOLLOWING)) bef = false;
    });
    if (after && bef) {
      im.style.display = 'none';
      if (box && box.innerText.trim() === '' && !box.querySelector('input,button')) box.style.display = 'none';
    }
  });
})();

(function () {
  var GW = 'https://' + 'hma-ots-radmuzin.msk1.amvera.tech/digest';
  var BOT = '@humanmade_supportbot';
  var LINK = 'https://' + 't.me/' + 'humanmade_supportbot';
  function el(tag, css, txt) {
    var d = document.createElement(tag);
    if (css) d.style.cssText = css;
    if (txt) d.textContent = txt;
    return d;
  }

  var inp = document.querySelector('input[type="file"]');
  var b2 = null, pBtn = null;
  document.querySelectorAll('button').forEach(function (b) {
    var t = b.textContent || '';
    if (t.indexOf('Зафиксировать в блокчейне') > -1) b2 = b;
    if (t.indexOf('Печать / Сохранить сертификат') > -1) { pBtn = b; b.style.display = 'none'; }
  });

  if (inp && !document.getElementById('hma-memo')) {
    var m = el('div', 'margin:12px 0;padding:12px;border-radius:10px;background:rgba(245,158,11,0.1);border:1px solid rgba(245,158,11,0.4);color:#e5e7eb;font-size:12.5px;line-height:1.55;text-align:left;');
    m.id = 'hma-memo';
    m.appendChild(el('div', 'font-weight:700;color:#fbbf24;margin-bottom:4px;', '📌 Памятка по исходникам (0 байт на сервер):'));
    m.appendChild(el('div', '', '• Приватность: хэш SHA-256 считается локально в вашем браузере.'));
    m.appendChild(el('div', '', '• Принимаются: фото рукописей (JPG/PNG), студийные WAV/FLAC/MIDI и ZIP с DAW (.flp, .als, .rpp).'));
    var dz = inp.closest('div');
    if (dz && dz.parentNode) dz.parentNode.insertBefore(m, dz);
  }

  var lChk = null;
  if (b2 && !document.getElementById('hma-lw')) {
    var c2 = b2.closest('div');
    var lw = el('label', 'display:flex;align-items:flex-start;gap:10px;margin:12px 0 14px;padding:10px 12px;border-radius:9px;background:rgba(255,255,255,0.04);border:1px solid rgba(255,255,255,0.12);color:#e5e7eb;font-size:12px;line-height:1.45;text-align:left;cursor:pointer;');
    lw.id = 'hma-lw';
    lChk = document.createElement('input');
    lChk.type = 'checkbox';
    lChk.style.cssText = 'margin-top:2px;width:16px;height:16px;accent-color:#10b981;flex-shrink:0;';
    lw.appendChild(lChk);
    lw.appendChild(el('span', '', 'Юридически подтверждаю, что произведение создано творческим трудом человека без генерации основного материала нейросетями (Suno, Udio, ChatGPT и др.). Ст. 5(2) Бернской конвенции.'));
    b2.parentNode.insertBefore(lw, b2);

    var nt = el('div', 'margin-top:14px;padding:11px 13px;border-radius:9px;background:rgba(59,130,246,0.1);border:1px solid rgba(59,130,246,0.35);color:#dbeafe;font-size:12px;line-height:1.5;text-align:left;');
    nt.appendChild(el('div', 'font-weight:700;color:#93c5fd;margin-bottom:4px;', '⏳ Важно при проверке на OpenTimestamps.org:'));
    nt.appendChild(el('div', '', '• Квитанция .ots скачивается мгновенно, но запись хэша в блок Bitcoin занимает 1–2 часа.'));
    nt.appendChild(el('div', '', '• Если проверить квитанцию сразу, сайт покажет статус ожидания (Pending attestation) — это нормально, проверьте повторно через 1–2 часа.'));
    nt.appendChild(el('div', '', '• Обязательно сохраните два файла вместе (ваш исходник без изменений + файл .ots).'));
    if (c2) c2.appendChild(nt);
(function () {
  var GW = 'https://' + 'hma-ots-radmuzin.msk1.amvera.tech/digest';
  var BOT = '@humanmade_supportbot';
  var LINK = 'https://' + 't.me/' + 'humanmade_supportbot';
  function el(tag, css, txt) {
    var d = document.createElement(tag);
    if (css) d.style.cssText = css;
    if (txt) d.textContent = txt;
    return d;
  }

  // 1. Раскрываем картинку KAIRO целиком (чтобы было полностью видно и надпись KAIRO вверху, и печать внизу)
  document.querySelectorAll('div').forEach(function (c) {
    var t = c.innerText || '';
    if (c.children.length >= 2 && /KAIRO/i.test(t) && /Neon Horizon/i.test(t) && t.length < 320) {
      var im = c.querySelector('img');
      if (im) {
        im.style.height = 'auto';
        im.style.maxHeight = 'none';
        im.style.objectFit = 'contain';
        if (im.parentElement) {
          im.parentElement.style.height = 'auto';
          im.parentElement.style.maxHeight = 'none';
        }
      }
    }
  });

  // 2. Скрываем дублирующий выпадающий список "Verified Human-Made..." и синхронизируем его с Шагом 1
  var topSel = document.querySelector('select');
  function hideSecondSelect() {
    document.querySelectorAll('select').forEach(function (s, idx) {
      if (idx > 0 || /Verified Human-Made|Verified Lyrics|Verified Beat/i.test(s.innerText || '')) {
        s.style.display = 'none';
        if (topSel && topSel !== s) {
          s.selectedIndex = Math.min(topSel.selectedIndex, s.options.length - 1);
        }
      }
    });
  }
  hideSecondSelect();
  setTimeout(hideSecondSelect, 300);
  if (topSel) topSel.addEventListener('change', hideSecondSelect);

  var inp = document.querySelector('input[type="file"]');
  var b2 = null, pBtn = null;
  document.querySelectorAll('button').forEach(function (b) {
    var t = b.textContent || '';
    if (t.indexOf('Зафиксировать в блокчейне') > -1) b2 = b;
    if (t.indexOf('Печать / Сохранить сертификат') > -1) { pBtn = b; b.style.display = 'none'; }
  });

  // 3. Памятка на Шаге 1
  if (inp && !document.getElementById('hma-memo')) {
    var m = el('div', 'margin:12px 0;padding:12px;border-radius:10px;background:rgba(245,158,11,0.1);border:1px solid rgba(245,158,11,0.4);color:#e5e7eb;font-size:12.5px;line-height:1.55;text-align:left;');
    m.id = 'hma-memo';
    m.appendChild(el('div', 'font-weight:700;color:#fbbf24;margin-bottom:4px;', '📌 Памятка по исходникам (0 байт на сервер):'));
    m.appendChild(el('div', '', '• Приватность: хэш SHA-256 считается локально в вашем браузере.'));
    m.appendChild(el('div', '', '• Принимаются: фото рукописей (JPG/PNG), студийные WAV/FLAC/MIDI, тексты и ZIP с DAW.'));
    var dz = inp.closest('div');
    if (dz && dz.parentNode) dz.parentNode.insertBefore(m, dz);
  }

  // 4. Юридический чекбокс + памятка про 1-2 часа Bitcoin + сверка для лейблов + скрытие синей карточки MIDNIGHT SYNTHS
  var lChk = null;
  if (b2 && !document.getElementById('hma-lw')) {
    var c2 = b2.closest('div');
    var lw = el('label', 'display:flex;align-items:flex-start;gap:10px;margin:12px 0 14px;padding:10px 12px;border-radius:9px;background:rgba(255,255,255,0.04);border:1px solid rgba(255,255,255,0.12);color:#e5e7eb;font-size:12px;line-height:1.45;text-align:left;cursor:pointer;');
    lw.id = 'hma-lw';
    lChk = document.createElement('input');
    lChk.type = 'checkbox';
    lChk.style.cssText = 'margin-top:2px;width:16px;height:16px;accent-color:#10b981;flex-shrink:0;';
    lw.appendChild(lChk);
    lw.appendChild(el('span', '', 'Юридически подтверждаю, что произведение создано творческим трудом человека без генерации основного материала нейросетями (Suno, Udio, ChatGPT и др.). Ст. 5(2) Бернской конвенции.'));
    b2.parentNode.insertBefore(lw, b2);

    var nt = el('div', 'margin-top:14px;padding:11px 13px;border-radius:9px;background:rgba(59,130,246,0.1);border:1px solid rgba(59,130,246,0.35);color:#dbeafe;font-size:12px;line-height:1.5;text-align:left;');
    nt.appendChild(el('div', 'font-weight:700;color:#93c5fd;margin-bottom:4px;', '⏳ Важно при проверке на OpenTimestamps.org:'));
    nt.appendChild(el('div', '', '• Квитанция .ots скачивается мгновенно, но запись хэша в блок Bitcoin занимает 1–2 часа.'));
    nt.appendChild(el('div', '', '• Если проверить квитанцию сразу, сайт покажет статус ожидания (Pending attestation) — это нормально, проверьте повторно через 1–2 часа.'));
    nt.appendChild(el('div', '', '• Обязательно сохраните два файла вместе (ваш исходник без изменений + файл .ots).'));
    if (c2) c2.appendChild(nt);

    var vb = el('div', 'margin-top:16px;padding:14px;border-radius:12px;background:rgba(17,24,39,0.85);border:1px solid rgba(255,255,255,0.1);text-align:left;');
    vb.id = 'hma-label-verify';
    vb.appendChild(el('div', 'font-weight:700;font-size:14px;color:#fff;margin-bottom:4px;', '🔍 Проверка подлинности (для лейблов и заказчиков)'));
    vb.appendChild(el('div', 'font-size:12px;color:#9ca3af;margin-bottom:10px;', 'Вставьте SHA-256 хэш из сертификата и выберите исходный файл автора:'));
    var vh = document.createElement('input');
    vh.type = 'text'; vh.placeholder = 'Вставьте 64-значный SHA-256 хэш...';
    vh.style.cssText = 'width:100%;box-sizing:border-box;padding:9px 11px;border-radius:8px;border:1px solid rgba(255,255,255,0.15);background:#0b0e14;color:#fbbf24;font-family:monospace;font-size:11.5px;margin-bottom:8px;';
    var vf = document.createElement('input'); vf.type = 'file'; vf.style.display = 'none';
    var vbtn = el('button', 'width:100%;padding:9px 12px;border-radius:8px;border:1px solid rgba(59,130,246,0.5);background:rgba(59,130,246,0.18);color:#93c5fd;font-weight:700;font-size:12.5px;cursor:pointer;', 'Выбрать файл автора для сверки хэша');
    vbtn.type = 'button';
    var vres = el('div', 'margin-top:8px;font-size:12px;font-weight:700;');
    vb.appendChild(vh); vb.appendChild(vf); vb.appendChild(vbtn); vb.appendChild(vres);
    if (c2 && c2.parentNode) {
      c2.parentNode.insertBefore(vb, c2.nextSibling);
      // Точечно прячем синюю картинку MIDNIGHT SYNTHS (MASTER), стоящую сразу после Шага 2
      var nextEl = vb.nextElementSibling;
      while (nextEl) {
        if (nextEl.querySelector('img') && !/Neon Horizon|Silence|Beatsmith Pro|North Wind|Прозрачные тарифы/i.test(nextEl.innerText || '')) {
          nextEl.style.display = 'none';
          break;
        }
        nextEl = nextEl.nextElementSibling;
      }
      vbtn.addEventListener('click', function () { vf.click(); });
      vf.addEventListener('change', function (e) {
        var f = e.target.files && e.target.files[0], th = (vh.value || '').trim().toLowerCase();
        if (!f) return;
        if (th.length !== 64) { vres.style.color = '#fbbf24'; vres.textContent = '⚠️ Сначала вставьте 64-значный SHA-256 хэш выше.'; vf.value = ''; return; }
        var r = new FileReader();
        r.onload = async function (ev) {
          var dig = await crypto.subtle.digest('SHA-256', ev.target.result);
          var hex = Array.from(new Uint8Array(dig)).map(function (b) { return b.toString(16).padStart(2, '0'); }).join('');
          vres.style.color = hex === th ? '#34d399' : '#f87171';
          vres.textContent = hex === th ? '✅ СОВПАДЕНИЕ 100%: файл подлинный и не изменялся!' : '⛔️ НЕ СОВПАДАЕТ: файл был изменён.';
          vf.value = '';
        };
        r.readAsArrayBuffer(f);
      });
    }
  }

  // 5. Фиксация в блокчейне + разблокировка печати А4
  if (b2) {
    b2.addEventListener('click', async function (e) {
      e.preventDefault(); e.stopImmediatePropagation();
      hideSecondSelect();
      var pageText = document.body.innerText || '';
      var match = pageText.match(/\b[0-9a-f]{64}\b/i);
      var f = inp && inp.files && inp.files[0];
      if (!match) { alert('Сначала выберите файл на Шаге 1.'); return; }
      if (lChk && !lChk.checked) { alert('Поставьте галочку юридического подтверждения авторства.'); return; }
      var hex = match[0].toLowerCase(), fileName = f ? f.name : 'human_made_work';
      var bytes = new Uint8Array(32);
      for (var i = 0; i < 64; i += 2) bytes[i / 2] = parseInt(hex.substr(i, 2), 16);
      var orig = b2.textContent;
      b2.textContent = '⏳ Фиксация в блокчейне Bitcoin...'; b2.disabled = true;
      try {
        var res = await fetch(GW, { method: 'POST', headers: { 'Content-Type': 'application/octet-stream' }, body: bytes });
        if (!res.ok) throw new Error('HTTP ' + res.status);
        var blob = new Blob([await res.arrayBuffer()], { type: 'application/octet-stream' });
        var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = fileName + '.ots'; a.click();
        if (pBtn) { pBtn.style.display = 'block'; pBtn.scrollIntoView({ behavior: 'smooth', block: 'center' }); }
        alert('✅ Зафиксировано в блокчейне! Квитанция ' + fileName + '.ots скачана, кнопка печати А4 открыта.');
      } catch (err) { alert('⚠️ Ошибка шлюза. Попробуйте ещё раз или отправьте файл в бот ' + BOT); }
      b2.textContent = orig; b2.disabled = false;
    }, true);
  }

  var ft = document.querySelector('footer');
  if (ft) {
    ft.textContent = '';
    ft.appendChild(document.createTextNode('© 2026 Human-Made Audio · Криптографический реестр авторского права'));
    ft.appendChild(document.createElement('br'));
    ft.appendChild(document.createElement('br'));
    ft.appendChild(document.createTextNode('Открытый бета-запуск · Бот в Telegram: '));
    var ba = el('a', 'color:#f59e0b;font-weight:700;text-decoration:none;', BOT);
    ba.href = LINK; ba.target = '_blank';
    ft.appendChild(ba);
  }
})();

