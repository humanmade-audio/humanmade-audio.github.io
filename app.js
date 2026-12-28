function hmaSetCreateAllowed(allowed) {
  var createBtn = document.getElementById('hma-create-cert-btn');
  if (!createBtn) return;
  createBtn.disabled = !allowed;
  createBtn.style.opacity = allowed ? '1' : '0.45';
  createBtn.style.cursor = allowed ? 'pointer' : 'not-allowed';
}

function hmaStripExt(str) {
  var idx = str.lastIndexOf('.');
  return idx > 0 ? str.substring(0, idx) : str;
}

window.HMA_LAST_AUDIT = '';

(function addProofSelect() {
  var btn = document.getElementById('hma-create-cert-btn');
  if (btn && !document.getElementById('hma-proof-type')) {
    var sel = document.createElement('select');
    sel.id = 'hma-proof-type';
    sel.style.cssText = 'width:100%;margin:0 0 12px 0;padding:12px 14px;background:#0f172a;color:#f8fafc;border:1px solid #334155;border-radius:8px;font-size:14px;cursor:pointer;';
    var opts = new Array(
      'Verified Human-Made: DAW + Стем-архив (.zip)',
      'Verified Lyrics: Текст + черновики / напевка (.zip)',
      'Verified Beatmaker: Бит + проект DAW / MIDI (.zip)'
    );
    opts.forEach(function(t) {
      var o = document.createElement('option'); o.value = t; o.textContent = t; sel.appendChild(o);
    });
    btn.parentNode.insertBefore(sel, btn);
    var ar = document.getElementById('hma-input-artist');
    if (ar) ar.placeholder = 'Автор / соавторы (Музыка: ..., Слова: ...)';
    hmaSetCreateAllowed(false);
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
    if (e.target.disabled) return;
    var ho = document.getElementById('hma-hash-output');
    var h = ho ? ho.textContent.trim() : ''; if (!h || h.length !== 64) return;
    var tr = document.getElementById('hma-input-track'), ar = document.getElementById('hma-input-artist'), pt = document.getElementById('hma-proof-type');
    var cleanTitle = (tr && tr.value.trim()) ? hmaStripExt(tr.value.trim()) : 'Untitled Track';
    document.getElementById('cert-track').textContent = cleanTitle;
    document.getElementById('cert-artist').textContent = (ar && ar.value.trim()) ? ar.value.trim() : 'Independent Artist';
    document.getElementById('cert-id').textContent = 'HMA-' + new Date().getUTCFullYear() + '-' + Math.floor(10000 + Math.random() * 90000);
    document.getElementById('cert-date').textContent = new Date().toUTCString().replace('GMT', 'UTC');
    document.getElementById('cert-hash').textContent = h;
    if (pt) {
      var auditNote = window.HMA_LAST_AUDIT ? ' (' + window.HMA_LAST_AUDIT + ')' : '';
      document.getElementById('cert-registry').textContent = 'Черновик · ' + pt.value + auditNote;
    }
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
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ hash: hs, contact: c, audit: window.HMA_LAST_AUDIT })
    }).then(function(r) { return r.json(); }).then(function(d) {
      if (d && d.ok && d.otsBase64) {
        var bin = atob(d.otsBase64), bytes = new Uint8Array(bin.length);
        for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
        var url = URL.createObjectURL(new Blob(new Array(bytes), { type: 'application/octet-stream' }));
        var a = document.createElement('a'); a.href = url; a.download = cid + '.ots'; a.click();
        btn.style.display = 'none'; if (uci) uci.style.display = 'none';
        am.innerHTML = '';
        am.style.cssText = 'display:block;text-align:left;background:rgba(16,185,129,0.12);border:1px solid #10b981;border-radius:10px;padding:16px;color:#e5e7eb;line-height:1.5;margin-top:14px;';
        var t1 = document.createElement('div'); t1.style.cssText = 'color:#34d399;font-weight:700;margin-bottom:8px;';
        t1.textContent = '✅ Принято сетью Bitcoin! Файл ' + cid + '.ots скачан.';
        var t2 = document.createElement('div'); t2.style.cssText = 'font-size:13px;margin-bottom:10px;';
        t2.textContent = '1. Сохраните .ots в папку с оригиналом. 2. Блок закроется за 1–2 часа. 3. Проверка: OpenTimestamps.org.';
        var dl = document.createElement('a'); dl.href = url; dl.download = cid + '.ots';
        dl.style.cssText = 'display:inline-block;background:#10b981;color:#052e16;font-weight:700;font-size:13px;padding:8px 12px;border-radius:6px;text-decoration:none;margin-right:8px;';
        dl.textContent = '⬇ Скачать .ots';
        var pb = document.createElement('button'); pb.id = 'cert-print-btn'; pb.type = 'button';
        pb.style.cssText = 'background:#fff;color:#0f172a;border:none;padding:8px 12px;border-radius:6px;font-weight:700;font-size:13px;cursor:pointer;';
        pb.textContent = '🖨 Печать / PDF А4';
        am.appendChild(t1); am.appendChild(t2); am.appendChild(dl); am.appendChild(pb);
      } else { btn.disabled = false; btn.textContent = 'Зафиксировать в блокчейне (3 бесплатно)'; }
    });
  }
});

