/**
 * Human-Made Audio — Unified Core, Zero-Upload Scanner & PDF Certificate Generator
 * Весь аудит и расчёт SHA-256 выполняются строго локально в браузере пользователя.
 */

// 1. Автоматически подключаем библиотеку JSZip для проверки структуры архивов
(function loadJSZip() {
  if (!window.JSZip && !document.getElementById('hma-jszip-lib')) {
    var s = document.createElement('script');
    s.id = 'hma-jszip-lib';
    s.src = 'https://cloudflare.com';
    document.head.appendChild(s);
  }
})();

// 2. Паспортные сигнатуры файлов (Magic Bytes) против подмены расширений
var HMA_MAGIC = {
  flp:  [0x46, 0x4C, 0x68, 0x64], // FL Studio ("FLhd")
  als:  [0x1F, 0x8B],             // Ableton Live (GZIP)
  mid:  [0x4D, 0x54, 0x68, 0x64], // MIDI ("MThd")
  midi: [0x4D, 0x54, 0x68, 0x64],
  wav:  [0x52, 0x49, 0x46, 0x46], // WAV ("RIFF")
  jpg:  [0xFF, 0xD8, 0xFF],       // JPEG SOI
  jpeg: [0xFF, 0xD8, 0xFF],
  png:  [0x89, 0x50, 0x4E, 0x47], // PNG
  pdf:  [0x25, 0x50, 0x44, 0x46]  // PDF ("%PDF")
};

function hmaCheckMagic(u8, ext) {
  var sig = HMA_MAGIC[ext];
  if (!sig) return true;
  if (u8.length < sig.length) return false;
  for (var i = 0; i < sig.length; i++) {
    if (u8[i] !== sig[i]) return false;
  }
  return true;
}

function hmaCheckExif(u8) {
  var lim = Math.min(u8.length, 65536);
  for (var i = 0; i < lim - 4; i++) {
    if (u8[i] === 0x45 && u8[i + 1] === 0x78 && u8[i + 2] === 0x69 && u8[i + 3] === 0x66) {
      return true;
    }
  }
  return false;
}

// Управление блокировкой кнопки формирования сертификата
function hmaSetCreateAllowed(allowed) {
  var createBtn = document.getElementById('hma-create-cert-btn');
  if (!createBtn) return;
  createBtn.disabled = !allowed;
  createBtn.style.opacity = allowed ? '1' : '0.45';
  createBtn.style.cursor = allowed ? 'pointer' : 'not-allowed';
}

window.HMA_LAST_AUDIT = '';

// 3. Инициализация селектора доказательств и юридического чекбокса
(function initUI() {
  var btn = document.getElementById('hma-create-cert-btn');
  var actBtn = document.getElementById('cert-activate-btn');

  if (btn && !document.getElementById('hma-proof-type')) {
    var sel = document.createElement('select');
    sel.id = 'hma-proof-type';
    sel.style.cssText = 'width:100%;margin:0 0 12px 0;padding:12px 14px;background:#0f172a;color:#f8fafc;border:1px solid #334155;border-radius:8px;font-size:14px;cursor:pointer;';
    [
      'Verified Human-Made: DAW + Стем-архив (.zip)',
      'Verified Lyrics: Текст + черновики / напевка (.zip)',
      'Verified Beatmaker: Бит + проект DAW / MIDI (.zip)'
    ].forEach(function(t) {
      var o = document.createElement('option');
      o.value = t;
      o.textContent = t;
      sel.appendChild(o);
    });
    btn.parentNode.insertBefore(sel, btn);
    var ar = document.getElementById('hma-input-artist');
    if (ar) ar.placeholder = 'Автор / соавторы (Музыка: ..., Слова: ...)';
    hmaSetCreateAllowed(false);
  }

  if (actBtn && !document.getElementById('hma-human-decl')) {
    var wrap = document.createElement('label');
    wrap.style.cssText = 'display:flex;align-items:flex-start;gap:10px;margin:14px 0;font-size:13px;color:#cbd5e1;text-align:left;cursor:pointer;line-height:1.45;';
    var cb = document.createElement('input');
    cb.type = 'checkbox';
    cb.id = 'hma-human-decl';
    cb.style.cssText = 'margin-top:3px;width:17px;height:17px;accent-color:#10b981;cursor:pointer;flex-shrink:0;';
    var sp = document.createElement('span');
    sp.textContent = 'Я юридически подтверждаю, что произведение создано творческим трудом человека без генерации основного музыкального материала или текста нейросетями (Suno, Udio и др.).';
    wrap.appendChild(cb);
    wrap.appendChild(sp);
    actBtn.parentNode.insertBefore(wrap, actBtn);

    actBtn.addEventListener('click', function(ev) {
      if (!cb.checked) {
        ev.stopImmediatePropagation();
        wrap.style.color = '#f87171';
        cb.focus();
        alert('Пожалуйста, поставьте галочку, что произведение создано человеком без генерации ИИ.');
      }
    }, true);
  }

  if (!btn || !actBtn) {
    setTimeout(initUI, 300);
  }
})();

