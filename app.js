/**
 * Human-Made Audio — 100% Autonomous Zero-Upload Scanner (No External Libraries)
 */

var HMA_MAGIC = {
  flp:  [0x46, 0x4C, 0x68, 0x64], // FL Studio ("FLhd")
  als:  [0x1F, 0x8B],             // Ableton Live (GZIP)
  mid:  [0x4D, 0x54, 0x68, 0x64], // MIDI ("MThd")
  midi: [0x4D, 0x54, 0x68, 0x64],
  wav:  [0x52, 0x49, 0x46, 0x46], // WAV ("RIFF")
  jpg:  [0xFF, 0xD8, 0xFF],       // JPEG
  jpeg: [0xFF, 0xD8, 0xFF],
  png:  [0x89, 0x50, 0x4E, 0x47], // PNG
  pdf:  [0x25, 0x50, 0x44, 0x46]  // PDF ("%PDF")
};

function hmaCheckMagic(u8, ext) {
  var sig = HMA_MAGIC[ext];
  if (!sig) return true;
  if (!u8 || u8.length < sig.length) return false;
  for (var i = 0; i < sig.length; i++) {
    if (u8[i] !== sig[i]) return false;
  }
  return true;
}

function hmaCheckExif(u8) {
  var lim = Math.min(u8.length, 65536);
  for (var i = 0; i < lim - 4; i++) {
    if (u8[i] === 0x45 && u8[i + 1] === 0x78 && u8[i + 2] === 0x69 && u8[i + 3] === 0x66) return true;
  }
  return false;
}

// Нативный разборщик ZIP-архивов (читает заголовки, размеры, даты и распаковывает начало файла через браузер)
async function hmaInspectZipNative(arrayBuf) {
  var view = new DataView(arrayBuf);
  var u8Full = new Uint8Array(arrayBuf);
  var offset = 0;
  var files = [];

  while (offset + 30 <= u8Full.length) {
    var sig = view.getUint32(offset, true);
    if (sig !== 0x04034b50) break; // Local file header signature (PK\x03\x04)

    var method = view.getUint16(offset + 8, true);
    var dosTime = view.getUint16(offset + 10, true);
    var dosDate = view.getUint16(offset + 12, true);
    var compSize = view.getUint32(offset + 18, true);
    var uncompSize = view.getUint32(offset + 22, true);
    var nameLen = view.getUint16(offset + 26, true);
    var extraLen = view.getUint16(offset + 28, true);

    var nameBytes = u8Full.subarray(offset + 30, offset + 30 + nameLen);
    var rawName = new TextDecoder('utf-8', { fatal: false }).decode(nameBytes);
    var dataStart = offset + 30 + nameLen + extraLen;
    var dataEnd = dataStart + compSize;

    if (dataEnd > u8Full.length) break;

    if (!rawName.endsWith('/') && rawName.indexOf('__MACOSX') === -1) {
      var year = ((dosDate >> 9) & 0x7f) + 1980;
      var month = ((dosDate >> 5) & 0x0f) - 1;
      var day = dosDate & 0x1f;
      var hour = (dosTime >> 11) & 0x1f;
      var min = (dosTime >> 5) & 0x3f;
      var sec = (dosTime & 0x1f) * 2;
      var timestamp = new Date(year, month, day, hour, min, sec).getTime();

      var slice = u8Full.subarray(dataStart, dataEnd);
      var headerBytes = null;

      if (method === 0) {
        headerBytes = slice.subarray(0, Math.min(slice.length, 65536));
      } else if (method === 8 && typeof DecompressionStream !== 'undefined' && compSize > 0) {
        try {
          var ds = new DecompressionStream('deflate-raw');
          var writer = ds.writable.getWriter();
          writer.write(slice);
          writer.close();
          var reader = ds.readable.getReader();
          var chunks = [];
          var totalRead = 0;
          while (totalRead < 65536) {
            var res = await reader.read();
            if (res.done) break;
            chunks.push(res.value);
            totalRead += res.value.length;
          }
          try { reader.cancel(); } catch (e) {}
          var merged = new Uint8Array(totalRead);
          var pos = 0;
          for (var c = 0; c < chunks.length; c++) {
            merged.set(chunks[c], pos);
            pos += chunks[c].length;
          }
          headerBytes = merged;
        } catch (e) {
          headerBytes = new Uint8Array(0);
        }
      }

      files.push({
        name: rawName.split('/').pop(),
        size: uncompSize,
        timestamp: timestamp,
        header: headerBytes
      });
    }
    offset = dataEnd;
  }
  return files;
}

function hmaSetCreateAllowed(allowed) {
  var createBtn = document.getElementById('hma-create-cert-btn');
  if (!createBtn) return;
  createBtn.disabled = !allowed;
  createBtn.style.opacity = allowed ? '1' : '0.45';
  createBtn.style.cursor = allowed ? 'pointer' : 'not-allowed';
}

window.HMA_LAST_AUDIT = '';

(function addProofSelect() {
  var btn = document.getElementById('hma-create-cert-btn');
  if (btn && !document.getElementById('hma-proof-type')) {
    var sel = document.createElement('select');
    sel.id = 'hma-proof-type';
    sel.style.cssText = 'width:100%;margin:0 0 12px 0;padding:12px 14px;background:#0f172a;color:#f8fafc;border:1px solid #334155;border-radius:8px;font-size:14px;cursor:pointer;';
    [
      'Verified Human-Made: DAW + Стем-архив (.zip)',
      'Verified Lyrics: Текст + черновики / напевка (.zip)',
      'Verified Beatmaker: Бит + проект DAW / MIDI (.zip)'
    ].forEach(function(t) {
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
    var cleanTitle = (tr && tr.value.trim()) ? tr.value.trim().replace(/\.[^/.]+$/, '') : 'Untitled Track';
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
    hmaSetCreateAllowed(false);
    window.HMA_LAST_AUDIT = '';

    var box = document.getElementById('hma-result-box');
    box.style.display = 'block';
    document.getElementById('hma-file-name').textContent = f1.name;
    var ti = document.getElementById('hma-input-track');
    if (ti && !ti.value) ti.value = f1.name.replace(/\.[^/.]+$/, '');

    box.querySelectorAll('#hma-scan-badge').forEach(function(b) { b.remove(); });
    var badge = document.createElement('div');
    badge.id = 'hma-scan-badge';
    box.appendChild(badge);

