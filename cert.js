window.HMA_LOCKED_HASH = '';

(function syncSmartUi() {
  var pt = document.getElementById('hma-proof-type');
  var role = document.getElementById('hma-role-select');
  var createBtn = document.getElementById('hma-create-cert-btn');
  if (createBtn && createBtn.textContent.indexOf('свидетельство') !== -1) {
    createBtn.textContent = 'Сформировать сертификат А4';
  }
  // Прячем ручной селектор и автоматически подставляем статус из Шага 1
  if (pt && role) {
    pt.style.display = 'none';
    var map = {
      '1': 'Verified Song: Музыка + Слова (Полный пакет)',
      '2': 'Verified Human-Made: DAW + Стем-архив',
      '3': 'Verified Lyrics: Авторские стихи / текст',
      '4': 'Verified Beatmaker: Бит + проект DAW / MIDI'
    };
    if (map[role.value]) pt.options[0].text = map[role.value];
    pt.selectedIndex = 0;
  }

  var btn = document.getElementById('cert-print-btn');
  var msg = document.getElementById('cert-activate-msg');
  var actBtn = document.getElementById('cert-activate-btn');
  var uci = document.getElementById('cert-user-contact');
  var trInput = document.getElementById('hma-input-track');
  var arInput = document.getElementById('hma-input-artist');
  var curHash = document.getElementById('cert-hash') ? document.getElementById('cert-hash').textContent.trim() : '';
  var scanHash = document.getElementById('hma-hash-output') ? document.getElementById('hma-hash-output').textContent.trim() : '';

  if (msg && msg.textContent.indexOf('Принято сетью Bitcoin') !== -1 && !window.HMA_LOCKED_HASH) {
    window.HMA_LOCKED_HASH = curHash;
  }

  var isLocked = Boolean(window.HMA_LOCKED_HASH && scanHash === window.HMA_LOCKED_HASH);

  // Блокируем редактирование полей и повторное формирование после фиксации в блокчейне
  if (trInput) trInput.disabled = isLocked;
  if (arInput) arInput.disabled = isLocked;
  if (createBtn && isLocked) {
    createBtn.disabled = true;
    createBtn.style.opacity = '0.45';
    createBtn.style.cursor = 'not-allowed';
  }

  // Если загружен новый файл — разблокируем форму и прячем кнопку печати до новой фиксации
  if (window.HMA_LOCKED_HASH && scanHash && scanHash.length === 64 && scanHash !== window.HMA_LOCKED_HASH) {
    window.HMA_LOCKED_HASH = '';
    if (msg) { msg.textContent = ''; msg.style.display = 'none'; }
    if (actBtn) { actBtn.style.display = 'block'; actBtn.disabled = false; actBtn.textContent = 'Зафиксировать в блокчейне (3 бесплатно)'; }
    if (uci) uci.style.display = 'block';
    if (trInput) trInput.disabled = false;
    if (arInput) arInput.disabled = false;
  }

  if (btn && msg) {
    var canPrint = Boolean(window.HMA_LOCKED_HASH && curHash === window.HMA_LOCKED_HASH);
    btn.style.display = canPrint ? 'block' : 'none';
    if (canPrint && btn.previousElementSibling !== msg) {
      msg.parentNode.insertBefore(btn, msg.nextSibling);
    }
  }
  setTimeout(syncSmartUi, 350);
})();

document.addEventListener('click', function(e) {
  if (e.target && e.target.id === 'cert-print-btn') window.print();
});

(function stampCovers() {
  var old = document.querySelectorAll('#releases .rel-art div, #releases .hma-auto-stamp');
  for (var j = 0; j < old.length; j++) old[j].remove();

  var img1 = new Image();
  img1.onload = function() {
    var c = document.createElement('canvas');
    c.width = 180; c.height = 180;
    var ctx = c.getContext('2d');
    ctx.beginPath();
    ctx.arc(90, 90, 84, 0, Math.PI * 2);
    ctx.clip();
    ctx.filter = 'hue-rotate(55deg) saturate(1.15)';
    var s = img1.width;
    ctx.drawImage(img1, s * 0.56, s * 0.55, s * 0.30, s * 0.30, 0, 0, 180, 180);
    var stampUrl = c.toDataURL('image/png');

    var positions = [
      '',                      // 1. KAIRO (родная печать уже на фото)
      'top:8px;right:8px;',    // 2. Silence
      'top:8px;right:8px;',    // 3. Midnight
      'bottom:8px;left:8px;'   // 4. The North Wind
    ];

    var arts = document.querySelectorAll('#releases .rel-art');
    for (var i = 1; i < arts.length; i++) {
      var st = document.createElement('img');
      st.src = stampUrl;
      st.className = 'hma-auto-stamp';
      st.style.cssText = 'position:absolute;' + positions[i] + 'width:54px;height:54px;border-radius:50%;box-shadow:0 4px 12px rgba(0,0,0,0.85);pointer-events:none;z-index:2;';
      arts[i].appendChild(st);
    }
  };
  img1.src = '1.jpg';
})();



