(function syncPrintFlow() {
  var btn = document.getElementById('cert-print-btn');
  var msg = document.getElementById('cert-activate-msg');
  var tr = document.getElementById('cert-track');
  if (tr) {
    var clean = tr.textContent.replace(/(\.(zip|rar|7z|flp|als|logicx|rpp|ptx|cpr|mid|midi|wav|mp3|txt|pdf))+$/i, '').replace(/_/g, ' ').trim();
    if (tr.textContent !== clean) tr.textContent = clean;
  }
  if (btn && msg) {
    var isDone = msg.textContent.indexOf('Принято сетью Bitcoin') !== -1;
    btn.style.display = isDone ? 'block' : 'none';
    btn.textContent = '📥 Скачать сертификат А4 (300 DPI)';
    if (isDone && btn.previousElementSibling !== msg) {
      msg.parentNode.insertBefore(btn, msg.nextSibling);
    }
  }
  setTimeout(syncPrintFlow, 400);
})();

document.addEventListener('click', function(e) {
  if (e.target && e.target.id === 'cert-print-btn') {
    var cid = document.getElementById('cert-id').textContent.trim();
    var track = document.getElementById('cert-track').textContent.trim();
    var artist = document.getElementById('cert-artist').textContent.trim();
    var reg = document.getElementById('cert-registry').textContent.trim();
    var dt = document.getElementById('cert-date').textContent.trim();
    var hash = document.getElementById('cert-hash').textContent.trim();

    var c = document.createElement('canvas');
    c.width = 1240; c.height = 1754; // Точная пропорция листа А4 (150 DPI)
    var x = c.getContext('2d');
    x.fillStyle = '#fcfbf9'; x.fillRect(0, 0, 1240, 1754);
    x.strokeStyle = '#1e293b'; x.lineWidth = 6; x.strokeRect(55, 55, 1130, 1644);
    x.strokeStyle = '#94a3b8'; x.lineWidth = 2; x.strokeRect(72, 72, 1096, 1610);

    x.textAlign = 'center';
    x.fillStyle = '#b45309'; x.font = 'bold 20px sans-serif'; x.fillText('HUMAN-MADE AUDIO · CRYPTOGRAPHIC REGISTRY', 620, 155);
    x.fillStyle = '#0f172a'; x.font = 'bold 52px Georgia, serif'; x.fillText('СЕРТИФИКАТ ПОДЛИННОСТИ', 620, 225);
    x.fillStyle = '#64748b'; x.font = '21px sans-serif'; x.fillText('О фиксации временного приоритета и подлинности исходников', 620, 265);
    x.strokeStyle = '#cbd5e1'; x.lineWidth = 2; x.beginPath(); x.moveTo(130, 300); x.lineTo(1110, 300); x.stroke();

    x.fillStyle = '#334155'; x.font = 'italic 24px Georgia, serif';
    x.fillText('Настоящим удостоверяется, что криптографический отпечаток (SHA-256)', 620, 365);
    x.fillText('исходных материалов указанного произведения зафиксирован в реестре Bitcoin:', 620, 400);

    x.fillStyle = '#f1f5f9'; x.fillRect(130, 445, 980, 230);
    x.fillStyle = '#64748b'; x.font = 'bold 17px sans-serif'; x.fillText('НАЗВАНИЕ ПРОИЗВЕДЕНИЯ / TRACK TITLE', 620, 488);
    x.fillStyle = '#0f172a'; x.font = 'bold 38px Georgia, serif'; x.fillText(track.slice(0, 42), 620, 540);
    x.fillStyle = '#64748b'; x.font = 'bold 17px sans-serif'; x.fillText('АВТОР / ПРАВООБЛАДАТЕЛЬ', 620, 595);
    x.fillStyle = '#0f172a'; x.font = 'bold 32px Georgia, serif'; x.fillText(artist.slice(0, 46), 620, 642);

    var rows = [['Регистрационный ID:', cid], ['Статус аудита:', reg.slice(0, 48)], ['Дата фиксации (UTC):', dt], ['Протокол реестра:', 'OpenTimestamps / Bitcoin Mainnet']];
    for (var i = 0; i < rows.length; i++) {
      var y = 760 + i * 75;
      x.textAlign = 'left'; x.fillStyle = '#475569'; x.font = '23px sans-serif'; x.fillText(rows[i][0], 130, y);
      x.textAlign = 'right'; x.fillStyle = '#0f172a'; x.font = 'bold 23px sans-serif'; x.fillText(rows[i][1], 1110, y);
      x.strokeStyle = '#e2e8f0'; x.beginPath(); x.moveTo(130, y + 20); x.lineTo(1110, y + 20); x.stroke();
    }

    x.fillStyle = '#0f172a'; x.fillRect(130, 1085, 980, 145);
    x.textAlign = 'left'; x.fillStyle = '#94a3b8'; x.font = 'bold 17px sans-serif'; x.fillText('КРИПТОГРАФИЧЕСКИЙ ОТПЕЧАТОК ОРИГИНАЛА (SHA-256 FINGERPRINT)', 160, 1125);
    x.fillStyle = '#38bdf8'; x.font = 'bold 21px monospace'; x.fillText(hash.slice(0, 32), 160, 1168); x.fillText(hash.slice(32), 160, 1200);

    x.fillStyle = '#0f172a'; x.beginPath(); x.arc(980, 1470, 95, 0, Math.PI * 2); x.fill();
    x.strokeStyle = '#38bdf8'; x.lineWidth = 5; x.stroke();
    x.textAlign = 'center'; x.fillStyle = '#fbbf24'; x.font = 'bold 15px sans-serif'; x.fillText('100% HUMAN-MADE', 980, 1455);
    x.fillStyle = '#34d399'; x.font = 'bold 14px sans-serif'; x.fillText('BLOCKCHAIN VERIFIED', 980, 1485);

    x.textAlign = 'left'; x.fillStyle = '#475569'; x.font = 'bold 19px sans-serif'; x.fillText('Юридическая верификация:', 130, 1435);
    x.font = '18px sans-serif'; x.fillText('Подлинность проверяется по криптографической квитанции .ots', 130, 1468);
    x.fillText('на независимом портале OpenTimestamps.org без участия реестра.', 130, 1498);

    var a = document.createElement('a');
    a.download = cid + '_certificate_A4.png';
    a.href = c.toDataURL('image/png');
    a.click();
  }
});
