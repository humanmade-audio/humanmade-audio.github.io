(function () {
  var SITE_BOT_URL = 'https://t.me/humanmade_supportbot';
  var GATEWAY_URL = 'https://hma-ots-radmuzin.msk1.amvera.tech/digest';

  function injectSecurityBanner() {
    if (document.getElementById('hma-zk-security-banner')) return;
    var fileInput = document.querySelector('input[type="file"]');
    if (!fileInput) return;

    var banner = document.createElement('div');
    banner.id = 'hma-zk-security-banner';
    banner.style.cssText = [
      'margin: 14px 0',
      'padding: 14px 16px',
      'border-radius: 12px',
      'background: rgba(245, 158, 11, 0.08)',
      'border: 1px solid rgba(245, 158, 11, 0.35)',
      'color: #e5e7eb',
      'font-size: 13px',
      'line-height: 1.5',
      'text-align: left'
    ].join(';');

    banner.innerHTML =
      '<div style="font-weight:700;color:#fbbf24;margin-bottom:6px;">🛡️ Строгий стандарт допуска + 100% Zero-Knowledge</div>' +
      '<div style="margin-bottom:6px;">• <b>Приватность:</b> ваш файл <u>не загружается на сервер</u> — браузер вычисляет SHA-256 отпечаток локально на вашем устройстве.</div>' +
      '<div>• <b>Что проходит проверку:</b> фото рукописного черновика (<code>JPG/PNG/WEBP</code>), студийный мастер (<code>WAV/FLAC/MIDI</code>) или <code>ZIP</code>-архив с проектом DAW (<code>.flp, .als, .rpp</code> и др.) / 3+ стемами. Одиночные MP3 и голые TXT отклоняются.</div>';

    var host = fileInput.closest('label') || fileInput.parentElement;
    if (host && host.parentElement) {
      host.parentElement.insertBefore(banner, host);
    }
  }

  function checkMagicBytes(buf, fileName) {
    var u8 = new Uint8Array(buf);
    if (u8.length < 16) {
      return { ok: false, reason: 'Файл пустой или повреждён.' };
    }

    var hex4 = '';
    for (var i = 0; i < 4; i++) {
      hex4 += ('0' + u8[i].toString(16)).slice(-2);
    }
    var hex3 = hex4.slice(0, 6);
    var ascii12 = '';
    for (var j = 0; j < 12; j++) {
      ascii12 += String.fromCharCode(u8[j]);
    }

    // 1. Фотофиксация рукописи (JPG / PNG / WEBP)
    var isJpg = hex3 === 'ffd8ff';
    var isPng = hex4 === '89504e47';
    var isWebp = ascii12.indexOf('RIFF') === 0 && ascii12.slice(8, 12) === 'WEBP';
    if (isJpg || isPng || isWebp) {
      return { ok: true, label: 'Фотофиксация рукописи (Оригинал изображения)' };
    }

    // 2. Студийный несжатый мастер (WAV / FLAC) или ноты (MIDI)
    var isWav = ascii12.indexOf('RIFF') === 0 && ascii12.slice(8, 12) === 'WAVE';
    var isFlac = hex4 === '664c6143';
    var isMidi = hex4 === '4d546864';
    if (isWav || isFlac || isMidi) {
      return { ok: true, label: 'Студийный мастер / MIDI-партитура' };
    }

    // 3. ZIP-архив с проектом DAW или мультитрек-стемами
    if (hex4 === '504b0304') {
      var sampleLen = Math.min(u8.length, 2 * 1024 * 1024);
      var str = '';
      for (var k = 0; k < sampleLen; k++) {
        str += String.fromCharCode(u8[k]);
      }
      var lower = str.toLowerCase();
      var hasDaw = /\.(flp|als|rpp|logicx|ptx|cpr|cubase|aup3)\b/.test(lower);
      var stemMatches = lower.match(/\.(wav|flac|aiff)\b/g) || [];
      if (hasDaw || stemMatches.length >= 3) {
        return { ok: true, label: 'Архив студийных исходников (DAW / Мультитрек)' };
      }
      return {
        ok: false,
        reason: 'Внутри ZIP-архива не найдены файлы проекта DAW (.flp, .als, .rpp и др.) или минимум 3 дорожки WAV/FLAC.'
      };
    }

    return {
      ok: false,
      reason: 'Одиночный MP3/OGG или голый текстовый файл не подтверждают живое авторство (легко генерируются ИИ).\n\nЗагрузите:\n• Для стихов/текстов — фото рукописного черновика на бумаге (JPG/PNG);\n• Для музыки — ZIP-архив с проектом DAW / стемами или студийный WAV / FLAC / MIDI.'
    };
  }

  function showFilterStatus(ok, text) {
    var box = document.getElementById('hma-filter-result');
    if (!box) {
      box = document.createElement('div');
      box.id = 'hma-filter-result';
      var banner = document.getElementById('hma-zk-security-banner');
      if (banner && banner.parentElement) {
        banner.parentElement.insertBefore(box, banner.nextSibling);
      } else {
        document.body.prepend(box);
      }
    }
    box.style.cssText = [
      'margin: 10px 0 14px',
      'padding: 12px 14px',
      'border-radius: 10px',
      'font-size: 13px',
      'line-height: 1.45',
      'white-space: pre-line',
      ok
        ? 'background: rgba(16, 185, 129, 0.12); border: 1px solid rgba(16, 185, 129, 0.45); color: #6ee7b7;'
        : 'background: rgba(239, 68, 68, 0.14); border: 1px solid rgba(239, 68, 68, 0.5); color: #fca5a5;'
    ].join(';');
    box.textContent = ok
      ? '✅ Проверка Magic Bytes пройдена: ' + text + '. Файл не покидает ваш браузер.'
      : '⛔️ Сертификация отклонена: ' + text;
  }

  function attachStrictFileGuard() {
    document.addEventListener('change', function (ev) {
      var input = ev.target;
      if (!input || input.type !== 'file' || !input.files || !input.files[0]) return;
      var file = input.files[0];

      var sliceSize = Math.min(file.size, 2 * 1024 * 1024);
      var reader = new FileReader();
      reader.onload = function (e) {
        var res = checkMagicBytes(e.target.result, file.name);
        if (!res.ok) {
          ev.stopImmediatePropagation();
          input.value = '';
          window.__HMA_VERIFIED_EVIDENCE__ = null;
          showFilterStatus(false, res.reason);
          alert('⛔️ Сертификация отклонена\n\n' + res.reason);
        } else {
          window.__HMA_VERIFIED_EVIDENCE__ = res.label;
          showFilterStatus(true, res.label);
        }
      };
      reader.readAsArrayBuffer(file.slice(0, sliceSize));
    }, true);
  }

  function updateFooterBotLink() {
    var footer = document.querySelector('footer');
    if (footer && !footer.dataset.hmaBotLinked) {
      footer.dataset.hmaBotLinked = '1';
      footer.innerHTML =
        '© 2026 Human-Made Audio · Криптографический реестр авторского права<br><br>' +
        'Открытый бета-запуск · Автономный бот фиксации и поддержки в Telegram: ' +
        '<a href="' + SITE_BOT_URL + '" target="_blank" style="color:#f59e0b;font-weight:700;text-decoration:none;">@humanmade_supportbot</a>';
    }
  }

  function init() {
    injectSecurityBanner();
    attachStrictFileGuard();
    updateFooterBotLink();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
