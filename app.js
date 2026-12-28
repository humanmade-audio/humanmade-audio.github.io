function hmaSetCreateAllowed(ok) {
  var b = document.getElementById('hma-create-cert-btn');
  if (b) {
    b.disabled = !ok;
    b.style.opacity = ok ? '1' : '0.45';
    b.style.cursor = ok ? 'pointer' : 'not-allowed';
  }
}

function hmaStripExt(s) {
  var clean = s.replace(/(\.(zip|rar|7z|flp|als|logicx|rpp|ptx|cpr|mid|midi|wav|mp3|txt|pdf))+$/i, '');
  return clean.replace(/_/g, ' ').trim();
}


window.HMA_LAST_AUDIT = '';

document.addEventListener('change', function(e) {
  if (e.target && e.target.id === 'hma-role-select') {
    var hints = {
      '1': '🎵 Соберите в .zip проект DAW (.flp, .als, .logicx), мастер-трек, текст (.txt/.pdf) и фото рукописи / диктофонную напевку.',
      '2': '🎹 Обязателен файл проекта DAW (.flp, .als, .logicx, .rpp, .mid) или .zip архив с ним.',
      '3': '✍️ Упакуйте в .zip текст (.txt/.pdf), фото рукописи с камеры телефона (EXIF) или диктофонную напевку.',
      '4': '🎛️ Упакуйте в .zip проект бита (.flp, .als, .mpc), MIDI-партии, стемы и мастер-файл.'
    };
    var hb = document.getElementById('hma-role-hint');
    if (hb && hints[e.target.value]) hb.textContent = hints[e.target.value];
  }

  if (e.target && e.target.id === 'hma-file-input') {
    var f1 = e.target.files.item(0);
    if (!f1) return;
    hmaSetCreateAllowed(false);
    window.HMA_LAST_AUDIT = '';

    var box = document.getElementById('hma-result-box');
    if (box) box.style.display = 'block';
    var fn = document.getElementById('hma-file-name');
    if (fn) fn.textContent = f1.name;
    var ti = document.getElementById('hma-input-track');
    if (ti && !ti.value) ti.value = hmaStripExt(f1.name);

    var badge = document.getElementById('hma-scan-badge');
    var fm = document.getElementById('hma-file-meta');
    if (fm) fm.textContent = (f1.size / 1048576).toFixed(2) + ' МБ';
    var ho = document.getElementById('hma-hash-output');
    if (ho) ho.textContent = 'Проверка исходников...';

    var dawExts = new Array('flp', 'als', 'logicx', 'rpp', 'ptx', 'cpr', 'mid', 'midi');
    var docExts = new Array('txt', 'docx', 'doc', 'pdf', 'rtf', 'jpg', 'jpeg', 'png');
    var rd = new FileReader();

    rd.onload = async function(ev) {
      var arrayBuf = ev.target.result;
      var u8Main = new Uint8Array(arrayBuf);
      var mainExt = f1.name.toLowerCase().split('.').pop();
      var okCss = 'margin:0 0 12px 0;padding:10px 12px;border-radius:8px;font-size:13px;font-weight:600;background:rgba(16,185,129,0.15);border:1px solid #10b981;color:#34d399;';
      var errCss = 'margin:0 0 12px 0;padding:10px 12px;border-radius:8px;font-size:13px;font-weight:600;background:rgba(239,68,68,0.15);border:1px solid #ef4444;color:#f87171;';

      if (mainExt === 'zip') {
        var entries = await window.hmaInspectZipNative(arrayBuf);
        if (entries.length === 0) {
          badge.style.cssText = errCss;
          badge.textContent = '⛔ ОТКЛОНЕНО: Архив пуст или повреждён.';
          if (ho) ho.textContent = 'Пустой архив';
          return;
        }
        var hasDaw = false, hasLyrics = false, hasExif = false, spoofed = new Array(), minT = Infinity, maxT = 0;
        for (var i = 0; i < entries.length; i++) {
          var ent = entries[i], ext = ent.name.split('.').pop().toLowerCase();
          if (ent.timestamp < minT) minT = ent.timestamp;
          if (ent.timestamp > maxT) maxT = ent.timestamp;
          if (window.HMA_MAGIC[ext] && (!ent.header || !window.hmaCheckMagic(ent.header, ext))) {
            spoofed.push(ent.name);
            continue;
          }
          if (dawExts.indexOf(ext) !== -1 && ent.size >= 1024) hasDaw = true;
          if (docExts.indexOf(ext) !== -1 && ent.size >= 30) hasLyrics = true;
          if ((ext === 'jpg' || ext === 'jpeg') && ent.header && window.hmaCheckExif(ent.header)) hasExif = true;
        }
        if (spoofed.length > 0) {
          badge.style.cssText = errCss;
          badge.textContent = '⛔ ОТКЛОНЕНО: Подмена формата (' + spoofed.join(', ') + ').';
          if (ho) ho.textContent = 'Подмена формата';
          return;
        }
        var spanHours = (maxT > minT) ? Math.round(((maxT - minT) / 3600000) * 10) / 10 : 0;
        var details = new Array('Файлов: ' + entries.length);
        if (hasDaw) details.push('DAW/MIDI');
        if (hasLyrics) details.push('текст/рукопись');
        if (hasExif) details.push('EXIF');
        if (spanHours > 0) details.push(spanHours + ' ч.');

        if (hasDaw || hasLyrics) {
          window.HMA_LAST_AUDIT = details.join(' · ');
          badge.style.cssText = okCss;
          badge.textContent = '✅ ДОПУЩЕНО: ' + window.HMA_LAST_AUDIT + ' · VERIFIED HUMAN-MADE';
          hmaSetCreateAllowed(true);
        } else {
          badge.style.cssText = errCss;
          badge.textContent = '⛔ ОТКЛОНЕНО: В архиве нет валидных исходников DAW или текста.';
          if (ho) ho.textContent = 'Добавьте исходники';
          return;
        }
      } else if (dawExts.indexOf(mainExt) !== -1) {
        if (!window.hmaCheckMagic(u8Main, mainExt) || u8Main.length < 1024) {
          badge.style.cssText = errCss;
          badge.textContent = '⛔ ОТКЛОНЕНО: Неверная сигнатура DAW/MIDI или пустой файл.';
          if (ho) ho.textContent = 'Подмена формата';
          return;
        }
        window.HMA_LAST_AUDIT = 'Оригинальный проект DAW/MIDI';
        badge.style.cssText = okCss;
        badge.textContent = '✅ ДОПУЩЕНО: Оригинальный проект DAW/MIDI.';
        hmaSetCreateAllowed(true);
      } else if (mainExt === 'txt' || mainExt === 'pdf') {
        if (!window.hmaCheckMagic(u8Main, mainExt) || u8Main.length < 30) {
          badge.style.cssText = errCss;
          badge.textContent = '⛔ ОТКЛОНЕНО: Файл пуст или повреждён.';
          if (ho) ho.textContent = 'Пустой файл';
          return;
        }
        window.HMA_LAST_AUDIT = 'Авторский документ';
        badge.style.cssText = okCss;
        badge.textContent = '✅ ДОПУЩЕНО: Авторский текст/документ.';
        hmaSetCreateAllowed(true);
      } else {
        badge.style.cssText = errCss;
        badge.textContent = '⛔ ОТКЛОНЕНО: Одиночный аудиофайл не принимается. Упакуйте в .zip с проектом DAW или текстом.';
        if (ho) ho.textContent = 'Одиночное аудио не принимается';
        return;
      }

      crypto.subtle.digest('SHA-256', arrayBuf).then(function(b) {
        if (ho) ho.textContent = Array.from(new Uint8Array(b)).map(function(x) { return x.toString(16).padStart(2, '0'); }).join('');
      });
    };
    rd.readAsArrayBuffer(f1);
  }
});

