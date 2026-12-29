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

  var c = document.createElement('canvas');
  c.width = 200; c.height = 200;
  var ctx = c.getContext('2d');

  var g = ctx.createLinearGradient(20, 20, 180, 180);
  g.addColorStop(0, '#38bdf8');
  g.addColorStop(0.5, '#0284c7');
  g.addColorStop(1, '#10b981');
  ctx.fillStyle = '#07131f';
  ctx.beginPath(); ctx.arc(100, 100, 78, 0, Math.PI * 2); ctx.fill();
  ctx.lineWidth = 8; ctx.strokeStyle = g; ctx.stroke();

  ctx.lineWidth = 2; ctx.strokeStyle = '#7dd3fc';
  ctx.setLineDash([4, 3]);
  ctx.beginPath(); ctx.arc(100, 100, 64, 0, Math.PI * 2); ctx.stroke();
  ctx.setLineDash([]);

  ctx.fillStyle = '#0c2438';
  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(100, 52); ctx.lineTo(132, 65); ctx.lineTo(132, 95);
  ctx.quadraticCurveTo(132, 122, 100, 138);
  ctx.quadraticCurveTo(68, 122, 68, 95);
  ctx.lineTo(68, 65); ctx.closePath();
  ctx.fill(); ctx.stroke();

  ctx.strokeStyle = '#34d399'; ctx.lineWidth = 6.5; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.moveTo(85, 95); ctx.lineTo(96, 106); ctx.lineTo(116, 84); ctx.stroke();

  ctx.fillStyle = '#e0f2fe'; ctx.font = '800 11px sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('100% HUMAN-MADE', 100, 41);

  ctx.fillStyle = '#07131f'; ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 3.5;
  ctx.beginPath(); ctx.roundRect(8, 112, 184, 26, 6); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#34d399'; ctx.font = '800 10.5px sans-serif';
  ctx.fillText('BLOCKCHAIN VERIFIED', 100, 129);

  var stampUrl = c.toDataURL('image/png');
  var positions = [
    'bottom:8px;right:8px;', // 1. KAIRO
    'top:8px;right:8px;',    // 2. Silence
    'top:8px;right:8px;',    // 3. Midnight
    'bottom:8px;left:8px;'   // 4. The North Wind
  ];

  var arts = document.querySelectorAll('#releases .rel-art');
  for (var i = 0; i < arts.length; i++) {
    var st = document.createElement('img');
    st.src = stampUrl;
    st.className = 'hma-auto-stamp';
    st.style.cssText = 'position:absolute;' + (positions[i] || 'top:8px;right:8px;') + 'width:48px;height:48px;filter:drop-shadow(0 3px 8px rgba(0,0,0,0.9));pointer-events:none;z-index:2;';
    arts[i].appendChild(st);
  }
})();



