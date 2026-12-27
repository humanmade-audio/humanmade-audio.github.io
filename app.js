(function() {
  function paintDarkBlue() {
    var st = document.createElement('style');
    st.textContent =
      'html, body, #allrecords, .t-records, .t-rec, .t-cover, .t-cover__carrier, .t-cover__filter {' +
        'background-color: #090d16 !important;' +
        'background-image: none !important;' +
      '}' +
      '.t-title, .t-name, .t-heading { color: #f8fafc !important; }' +
      '.t-descr, .t-text { color: #94a3b8 !important; }';
    document.head.appendChild(st);

    var all = document.querySelectorAll('section, div, header, footer');
    for (var i = 0; i < all.length; i++) {
      var el = all[i];
      if (el.tagName === 'BUTTON' || el.tagName === 'A' || el.id === 'cert-badge' || el.id === 'cert-activate-msg') continue;
      var bg = window.getComputedStyle(el).backgroundColor;
      var m = bg.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
      if (m) {
        var r = +m[1], g = +m[2], b = +m[3];
        if (g > r + 8 && g >= b && g < 140) {
          el.style.setProperty('background-color', '#0f172a', 'important');
          el.style.setProperty('background-image', 'none', 'important');
          el.style.setProperty('border-color', '#1e293b', 'important');
        }
      }
      var bgImg = window.getComputedStyle(el).backgroundImage;
      if (bgImg && bgImg !== 'none' && el.offsetHeight > 120) {
        el.style.setProperty('background-image', 'none', 'important');
        el.style.setProperty('background-color', '#090d16', 'important');
      }
    }
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', paintDarkBlue);
  } else {
    paintDarkBlue();
  }
  setTimeout(paintDarkBlue, 600);
})();


(function() {
  var ar = document.getElementById('hma-input-artist');
  if (ar) ar.placeholder = 'Автор / соавторы (Музыка: ..., Слова: ...)';
  var uci = document.getElementById('cert-user-contact');
  if (uci && uci.parentElement && uci.parentElement.previousElementSibling) {
    uci.parentElement.previousElementSibling.textContent = 'Укажите Email или Telegram для учёта бесплатного лимита — вы сразу получите крипто-файл .ots и печатный сертификат А4. Первые 3 трека — бесплатно.';
  }
  var vdz = document.getElementById('verify-dropzone');
  if (vdz && !document.getElementById('ots-ext-link')) {
    var box = document.createElement('div');
    box.id = 'ots-ext-link';
    box.style.cssText = 'margin-top:14px;text-align:center;font-size:13px;color:#94a3b8;';
    var a = document.createElement('a');
    a.href = 'https://opentimestamps.org';
    a.target = '_blank';
    a.style.cssText = 'color:#60a5fa;text-decoration:underline;';
    a.textContent = 'Проверить квитанцию .ots и номер блока Bitcoin на OpenTimestamps.org ↗';
    box.appendChild(a);
    vdz.parentElement.appendChild(box);
  }
})();

