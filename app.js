(function() {
  var arInput = document.getElementById('hma-input-artist');
  if (arInput) {
    arInput.placeholder = 'Автор / соавторы (напр.: Музыка: И. Иванов, Слова: П. Петров)';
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
  var hashEl = document.getElementById('cert-hash');
  if (id === 'cert-activate-btn') {
    var uci = document.getElementById('cert-user-contact');
    var c = uci ? uci.value.trim() : ''; if (!c) { if (uci) uci.focus(); return; }
    var hs = hashEl.textContent.trim(), cid = document.getElementById('cert-id').textContent.trim();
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
          '<div style="font-size:13px;color:#d1d5db;margin-bottom:6px;">1. Сохраните файл .ots в одну папку с оригиналом трека (не изменяйте сам трек).</div>' +
          '<div style="font-size:13px;color:#d1d5db;margin-bottom:6px;">2. Запись в блокчейн Bitcoin завершится автоматически через 1–2 часа.</div>' +
          '<div style="font-size:13px;color:#d1d5db;margin-bottom:12px;">3. Проверить квитанцию можно в любой момент на сайте OpenTimestamps.org.</div>' +
          '<div style="display:flex;flex-wrap:wrap;gap:10px;">' +
            '<a href="' + url + '" download="' + cid + '.ots" style="background:#10b981;color:#052e16;font-weight:700;font-size:13px;padding:9px 14px;border-radius:6px;text-decoration:none;">⬇ Скачать ' + cid + '.ots</a>' +
            '<button id="cert-print-btn" type="button" style="background:#fff;color:#0f172a;border:none;padding:9px 14px;border-radius:6px;font-weight:700;font-size:13px;cursor:pointer;">🖨 Распечатать / PDF сертификат</button>' +
          '</div>';
      } else { btn.disabled = false; btn.textContent = 'Зафиксировать в блокчейне (3 бесплатно)'; }
    });
  }
  if (id === 'cert-print-btn') {
    var pTrack = document.getElementById('cert-track').textContent.trim();
    var pArtist = document.getElementById('cert-artist').textContent.trim();
    var pId = document.getElementById('cert-id').textContent.trim();
    var pDate = document.getElementById('cert-date').textContent.trim();
    var pHash = hashEl.textContent.trim();
    var w = window.open('', '_blank', 'width=880,height=1120'); if (!w) return;
    var d = w.document;
    d.write('<!DOCTYPE html><html><head><meta charset="utf-8"><title>Certificate ' + pId + '</title><style>' +
      '@page{size:A4 portrait;margin:12mm}' +
      'body{font-family:Georgia,"Times New Roman",serif;background:#fff;color:#0f172a;margin:0;padding:0;-webkit-print-color-adjust:exact;print-color-adjust:exact}' +
      '.outer{border:3px solid #1e293b;padding:7px;box-sizing:border-box;min-height:268mm;display:flex;flex-direction:column}' +
      '.inner{border:1.5px solid #b45309;padding:34px 40px;flex:1;display:flex;flex-direction:column;justify-content:space-between;background:radial-gradient(circle at top right,#fffbeb 0%,#ffffff 48%)}' +
      '.hdr{text-align:center;border-bottom:1px solid #cbd5e1;padding-bottom:18px}' +
      '.brand{font-family:Arial,sans-serif;font-size:11px;letter-spacing:3.5px;text-transform:uppercase;color:#b45309;font-weight:700;margin-bottom:8px}' +
      '.ttl{font-size:27px;font-weight:700;letter-spacing:1px;color:#0f172a;margin:0 0 6px 0;text-transform:uppercase}' +
      '.sub{font-family:Arial,sans-serif;font-size:12.5px;color:#475569;margin:0}' +
      '.lead{font-size:14.5px;color:#334155;font-style:italic;text-align:center;margin:18px 0 14px 0;line-height:1.5}' +
      '.card{background:#f8fafc;border:1px solid #e2e8f0;border-radius:8px;padding:18px 22px;text-align:center}' +
      '.lbl{font-family:Arial,sans-serif;font-size:10px;text-transform:uppercase;letter-spacing:1.5px;color:#64748b;margin-bottom:4px}' +
      '.tval{font-size:23px;font-weight:700;color:#0f172a;margin-bottom:14px}' +
      '.aval{font-size:17.5px;font-weight:700;color:#1e293b;line-height:1.4}' +
      '.tbl{width:100%;border-collapse:collapse;margin-top:18px;font-family:Arial,sans-serif}' +
      '.tbl td{padding:9px 8px;border-bottom:1px solid #e2e8f0;font-size:13px}' +
      '.ck{color:#64748b;width:36%;font-weight:600}' +
      '.cv{color:#0f172a;font-weight:600}' +
      '.hbox{margin-top:18px;background:#0f172a;color:#f8fafc;padding:15px 18px;border-radius:8px}' +
      '.hlbl{font-family:Arial,sans-serif;font-size:10px;letter-spacing:1.5px;text-transform:uppercase;color:#fbbf24;margin-bottom:6px}' +
      '.hval{font-family:"Courier New",monospace;font-size:12.5px;word-break:break-all;letter-spacing:0.5px;line-height:1.45}' +
      '.ftr{display:flex;justify-content:space-between;align-items:flex-end;border-top:1px solid #cbd5e1;padding-top:16px;margin-top:20px;font-family:Arial,sans-serif}' +
      '.note{font-size:10.5px;color:#475569;max-width:68%;line-height:1.5}' +
      '.seal{width:96px;height:96px;border:2px solid #b45309;border-radius:50%;display:flex;flex-direction:column;align-items:center;justify-content:center;color:#b45309;font-weight:700;font-size:10px;letter-spacing:1px;text-align:center;line-height:1.35;box-shadow:inset 0 0 0 3px #fff,inset 0 0 0 4.5px #0f172a}' +
    '</style></head><body><div class="outer"><div class="inner">' +
      '<div class="hdr"><div class="brand">HumanMadeAudio · Cryptographic Registry</div><h1 class="ttl">Свидетельство о депонировании</h1><p class="sub">Certificate of Authorship &amp; Bitcoin Blockchain Timestamp</p></div>' +
      '<div>' +
        '<p class="lead">Настоящим удостоверяется, что криптографический отпечаток (SHA-256) указанного музыкального произведения (музыки, текста и/или фонограммы) зафиксирован в распределённом реестре блокчейна Bitcoin:</p>' +
        '<div class="card"><div class="lbl">Название произведения / Track Title</div><div class="tval">' + pTrack + '</div><div class="lbl">Авторы и правообладатели (Музыка / Слова / Фонограмма)</div><div class="aval">' + pArtist + '</div></div>' +
        '<table class="tbl">' +
          '<tr><td class="ck">Регистрационный ID:</td><td class="cv">' + pId + '</td></tr>' +
          '<tr><td class="ck">Дата и время фиксации (UTC):</td><td class="cv">' + pDate + '</td></tr>' +
          '<tr><td class="ck">Протокол и реестр:</td><td class="cv">OpenTimestamps / Bitcoin Mainnet Blockchain</td></tr>' +
          '<tr><td class="ck">Файл доказательства:</td><td class="cv">' + pId + '.ots (прилагается к оригиналу)</td></tr>' +
        '</table>' +
        '<div class="hbox"><div class="hlbl">Криптографический отпечаток оригинала (SHA-256 Fingerprint)</div><div class="hval">' + pHash + '</div></div>' +
      '</div>' +
      '<div class="ftr">' +
        '<div class="note"><b>Юридическая и техническая верификация:</b><br>Неизменность файла и приоритет создания произведения подтверждаются математически через протокол OpenTimestamps (opentimestamps.org) путём сопоставления оригинального файла с квитанцией <b>' + pId + '.ots</b> и блоком сети Bitcoin.</div>' +
        '<div class="seal">BITCOIN<br>VERIFIED<br>SHA-256</div>' +
      '</div>' +
    '</div></div></body></html>');
    d.close();
    setTimeout(function() { w.focus(); w.print(); }, 300);
  }
});
document.addEventListener('change', function(e) {
  if (e.target && e.target.id === 'hma-file-input') {
    var f1 = e.target.files[0]; if (!f1) return;
    document.getElementById('hma-result-box').style.display = 'block';
