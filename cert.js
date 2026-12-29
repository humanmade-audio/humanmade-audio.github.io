window.HMA_LOCKED_HASH = '';

(function syncSmartUi() {
  // 1. Убираем старую вырезанную печать с обложек и поправляем тег KAIRO
  var oldStamps = document.querySelectorAll('#releases .rel-art div, #releases .hma-auto-stamp');
  for (var j = 0; j < oldStamps.length; j++) oldStamps[j].remove();
  var firstTag = document.querySelector('#releases .rel-card:first-child .rel-tag');
  if (firstTag) { firstTag.style.left = 'auto'; firstTag.style.right = '10px'; }

  // 2. Единая терминология ("сертификат") и автоподстановка роли из Шага 1
  var heroP = document.querySelector('.hero p');
  if (heroP && heroP.innerHTML.indexOf('свидетельство') !== -1) {
    heroP.innerHTML = heroP.innerHTML.replace('официальное свидетельство формата А4', 'официальный сертификат формата А4');
  }
  var pt = document.getElementById('hma-proof-type');
  var role = document.getElementById('hma-role-select');
  var createBtn = document.getElementById('hma-create-cert-btn');
  if (createBtn && createBtn.textContent.indexOf('свидетельство') !== -1) {
    createBtn.textContent = 'Сформировать сертификат А4';
  }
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

  // 3. Контроль фиксации в блокчейне, скрытие кнопки печати и памятка про 1-2 часа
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
  if (trInput) trInput.disabled = isLocked;
  if (arInput) arInput.disabled = isLocked;
  if (createBtn && isLocked) {
    createBtn.disabled = true;
    createBtn.style.opacity = '0.45';
    createBtn.style.cursor = 'not-allowed';
  }

  if (window.HMA_LOCKED_HASH && scanHash && scanHash.length === 64 && scanHash !== window.HMA_LOCKED_HASH) {
    window.HMA_LOCKED_HASH = '';
    if (msg) { msg.textContent = ''; msg.style.display = 'none'; }
    var oldNote = document.getElementById('hma-ots-wait-note');
    if (oldNote) oldNote.style.display = 'none';
    if (actBtn) {
      actBtn.style.display = 'block';
      actBtn.disabled = false;
      actBtn.textContent = 'Зафиксировать в блокчейне (3 бесплатно)';
    }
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

        // Показываем памятку про 1-2 часа всегда в блоке Шага 2 (под ссылкой OpenTimestamps)
    var note = document.getElementById('hma-ots-wait-note');
    if (!note && actBtn) {
      note = document.createElement('div');
      note.id = 'hma-ots-wait-note';
      note.style.cssText = 'margin-top:14px;padding:12px 14px;background:rgba(56,189,248,0.08);border:1px solid rgba(56,189,248,0.28);border-radius:10px;font-size:12.5px;line-height:1.5;color:#cbd5e1;text-align:left;';
      note.innerHTML = '⏳ <strong style="color:#38bdf8;">Важно при проверке в блокчейне:</strong> После нажатия кнопки файл <b>.ots</b> скачивается сразу, но окончательная запись в блокчейн Bitcoin происходит при закрытии ближайшего блока — обычно это занимает <b>1–2 часа</b>. Если на OpenTimestamps.org сначала отображается статус ожидания (<i>Pending</i>), просто проверьте квитанцию повторно через пару часов.';
      actBtn.parentNode.appendChild(note);
    }

    note.style.display = canPrint ? 'block' : 'none';
  }

  setTimeout(syncSmartUi, 350);
})();

document.addEventListener('click', function(e) {
  if (e.target && e.target.id === 'cert-print-btn') window.print();
});
(function showBitcoinWaitNote() {
  var actBtn = document.getElementById('cert-activate-btn');
  if (actBtn && !document.getElementById('hma-ots-wait-note')) {
    var note = document.createElement('div');
    note.id = 'hma-ots-wait-note';
    note.style.cssText = 'margin-top:14px;padding:12px 14px;background:rgba(56,189,248,0.08);border:1px solid rgba(56,189,248,0.28);border-radius:10px;font-size:12.5px;line-height:1.5;color:#cbd5e1;text-align:left;';
    note.innerHTML = '⏳ <strong style="color:#38bdf8;">Важно при проверке в блокчейне:</strong> После нажатия кнопки файл <b>.ots</b> скачивается сразу, но окончательная запись в блокчейн Bitcoin происходит при закрытии ближайшего блока — обычно это занимает <b>1–2 часа</b>. Если на OpenTimestamps.org сначала отображается статус ожидания (<i>Pending</i>), просто проверьте квитанцию повторно через пару часов.';
    actBtn.parentNode.appendChild(note);
  }
})();
