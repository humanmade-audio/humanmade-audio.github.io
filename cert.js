(function () {
  var GW = 'https://' + 'hma-ots-radmuzin.msk1.amvera.tech/digest';
  var BOT = '@humanmade_supportbot';
  var LINK = 'https://' + 't.me/' + 'humanmade_supportbot';
  var NS = 'http://' + 'www.w3.org/' + '2000/svg';

  // Детализированный логотип: золотой щит + звуковая волна + чёткое гусиное перо с бородками
  var SVG =
    '<svg viewBox="0 0 120 120" width="40" height="40" xmlns="' + NS + '" style="flex-shrink:0;border-radius:50%;box-shadow:0 0 10px rgba(245,158,11,0.3);">' +
      '<circle cx="60" cy="60" r="57" fill="#0b0e14" stroke="#f59e0b" stroke-width="3.5"/>' +
      '<path d="M60 15 L96 29 V58 C96 81 79 98 60 106 C41 98 24 81 24 58 V29 Z" fill="#111827" stroke="#f59e0b" stroke-width="4.5" stroke-linejoin="round"/>' +
      '<path d="M33 65 H41 L46 54 L51 75 L57 48 L63 77 L68 57 L73 65 H87" fill="none" stroke="#d97706" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" opacity="0.85"/>' +
      '<path d="M84 24 C73 26 60 35 51 49 L58 51 L48 55 C45 61 42 67 40 74 L48 73 C59 69 70 60 77 48 L71 45 L80 43 C84 36 86 29 84 24 Z" fill="#fde68a" stroke="#0b0e14" stroke-width="2" stroke-linejoin="round"/>' +
      '<path d="M35 84 C47 65 63 45 84 24" fill="none" stroke="#f59e0b" stroke-width="2.6" stroke-linecap="round"/>' +
    '</svg>';

  var ico = document.querySelector('link[rel*="icon"]') || document.createElement('link');
  ico.rel = 'icon'; ico.href = 'data:image/svg+xml,' + encodeURIComponent(SVG);
  if (!ico.parentNode) document.head.appendChild(ico);

  var hdr = document.querySelector('header');
  if (hdr) {
    hdr.style.cssText = 'display:flex;align-items:center;justify-content:space-between;gap:8px;padding:9px 14px;background:#0b0e14;border-bottom:1px solid rgba(245,158,11,0.25);position:sticky;top:0;z-index:50;';
    var left = hdr.querySelector('a:first-child, div:first-child');
    if (left) left.innerHTML = '<div style="display:flex;align-items:center;gap:9px;">' + SVG + '<div style="line-height:1.2;"><div style="font-weight:800;font-size:14px;color:#fff;white-space:nowrap;">HUMAN-MADE <span style="color:#f59e0b;">AUDIO</span></div><div style="font-size:10px;color:#9ca3af;white-space:nowrap;">Криптографический реестр авторского права</div></div></div>';
    var btn = hdr.querySelector('button, a:last-child');
    if (btn && btn !== left) { btn.style.cssText = 'background:#f59e0b;color:#0b0e14;font-weight:700;font-size:12px;padding:8px 11px;border-radius:8px;border:none;white-space:nowrap;flex-shrink:0;text-decoration:none;'; btn.textContent = 'Зафиксировать'; }
  }

  // 1. Заменяем "напевку" на "начитку" по всей странице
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

  // 2. Показываем все 4 обложки карточек примеров и убираем наклейки-печати
  document.querySelectorAll('div').forEach(function (c) {
    var t = c.innerText || '';
    if (c.children.length >= 2 && /Neon Horizon|Silence|Beatsmith Pro|North Wind/i.test(t) && t.length < 280) {
      var imgs = c.querySelectorAll('img');
      if (imgs[0]) {
        imgs[0].style.display = 'block';
        if (imgs[0].parentElement) imgs[0].parentElement.style.display = 'block';
      }
      for (var i = 1; i < imgs.length; i++) imgs[i].style.display = 'none';
    }
  });

  // 3. Скрываем две лишние синие картинки (под зоной загрузки и над Шагом 2)
  document.querySelectorAll('img').forEach(function (im) {
    var box = im.closest('div');
    var p = box ? box.parentElement : null;
    var fullTxt = ((p ? p.innerText : '') + ' ' + (box ? box.innerText : '')).trim();
    var isExample = /Neon Horizon|Silence|Beatsmith Pro|North Wind/i.test(fullTxt);
    var isZkDiagram = /не можем украсть ваш трек|Zero-Knowledge/i.test(fullTxt);
    if (!isExample && !isZkDiagram && box && box.innerText.trim() === '' && !box.querySelector('input,button')) {
      im.style.display = 'none';
      box.style.display = 'none';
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
  var inp = document.querySelector('input[type="file"]');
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

  // 6. Памятка под Шагом 2 (про 1-2 часа подтверждения блока в сети Bitcoin и хранение 2 файлов)
  var step2Btn = null;
  document.querySelectorAll('button').forEach(function (b) {
    if (b.textContent && b.textContent.indexOf('Зафиксировать в блокчейне') > -1) step2Btn = b;
  });
  if (step2Btn && !document.getElementById('hma-btc-note')) {
    var step2Card = step2Btn.closest('div');
    var note = document.createElement('div');
    note.id = 'hma-btc-note';
    note.style.cssText = 'margin-top:14px;padding:11px 13px;border-radius:9px;background:rgba(59,130,246,0.1);border:1px solid rgba(59,130,246,0.35);color:#dbeafe;font-size:12px;line-height:1.5;text-align:left;';
    note.innerHTML =
      '<b style="color:#93c5fd;">⏳ Важно при проверке на OpenTimestamps.org:</b><br>' +
      '• Квитанция <code>.ots</code> скачивается мгновенно, но запись хэша в блок <b>Bitcoin занимает 1–2 часа</b>.<br>' +
      '• Если проверить квитанцию сразу, сайт покажет статус ожидания (<i>Pending attestation</i>) — это нормально, просто проверьте её повторно через 1–2 часа.<br>' +
      '• Обязательно сохраните <b>два файла вместе</b> (ваш исходник без изменений + файл <code>.ots</code>).';
    if (step2Card) step2Card.appendChild(note);
  }

  // 7. Проверка файла + фиксация в блокчейне + разблокировка кнопки печати сертификата А4
  var work = null;
  if (inp) {
    inp.addEventListener('change', function (e) {
      var f = e.target.files && e.target.files[0];
      if (!f) return;
      var r = new FileReader();
      r.onload = async function (ev) {
        var u = new Uint8Array(ev.target.result);
        var h4 = Array.from(u.slice(0, 4)).map(function (b) { return b.toString(16).padStart(2, '0'); }).join('');
        var asc = String.fromCharCode.apply(null, Array.from(u.slice(0, 12)));
        var ok = h4.slice(0, 6) === 'ffd8ff' || h4 === '89504e47' || h4 === '664c6143' || h4 === '4d546864' || h4 === '504b0304' || (asc.slice(0, 4) === 'RIFF' && (asc.slice(8, 12) === 'WAVE' || asc.slice(8, 12) === 'WEBP'));
        if (!ok) {
          e.stopImmediatePropagation(); inp.value = ''; work = null;
          if (printCertBtn) printCertBtn.style.display = 'none';
          alert('Отклонено: загрузите фото рукописи (JPG/PNG), студийный WAV/FLAC/MIDI или ZIP-архив с проектом DAW.');
          return;
        }
        var dig = await crypto.subtle.digest('SHA-256', ev.target.result);
        var hex = Array.from(new Uint8Array(dig)).map(function (b) { return b.toString(16).padStart(2, '0'); }).join('');
        work = { name: f.name, hex: hex, date: new Date().toISOString().replace('T', ' ').slice(0, 19) + ' UTC' };
      };
      r.readAsArrayBuffer(f);
    }, true);
  }

  if (step2Btn) {
    step2Btn.addEventListener('click', async function (e) {
      e.preventDefault(); e.stopImmediatePropagation();
      if (!work) { alert('Сначала выберите и проверьте подтверждающий файл на Шаге 1.'); return; }
      var bytes = new Uint8Array(work.hex.length / 2);
      for (var i = 0; i < work.hex.length; i += 2) bytes[i / 2] = parseInt(work.hex.substr(i, 2), 16);
      step2Btn.disabled = true;
      try {
        var res = await fetch(GW, { method: 'POST', headers: { 'Content-Type': 'application/octet-stream' }, body: bytes });
        var blob = new Blob([await res.arrayBuffer()], { type: 'application/octet-stream' });
        var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = work.name + '.ots'; a.click();

        if (printCertBtn) {
          printCertBtn.style.display = 'block';
          printCertBtn.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
        alert('✅ Зафиксировано в блокчейне! Квитанция ' + work.name + '.ots скачана, а кнопка печати сертификата А4 разблокирована.');
      } catch (err) { alert('Ошибка шлюза. Отправьте файл в бот ' + BOT); }
      step2Btn.disabled = false;
    }, true);
  }

  var ft = document.querySelector('footer');
  if (ft) ft.innerHTML = '© 2026 Human-Made Audio · Криптографический реестр авторского права<br><br>Открытый бета-запуск · Бот в Telegram: <a href="' + LINK + '" target="_blank" style="color:#f59e0b;font-weight:700;text-decoration:none;">' + BOT + '</a>';
})();
