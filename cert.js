(function () {
  var GW = 'https://' + 'hma-ots-radmuzin.msk1.amvera.tech/digest';
  var BOT = '@humanmade_supportbot';
  var LINK = 'https://' + 't.me/' + 'humanmade_supportbot';
  var NS = 'http://' + 'www.w3.org/' + '2000/svg';

  // Точная векторная копия вашей эмблемы из Telegram-бота (объёмный золотой щит + волна + детальное гусиное перо)
  var SVG =
    '<svg viewBox="0 0 120 120" width="42" height="42" xmlns="' + NS + '" style="flex-shrink:0;border-radius:50%;">' +
      '<defs>' +
        '<linearGradient id="gRim" x1="0%" y1="0%" x2="100%" y2="100%">' +
          '<stop offset="0%" stop-color="#fef08a"/>' +
          '<stop offset="45%" stop-color="#f59e0b"/>' +
          '<stop offset="100%" stop-color="#92400e"/>' +
        '</linearGradient>' +
        '<linearGradient id="gFeather" x1="100%" y1="0%" x2="0%" y2="100%">' +
          '<stop offset="0%" stop-color="#fef08a"/>' +
          '<stop offset="50%" stop-color="#fbbf24"/>' +
          '<stop offset="100%" stop-color="#b45309"/>' +
        '</linearGradient>' +
      '</defs>' +
      '<circle cx="60" cy="60" r="58" fill="#0b0e14" stroke="rgba(245,158,11,0.22)" stroke-width="1.5"/>' +
      '<path d="M60 12 L100 26 V58 C100 84 81 102 60 111 C39 102 20 84 20 58 V26 Z" fill="#0d1117" stroke="url(#gRim)" stroke-width="5.5" stroke-linejoin="round"/>' +
      '<path d="M60 18 L94 30 V58 C94 80 78 96 60 104 C42 96 26 80 26 58 V30 Z" fill="none" stroke="#fde68a" stroke-width="1.2" opacity="0.65"/>' +
      '<path d="M25 63 H34 L38 51 L43 75 L48 56 C52 54 55 58 58 62 L63 66 L68 53 L73 76 L78 49 L82 68 L86 63 H95" fill="none" stroke="url(#gRim)" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<path d="M84 22 C73 24 62 32 54 43 L60 45 L51 48 C47 54 44 61 42 68 L49 67 L41 72 L39 78 L46 77 C56 74 66 66 73 56 L67 54 L76 51 C81 42 84 31 84 22 Z" fill="url(#gFeather)" stroke="#0b0e14" stroke-width="1.8" stroke-linejoin="round"/>' +
      '<path d="M35 88 C47 67 63 45 84 22" fill="none" stroke="#fef08a" stroke-width="2.2" stroke-linecap="round"/>' +
    '</svg>';

  var ico = document.querySelector('link[rel*="icon"]') || document.createElement('link');
  ico.rel = 'icon'; ico.href = 'data:image/svg+xml,' + encodeURIComponent(SVG);
  if (!ico.parentNode) document.head.appendChild(ico);

  var hdr = document.querySelector('header');
  if (hdr) {
    hdr.style.cssText = 'display:flex;align-items:center;justify-content:space-between;gap:8px;padding:8px 14px;background:#0b0e14;border-bottom:1px solid rgba(245,158,11,0.25);position:sticky;top:0;z-index:50;';
    var left = hdr.querySelector('a:first-child, div:first-child');
    if (left) left.innerHTML = '<div style="display:flex;align-items:center;gap:9px;">' + SVG + '<div style="line-height:1.2;"><div style="font-weight:800;font-size:14px;color:#fff;white-space:nowrap;">HUMAN-MADE <span style="color:#f59e0b;">AUDIO</span></div><div style="font-size:10px;color:#9ca3af;white-space:nowrap;">Криптографический реестр авторского права</div></div></div>';
    var btn = hdr.querySelector('button, a:last-child');
    if (btn && btn !== left) { btn.style.cssText = 'background:#f59e0b;color:#0b0e14;font-weight:700;font-size:12px;padding:8px 11px;border-radius:8px;border:none;white-space:nowrap;flex-shrink:0;text-decoration:none;'; btn.textContent = 'Зафиксировать'; }
  }

  // 1. Заменяем "напевку" на "начитку"
  function fixNapivkaText() {
    var walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null, false);
    var node;
    while ((node = walker.nextNode())) {
      if (node.nodeValue && /напевк/i.test(node.nodeValue)) {
        node.nodeValue = node.nodeValue.replace(/напевку/gi, 'начитку').replace(/напевка/gi, 'начитка');
      }
    }
  }
  fixNapivkaText();
  var roleSel = document.querySelector('select');
  if (roleSel) roleSel.addEventListener('change', function () { setTimeout(fixNapivkaText, 50); });

  // 2. Показываем главную обложку KAIRO на первом экране + все 4 обложки карточек примеров
  var allImgs = Array.from(document.querySelectorAll('img'));
  if (allImgs[0]) {
    allImgs[0].style.display = 'block';
    if (allImgs[0].parentElement) allImgs[0].parentElement.style.display = 'block';
  }

  document.querySelectorAll('div').forEach(function (c) {
    var t = c.innerText || '';
    if (c.children.length >= 2 && /Neon Horizon|Silence|Beatsmith Pro|North Wind/i.test(t) && t.length < 320) {
      var imgs = c.querySelectorAll('img');
      if (imgs[0]) {
        imgs[0].style.display = 'block';
        if (imgs[0].parentElement) imgs[0].parentElement.style.display = 'block';
      }
      for (var i = 1; i < imgs.length; i++) imgs[i].style.display = 'none';
    }
  });

  // 3. Скрываем ТОЛЬКО две синие картинки-заглушки (под полем загрузки файла и под Шагом 2)
  var inp = document.querySelector('input[type="file"]');
  var step2Btn = null;
  document.querySelectorAll('button').forEach(function (b) {
    if (b.textContent && b.textContent.indexOf('Зафиксировать в блокчейне') > -1) step2Btn = b;
  });

  allImgs.forEach(function (im, idx) {
    if (idx === 0) return;
    var box = im.closest('div');
    var p = box ? box.parentElement : null;
    var fullTxt = ((p ? p.innerText : '') + ' ' + (box ? box.innerText : '')).trim();
    var isExample = /Neon Horizon|Silence|Beatsmith Pro|North Wind/i.test(fullTxt);
    if (isExample) return;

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

  // 4. Скрываем кнопку "Печать / Сохранить сертификат в PDF (А4)" до успешной фиксации в блокчейне
  var printCertBtn = null;
  document.querySelectorAll('button').forEach(function (b) {
    if (b.textContent && b.textContent.indexOf('Печать / Сохранить сертификат') > -1) {
      printCertBtn = b;
      b.style.display = 'none';
    }
  });

  // 5. Памятка на Шаге 1 (приватность и форматы допуска)
  if (inp && !document.getElementById('hma-memo')) {
    var m = document.createElement('div');
    m.id = 'hma-memo';
    m.style.cssText = 'margin:12px 0;padding:12px;border-radius:10px;background:rgba(245,158,11,0.1);border:1px solid rgba(245,158,11,0.4);color:#e5e7eb;font-size:12.5px;line-height:1.5;text-align:left;';
    m.innerHTML =
      '<b style="color:#fbbf24;">📌 Памятка по исходникам (0 байт на сервер):</b><br>' +
      '• <b>Приватность:</b> хэш SHA-256 считается локально в вашем браузере.<br>' +
      '• <b>Принимаются:</b> фото рукописей (JPG/PNG), студийные WAV/FLAC/MIDI и ZIP с проектами DAW (.flp, .als, .rpp).';
    var dz = inp.closest('div');
    if (dz && dz.parentNode) dz.parentNode.insertBefore(m, dz);
  }

  // 6. На Шаге 2 добавляем юридический чекбокс + памятку про 1-2 часа Bitcoin + сверку для лейблов
  var legalCheckbox = null;
  if (step2Btn && !document.getElementById('hma-legal-wrap')) {
    var step2Card = step2Btn.closest('div');

    var legalWrap = document.createElement('label');
    legalWrap.id = 'hma-legal-wrap';
    legalWrap.style.cssText = 'display:flex;align-items:flex-start;gap:10px;margin:12px 0 14px;padding:10px 12px;border-radius:9px;background:rgba(255,255,255,0.04);border:1px solid rgba(255,255,255,0.12);color:#e5e7eb;font-size:12px;line-height:1.45;text-align:left;cursor:pointer;';
    legalWrap.innerHTML =
      '<input type="checkbox" id="hma-legal-chk" style="margin-top:2px;width:16px;height:16px;accent-color:#10b981;flex-shrink:0;cursor:pointer;">' +
      '<span><b>Юридически подтверждаю</b>, что произведение создано творческим трудом человека без генерации основного материала нейросетями (Suno, Udio, ChatGPT и др.). Ст. 5(2) Бернской конвенции.</span>';
    step2Btn.parentNode.insertBefore(legalWrap, step2Btn);
    legalCheckbox = document.getElementById('hma-legal-chk');

    var note = document.createElement('div');
    note.id = 'hma-btc-note';
    note.style.cssText = 'margin-top:14px;padding:11px 13px;border-radius:9px;background:rgba(59,130,246,0.1);border:1px solid rgba(59,130,246,0.35);color:#dbeafe;font-size:12px;line-height:1.5;text-align:left;';
    note.innerHTML =
      '<b style="color:#93c5fd;">⏳ Важно при проверке на OpenTimestamps.org:</b><br>' +
      '• Квитанция <code>.ots</code> скачивается мгновенно, но запись хэша в блок <b>Bitcoin занимает 1–2 часа</b>.<br>' +
      '• Если проверить квитанцию сразу, сайт покажет статус ожидания (<i>Pending attestation</i>) — это нормально, просто проверьте её повторно через 1–2 часа.<br>' +
      '• Обязательно сохраните <b>два файла вместе</b> (ваш исходник без изменений + файл <code>.ots</code>).';
    if (step2Card) step2Card.appendChild(note);

    var verifyBox = document.createElement('div');
    verifyBox.id = 'hma-label-verify';
    verifyBox.style.cssText = 'margin-top:16px;padding:14px;border-radius:12px;background:rgba(17,24,39,0.85);border:1px solid rgba(255,255,255,0.1);text-align:left;';
    verifyBox.innerHTML =
      '<div style="font-weight:700;font-size:14px;color:#fff;margin-bottom:4px;">🔍 Проверка подлинности (для лейблов и заказчиков)</div>' +
      '<div style="font-size:12px;color:#9ca3af;margin-bottom:10px;">Вставьте SHA-256 хэш из сертификата и выберите исходный файл автора, чтобы убедиться в их 100% совпадении:</div>' +
