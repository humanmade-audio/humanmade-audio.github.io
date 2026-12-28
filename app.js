(function addProofSelect() {
  var btn = document.getElementById('hma-create-cert-btn');
  if (btn && !document.getElementById('hma-proof-type')) {
    var sel = document.createElement('select');
    sel.id = 'hma-proof-type';
    sel.style.cssText = 'width:100%;margin:0 0 12px 0;padding:12px 14px;background:#0f172a;color:#f8fafc;border:1px solid #334155;border-radius:8px;font-size:14px;cursor:pointer;';
    ['Verified Human-Made: DAW + Стем-архив (.zip)', 'Verified Lyrics: Текст + черновики / напевка', 'Standard Audio: Готовый мастер-трек'].forEach(function(t) {
      var o = document.createElement('option'); o.value = t; o.textContent = t; sel.appendChild(o);
    });
    btn.parentNode.insertBefore(sel, btn);
    var ar = document.getElementById('hma-input-artist');
    if (ar) ar.placeholder = 'Автор / соавторы (Музыка: ..., Слова: ...)';
  } else if (!btn) {
    setTimeout(addProofSelect, 300);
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
    var tr = document.getElementById('hma-input-track'), ar = document.getElementById('hma-input-artist'), pt = document.getElementById('hma-proof-type');
    document.getElementById('cert-track').textContent = (tr && tr.value.trim()) ? tr.value.trim() : 'Untitled Track';
    document.getElementById('cert-artist').textContent = (ar && ar.value.trim()) ? ar.value.trim() : 'Independent Artist';
    document.getElementById('cert-id').textContent = 'HMA-' + new Date().getUTCFullYear() + '-' + Math.floor(10000 + Math.random() * 90000);
    document.getElementById('cert-date').textContent = new Date().toUTCString().replace('GMT', 'UTC');
    document.getElementById('cert-hash').textContent = h;
    if (pt) document.getElementById('cert-registry').textContent = 'Черновик · ' + pt.value;
    document.getElementById('hma-cert-section').scrollIntoView({ behavior: 'smooth' });
  }
  if (id === 'verify-dropzone' || id === 'verify-file-btn') {
    var f2 = document.getElementById('verify-file-input'); if (f2) f2.click();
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
        am.innerHTML = '<div style="color:#34d399;font-weight:700;margin-bottom:8px;">✅ Принято сетью Bitcoin! Файл ' + cid + '.ots скачан.</div>' +
          '<div style="font-size:13px;margin-bottom:10px;">1. Сохраните .ots в папку с оригиналом. 2. Блок закроется за 1–2 часа. 3. Проверка: OpenTimestamps.org.</div>' +
          '<a href="' + url + '" download="' + cid + '.ots" style="background:#10b981;color:#052e16;font-weight:700;font-size:13px;padding:8px 12px;border-radius:6px;text-decoration:none;margin-right:8px;">⬇ Скачать .ots</a>' +
          '<button id="cert-print-btn" type="button" style="background:#fff;color:#0f172a;border:none;padding:8px 12px;border-radius:6px;font-weight:700;font-size:13px;cursor:pointer;">🖨 Печать / PDF А4</button>';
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
});