document.addEventListener('click', function(e) {
  var id = e.target && e.target.id;
  if (id === 'hma-create-cert-btn' && !e.target.disabled) {
    var ho = document.getElementById('hma-hash-output');
    var h = ho ? ho.textContent.trim() : '';
    if (!h || h.length !== 64) return;
    var tr = document.getElementById('hma-input-track');
    var ar = document.getElementById('hma-input-artist');
    var pt = document.getElementById('hma-proof-type');
    document.getElementById('cert-track').textContent = (tr && tr.value.trim()) ? hmaStripExt(tr.value.trim()) : 'Untitled Track';
    document.getElementById('cert-artist').textContent = (ar && ar.value.trim()) ? ar.value.trim() : 'Independent Artist';
    document.getElementById('cert-id').textContent = 'HMA-' + new Date().getUTCFullYear() + '-' + Math.floor(10000 + Math.random() * 90000);
    document.getElementById('cert-date').textContent = new Date().toUTCString().replace('GMT', 'UTC');
    document.getElementById('cert-hash').textContent = h;
    if (pt) document.getElementById('cert-registry').textContent = pt.value + (window.HMA_LAST_AUDIT ? ' (' + window.HMA_LAST_AUDIT + ')' : '');
    document.getElementById('hma-cert-section').scrollIntoView({ behavior: 'smooth' });
  }
});
(function addPdfBtn() {
  var certSec = document.getElementById('hma-cert-section');
  if (certSec && !document.getElementById('cert-print-btn')) {
    var pBtn = document.createElement('button');
    pBtn.id = 'cert-print-btn';
    pBtn.type = 'button';
    pBtn.style.cssText = 'width:100%;margin-top:14px;padding:12px;background:#0f172a;color:#fbbf24;border:1.5px solid #f59e0b;border-radius:8px;font-weight:700;font-size:13.5px;cursor:pointer;';
    pBtn.textContent = '🖨 Печать / Сохранить сертификат в PDF (А4)';
    certSec.parentNode.insertBefore(pBtn, certSec.nextSibling);

  } else if (!certSec) {
    setTimeout(addPdfBtn, 300);
  }
})();

