(function initScanner() {
  var actBtn = document.getElementById('cert-activate-btn');
  if (!actBtn) {
    setTimeout(initScanner, 300);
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

document.addEventListener('change', function(e) {
  if (e.target && e.target.id === 'hma-file-input') {
    var f = e.target.files && e.target.files[0];
    if (!f) return;
    setTimeout(function() {
      var box = document.getElementById('hma-result-box');
      if (!box) return;
      var badge = document.getElementById('hma-scan-badge');
      if (!badge) {
        badge = document.createElement('div');
        badge.id = 'hma-scan-badge';
        box.appendChild(badge);
      }
      var name = f.name.toLowerCase();
      if (name.endsWith('.zip')) {
        var tailStart = Math.max(0, f.size - 500000);
        var rd = new FileReader();
        rd.onload = function(ev) {
          var text = new TextDecoder('utf-8', { fatal: false }).decode(new Uint8Array(ev.target.result));
          var hasDaw = /\.(flp|als|logicx|rpp|ptx|cpr|mid|midi)/i.test(text);
          var hasLyrics = /\.(txt|docx|doc|pdf|rtf)/i.test(text);
          if (hasDaw || hasLyrics) {
            badge.style.cssText = 'margin-top:10px;padding:10px 12px;border-radius:8px;font-size:13px;font-weight:600;background:rgba(16,185,129,0.15);border:1px solid #10b981;color:#34d399;';
            badge.textContent = '✅ АУДИТ ПРОЙДЕН: В архиве найдены исходники DAW или авторский текст. Уровень: VERIFIED HUMAN-MADE';
          } else {
            badge.style.cssText = 'margin-top:10px;padding:10px 12px;border-radius:8px;font-size:13px;font-weight:600;background:rgba(245,158,11,0.15);border:1px solid #f59e0b;color:#fbbf24;';
            badge.textContent = '⚠️ ВНИМАНИЕ: В архиве не найдены файлы проектов DAW (.flp, .als, .logicx) или текст. Уровень: TIMESTAMP ONLY';
          }
        };
        rd.readAsArrayBuffer(f.slice(tailStart, f.size));
      } else if (/\.(flp|als|logicx|rpp|ptx|cpr|mid|txt|pdf)$/i.test(name)) {
        badge.style.cssText = 'margin-top:10px;padding:10px 12px;border-radius:8px;font-size:13px;font-weight:600;background:rgba(16,185,129,0.15);border:1px solid #10b981;color:#34d399;';
        badge.textContent = '✅ ИСХОДНИК ПОДТВЕРЖДЁН: Выбран файл проекта DAW или авторский документ.';
      } else {
        badge.style.cssText = 'margin-top:10px;padding:10px 12px;border-radius:8px;font-size:13px;font-weight:600;background:rgba(245,158,11,0.15);border:1px solid #f59e0b;color:#fbbf24;';
        badge.textContent = '⚠️ ОДИНОЧНЫЙ АУДИОФАЙЛ: Без исходников DAW сертификат подтверждает только дату, но не ручное создание (уровень TIMESTAMP ONLY).';
      }
    }, 100);
  }
});
