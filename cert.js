(function initCertDecl() {
  var actBtn = document.getElementById('cert-activate-btn');
  if (!actBtn) {
    setTimeout(initCertDecl, 300);
    return;
  }
  if (!document.getElementById('hma-human-decl')) {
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
})();

document.addEventListener('click', function(e) {
  if (e.target && e.target.id === 'cert-print-btn') {
    var rawTrack = document.getElementById('cert-track').textContent.trim();
    var pTrack = rawTrack.replace(/\.(txt|zip|wav|mp3|flp|als|logicx|rpp|pdf|flac|aiff|ogg|m4a)$/i, '').trim() || 'Untitled Track';
    var pArtist = document.getElementById('cert-artist').textContent.trim();
    var pId = document.getElementById('cert-id').textContent.trim();
    var pDate = document.getElementById('cert-date').textContent.trim();
    var pHash = document.getElementById('cert-hash').textContent.trim();
    var ptEl = document.getElementById('hma-proof-type');
    var pType = ptEl ? ptEl.value : 'Verified Human-Made: Исходники DAW + Стем-архив (.zip)';
    var pAudit = window.HMA_LAST_AUDIT ? 'Пройдено (' + window.HMA_LAST_AUDIT + ')' : 'Пройдено (Zero-Upload локальная проверка)';

    var w = window.open('', '_blank', 'width=880,height=1120'); if (!w) return;
    var d = w.document;
    var css = '@page{size:A4;margin:0}body{font-family:Georgia,serif;background:#fff;color:#0f172a;margin:0;padding:12mm;-webkit-print-color-adjust:exact;print-color-adjust:exact}' +
      '.outer{border:3px solid #1e293b;padding:7px;min-height:266mm;display:flex;flex-direction:column}' +
      '.inner{border:1.5px solid #b45309;padding:32px 38px;flex:1;display:flex;flex-direction:column;justify-content:space-between;background:radial-gradient(circle at top right,#fffbeb 0%,#fff 48%)}' +
      '.hdr{text-align:center;border-bottom:1px solid #cbd5e1;padding-bottom:16px}' +
      '.brand{font-family:Arial,sans-serif;font-size:11px;letter-spacing:3.5px;text-transform:uppercase;color:#b45309;font-weight:700;margin-bottom:8px}' +
      '.ttl{font-size:26px;font-weight:700;color:#0f172a;margin:0 0 6px;text-transform:uppercase}' +
      '.sub{font-family:Arial,sans-serif;font-size:12px;color:#475569;margin:0}' +
      '.lead{font-size:14px;color:#334155;font-style:italic;text-align:center;margin:16px 0 12px;line-height:1.5}' +
      '.card{background:#f8fafc;border:1px solid #e2e8f0;border-radius:8px;padding:16px 20px;text-align:center}' +
      '.lbl{font-family:Arial,sans-serif;font-size:10px;text-transform:uppercase;letter-spacing:1.5px;color:#64748b;margin-bottom:4px}' +
      '.tval{font-size:22px;font-weight:700;color:#0f172a;margin-bottom:12px}' +
      '.aval{font-size:17px;font-weight:700;color:#1e293b;line-height:1.4}' +
      '.tbl{width:100%;border-collapse:collapse;margin-top:14px;font-family:Arial,sans-serif}' +
      '.tbl td{padding:8px;border-bottom:1px solid #e2e8f0;font-size:12.5px}' +
      '.ck{color:#64748b;width:36%;font-weight:600}.cv{color:#0f172a;font-weight:600}' +
      '.hbox{margin-top:16px;background:#0f172a;color:#f8fafc;padding:14px 18px;border-radius:8px}' +
      '.hlbl{font-family:Arial,sans-serif;font-size:10px;letter-spacing:1.5px;text-transform:uppercase;color:#fbbf24;margin-bottom:5px}' +
      '.hval{font-family:monospace;font-size:12px;word-break:break-all;letter-spacing:.5px;line-height:1.45}' +
      '.ftr{display:flex;justify-content:space-between;align-items:flex-end;border-top:1px solid #cbd5e1;padding-top:14px;margin-top:18px;font-family:Arial,sans-serif}' +
      '.note{font-size:10px;color:#475569;max-width:68%;line-height:1.45}' +
      '.seal{width:92px;height:92px;border:2px solid #b45309;border-radius:50%;display:flex;flex-direction:column;align-items:center;justify-content:center;color:#b45309;font-weight:700;font-size:9.5px;letter-spacing:1px;text-align:center;line-height:1.35;box-shadow:inset 0 0 0 3px #fff,inset 0 0 0 4.5px #0f172a}';
    d.write('<!DOCTYPE html><html><head><meta charset="utf-8"><title>' + pId + '</title><style>' + css + '</style></head><body><div class="outer"><div class="inner">' +
      '<div class="hdr"><div class="brand">HumanMadeAudio · Cryptographic Registry</div><h1 class="ttl"></h1><p class="sub">О фиксации временного приоритета и подлинности исходников · Certificate of Authorship
</p></div>' +
      '<div><p class="lead">Настоящим удостоверяется, что криптографический отпечаток (SHA-256) указанного музыкального произведения и/или текста зафиксирован в распределённом реестре блокчейна Bitcoin:</p>' +
      '<div class="card"><div class="lbl">Название произведения / Track Title</div><div class="tval">' + СЕРТИФИКАТ ПОДЛИННОСТИ
pTrack + '</div><div class="lbl">Авторы и правообладатели (Музыка / Слова / Фонограмма)</div><div class="aval">' + pArtist + '</div></div>' +
      '<table class="tbl">' +
        '<tr><td class="ck">Тип и уровень доказательства:</td><td class="cv" style="color:#b45309">' + pType + '</td></tr>' +
        '<tr><td class="ck">Локальный аудит исходников:</td><td class="cv" style="color:#047857">' + pAudit + '</td></tr>' +
        '<tr><td class="ck">Регистрационный ID:</td><td class="cv">' + pId + '</td></tr>' +
        '<tr><td class="ck">Дата и время фиксации (UTC):</td><td class="cv">' + pDate + '</td></tr>' +
        '<tr><td class="ck">Протокол и реестр:</td><td class="cv">OpenTimestamps / Bitcoin Mainnet Blockchain</td></tr>' +
        '<tr><td class="ck">Файл доказательства:</td><td class="cv">' + pId + '.ots (прилагается к оригиналу)</td></tr>' +
      '</table>' +
      '<div class="hbox"><div class="hlbl">Криптографический отпечаток оригинала (SHA-256 Fingerprint)</div><div class="hval">' + pHash + '</div></div></div>' +
      '<div class="ftr"><div class="note"><b>Декларация авторства и верификация:</b><br>Автор подтверждает создание произведения творческим трудом человека без ИИ-генерации. Структура исходников проверена локально до расчёта хэша. Неизменность пакета и приоритет во времени подтверждаются математически через протокол OpenTimestamps (opentimestamps.org) путём сопоставления оригинала с квитанцией <b>' + pId + '.ots</b> и блоком сети Bitcoin.</div><div class="seal">HUMAN-MADE<br>BITCOIN<br>VERIFIED</div></div>' +
    '</div></div></body></html>');
    d.close();
    setTimeout(function() { w.focus(); w.print(); }, 300);
  }
});
