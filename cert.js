document.addEventListener('click', function(e) {
  if (e.target && e.target.id === 'cert-print-btn') {
    var pTrack = document.getElementById('cert-track').textContent.trim();
    var pArtist = document.getElementById('cert-artist').textContent.trim();
    var pId = document.getElementById('cert-id').textContent.trim();
    var pDate = document.getElementById('cert-date').textContent.trim();
    var pHash = document.getElementById('cert-hash').textContent.trim();
    var ptEl = document.getElementById('hma-proof-type');
    var pType = ptEl ? ptEl.value : 'Verified Human-Made: Исходники DAW + Стем-архив (.zip)';
    var w = window.open('', '_blank', 'width=880,height=1120'); if (!w) return;
    var d = w.document;
    var css = '@page{size:A4;margin:12mm}body{font-family:Georgia,serif;background:#fff;color:#0f172a;margin:0;padding:0;-webkit-print-color-adjust:exact;print-color-adjust:exact}' +
      '.outer{border:3px solid #1e293b;padding:7px;min-height:266mm;display:flex;flex-direction:column}' +
      '.inner{border:1.5px solid #b45309;padding:34px 40px;flex:1;display:flex;flex-direction:column;justify-content:space-between;background:radial-gradient(circle at top right,#fffbeb 0%,#fff 48%)}' +
      '.hdr{text-align:center;border-bottom:1px solid #cbd5e1;padding-bottom:18px}' +
      '.brand{font-family:Arial,sans-serif;font-size:11px;letter-spacing:3.5px;text-transform:uppercase;color:#b45309;font-weight:700;margin-bottom:8px}' +
      '.ttl{font-size:27px;font-weight:700;color:#0f172a;margin:0 0 6px;text-transform:uppercase}' +
      '.sub{font-family:Arial,sans-serif;font-size:12.5px;color:#475569;margin:0}' +
      '.lead{font-size:14.5px;color:#334155;font-style:italic;text-align:center;margin:18px 0 14px;line-height:1.5}' +
      '.card{background:#f8fafc;border:1px solid #e2e8f0;border-radius:8px;padding:18px 22px;text-align:center}' +
      '.lbl{font-family:Arial,sans-serif;font-size:10px;text-transform:uppercase;letter-spacing:1.5px;color:#64748b;margin-bottom:4px}' +
      '.tval{font-size:23px;font-weight:700;color:#0f172a;margin-bottom:14px}' +
      '.aval{font-size:17.5px;font-weight:700;color:#1e293b;line-height:1.4}' +
      '.tbl{width:100%;border-collapse:collapse;margin-top:18px;font-family:Arial,sans-serif}' +
      '.tbl td{padding:9px 8px;border-bottom:1px solid #e2e8f0;font-size:13px}' +
      '.ck{color:#64748b;width:36%;font-weight:600}.cv{color:#0f172a;font-weight:600}' +
      '.hbox{margin-top:18px;background:#0f172a;color:#f8fafc;padding:15px 18px;border-radius:8px}' +
      '.hlbl{font-family:Arial,sans-serif;font-size:10px;letter-spacing:1.5px;text-transform:uppercase;color:#fbbf24;margin-bottom:6px}' +
      '.hval{font-family:monospace;font-size:12.5px;word-break:break-all;letter-spacing:.5px;line-height:1.45}' +
      '.ftr{display:flex;justify-content:space-between;align-items:flex-end;border-top:1px solid #cbd5e1;padding-top:16px;margin-top:20px;font-family:Arial,sans-serif}' +
      '.note{font-size:10.5px;color:#475569;max-width:68%;line-height:1.5}' +
      '.seal{width:96px;height:96px;border:2px solid #b45309;border-radius:50%;display:flex;flex-direction:column;align-items:center;justify-content:center;color:#b45309;font-weight:700;font-size:10px;letter-spacing:1px;text-align:center;line-height:1.35;box-shadow:inset 0 0 0 3px #fff,inset 0 0 0 4.5px #0f172a}';
    d.write('<!DOCTYPE html><html><head><meta charset="utf-8"><title>' + pId + '</title><style>' + css + '</style></head><body><div class="outer"><div class="inner">' +
      '<div class="hdr"><div class="brand">HumanMadeAudio · Cryptographic Registry</div><h1 class="ttl">Свидетельство о депонировании</h1><p class="sub">Certificate of Human Authorship &amp; Bitcoin Blockchain Timestamp</p></div>' +
      '<div><p class="lead">Настоящим удостоверяется, что криптографический отпечаток (SHA-256) указанного музыкального произведения и/или текста зафиксирован в распределённом реестре блокчейна Bitcoin:</p>' +
      '<div class="card"><div class="lbl">Название произведения / Track Title</div><div class="tval">' + pTrack + '</div><div class="lbl">Авторы и правообладатели (Музыка / Слова / Фонограмма)</div><div class="aval">' + pArtist + '</div></div>' +
      '<table class="tbl">' +
        '<tr><td class="ck">Тип и уровень доказательства:</td><td class="cv" style="color:#b45309">' + pType + '</td></tr>' +
        '<tr><td class="ck">Регистрационный ID:</td><td class="cv">' + pId + '</td></tr>' +
        '<tr><td class="ck">Дата и время фиксации (UTC):</td><td class="cv">' + pDate + '</td></tr>' +
        '<tr><td class="ck">Протокол и реестр:</td><td class="cv">OpenTimestamps / Bitcoin Mainnet Blockchain</td></tr>' +
        '<tr><td class="ck">Файл доказательства:</td><td class="cv">' + pId + '.ots (прилагается к оригиналу)</td></tr>' +
      '</table>' +
      '<div class="hbox"><div class="hlbl">Криптографический отпечаток оригинала (SHA-256 Fingerprint)</div><div class="hval">' + pHash + '</div></div></div>' +
      '<div class="ftr"><div class="note"><b>Декларация авторства и верификация:</b><br>Автор подтверждает создание произведения творческим трудом человека. Неизменность пакета и приоритет во времени подтверждаются математически через протокол OpenTimestamps (opentimestamps.org) путём сопоставления оригинала с квитанцией <b>' + pId + '.ots</b> и блоком сети Bitcoin.</div><div class="seal">HUMAN-MADE<br>BITCOIN<br>VERIFIED</div></div>' +
    '</div></div></body></html>');
    d.close();
    setTimeout(function() { w.focus(); w.print(); }, 300);
  }
});
