(function fixCertUi() {
  var btn = document.getElementById('cert-print-btn');
  var sec = document.getElementById('hma-cert-section');
  if (btn && sec && btn.parentNode === sec) {
    sec.parentNode.insertBefore(btn, sec.nextSibling);
  }
  var tr = document.getElementById('cert-track');
  if (tr) {
    var clean = tr.textContent.replace(/(\.(zip|rar|7z|flp|als|logicx|rpp|ptx|cpr|mid|midi|wav|mp3|txt|pdf))+$/i, '').replace(/_/g, ' ').trim();
    if (tr.textContent !== clean) tr.textContent = clean;
  }
  setTimeout(fixCertUi, 500);
})();

document.addEventListener('click', function(e) {
  if (e.target && e.target.id === 'cert-print-btn') {
    window.print();
  }
});
