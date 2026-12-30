(function() {
  var origFetch = window.fetch;
  window.fetch = function(url, opts) {
    if (typeof url === 'string' && url.indexOf('stamp') !== -1) {
      url = 'https://' + 'hma-ots-radmuzin.msk1.amvera.tech/';
    }
    return origFetch.call(this, url, opts);
  };
})();

window.HMA_LOCKED_HASH = '';

(function syncSmartUi() {
  // 1. Чистка витрины 4 ролей, тега KAIRO и лишних картинок 3.jpg / 4.jpg
  var oldStamps = document.querySelectorAll('#releases .rel-art div, #releases .hma-auto-stamp');
  for (var j = 0; j < oldStamps.length; j++) oldStamps[j].remove();
  var firstTag = document.querySelector('#releases .rel-card:first-child .rel-tag');
  if (firstTag) { firstTag.style.left = 'auto'; firstTag.style.right = '10px'; }
  var kairoImg = document.querySelector('#releases .rel-art img[src="1.jpg"]');
  if (kairoImg) {
    kairoImg.style.transform = 'scale(1.18)';
    kairoImg.style.objectPosition = '50% 60%';
  }
  var extraImgs = document.querySelectorAll('img[src="3.jpg"], img[src="4.jpg"]');
  for (var m = 0; m < extraImgs.length; m++) extraImgs[m].style.display = 'none';

  // 2. Шапка сайта с логотипом и реестром
  var header = document.querySelector('header');
  if (header && !header.dataset.hmaHeaderFixed) {
    header.dataset.hmaHeaderFixed = '1';
    var logo = header.querySelector('div, a');
    var hBtn = header.querySelector('a[href*="scanner"], button');
    if (logo) {
      var isMob = window.innerWidth < 600;
      logo.style.cssText = 'display:flex;flex-direction:column;line-height:1.25;white-space:nowrap;';
      logo.innerHTML = '<span style="font-weight:900;font-size:' + (isMob ? '18px' : '28px') + ';letter-spacing:0.5px;">🛡️ HUMAN-MADE <span style="color:#f59e0b;">AUDIO</span></span><span style="font-size:' + (isMob ? '13px' : '17px') + ';color:#cbd5e1;font-weight:600;margin-top:4px;letter-spacing:0.2px;">Криптографический реестр авторского права</span>';
    }
    if (hBtn && window.innerWidth < 600) {
      hBtn.textContent = 'Зафиксировать';
      hBtn.style.padding = '9px 12px';
      hBtn.style.fontSize = '13px';
      hBtn.style.whiteSpace = 'nowrap';
    }
  }

  // 3. Единая терминология ("сертификат" и "начитка")
  var heroP = document.querySelector('.hero p');
  if (heroP && heroP.innerHTML.indexOf('свидетельство') !== -1) {
    heroP.innerHTML = heroP.innerHTML.replace('официальное свидетельство формата А4', 'официальный сертификат формата А4');
  }
  var nodes = document.querySelectorAll('div, p, span');
  for (var n = 0; n < nodes.length; n++) {
    if (nodes[n].children.length === 0 && nodes[n].textContent.indexOf('напевк') !== -1) {
      nodes[n].textContent = nodes[n].textContent.replace('напевку', 'начитку').replace('напевка', 'начитка');
    }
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

  // 4. Защита от пустых полей и обязательная декларация авторства
  var trInput = document.getElementById('hma-input-track');
  var arInput = document.getElementById('hma-input-artist');
  var scanHash = document.getElementById('hma-hash-output') ? document.getElementById('hma-hash-output').textContent.trim() : '';
  var curHash = document.getElementById('cert-hash') ? document.getElementById('cert-hash').textContent.trim() : '';

  var hasFile = Boolean(scanHash && scanHash.length === 64);
  var hasTrack = Boolean(trInput && trInput.value.trim().length >= 2);
  var hasArtist = Boolean(arInput && arInput.value.trim().length >= 2);
  var formValid = hasFile && hasTrack && hasArtist;

  var actBtn = document.getElementById('cert-activate-btn');
  if (!actBtn) {
    var allBtns = document.querySelectorAll('button');
    for (var b = 0; b < allBtns.length; b++) {
      if ((allBtns[b].textContent || '').indexOf('Зафиксировать в блокчейне') !== -1) {
        actBtn = allBtns[b];
        break;
      }
    }
  }

  // Добавляем обязательный чекбокс декларации авторства перед кнопкой фиксации
  if (actBtn && !document.getElementById('hma-author-confirm-box')) {
    var box = document.createElement('label');
    box.id = 'hma-author-confirm-box';
    box.style.cssText = 'display:flex;align-items:flex-start;gap:10px;margin:14px 0;padding:12px;background:rgba(245,158,11,0.08);border:1px solid rgba(245,158,11,0.3);border-radius:10px;font-size:12.5px;line-height:1.45;color:#f8fafc;text-align:left;cursor:pointer;';
    box.innerHTML = '<input id="hma-author-confirm-cb" type="checkbox" style="margin-top:3px;width:18px;height:18px;accent-color:#10b981;flex-shrink:0;">' +
      '<span>Я подтверждаю, что являюсь автором (правообладателем) загруженных исходников, и несу ответственность за достоверность указанных сведений (ст. 1259 ГК РФ).</span>';
    actBtn.parentNode.insertBefore(box, actBtn);
  }

  var confirmCb = document.getElementById('hma-author-confirm-cb');
  var isDeclared = Boolean(confirmCb && confirmCb.checked);

  // Блокируем кнопку "Сформировать сертификат А4", если не загружен файл или не введены Автор и Название
  if (createBtn && !window.HMA_LOCKED_HASH) {
    createBtn.disabled = !formValid;
    createBtn.style.opacity = formValid ? '1' : '0.45';
    createBtn.style.cursor = formValid ? 'pointer' : 'not-allowed';
    createBtn.title = formValid ? '' : 'Сначала загрузите файл и укажите Название и Автора';
  }

  // Блокируем кнопку "Зафиксировать в блокчейне", если не заполнены данные или не отмечена декларация
  if (actBtn && !window.HMA_LOCKED_HASH) {
    var readyToStamp = formValid && isDeclared && curHash === scanHash;
    actBtn.disabled = !readyToStamp;
    actBtn.style.opacity = readyToStamp ? '1' : '0.45';
    actBtn.style.cursor = readyToStamp ? 'pointer' : 'not-allowed';
  }

  // 5. Памятка про 1-2 часа подтверждения в блокчейне Bitcoin
  if (actBtn && !document.getElementById('hma-ots-wait-note')) {
    var note = document.createElement('div');
    note.id = 'hma-ots-wait-note';
    note.style.cssText = 'margin-top:14px;padding:12px 14px;background:rgba(56,189,248,0.08);border:1px solid rgba(56,189,248,0.28);border-radius:10px;font-size:12.5px;line-height:1.5;color:#cbd5e1;text-align:left;';
    note.innerHTML = '⏳ <strong style="color:#38bdf8;">Важно при проверке в блокчейне:</strong> После нажатия кнопки файл <b>.ots</b> скачивается сразу, но окончательная запись в блокчейн Bitcoin происходит при закрытии ближайшего блока — обычно это занимает <b>1–2 часа</b>. Если на OpenTimestamps.org сначала отображается статус ожидания (<i>Pending</i>), просто проверьте квитанцию повторно через пару часов.';
    actBtn.parentNode.appendChild(note);
  }

  // 6. Бета-режим в тарифах и чистый подвал
  var footer = document.querySelector('footer');
  if (footer && footer.innerHTML.indexOf('@humanmade_support') !== -1) {
    footer.innerHTML = footer.innerHTML.replace('Поддержка и заявки: @humanmade_support · support@humanmade-audio.ru', 'Открытый бета-запуск · Все фиксации в блокчейне временно бесплатны');
  }
  var priceBtns = document.querySelectorAll('a, button');
  for (var k = 0; k < priceBtns.length; k++) {
    var pb = priceBtns[k];
    var txt = pb.textContent || '';
    if (!pb.dataset.hmaBound && (txt.indexOf('Оформить релиз') !== -1 || txt.indexOf('Подключить Студию') !== -1)) {
      pb.dataset.hmaBound = '1';
      pb.textContent = 'Зафиксировать бесплатно (Бета)';
      pb.addEventListener('click', function(ev) {
        ev.preventDefault();
        var scanner = document.getElementById('scanner') || document.getElementById('hma-role-select');
        if (scanner) scanner.scrollIntoView({ behavior: 'smooth' });
      });
    }
  }

  // 7. Контроль фиксации и показ кнопки печати А4 только после отправки хэша
  var btn = document.getElementById('cert-print-btn');
  var msg = document.getElementById('cert-activate-msg');
  var uci = document.getElementById('cert-user-contact');

  if (msg && msg.textContent.indexOf('Принято сетью Bitcoin') !== -1 && !window.HMA_LOCKED_HASH) {
    window.HMA_LOCKED_HASH = curHash;
  }

  var isLocked = Boolean(window.HMA_LOCKED_HASH && scanHash === window.HMA_LOCKED_HASH);
  if (trInput) trInput.disabled = isLocked;
  if (arInput) arInput.disabled = isLocked;
  if (confirmCb) confirmCb.disabled = isLocked;
  if (createBtn && isLocked) {
    createBtn.disabled = true;
    createBtn.style.opacity = '0.45';
    createBtn.style.cursor = 'not-allowed';
  }

  if (window.HMA_LOCKED_HASH && scanHash && scanHash.length === 64 && scanHash !== window.HMA_LOCKED_HASH) {
    window.HMA_LOCKED_HASH = '';
    if (msg) { msg.textContent = ''; msg.style.display = 'none'; }
    if (actBtn) {
      actBtn.style.display = 'block';
      actBtn.textContent = 'Зафиксировать в блокчейне';
    }
    if (uci) uci.style.display = 'block';
    if (trInput) trInput.disabled = false;
    if (arInput) arInput.disabled = false;
    if (confirmCb) { confirmCb.disabled = false; confirmCb.checked = false; }
  }

  if (btn && msg) {
    var canPrint = Boolean(window.HMA_LOCKED_HASH && curHash === window.HMA_LOCKED_HASH && formValid && isDeclared);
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
