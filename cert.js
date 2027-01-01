(function () {
  var GW = 'https://' + 'hma-ots-radmuzin.msk1.amvera.tech/digest';
  var BOT = '@humanmade_supportbot';
  var LINK = 'https://' + 't.me/' + 'humanmade_supportbot';
  var SVG = '<svg viewBox="0 0 120 120" width="36" height="36" xmlns="http://www.w3.org/2000/svg" style="flex-shrink:0;border-radius:50%;"><circle cx="60" cy="60" r="57" fill="#0b0e14" stroke="#f59e0b" stroke-width="4"/><path d="M60 18 L94 31 V58 C94 80 78 96 60 104 C42 96 26 80 26 58 V31 Z" fill="#111827" stroke="#f59e0b" stroke-width="5"/><path d="M38 60 H45 L50 48 L56 72 L62 42 L68 74 L73 52 L78 60 H83" fill="none" stroke="#fbbf24" stroke-width="3.5" stroke-linecap="round"/><path d="M75 32 C64 38 54 50 48 70 L46 77 L53 74 C67 67 75 53 78 36 Z" fill="#f59e0b"/></svg>';

  var ico = document.querySelector('link[rel*="icon"]') || document.createElement('link');
  ico.rel = 'icon'; ico.href = 'data:image/svg+xml,' + encodeURIComponent(SVG);
  if (!ico.parentNode) document.head.appendChild(ico);

  var hdr = document.querySelector('header');
  if (hdr) {
    hdr.style.cssText = 'display:flex;align-items:center;justify-content:space-between;gap:8px;padding:10px 14px;background:#0b0e14;border-bottom:1px solid rgba(245,158,11,0.25);position:sticky;top:0;z-index:50;';
    var left = hdr.querySelector('a:first-child, div:first-child');
    if (left) left.innerHTML = '<div style="display:flex;align-items:center;gap:8px;">' + SVG + '<div style="line-height:1.2;"><div style="font-weight:800;font-size:14px;color:#fff;white-space:nowrap;">HUMAN-MADE <span style="color:#f59e0b;">AUDIO</span></div><div style="font-size:10px;color:#9ca3af;white-space:nowrap;">Криптографический реестр авторского права</div></div></div>';
    var btn = hdr.querySelector('button, a:last-child');
    if (btn && btn !== left) { btn.style.cssText = 'background:#f59e0b;color:#0b0e14;font-weight:700;font-size:12px;padding:8px 11px;border-radius:8px;border:none;white-space:nowrap;flex-shrink:0;text-decoration:none;'; btn.textContent = 'Зафиксировать'; }
  }

  // 1. Возвращаем все 4 обложки карточек примеров (включая Beatsmith Pro — Midnight) и убираем наклейки-печати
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

  // 2. Убираем только две синие иллюстрации-заглушки (не трогая карточки примеров и схему Zero-Knowledge)
  document.querySelectorAll('img').forEach(function (im) {
    var box = im.closest('div');
    var p = box ? box.parentElement : null;
    var fullTxt = (p ? p.innerText : '') + ' ' + (box ? box.innerText : '');
    var isExample = /Neon Horizon|Silence|Beatsmith Pro|North Wind/i.test(fullTxt);
    var isZkDiagram = /не можем украсть ваш трек|Zero-Knowledge/i.test(fullTxt);
    if (!isExample && !isZkDiagram) {
      var s = (im.getAttribute('src') || '').toLowerCase();
      var a = (im.getAttribute('alt') || '').toLowerCase();
      if (s.indexOf('midnight') > -1 || s.indexOf('mockup') > -1 || s.indexOf('preview') > -1 || s.indexOf('demo') > -1 || s.indexOf('upload') > -1 || s.indexOf('card') > -1 || a.indexOf('midnight') > -1 || a.indexOf('verified') > -1 || a.indexOf('загруз') > -1) {
        im.style.display = 'none';
        if (box && !box.querySelector('input,button') && box.innerText.trim().length < 40) box.style.display = 'none';
      }
    }
  });

  // 3. Памятка перед фиксацией (с объяснением про 1-2 часа подтверждения блока в сети Bitcoin)
  var inp = document.querySelector('input[type="file"]');
  if (inp && !document.getElementById('hma-memo')) {
    var m = document.createElement('div');
    m.id = 'hma-memo';
    m.style.cssText = 'margin:12px 0;padding:13px;border-radius:10px;background:rgba(245,158,11,0.1);border:1px solid rgba(245,158,11,0.4);color:#e5e7eb;font-size:12.5px;line-height:1.55;text-align:left;';
    m.innerHTML =
      '<b style="color:#fbbf24;">📌 Памятка перед фиксацией в блокчейне Bitcoin:</b><br>' +
      '• <b>0 байт на сервер:</b> хэш SHA-256 считается локально в вашем браузере.<br>' +
      '• <b>Принимаются:</b> фото рукописей (JPG/PNG), студийные WAV/FLAC/MIDI и ZIP с проектами DAW (.flp, .als, .rpp).<br>' +
      '• <b>Время записи в блокчейн (1–2 часа):</b> квитанция <code>.ots</code> выдаётся мгновенно, но само включение в блок Bitcoin занимает <b>от 1 до 2 часов</b>. Если сразу проверить файл на <code>opentimestamps.org</code>, он покажет статус ожидания (<i>Pending</i>) — это нормально, просто проверьте его повторно через пару часов.<br>' +
      '• <b>Сохраните оба файла:</b> держите квитанцию <code>.ots</code> вместе с исходным файлом без изменений.';
    var dz = inp.closest('div');
    if (dz && dz.parentNode) dz.parentNode.insertBefore(m, dz);
  }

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
          alert('Отклонено: загрузите фото рукописи (JPG/PNG), студийный WAV/FLAC/MIDI или ZIP-архив с проектом DAW.');
          return;
        }
        var dig = await crypto.subtle.digest('SHA-256', ev.target.result);
        var hex = Array.from(new Uint8Array(dig)).map(function (b) { return b.toString(16).padStart(2, '0'); }).join('');
        work = { name: f.name, hex: hex };
      };
      r.readAsArrayBuffer(f);
    }, true);
  }

  document.querySelectorAll('button').forEach(function (b) {
    if (b.textContent && b.textContent.indexOf('Зафиксировать в блокчейне') > -1) {
      b.addEventListener('click', async function (e) {
        e.preventDefault(); e.stopImmediatePropagation();
        if (!work) { alert('Сначала выберите подтверждающий файл на Шаге 1.'); return; }
        var bytes = new Uint8Array(work.hex.length / 2);
        for (var i = 0; i < work.hex.length; i += 2) bytes[i / 2] = parseInt(work.hex.substr(i, 2), 16);
        b.disabled = true;
        try {
          var res = await fetch(GW, { method: 'POST', headers: { 'Content-Type': 'application/octet-stream' }, body: bytes });
          var blob = new Blob([await res.arrayBuffer()], { type: 'application/octet-stream' });
          var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = work.name + '.ots'; a.click();
          alert('✅ Готово! Квитанция ' + work.name + '.ots скачана. Включение в блок Bitcoin займёт 1–2 часа. SHA-256: ' + work.hex);
        } catch (err) { alert('Ошибка шлюза. Отправьте файл в бот ' + BOT); }
        b.disabled = false;
      }, true);
    }
  });

  var ft = document.querySelector('footer');
  if (ft) ft.innerHTML = '© 2026 Human-Made Audio · Криптографический реестр авторского права<br><br>Открытый бета-запуск · Бот в Telegram: <a href="' + LINK + '" target="_blank" style="color:#f59e0b;font-weight:700;text-decoration:none;">' + BOT + '</a>';
})();