document.addEventListener('change', function(e) {
  if (e.target && e.target.id === 'hma-file-input') {
    var f1 = e.target.files.item(0); if (!f1) return;
    hmaSetCreateAllowed(false);
    window.HMA_LAST_AUDIT = '';

    var box = document.getElementById('hma-result-box');
    box.style.display = 'block';
    document.getElementById('hma-file-name').textContent = f1.name;
    var ti = document.getElementById('hma-input-track');
    if (ti && !ti.value) ti.value = hmaStripExt(f1.name);

    box.querySelectorAll('#hma-scan-badge').forEach(function(b) { b.remove(); });
    var badge = document.createElement('div');
    badge.id = 'hma-scan-badge';
    box.appendChild(badge);

    var sizeMb = (f1.size / 1048576).toFixed(2) + ' МБ';
    document.getElementById('hma-file-meta').textContent = sizeMb;
    document.getElementById('hma-hash-output').textContent = 'Проверка подлинности исходников...';

    var dawExts = new Array('flp', 'als', 'logicx', 'rpp', 'ptx', 'cpr', 'mid', 'midi');
    var docExts = new Array('txt', 'docx', 'doc', 'pdf', 'rtf', 'jpg', 'jpeg', 'png');

    var rd = new FileReader();
    rd.onload = async function(ev) {
      var arrayBuf = ev.target.result;
      var u8Main = new Uint8Array(arrayBuf);
      var name = f1.name.toLowerCase();
      var mainExt = name.split('.').pop();

      if (mainExt === 'zip') {
        badge.style.cssText = 'margin-top:10px;padding:10px 12px;border-radius:8px;font-size:13px;font-weight:600;background:rgba(59,130,246,0.15);border:1px solid #3b82f6;color:#93c5fd;';
        badge.textContent = '⏳ Рентген архива (сигнатуры DAW, EXIF и даты)...';

        var entries = await window.hmaInspectZipNative(arrayBuf);
        if (entries.length === 0) {
          badge.style.cssText = 'margin-top:10px;padding:10px 12px;border-radius:8px;font-size:13px;font-weight:600;background:rgba(239,68,68,0.15);border:1px solid #ef4444;color:#f87171;';
          badge.textContent = '⛔ ОТКЛОНЕНО: Архив пуст или повреждён.';
          document.getElementById('hma-hash-output').textContent = 'Пустой архив не принимается';
          return;
        }

        var hasDaw = false, hasLyrics = false, hasExif = false, spoofed = new Array(), minT = Infinity, maxT = 0;

        for (var i = 0; i < entries.length; i++) {
          var ent = entries[i];
          var ext = ent.name.split('.').pop().toLowerCase();
          if (ent.timestamp < minT) minT = ent.timestamp;
          if (ent.timestamp > maxT) maxT = ent.timestamp;

          if (ent.header && !window.hmaCheckMagic(ent.header, ext)) { spoofed.push(ent.name); continue; }
          if (dawExts.indexOf(ext) !== -1 && ent.size >= 1024) hasDaw = true;
          if (docExts.indexOf(ext) !== -1 && ent.size >= 30) hasLyrics = true;
          if ((ext === 'jpg' || ext === 'jpeg') && ent.header && window.hmaCheckExif(ent.header)) hasExif = true;
        }

        if (spoofed.length > 0) {
          badge.style.cssText = 'margin-top:10px;padding:10px 12px;border-radius:8px;font-size:13px;font-weight:600;background:rgba(239,68,68,0.15);border:1px solid #ef4444;color:#f87171;';
          badge.textContent = '⛔ ОТКЛОНЕНО: Обнаружена подмена формата (' + spoofed.join(', ') + ').';
          document.getElementById('hma-hash-output').textContent = 'Подмена формата заблокирована';
          return;
        }

        var spanHours = (maxT > minT) ? Math.round(((maxT - minT) / 3600000) * 10) / 10 : 0;
        var details = new Array('Файлов: ' + entries.length);
        if (hasDaw) details.push('проект DAW/MIDI');
        if (hasLyrics) details.push('текст/рукопись');
        if (hasExif) details.push('EXIF фото');
        if (spanHours > 0) details.push('история ' + spanHours + ' ч.');

        if (hasDaw || hasLyrics) {
          window.HMA_LAST_AUDIT = details.join(' · ');
          badge.style.cssText = 'margin-top:10px;padding:10px 12px;border-radius:8px;font-size:13px;font-weight:600;background:rgba(16,185,129,0.15);border:1px solid #10b981;color:#34d399;';