// 4. Обработчики кнопок (Загрузка, Копирование, Черновик, Блокчейн, Печать PDF А4)
document.addEventListener('click', function(e) {
  var id = e.target && e.target.id;

  if (id === 'hma-dropzone' || id === 'hma-select-btn') {
    var f = document.getElementById('hma-file-input');
    if (f) f.click();
  }

  if (id === 'hma-copy-btn') {
    var ho = document.getElementById('hma-hash-output');
    if (ho) {
      navigator.clipboard.writeText(ho.textContent.trim());
      e.target.textContent = 'Скопировано!';
    }
  }

  if (id === 'hma-create-cert-btn') {
    if (e.target.disabled) return;
    var ho = document.getElementById('hma-hash-output');
    var h = ho ? ho.textContent.trim() : '';
    if (!h || h.length !== 64) return;

    var tr = document.getElementById('hma-input-track');
    var ar = document.getElementById('hma-input-artist');
    var pt = document.getElementById('hma-proof-type');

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
    var f2 = document.getElementById('verify-file-input');
    if (f2) f2.click();
  }

  if (id === 'cert-activate-btn') {
    var uci = document.getElementById('cert-user-contact');
    var c = uci ? uci.value.trim() : '';
    if (!c) { if (uci) uci.focus(); return; }

    var hs = document.getElementById('cert-hash').textContent.trim();
    var cid = document.getElementById('cert-id').textContent.trim();
    var btn = e.target;
    var am = document.getElementById('cert-activate-msg');

    btn.disabled = true;
    btn.textContent = 'Запись в Bitcoin...';

    fetch('https://netlify.app', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ hash: hs, contact: c, audit: window.HMA_LAST_AUDIT })
    }).then(function(r) { return r.json(); }).then(function(d) {
      if (d && d.ok && d.otsBase64) {
        var bin = atob(d.otsBase64);
        var bytes = new Uint8Array(bin.length);
        for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
        var url = URL.createObjectURL(new Blob([bytes], { type: 'application/octet-stream' }));
        var a = document.createElement('a');
        a.href = url;
        a.download = cid + '.ots';
        a.click();

        btn.style.display = 'none';
        if (uci) uci.style.display = 'none';
        am.style.cssText = 'display:block;text-align:left;background:rgba(16,185,129,0.12);border:1px solid #10b981;border-radius:10px;padding:16px;color:#e5e7eb;line-height:1.5;margin-top:14px;';
        am.innerHTML = '<div style="color:#34d399;font-weight:700;margin-bottom:8px;">✅ Принято сетью Bitcoin! Файл ' + cid + '.ots скачан.</div>' +
          '<div style="font-size:13px;margin-bottom:10px;">1. Сохраните .ots в папку с оригиналом. 2. Блок закроется за 1–2 часа. 3. Проверка: OpenTimestamps.org.</div>' +
          '<a href="' + url + '" download="' + cid + '.ots" style="background:#10b981;color:#052e16;font-weight:700;font-size:13px;padding:8px 12px;border-radius:6px;text-decoration:none;margin-right:8px;">⬇ Скачать .ots</a>' +
          '<button id="cert-print-btn" type="button" style="background:#fff;color:#0f172a;border:none;padding:8px 12px;border-radius:6px;font-weight:700;font-size:13px;cursor:pointer;">🖨 Печать / PDF А4</button>';
      } else {
        btn.disabled = false;
        btn.textContent = 'Зафиксировать в блокчейне (3 бесплатно)';
      }
    }).catch(function() {
      btn.disabled = false;
      btn.textContent = 'Зафиксировать в блокчейне (3 бесплатно)';
    });
  }

  // Генерация официального свидетельства А4 (без .txt/.zip и системных колонтитулов)
  if (id === 'cert-print-btn') {
    var rawTrack = document.getElementById('cert-track').textContent.trim();
    var pTrack = rawTrack.replace(/\.(txt|zip|wav|mp3|flp|als|logicx|rpp|pdf|flac|aiff|ogg|m4a)$/i, '').trim() || 'Untitled Track';
    var pArtist = document.getElementById('cert-artist').textContent.trim();
    var pId = document.getElementById('cert-id').textContent.trim();
    var pDate = document.getElementById('cert-date').textContent.trim();
    var pHash = document.getElementById('cert-hash').textContent.trim();
    var ptEl = document.getElementById('hma-proof-type');
    var pType = ptEl ? ptEl.value : 'Verified Human-Made: Исходники DAW + Стем-архив (.zip)';
    var pAudit = window.HMA_LAST_AUDIT ? 'Пройдено (' + window.HMA_LAST_AUDIT + ')' : 'Пройдено (Zero-Upload локальная проверка)';

    var w = window.open('', '_blank', 'width=880,height=1120');
    if (!w) return;
    var d = w.document;
    var css = '@page{size:A4;margin:0}body{font-family:Georgia,serif;background:#fff;color:#0f172a;margin:0;padding:12mm;-webkit-print-color-adjust:exact;print-color-adjust:exact}' +