document.addEventListener('click', function(e) {
  var id = e.target && e.target.id;
  if (id === 'hma-dropzone' || id === 'hma-select-btn') {
    var f = document.getElementById('hma-file-input'); if (f) f.click();
  }
  if (id === 'hma-copy-btn') {
    var ho = document.getElementById('hma-hash-output');
    if (ho) { navigator.clipboard.writeText(ho.textContent.trim()); e.target.textContent = 'Скопировано!'; }
  }
  if (id === 'hma-create-cert-btn') {
    var ho = document.getElementById('hma-hash-output');
    var h = ho ? ho.textContent.trim() : ''; if (!h || h.length !== 64) return;
    var tr = document.getElementById('hma-input-track'), ar = document.getElementById('hma-input-artist');
    document.getElementById('cert-track').textContent = (tr && tr.value.trim()) ? tr.value.trim() : 'Untitled Track';
    document.getElementById('cert-artist').textContent = (ar && ar.value.trim()) ? ar.value.trim() : 'Independent Artist';
    document.getElementById('cert-id').textContent = 'HMA-' + new Date().getUTCFullYear() + '-' + Math.floor(10000 + Math.random() * 90000);
    document.getElementById('cert-date').textContent = new Date().toUTCString().replace('GMT', 'UTC');
    document.getElementById('cert-hash').textContent = h;
    document.getElementById('hma-cert-section').scrollIntoView({ behavior: 'smooth' });
  }
  if (id === 'verify-dropzone' || id === 'verify-file-btn') {
    var f2 = document.getElementById('verify-file-input'); if (f2) f2.click();
  }
  if (id === 'verify-hash-btn') {
    var hashEl = document.getElementById('cert-hash'), statusEl = document.getElementById('verify-status');
    var v = document.getElementById('verify-hash-input').value.toLowerCase().trim();
    if (!v || !hashEl || !statusEl) return;
    var ok = (v === hashEl.textContent.toLowerCase().trim());
    statusEl.style.display = 'block';
    statusEl.style.background = ok ? 'rgba(16,185,129,0.15)' : 'rgba(239,68,68,0.15)';
    statusEl.style.border = ok ? '1px solid #10b981' : '1px solid #ef4444';
    statusEl.style.color = ok ? '#34d399' : '#f87171';
    statusEl.textContent = ok ? '✅ СОВПАДЕНИЕ ПОДТВЕРЖДЕНО!' : '❌ НЕ СОВПАДАЕТ.';
  }
  if (id === 'cert-activate-btn') {
    var uci = document.getElementById('cert-user-contact');
    var c = uci ? uci.value.trim() : ''; if (!c) { if (uci) uci.focus(); return; }
    var hs = document.getElementById('cert-hash').textContent.trim(), cid = document.getElementById('cert-id').textContent.trim();
    var btn = e.target, am = document.getElementById('cert-activate-msg');
    btn.disabled = true; btn.textContent = 'Запись в Bitcoin...';
    fetch('https://snazzy-praline-92e388.' + 'netlify.app/.netlify/functions/ots', {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ hash: hs, contact: c })
    }).then(function(r) { return r.json(); }).then(function(d) {
      if (d && d.ok && d.otsBase64) {
        var bin = atob(d.otsBase64), bytes = new Uint8Array(bin.length);
        for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
        var url = URL.createObjectURL(new Blob([bytes], { type: 'application/octet-stream' }));
        var a = document.createElement('a'); a.href = url; a.download = cid + '.ots'; a.click();
        btn.style.display = 'none'; if (uci) uci.style.display = 'none';
        am.style.cssText = 'display:block;text-align:left;background:rgba(16,185,129,0.12);border:1px solid #10b981;border-radius:10px;padding:16px;color:#e5e7eb;line-height:1.5;margin-top:14px;';
        am.innerHTML =
          '<div style="color:#34d399;font-weight:700;font-size:15px;margin-bottom:8px;">✅ Отпечаток принят сетью Bitcoin! Файл ' + cid + '.ots скачан.</div>' +
          '<div style="font-size:13px;color:#d1d5db;margin-bottom:6px;">1. Сохраните файл .ots в одну папку с оригиналом трека (не изменяйте трек).</div>' +
          '<div style="font-size:13px;color:#d1d5db;margin-bottom:6px;">2. Запись в блокчейн Bitcoin завершится автоматически через 1–2 часа.</div>' +
          '<div style="font-size:13px;color:#d1d5db;margin-bottom:12px;">3. Проверить квитанцию можно на сайте OpenTimestamps.org.</div>' +
          '<div style="display:flex;flex-wrap:wrap;gap:10px;">' +
            '<a href="' + url + '" download="' + cid + '.ots" style="background:#10b981;color:#052e16;font-weight:700;font-size:13px;padding:9px 14px;border-radius:6px;text-decoration:none;">⬇ Скачать ' + cid + '.ots</a>' +
            '<button id="cert-print-btn" type="button" style="background:#fff;color:#0f172a;border:none;padding:9px 14px;border-radius:6px;font-weight:700;font-size:13px;cursor:pointer;">🖨 Распечатать / PDF сертификат</button>' +
          '</div>';
      } else { btn.disabled = false; btn.textContent = 'Зафиксировать в блокчейне (3 бесплатно)'; }
    });
  }
});

document.addEventListener('change', function(e) {
  if (e.target && e.target.id === 'hma-file-input') {
    var f1 = e.target.files[0]; if (!f1) return;
    document.getElementById('hma-result-box').style.display = 'block';
    document.getElementById('hma-file-name').textContent = f1.name;
    var ti = document.getElementById('hma-input-track');
    if (ti && !ti.value) ti.value = f1.name.replace(/\.[^/.]+$/, '');
    var rd = new FileReader();
    rd.onload = function(ev) {
      crypto.subtle.digest('SHA-256', ev.target.result).then(function(b) {
        var hex = Array.from(new Uint8Array(b)).map(function(x) { return x.toString(16).padStart(2, '0'); }).join('');
        document.getElementById('hma-file-meta').textContent = (f1.size / 1048576).toFixed(2) + ' МБ';
        document.getElementById('hma-hash-output').textContent = hex;
      });
    };
    rd.readAsArrayBuffer(f1);
  }
  if (e.target && e.target.id === 'verify-file-input') {
    var f2 = e.target.files[0];
    var hashEl = document.getElementById('cert-hash');
    var statusEl = document.getElementById('verify-status');
    if (!f2 || !hashEl || !statusEl) return;
    statusEl.style.display = 'block';
    statusEl.style.background = '#1f2937';
    statusEl.style.color = '#e5e7eb';
    statusEl.textContent = 'Проверяем ' + f2.name + '...';
    var rd2 = new FileReader();
    rd2.onload = function(ev) {
      crypto.subtle.digest('SHA-256', ev.target.result).then(function(buf) {
        var hex = Array.from(new Uint8Array(buf)).map(function(b) { return b.toString(16).padStart(2, '0'); }).join('');
        var ok = (hex === hashEl.textContent.toLowerCase().trim());
        statusEl.style.background = ok ? 'rgba(16,185,129,0.15)' : 'rgba(239,68,68,0.15)';
        statusEl.style.border = ok ? '1px solid #10b981' : '1px solid #ef4444';
        statusEl.style.color = ok ? '#34d399' : '#f87171';
        statusEl.textContent = ok ? '✅ СОВПАДЕНИЕ ПОДТВЕРЖДЕНО! Файл «' + f2.name + '» соответствует сертификату.' : '❌ НЕ СОВПАДАЕТ.';
      });
    };
    rd2.readAsArrayBuffer(f2);
  }
});
