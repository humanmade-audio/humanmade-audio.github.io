(function movePrintBtn() {
  var btn = document.getElementById('cert-print-btn');
  var sec = document.getElementById('hma-cert-section');
  if (btn && sec && btn.parentNode === sec) {
    sec.parentNode.insertBefore(btn, sec.nextSibling);
  }
  setTimeout(movePrintBtn, 500);
})();

document.addEventListener('click', function(e) {
  if (e.target && e.target.id === 'cert-print-btn') {
    var cid = document.getElementById('cert-id').textContent.trim();
    var rawTrack = document.getElementById('cert-track').textContent.trim();
    var track = rawTrack.replace(/(\.(zip|rar|7z|flp|als|logicx|rpp|ptx|cpr|mid|midi|wav|mp3|txt|pdf))+$/i, '').replace(/_/g, ' ').trim();
    var artist = document.getElementById('cert-artist').textContent.trim();
    var reg = document.getElementById('cert-registry').textContent.trim();
    var dt = document.getElementById('cert-date').textContent.trim();
    var hash = document.getElementById('cert-hash').textContent.trim();

    var w = window.open('', '_blank');
    if (!w) { window.print(); return; }
    w.document.open();
    w.document.write('<!DOCTYPE html><html><head><meta charset="UTF-8"><title>Сертификат ' + cid + '</title>');
    w.document.write('<style>@page{size:A4 portrait;margin:0;}*{box-sizing:border-box;margin:0;padding:0;}body{background:#fff;font-family:Georgia,serif;color:#0f172a;width:210mm;height:297mm;padding:14mm;display:flex;flex-direction:column;}.frame{border:3px solid #1e293b;outline:1px solid #94a3b8;outline-offset:-7px;padding:15mm 14mm;flex:1;display:flex;flex-direction:column;justify-content:space-between;background:#fcfbf9;}.top{text-align:center;border-bottom:1.5px solid #cbd5e1;padding-bottom:9mm;}.brand{font-family:sans-serif;font-size:10pt;font-weight:800;letter-spacing:3px;color:#b45309;margin-bottom:3mm;}h1{font-size:25pt;letter-spacing:1px;margin-bottom:2mm;}.sub{font-family:sans-serif;font-size:9.5pt;color:#64748b;}.intro{text-align:center;font-style:italic;font-size:11.5pt;line-height:1.6;color:#334155;margin:5mm 0;}.hero-box{text-align:center;background:#f8fafc;border-top:1px solid #cbd5e1;border-bottom:1px solid #cbd5e1;padding:7mm 4mm;margin:4mm 0;}.lbl{font-family:sans-serif;font-size:8.5pt;letter-spacing:1.5px;color:#64748b;text-transform:uppercase;}.val-t{font-size:19pt;font-weight:700;margin:2mm 0 5mm;}.val-a{font-size:15pt;font-weight:700;margin-top:2mm;}.meta{font-family:sans-serif;font-size:10.5pt;line-height:2.1;margin:4mm 0;}.row{display:flex;justify-content:space-between;border-bottom:1px dashed #cbd5e1;}.hash-box{background:#0f172a;color:#f8fafc;padding:5mm 6mm;border-radius:6px;font-family:monospace;font-size:9.5pt;word-break:break-all;margin:4mm 0;}.hash-lbl{font-family:sans-serif;font-size:8pt;color:#94a3b8;letter-spacing:1px;margin-bottom:2mm;}.foot{display:flex;justify-content:space-between;align-items:center;border-top:1px solid #cbd5e1;padding-top:6mm;font-family:sans-serif;font-size:8.5pt;color:#475569;gap:10mm;}</style>');
    w.document.write('</head><body><div class="frame"><div>');
    w.document.write('<div class="top"><div class="brand">HUMAN-MADE AUDIO · CRYPTOGRAPHIC REGISTRY</div><h1>СЕРТИФИКАТ ПОДЛИННОСТИ</h1><div class="sub">О фиксации временного приоритета и подлинности исходников · Certificate of Authorship</div></div>');
    w.document.write('<div class="intro">Настоящим удостоверяется, что криптографический отпечаток (SHA-256) исходных материалов указанного произведения зафиксирован в распределённом реестре блокчейна Bitcoin:</div>');
    w.document.write('<div class="hero-box"><div class="lbl">НАЗВАНИЕ ПРОИЗВЕДЕНИЯ / TRACK TITLE</div><div class="val-t">' + track + '</div><div class="lbl">АВТОР / ПРАВООБЛАДАТЕЛЬ</div><div class="val-a">' + artist + '</div></div>');
    w.document.write('<div class="meta"><div class="row"><span>Регистрационный ID:</span><strong>' + cid + '</strong></div><div class="row"><span>Статус аудита:</span><strong style="color:#0369a1;">' + reg + '</strong></div><div class="row"><span>Дата фиксации (UTC):</span><strong>' + dt + '</strong></div><div class="row"><span>Протокол фиксации:</span><strong>OpenTimestamps / Bitcoin Mainnet</strong></div></div>');
    w.document.write('<div class="hash-box"><div class="hash-lbl">КРИПТОГРАФИЧЕСКИЙ ОТПЕЧАТОК ОРИГИНАЛА (SHA-256 FINGERPRINT)</div><span style="color:#38bdf8;">' + hash + '</span></div>');
    w.document.write('</div><div class="foot"><div style="line-height:1.5;"><strong>Юридическая верификация и приоритет:</strong><br>Настоящий сертификат подтверждает существование оригинального файла на указанную дату UTC. Подлинность проверяется по криптографической квитанции .ots на независимом портале OpenTimestamps.org.</div>');
    w.document.write('<svg width="90" height="90" viewBox="0 0 120 120" style="flex-shrink:0;"><circle cx="60" cy="60" r="55" fill="none" stroke="#0369a1" stroke-width="3"/><circle cx="60" cy="60" r="47" fill="none" stroke="#0369a1" stroke-width="1" stroke-dasharray="3 2"/><path d="M60 34 L80 42 L80 60 C80 74 60 85 60 85 C60 85 40 74 40 60 L40 42 Z" fill="#0f172a" stroke="#0369a1" stroke-width="2.5"/><path d="M51 59 L57 65 L70 52" fill="none" stroke="#38bdf8" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><text x="60" y="22" text-anchor="middle" font-size="7.5" font-weight="800" fill="#0f172a">100% HUMAN-MADE</text><text x="60" y="103" text-anchor="middle" font-size="7" font-weight="800" fill="#0369a1">BLOCKCHAIN VERIFIED</text></svg>');
    w.document.write('</div></div></body></html>');
    w.document.close();
    setTimeout(function() { w.focus(); w.print(); }, 300);
  }
});
