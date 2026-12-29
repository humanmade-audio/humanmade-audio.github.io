window.HMA_LOCKED_HASH = '';

(function syncPrintFlow() {
  var btn = document.getElementById('cert-print-btn');
  var msg = document.getElementById('cert-activate-msg');
  var actBtn = document.getElementById('cert-activate-btn');
  var uci = document.getElementById('cert-user-contact');
  var curHash = document.getElementById('cert-hash') ? document.getElementById('cert-hash').textContent.trim() : '';
  var tr = document.getElementById('cert-track');

  if (tr) {
    var clean = tr.textContent.replace(/(\.(zip|rar|7z|flp|als|logicx|rpp|ptx|cpr|mid|midi|wav|mp3|txt|pdf))+$/i, '').replace(/_/g, ' ').trim();
    if (tr.textContent !== clean) tr.textContent = clean;
  }

  if (msg && msg.textContent.indexOf('Принято сетью Bitcoin') !== -1 && !window.HMA_LOCKED_HASH) {
    window.HMA_LOCKED_HASH = curHash;
  }

  // Если загрузили новый файл (хэш изменился) — сбрасываем статус фиксации и прячем кнопку скачивания
  if (window.HMA_LOCKED_HASH && curHash && curHash !== window.HMA_LOCKED_HASH) {
    window.HMA_LOCKED_HASH = '';
    if (msg) { msg.textContent = ''; msg.style.display = 'none'; }
    if (actBtn) { actBtn.style.display = 'block'; actBtn.disabled = false; actBtn.textContent = 'Зафиксировать в блокчейне (3 бесплатно)'; }
    if (uci) uci.style.display = 'block';
  }

  if (btn && msg) {
    var isDone = Boolean(window.HMA_LOCKED_HASH && curHash === window.HMA_LOCKED_HASH);
    btn.style.display = isDone ? 'block' : 'none';
    if (isDone && btn.previousElementSibling !== msg) {
      msg.parentNode.insertBefore(btn, msg.nextSibling);
    }
  }
  setTimeout(syncPrintFlow, 350);
})();

document.addEventListener('click', function(e) {
  if (e.target && e.target.id === 'cert-print-btn') {
    window.print();
  }
});
