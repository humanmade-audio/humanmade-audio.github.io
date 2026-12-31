(function() {
  if (window.__hmaCertInitialized) return;
  window.__hmaCertInitialized = true;

  var SITE_URL = 'https://' + 'humanmade-audio' + '.github.io/';
  var BOT_HANDLE = '@humanmade_supportbot';
  var BOT_URL = 'https://' + 't.me/humanmade_supportbot';
  var GATEWAY_URL = 'https://hma-ots-radmuzin.msk1.amvera.tech/digest';

  var currentLang = localStorage.getItem('hma_lang') || ((navigator.language || '').toLowerCase().startsWith('ru') ? 'ru' : 'en');

  // 1. Inject mobile & seal layout fixes + language toggle styles
  var style = document.createElement('style');
  style.textContent = `
    header, nav {
      display: flex !important;
      align-items: center !important;
      justify-content: space-between !important;
      gap: 8px !important;
      flex-wrap: nowrap !important;
    }
    header a, header > div:first-child, nav > div:first-child {
      display: inline-flex !important;
      align-items: center !important;
      gap: 6px !important;
      white-space: nowrap !important;
      flex-shrink: 1 !important;
      min-width: 0 !important;
    }
    @media (max-width: 480px) {
      header a, header > div:first-child, nav > div:first-child {
        font-size: 13px !important;
        letter-spacing: 0.02em !important;
      }
      header button, header a[href*="#"], nav button {
        padding: 8px 11px !important;
        font-size: 12px !important;
        white-space: nowrap !important;
        line-height: 1.15 !important;
      }
    }
    /* Fix circular stamps/seals clipping on showcase cards */
    [class*="card"], article, .showcase-item, div[style*="position: relative"], div[style*="position:relative"] {
      overflow: visible;
    }
    img[src*="badge"], img[src*="seal"], img[src*="stamp"], svg[class*="seal"], div[style*="bottom:"][style*="right:"] {
      max-width: 82px !important;
      max-height: 82px !important;
      right: 12px !important;
      bottom: 12px !important;
    }
    .hma-lang-btn {
      background: rgba(245, 158, 11, 0.14);
      border: 1px solid rgba(245, 158, 11, 0.45);
      color: #f59e0b;
      border-radius: 8px;
      padding: 6px 10px;
      font-size: 12px;
      font-weight: 700;
      cursor: pointer;
      white-space: nowrap;
      flex-shrink: 0;
      transition: background 0.2s;
    }
    .hma-lang-btn:hover {
      background: rgba(245, 158, 11, 0.26);
    }
    .hma-zk-banner {
      margin: 14px 0 18px 0;
      padding: 14px 16px;
      border-radius: 12px;
      background: rgba(245, 158, 11, 0.07);
      border: 1px solid rgba(245, 158, 11, 0.32);
      color: #e5e7eb;
      font-size: 13.5px;
      line-height: 1.55;
      text-align: left;
    }
    .hma-zk-banner strong {
      color: #fbbf24;
    }
    .hma-reject-box {
      margin-top: 12px;
      padding: 12px 14px;
      border-radius: 10px;
      background: rgba(239, 68, 68, 0.12);
      border: 1px solid rgba(239, 68, 68, 0.45);
      color: #fca5a5;
      font-size: 13.5px;
      line-height: 1.5;
    }
  `;
  document.head.appendChild(style);

  // 2. Fix header logo wrapping & clipped seals
  function fixLayoutAndSeals() {
    var header = document.querySelector('header') || document.querySelector('nav');
    if (header) {
      var elems = header.querySelectorAll('span, div, a');
      for (var i = 0; i < elems.length; i++) {
        var el = elems[i];
        if (el.children.length === 0 && /HUMAN-?\s*MADE/i.test(el.textContent) && el.textContent.length < 30) {
          el.textContent = 'HUMAN-MADE AUDIO';
          el.style.whiteSpace = 'nowrap';
        }
        if (el.children.length === 0 && /^AUDIO$/i.test(el.textContent.trim())) {
          el.style.display = 'none';
        }
      }

      if (!document.getElementById('hmaLangToggle')) {
        var langBtn = document.createElement('button');
        langBtn.id = 'hmaLangToggle';
        langBtn.type = 'button';
        langBtn.className = 'hma-lang-btn';
        langBtn.textContent = currentLang === 'ru' ? 'EN' : 'RU';
        langBtn.title = 'Switch language / Сменить язык';
        langBtn.onclick = function() {
          currentLang = currentLang === 'ru' ? 'en' : 'ru';
          localStorage.setItem('hma_lang', currentLang);
          langBtn.textContent = currentLang === 'ru' ? 'EN' : 'RU';
          applyTranslations();
        };
        var ctaBtn = header.querySelector('a[href*="#"], button:not(#hmaLangToggle)');
        if (ctaBtn && ctaBtn.parentNode === header) {
          header.insertBefore(langBtn, ctaBtn);
        } else {
          header.appendChild(langBtn);
        }
      }
    }

    // Ensure showcase card seals stay inside image container
    var allDivs = document.querySelectorAll('div');
    for (var j = 0; j < allDivs.length; j++) {
      var d = allDivs[j];
      var st = d.getAttribute('style') || '';
      if (st.indexOf('absolute') !== -1 && (d.innerHTML.indexOf('HUMAN-MADE') !== -1 || d.querySelector('svg'))) {
        d.style.right = '10px';
        d.style.bottom = '10px';
        d.style.transform = 'scale(0.88)';
        d.style.transformOrigin = 'bottom right';
      }
    }
  }

  // 3. Inject Zero-Knowledge & Strict Filter banner + update supported formats caption
  function injectSecurityBanner() {
    var fileInput = document.querySelector('input[type="file"]');
    if (!fileInput) return;

    // Update supported formats label inside dropzone
    var dropzone = fileInput.closest('div') || fileInput.parentElement;
    if (dropzone) {
      var texts = dropzone.querySelectorAll('p, span, div');
      for (var i = 0; i < texts.length; i++) {
        if (texts[i].children.length === 0 && /Поддерживаются|Supported/i.test(texts[i].textContent)) {
          texts[i].id = 'hmaSupportedLabel';
          texts[i].textContent = currentLang === 'ru'
            ? 'Поддерживаются: фото рукописей (.jpg, .png, .webp), архивы DAW (.zip, .flp, .als, .rpp), студийные мастера (.wav, .flac, .mid)'
            : 'Supported: manuscript photos (.jpg, .png, .webp), DAW archives (.zip, .flp, .als, .rpp), studio masters (.wav, .flac, .mid)';
        }
      }
    }

    if (!document.getElementById('hmaZkBanner')) {
      var banner = document.createElement('div');
      banner.id = 'hmaZkBanner';
      banner.className = 'hma-zk-banner';
      var target = dropzone ? dropzone.parentElement : fileInput.parentElement;
      if (target && dropzone) {
        target.insertBefore(banner, dropzone);
      }
    }
    updateBannerText();
  }

  function updateBannerText() {
    var banner = document.getElementById('hmaZkBanner');
    if (!banner) return;
    if (currentLang === 'ru') {
      banner.innerHTML =
        '🛡️ <strong>Строгий стандарт допуска + 100% Zero-Knowledge</strong><br>' +
        '• <strong>Приватность:</strong> ваш файл <u>не загружается на сервер</u> — браузер вычисляет SHA-256 отпечаток локально на вашем устройстве.<br>' +
        '• <strong>Что проходит проверку:</strong> фото рукописного черновика (<code>JPG/PNG/WEBP</code>), студийный мастер (<code>WAV/FLAC/MIDI</code>) или <code>ZIP</code>-архив с проектом DAW (<code>.flp, .als, .rpp</code> и др.) / 3+ стемами. Одиночные MP3 и голые TXT отклоняются.';
    } else {
      banner.innerHTML =
        '🛡️ <strong>Strict Admission Standard + 100% Zero-Knowledge</strong><br>' +
        '• <strong>Privacy:</strong> your file is <u>never uploaded to any server</u> — your browser computes the SHA-256 fingerprint locally on your device.<br>' +
        '• <strong>Accepted proofs:</strong> handwritten manuscript photo (<code>JPG/PNG/WEBP</code>), studio master (<code>WAV/FLAC/MIDI</code>), or <code>ZIP</code> archive with DAW project (<code>.flp, .als, .rpp</code>, etc.) / 3+ stems. Single MP3s and plain TXT files are rejected.';
    }
  }

  // 4. Strict Magic Bytes verification on file selection
  function verifyMagicBytes(buffer) {
    if (!buffer || buffer.byteLength < 16) {
      return {
        ok: false,
        msgRu: 'Файл пустой или повреждён.',
        msgEn: 'File is empty or corrupted.'
      };
    }
    var u8 = new Uint8Array(buffer);
    var hex4 = Array.from(u8.slice(0, 4)).map(function(b) { return b.toString(16).padStart(2, '0'); }).join('');
    var hex3 = hex4.slice(0, 6);
    var ascii12 = String.fromCharCode.apply(null, Array.from(u8.slice(0, 12)));

    // Manuscript photo (JPG, PNG, WEBP)
    if (hex3 === 'ffd8ff' || hex4 === '89504e47' || (ascii12.startsWith('RIFF') && ascii12.endsWith('WEBP'))) {
      return { ok: true };
    }
    // Studio Lossless Master / Score (WAV, FLAC, MIDI)
    if ((ascii12.startsWith('RIFF') && ascii12.endsWith('WAVE')) || hex4 === '664c6143' || hex4 === '4d546864') {
      return { ok: true };
    }
    // ZIP Archive with DAW project or >= 3 stems
    if (hex4 === '504b0304') {
      var sampleLen = Math.min(u8.length, 2500000);
      var str = '';
      for (var i = 0; i < sampleLen; i += 4096) {
        str += String.fromCharCode.apply(null, Array.from(u8.slice(i, Math.min(i + 4096, sampleLen))));
      }
      var lower = str.toLowerCase();
      var hasDaw = /\.(flp|als|rpp|logicx|ptx|cpr|cubase|aup3)\b/.test(lower);
      var stems = lower.match(/\.(wav|flac|aiff)\b/g) || [];
      if (hasDaw || stems.length >= 3) {
        return { ok: true };
      }
      return {
        ok: false,
        msgRu: '⛔️ Сертификация отклонена: внутри ZIP-архива не найдены файлы проекта DAW (.flp, .als, .rpp и др.) или минимум 3 дорожки WAV/FLAC.',
        msgEn: '⛔️ Certification rejected: no DAW project files (.flp, .als, .rpp, etc.) or at least 3 WAV/FLAC stems found inside the ZIP archive.'
      };
    }

    return {
      ok: false,
      msgRu: '⛔️ Сертификация отклонена: одиночный MP3/OGG или голый текстовый файл легко генерируются ИИ. Загрузите фото рукописи (JPG/PNG), студийный WAV/FLAC/MIDI или ZIP-архив с проектом DAW / стемами.',
      msgEn: '⛔️ Certification rejected: single MP3/OGG or plain text files are easily AI-generated. Upload a manuscript photo (JPG/PNG), studio WAV/FLAC/MIDI, or a ZIP archive with DAW project / stems.'
    };
  }

  function attachStrictFileGuard() {
    var fileInput = document.querySelector('input[type="file"]');
    if (!fileInput || fileInput.dataset.hmaGuardAttached) return;
    fileInput.dataset.hmaGuardAttached = '1';

    fileInput.addEventListener('change', function(e) {
      var oldErr = document.getElementById('hmaRejectBox');
      if (oldErr) oldErr.remove();

      var file = fileInput.files && fileInput.files[0];
      if (!file) return;

      var reader = new FileReader();
      reader.onload = function(ev) {
        var res = verifyMagicBytes(ev.target.result);
        if (!res.ok) {
          e.stopImmediatePropagation();
          fileInput.value = '';
          var box = document.createElement('div');
          box.id = 'hmaRejectBox';
          box.className = 'hma-reject-box';
          box.textContent = currentLang === 'ru' ? res.msgRu : res.msgEn;
          var parent = fileInput.closest('div') || fileInput.parentElement;
          if (parent) parent.appendChild(box);
        }
      };
      reader.readAsArrayBuffer(file.slice(0, 2600000));
    }, true);
  }

  // 5. Bilingual RU / EN translation dictionary for key UI blocks
  var dict = {
    '100% HUMAN-MADE · ЗАЩИТА ОТ ИИ-ГЕНЕРАЦИЙ': '100% HUMAN-MADE · AI-GENERATION PROTECTION',
    'Докажите, что музыку и стихи создали вы, а не нейросеть': 'Prove that your music and poetry were created by you, not by AI',
    'Автономный рентген исходников в браузере (проекты DAW, MIDI, черновики и EXIF рукописей), фиксация крипто-отпечатка в блокчейне Bitcoin и официальное свидетельство формата А4. 0 байт ваших файлов уходит на сервер.': 'Autonomous in-browser source X-ray (DAW projects, MIDI, drafts & manuscript EXIF), Bitcoin blockchain timestamping, and an official A4 certificate. 0 bytes of your files leave your device.',
    'Проверить исходники и создать сертификат': 'Verify Sources & Create Certificate',
    'Образец сертификата А4': 'Sample A4 Certificate',
    'Зафиксировать трек': 'Timestamp Track',
    'Выбрать файл на устройстве': 'Choose File on Device',
    'Зафиксировать в блокчейне (3 бесплатно)': 'Anchor in Blockchain (3 Free)',
    'Проверить квитанцию .ots и блок в сети Bitcoin на OpenTimestamps.org': 'Verify .ots receipt & Bitcoin block on OpenTimestamps.org'
  };

  function applyTranslations() {
    updateBannerText();
    var sup = document.getElementById('hmaSupportedLabel');
    if (sup) {
      sup.textContent = currentLang === 'ru'
        ? 'Поддерживаются: фото рукописей (.jpg, .png, .webp), архивы DAW (.zip, .flp, .als, .rpp), студийные мастера (.wav, .flac, .mid)'
        : 'Supported: manuscript photos (.jpg, .png, .webp), DAW archives (.zip, .flp, .als, .rpp), studio masters (.wav, .flac, .mid)';
    }

    var walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null, false);
    var node;
    while ((node = walker.nextNode())) {
      var trimmed = node.nodeValue.trim();
      if (!trimmed) continue;
      if (currentLang === 'en' && dict[trimmed]) {
        node.nodeValue = node.nodeValue.replace(trimmed, dict[trimmed]);
      } else if (currentLang === 'ru') {
        for (var ruKey in dict) {
          if (dict[ruKey] === trimmed) {
            node.nodeValue = node.nodeValue.replace(trimmed, ruKey);
          }
        }
      }
    }
    updateFooter();
  }

  // 6. Footer with clickable @humanmade_supportbot link
  function updateFooter() {
    var footer = document.querySelector('footer');
    if (!footer) return;
    if (currentLang === 'ru') {
      footer.innerHTML =
        '© 2026 Human-Made Audio · Криптографический реестр авторского права<br><br>' +
        'Открытый бета-запуск · Автономный бот фиксации и поддержки в Telegram: ' +
        '<a href="' + BOT_URL + '" target="_blank" style="color:#f59e0b;font-weight:700;text-decoration:none;">' + BOT_HANDLE + '</a>';
    } else {
      footer.innerHTML =
        '© 2026 Human-Made Audio · Cryptographic Copyright Registry<br><br>' +
        'Open Beta · Autonomous Telegram Timestamping & Support Bot: ' +
        '<a href="' + BOT_URL + '" target="_blank" style="color:#f59e0b;font-weight:700;text-decoration:none;">' + BOT_HANDLE + '</a>';
    }
  }

  function initAll() {
    fixLayoutAndSeals();
    injectSecurityBanner();
    attachStrictFileGuard();
    updateFooter();
    if (currentLang === 'en') {
      applyTranslations();
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initAll);
  } else {
    initAll();
  }
})();
