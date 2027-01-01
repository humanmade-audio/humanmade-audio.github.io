(function () {
  var GW = 'https://' + 'hma-ots-radmuzin.msk1.amvera.tech/digest';
  var BOT = '@humanmade_supportbot';
  var LINK = 'https://' + 't.me/' + 'humanmade_supportbot';
  var LOGO_URL = 'logo.jpg?v=1';

  function el(tag, css, text) {
    var d = document.createElement(tag);
    if (css) d.style.cssText = css;
    if (text !== undefined) d.textContent = text;
    return d;
  }

  // 0. Ставим logo.jpg на иконку вкладки браузера (favicon)
  var ico = document.querySelector('link[rel*="icon"]') || document.createElement('link');
  ico.rel = 'icon';
  ico.href = LOGO_URL;
  if (!ico.parentNode) document.head.appendChild(ico);

  // 1. Шапка: ваш 3D-логотип logo.jpg с усиленным золотом внутри сияющего Вселенского круга
  var hdr = document.querySelector('header');
  if (hdr) {
    hdr.style.cssText = 'display:flex;align-items:center;justify-content:space-between;gap:8px;padding:8px 14px;background:#0b0e14;border-bottom:1px solid rgba(245,158,11,0.28);position:sticky;top:0;z-index:50;';
    var left = hdr.querySelector('a:first-child, div:first-child');
    if (left) {
      left.textContent = '';
      var wrap = el('div', 'display:flex;align-items:center;gap:10px;');
      var ring = el('div', 'width:44px;height:44px;border-radius:50%;padding:2px;background:linear-gradient(135deg,#fef08a,#f59e0b,#92400e);box-shadow:0 0 14px rgba(245,158,11,0.5);flex-shrink:0;display:flex;align-items:center;justify-content:center;');
      var logoImg = document.createElement('img');
      logoImg.src = LOGO_URL;
      logoImg.alt = 'Human-Made Audio';
      logoImg.setAttribute('data-hma-keep', '1');
      logoImg.style.cssText = 'width:100%;height:100%;border-radius:50%;object-fit:cover;filter:saturate(1.45) brightness(1.08) contrast(1.06);display:block;';
      ring.appendChild(logoImg);

      var titles = el('div', 'line-height:1.2;');
      var t1 = el('div', 'font-weight:800;font-size:14px;color:#fff;white-space:nowrap;');
      t1.appendChild(document.createTextNode('HUMAN-MADE '));
      t1.appendChild(el('span', 'color:#f59e0b;', 'AUDIO'));
      var t2 = el('div', 'font-size:10px;color:#9ca3af;white-space:nowrap;', 'Криптографический реестр авторского права');
      titles.appendChild(t1);
      titles.appendChild(t2);

      wrap.appendChild(ring);
      wrap.appendChild(titles);
      left.appendChild(wrap);
    }
    var btn = hdr.querySelector('button, a:last-child');
    if (btn && btn !== left) {
      btn.style.cssText = 'background:#f59e0b;color:#0b0e14;font-weight:700;font-size:12px;padding:8px 11px;border-radius:8px;border:none;white-space:nowrap;flex-shrink:0;text-decoration:none;';
      btn.textContent = 'Зафиксировать';
    }
  }

  // 2. Заменяем "напевку" на "начитку"
  function fixText() {
    var w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null, false), n;
    while ((n = w.nextNode())) {
      if (n.nodeValue && /напевк/i.test(n.nodeValue)) {
        n.nodeValue = n.nodeValue.replace(/напевку/gi, 'начитку').replace(/напевка/gi, 'начитка');
      }
    }
  }
  fixText();
  var sel = document.querySelector('select');
  if (sel) sel.addEventListener('change', function () { setTimeout(fixText, 50); });

  // 3. Защищаем логотип в шапке, главную обложку KAIRO на первом экране и все 4 обложки примеров
  var contentImgs = Array.from(document.querySelectorAll('img:not([data-hma-keep])'));
  if (contentImgs[0]) {
    contentImgs[0].setAttribute('data-hma-keep', '1');
    contentImgs[0].style.display = 'block';
    if (contentImgs[0].parentElement) contentImgs[0].parentElement.style.display = 'block';
  }

  document.querySelectorAll('div').forEach(function (c) {
    var t = c.innerText || '';
    if (c.children.length >= 2 && /Neon Horizon|Silence|Beatsmith Pro|North Wind/i.test(t) && t.length < 320) {
      var imgs = c.querySelectorAll('img');
      if (imgs[0]) {
        imgs[0].setAttribute('data-hma-keep', '1');
        imgs[0].style.display = 'block';
        if (imgs[0].parentElement) imgs[0].parentElement.style.display = 'block';
      }
      for (var i = 1; i < imgs.length; i++) imgs[i].style.display = 'none';
    }
  });

  // 4. Скрываем только две синие иллюстрации-заглушки между полем загрузки и тарифами
  var inp = document.querySelector('input[type="file"]');
  var step2Btn = null;
  document.querySelectorAll('button').forEach(function (b) {
    if (b.textContent && b.textContent.indexOf('Зафиксировать в блокчейне') > -1) step2Btn = b;
  });

  contentImgs.forEach(function (im) {
    if (im.getAttribute('data-hma-keep') === '1') return;
    var box = im.closest('div'), p = box ? box.parentElement : null;
    var fullTxt = ((p ? p.innerText : '') + ' ' + (box ? box.innerText : '')).trim();
    if (/Neon Horizon|Silence|Beatsmith Pro|North Wind/i.test(fullTxt)) return;

    var isAfterUpload = inp && (inp.compareDocumentPosition(im) & Node.DOCUMENT_POSITION_FOLLOWING);
    var isBeforePricing = true;
    document.querySelectorAll('h2, h3').forEach(function (h) {
      if (/Прозрачные тарифы/i.test(h.textContent) && (h.compareDocumentPosition(im) & Node.DOCUMENT_POSITION_FOLLOWING)) {
        isBeforePricing = false;
      }
    });
    if (isAfterUpload && isBeforePricing) {
      im.style.display = 'none';
      if (box && box.innerText.trim() === '' && !box.querySelector('input,button')) box.style.display = 'none';
    }
  });

  // 5. Скрываем кнопку печати сертификата А4 до успешной фиксации в блокчейне
  var printCertBtn = null;
  document.querySelectorAll('button').forEach(function (b) {
    if (b.textContent && b.textContent.indexOf('Печать / Сохранить сертификат') > -1) {
      printCertBtn = b;
      b.style.display = 'none';
    }
  });

  // 6. Памятка на Шаге 1 (0 байт на сервер)
  if (inp && !document.getElementById('hma-memo')) {
    var m = el('div', 'margin:12px 0;padding:12px;border-radius:10px;background:rgba(245,158,11,0.1);border:1px solid rgba(245,158,11,0.4);color:#e5e7eb;font-size:12.5px;line-height:1.55;text-align:left;');
    m.id = 'hma-memo';
    m.appendChild(el('div', 'font-weight:700;color:#fbbf24;margin-bottom:4px;', '📌 Памятка по исходникам (0 байт на сервер):'));
    m.appendChild(el('div', '', '• Приватность: хэш SHA-256 считается локально в вашем браузере.'));
    m.appendChild(el('div', '', '• Принимаются: фото рукописей (JPG/PNG), студийные WAV/FLAC/MIDI и ZIP с проектами DAW (.flp, .als, .rpp).'));
    var dz = inp.closest('div');
    if (dz && dz.parentNode) dz.parentNode.insertBefore(m, dz);
  }

  // 7. Юридический чекбокс + памятка про 1-2 часа Bitcoin + сверка для лейблов на Шаге 2
  var legalChk = null;
  if (step2Btn && !document.getElementById('hma-legal-wrap')) {
    var card2 = step2Btn.closest('div');
    var lw = el('label', 'display:flex;align-items:flex-start;gap:10px;margin:12px 0 14px;padding:10px 12px;border-radius:9px;background:rgba(255,255,255,0.04);border:1px solid rgba(255,255,255,0.12);color:#e5e7eb;font-size:12px;line-height:1.45;text-align:left;cursor:pointer;');
    lw.id = 'hma-legal-wrap';
    legalChk = document.createElement('input');
    legalChk.type = 'checkbox';
    legalChk.style.cssText = 'margin-top:2px;width:16px;height:16px;accent-color:#10b981;flex-shrink:0;';
    lw.appendChild(legalChk);
    lw.appendChild(el('span', '', 'Юридически подтверждаю, что произведение создано творческим трудом человека без генерации основного материала нейросетями (Suno, Udio, ChatGPT и др.). Ст. 5(2) Бернской конвенции.'));
    step2Btn.parentNode.insertBefore(lw, step2Btn);

    var note = el('div', 'margin-top:14px;padding:11px 13px;border-radius:9px;background:rgba(59,130,246,0.1);border:1px solid rgba(59,130,246,0.35);color:#dbeafe;font-size:12px;line-height:1.5;text-align:left;');
    note.id = 'hma-btc-note';
    note.appendChild(el('div', 'font-weight:700;color:#93c5fd;margin-bottom:4px;', '⏳ Важно при проверке на OpenTimestamps.org:'));
    note.appendChild(el('div', '', '• Квитанция .ots скачивается мгновенно, но запись хэша в блок Bitcoin занимает 1–2 часа.'));
    note.appendChild(el('div', '', '• Если проверить квитанцию сразу, сайт покажет статус ожидания (Pending attestation) — это нормально, просто проверьте её повторно через 1–2 часа.'));
    note.appendChild(el('div', '', '• Обязательно сохраните два файла вместе (ваш исходник без изменений + файл .ots).'));
    if (card2) card2.appendChild(note);

    var vbox = el('div', 'margin-top:16px;padding:14px;border-radius:12px;background:rgba(17,24,39,0.85);border:1px solid rgba(255,255,255,0.1);text-align:left;');
    vbox.id = 'hma-label-verify';
    vbox.appendChild(el('div', 'font-weight:700;font-size:14px;color:#fff;margin-bottom:4px;', '🔍 Проверка подлинности (для лейблов и заказчиков)'));
    vbox.appendChild(el('div', 'font-size:12px;color:#9ca3af;margin-bottom:10px;', 'Вставьте SHA-256 хэш из сертификата и выберите исходный файл автора:'));

    var vHash = document.createElement('input');
    vHash.type = 'text';
    vHash.placeholder = 'Вставьте 64-значный SHA-256 хэш...';
    vHash.style.cssText = 'width:100%;box-sizing:border-box;padding:9px 11px;border-radius:8px;border:1px solid rgba(255,255,255,0.15);background:#0b0e14;color:#fbbf24;font-family:monospace;font-size:11.5px;margin-bottom:8px;';

    var vFile = document.createElement('input');
    vFile.type = 'file';
    vFile.style.display = 'none';

    var vBtn = el('button', 'width:100%;padding:9px 12px;border-radius:8px;border:1px solid rgba(59,130,246,0.5);background:rgba(59,130,246,0.18);color:#93c5fd;font-weight:700;font-size:12.5px;cursor:pointer;', 'Выбрать файл автора для сверки хэша');
    vBtn.type = 'button';

    var vRes = el('div', 'margin-top:8px;font-size:12px;font-weight:700;');

    vbox.appendChild(vHash);
    vbox.appendChild(vFile);
    vbox.appendChild(vBtn);
    vbox.appendChild(vRes);

    if (card2 && card2.parentNode) {
