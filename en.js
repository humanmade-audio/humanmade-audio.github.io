(function () {
  if (window.HMA_LANG !== 'en') return;
  var map = [
    ['Криптографический реестр авторского права', 'Cryptographic Copyright Registry'],
    ['100% Human-Made · Защита от ИИ-генераций', '100% Human-Made · Anti-AI Verification'],
    ['Докажите, что музыку и стихи создали вы, а не нейросеть', 'Prove Your Music & Lyrics Are Human-Made, Not AI'],
    ['Проверить исходники и создать сертификат', 'Scan Source Files & Issue Certificate'],
    ['Образец сертификата А4', 'Sample A4 Certificate'],
    ['Мы не можем украсть ваш трек, потому что у нас его нет', 'We Cannot Steal Your Track Because We Never Receive It'],
    ['Примеры верифицированных произведений всех 6 ролей', 'Verified Works Across All 6 Creative & Label Roles'],
    ['Кому и зачем нужна фиксация приоритета', 'Who Needs Priority Timestamping & Why'],
    ['Локальный рентген исходников и генерация отпечатка', 'Local Source X-Ray & SHA-256 Fingerprint'],
    ['Официальный сертификат А4 и фиксация в блокчейне', 'Official A4 Certificate & Bitcoin Timestamp'],
    ['СЕРТИФИКАТ КРИПТОГРАФИЧЕСКОЙ ФИКСАЦИИ ПРИОРИТЕТА', 'CERTIFICATE OF CRYPTOGRAPHIC PRIORITY'],
    ['Прозрачные тарифы без скрытых комиссий', 'Transparent Pricing · No Hidden Fees'],
    ['ЧАСТЫЕ ВОПРОСЫ · FAQ', 'FREQUENTLY ASKED QUESTIONS · FAQ'],
    ['Правовая сила, соавторство и блокчейн', 'Legal Validity, Co-Authorship & Blockchain'],
    ['0 ₽', '$0'],
    ['290 ₽', '$4.90'],
    ['1 490 ₽ / мес', '$19 / mo'],
    ['Попробовать бесплатно', 'Start Free'],
    ['Оформить релиз', 'Register Single Release'],
    ['Подключить Студию', 'Activate Studio Pro']
  ];
  function tr() {
    document.querySelectorAll('a[href="en.html"]').forEach(function (a) { a.href = 'index.html'; a.textContent = '🌐 RU'; });
    document.querySelectorAll('h1,h2,h3,p,div,span,button,a,option,summary').forEach(function (el) {
      if (el.children.length > 0) return;
      var t = (el.textContent || '').trim();
      for (var i = 0; i < map.length; i++) {
        if (t === map[i][0]) { el.textContent = map[i][1]; break; }
      }
    });
  }
  setInterval(tr, 400);
})();
