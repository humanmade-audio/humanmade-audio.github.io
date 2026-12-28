function hmaBuildRoles() {
  var dz = document.getElementById('hma-dropzone');
  if (!dz) {
    setTimeout(hmaBuildRoles, 300);
    return;
  }
  if (document.getElementById('hma-role-box')) return;

  var hints = {
    '1. Автор песни (Музыка + Слова · Полный пакет .zip)': '🎵 Соберите в .zip проект DAW (.flp, .als, .logicx), мастер-трек, текст (.txt/.pdf) и фото рукописи / диктофонную напевку.',
    '2. Автор музыки / композитор: Проект DAW + Стем-архив': '🎹 Обязателен файл проекта DAW (.flp, .als, .logicx, .rpp, .mid) или .zip архив с ним.',
    '3. Автор стихов / поэт: Текст + фото рукописи / начитка (.zip)': '✍️ Упакуйте в .zip текст (.txt/.pdf), фото рукописи с камеры телефона (EXIF) или диктофонную напевку.',
    '4. Битмейкер: Бит + проект DAW / MIDI (.zip)': '🎛️ Упакуйте в .zip проект бита (.flp, .als, .mpc), MIDI-партии, стемы и мастер-файл.'
  };

  var wrap = document.createElement('div');
  wrap.id = 'hma-role-box';
  wrap.style.cssText = 'margin-bottom:18px;text-align:left;';

  var lbl = document.createElement('div');
  lbl.style.cssText = 'font-size:11.5px;font-weight:800;letter-spacing:0.8px;text-transform:uppercase;color:#fbbf24;margin-bottom:8px;line-height:1.35;';
  lbl.textContent = 'ШАГ 1 · ВЫБЕРИТЕ ВАШУ РОЛЬ (СТРОГИЙ АУДИТ ИСХОДНИКОВ):';

  var sel = document.createElement('select');
  sel.id = 'hma-role-select';
  sel.style.cssText = 'width:100%;padding:12px 14px;background:#0f172a;color:#f8fafc;border:1.5px solid #f59e0b;border-radius:10px;font-size:14px;font-weight:600;cursor:pointer;';

  Object.keys(hints).forEach(function(role) {
    var opt = document.createElement('option');
    opt.value = role;
    opt.textContent = role;
    sel.appendChild(opt);
  });

  var hintBox = document.createElement('div');
  hintBox.style.cssText = 'margin-top:10px;padding:11px 14px;background:#162033;border-left:3.5px solid #f59e0b;border-radius:6px;font-size:12.5px;color:#e2e8f0;line-height:1.45;';
  hintBox.textContent = hints[sel.value];

  sel.addEventListener('change', function() {
    hintBox.textContent = hints[sel.value];
  });

  wrap.appendChild(lbl);
  wrap.appendChild(sel);
  wrap.appendChild(hintBox);
  dz.parentNode.insertBefore(wrap, dz);
}

hmaBuildRoles();

(function addOtsLink() {
  var actBtn = document.getElementById('cert-activate-btn');
  if (actBtn && !document.getElementById('hma-ots-verify-link')) {
    var box = document.createElement('div');
    box.id = 'hma-ots-verify-link';
    box.style.cssText = 'margin-top:12px;text-align:center;';
    var a = document.createElement('a');
    a.href = 'https://opentimestamps.org';
    a.target = '_blank';
    a.style.cssText = 'color:#38bdf8;font-size:13px;font-weight:600;text-decoration:underline;';
    a.textContent = '↗ Проверить квитанцию .ots и блок в сети Bitcoin на OpenTimestamps.org';
    box.appendChild(a);
    actBtn.parentNode.appendChild(box);
  } else if (!actBtn) {
    setTimeout(addOtsLink, 300);
  }
})();
