(function () {
  var BOT_HANDLE = '@humanmade_supportbot';
  var BOT_LINK = 'https://' + 't.me/' + 'humanmade_supportbot';

  // 1. Ровная шапка с подзаголовком "Криптографический реестр авторского права"
  var header = document.querySelector('header');
  if (header) {
    header.style.cssText = 'display:flex;align-items:center;justify-content:space-between;gap:10px;padding:12px 16px;background:#0b0e14;border-bottom:1px solid rgba(255,255,255,0.08);position:sticky;top:0;z-index:50;';
    var brandBox = header.querySelector('a:first-child, div:first-child');
    if (brandBox) {
      brandBox.innerHTML =
        '<div style="display:flex;align-items:center;gap:8px;">' +
          '<span style="font-size:20px;line-height:1;">🛡️</span>' +
          '<div style="line-height:1.2;">' +
            '<div style="font-weight:800;font-size:15px;letter-spacing:0.4px;color:#ffffff;white-space:nowrap;">HUMAN-MADE <span style="color:#f59e0b;">AUDIO</span></div>' +
            '<div style="font-size:10.5px;color:#9ca3af;font-weight:500;white-space:nowrap;">Криптографический реестр авторского права</div>' +
          '</div>' +
        '</div>';
    }
    var ctaBtn = header.querySelector('button, a:last-child');
    if (ctaBtn && ctaBtn !== brandBox) {
      ctaBtn.style.cssText = 'background:#f59e0b;color:#0b0e14;font-weight:700;font-size:12px;padding:9px 12px;border-radius:8px;border:none;white-space:nowrap;flex-shrink:0;text-decoration:none;cursor:pointer;';
      ctaBtn.textContent = 'Зафиксировать';
    }
  }

  // 2. Убираем две лишние синеватые иллюстрации (демо-скриншот под зоной загрузки и синюю карточку Midnight Synths) и пустую рамку вверху
  document.querySelectorAll('img').forEach(function (img) {
    var src = (img.getAttribute('src') || '').toLowerCase();
    var alt = (img.getAttribute('alt') || '').toLowerCase();
    var isHeroOrDemoMockup =
      src.indexOf('mockup') !== -1 ||
      src.indexOf('preview') !== -1 ||
      src.indexOf('demo') !== -1 ||
      src.indexOf('hero') !== -1 ||
      src.indexOf('cert') !== -1 ||
      alt.indexOf('midnight synths') !== -1 ||
      alt.indexOf('preview') !== -1 ||
      alt.indexOf('interface') !== -1;

    // Проверяем, не является ли картинка одной из 4 карточек примеров (Neon Horizon, Silence, Midnight, North Wind)
    var cardParent = img.closest('div');
    var cardText = cardParent ? cardParent.innerText : '';
    var isExampleCover = /Neon Horizon|Silence|Beatsmith Pro|North Wind/i.test(cardText);

    if (!isExampleCover && (isHeroOrDemoMockup || img.naturalWidth === 0)) {
      var wrapper = img.parentElement;
      img.style.display = 'none';
      if (wrapper && !wrapper.innerText.trim() && wrapper.querySelectorAll('input, button, canvas').length === 0) {
        wrapper.style.display = 'none';
      }
    }
  });

  // Дополнительно скрываем пустую тёмную рамку внизу первого экрана, если там нет текста и кнопок
  document.querySelectorAll('section > div, main > div').forEach(function (box) {
    if (box.offsetHeight > 60 && !box.innerText.trim() && box.querySelectorAll('input, button, canvas, svg').length === 0) {
      box.style.display = 'none';
    }
  });

  // 3. Делаем ровные круглые печати внутри всех карточек примеров (вместо обрезанных наклеек)
  document.querySelectorAll('div').forEach(function (card) {
    var txt = card.innerText || '';
    if (card.children.length >= 2 && /Neon Horizon|Silence|Beatsmith Pro|North Wind/i.test(txt) && txt.length < 260) {
      // Прячем маленькие обрезанные картинки-печати поверх обложки
      card.querySelectorAll('img').forEach(function (im) {
        if (im.offsetWidth > 0 && im.offsetWidth < 130) {
          im.style.display = 'none';
        }
      });
      // Находим контейнер обложки и ставим ровную круглую печать в правый нижний угол
      var coverImg = card.querySelector('img');
      if (coverImg && coverImg.parentElement && !coverImg.parentElement.querySelector('.hma-clean-seal')) {
        var wrap = coverImg.parentElement;
        wrap.style.position = 'relative';
        var seal = document.createElement('div');
        seal.className = 'hma-clean-seal';
        seal.style.cssText =
          'position:absolute;right:12px;bottom:12px;width:62px;height:62px;border-radius:50%;' +
          'background:radial-gradient(circle at 30% 30%, #1e293b, #090d16);' +
          'border:2px solid #f59e0b;box-shadow:0 4px 12px rgba(0,0,0,0.65);' +
          'display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;' +
          'color:#fbbf24;font-weight:800;font-size:7px;line-height:1.15;letter-spacing:0.3px;pointer-events:none;z-index:5;';
        seal.innerHTML = '<span style="font-size:13px;margin-bottom:1px;">🛡️</span><span>100%</span><span>HUMAN-MADE</span>';
        wrap.appendChild(seal);
      }
    }
  });

  // 4. Заменяем устаревшее упоминание (.pdf) на фото рукописи (JPG/PNG) в карточке The North Wind
  document.querySelectorAll('p, div, span').forEach(function (el) {
    if (el.children.length === 0 && el.textContent && el.textContent.indexOf('Текст (.pdf)') !== -1) {
      el.textContent = el.textContent.replace('Текст (.pdf)', 'Рукопись (JPG/PNG)');
    }
  });

  // 5. Актуальный подвал с рабочей ссылкой на @humanmade_supportbot
  var footer = document.querySelector('footer');
  if (footer) {
    footer.innerHTML =
      '© 2026 Human-Made Audio · Криптографический реестр авторского права<br><br>' +
      'Открытый бета-запуск · Автономный бот фиксации и поддержки в Telegram: ' +
      '<a href="' + BOT_LINK + '" target="_blank" style="color:#f59e0b;font-weight:700;text-decoration:none;">' + BOT_HANDLE + '</a>';
  }
})();
document.querySelectorAll('header div, header p, header span, main > section:first-of-type p, .subtitle').forEach(function (el) {
  if (el.textContent && el.textContent.indexOf('Криптографический реестр авторского права') !== -1 && el.children.length === 0) {
    el.style.textAlign = 'center';
    el.style.width = '100%';
    el.style.display = 'block';
  }
});
