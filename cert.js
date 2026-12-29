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
    if (isDone && btn.previousElementSibling !== msg) {
      msg.parentNode.insertBefore(btn, msg.nextSibling);
    }
  }
  setTimeout(syncPrintFlow, 400);
})();

document.addEventListener('click', function(e) {
  if (e.target && e.target.id === 'cert-print-btn') {
    window.print();
  }
});