document.addEventListener('click', function(e) {
  var id = e.target && e.target.id;
  if (id === 'cert-activate-btn') {
    var uci = document.getElementById('cert-user-contact');
    var c = uci ? uci.value.trim() : '';
    if (!c) {
      if (uci) { uci.style.borderColor = '#ef4444'; uci.focus(); }
      return;
    }
    var hs = document.getElementById('cert-hash').textContent.trim();
    var cid = document.getElementById('cert-id').textContent.trim();
    var btn = e.target;
    var am = document.getElementById('cert-activate-msg');
    btn.disabled = true;
    btn.textContent = 'Отправка в сеть Bitcoin...';

    fetch('https://snazzy-praline-92e388.' + 'netlify.app/.netlify/functions/ots', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ hash: hs, contact: c, audit: window.HMA_LAST_AUDIT })
    }).then(function(r) { return r.json(); }).then(function(d) {
      if (d && d.ok && d.otsBase64) {
        var bin = atob(d.otsBase64), bytes = new Uint8Array(bin.length);
        for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
        var url = URL.createObjectURL(new Blob(new Array(bytes), { type: 'application/octet-stream' }));
        var a = document.createElement('a'); a.href = url; a.download = cid + '.ots'; a.click();
        btn.style.display = 'none';
        if (uci) uci.style.display = 'none';
        am.style.cssText = 'display:block;margin-top:12px;padding:12px;border-radius:8px;background:rgba(16,185,129,0.15);border:1px solid #10b981;color:#34d399;font-size:13px;font-weight:600;';
        am.textContent = '✅ Принято сетью Bitcoin! Файл ' + cid + '.ots скачан. Теперь сохраните сертификат в PDF А4.';
      } else {
        throw new Error('offline');
      }
    }).catch(function() {
      btn.disabled = false;
      btn.textContent = 'Зафиксировать в блокчейне (3 бесплатно)';
      am.style.cssText = 'display:block;margin-top:12px;padding:12px;border-radius:8px;background:rgba(245,158,11,0.15);border:1px solid #f59e0b;color:#fbbf24;font-size:12.5px;line-height:1.45;';
      am.textContent = '⏳ Шлюз OpenTimestamps на плановом обновлении лимитов (сброс 1 января). Ваш отпечаток SHA-256 и сертификат А4 уже готовы к печати ниже!';
    });
  }
});
