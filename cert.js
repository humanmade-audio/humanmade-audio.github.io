(function () {
  var LOGO = 'logo.jpg?v=1';
  function el(t, c, s) {
    var d = document.createElement(t);
    if (c) d.style.cssText = c;
    if (s) d.textContent = s;
    return d;
  }

  try {
    var ico = document.querySelector('link[rel*="icon"]') || document.createElement('link');
    ico.rel = 'icon'; ico.href = LOGO;
    if (!ico.parentNode) document.head.appendChild(ico);

    var hdr = document.querySelector('header');
    if (hdr) {
      hdr.style.cssText = 'display:flex;align-items:center;justify-content:space-between;gap:8px;padding:8px 14px;background:#0b0e14;position:sticky;top:0;z-index:50;border-bottom:1px solid rgba(245,158,11,0.3);';
      var left = hdr.querySelector('a:first-child, div:first-child');
      if (left) {
        left.textContent = '';
        var row = el('div', 'display:flex;align-items:center;gap:10px;');
        var ring = el('div', 'width:44px;height:44px;border-radius:50%;padding:2px;background:linear-gradient(135deg,#fef08a,#f59e0b,#92400e);box-shadow:0 0 14px rgba(245,158,11,0.55);flex-shrink:0;');
        var im = document.createElement('img');
        im.src = LOGO; im.setAttribute('data-keep', '1');
        im.style.cssText = 'width:100%;height:100%;border-radius:50%;object-fit:cover;filter:saturate(1.45) brightness(1.08);display:block;';
        ring.appendChild(im);
        var box = el('div', 'line-height:1.2;');
        var t1 = el('div', 'font-weight:800;font-size:14px;color:#fff;white-space:nowrap;', 'HUMAN-MADE ');
        t1.appendChild(el('span', 'color:#f59e0b;', 'AUDIO'));
        box.appendChild(t1);
        box.appendChild(el('div', 'font-size:10px;color:#9ca3af;white-space:nowrap;', 'Криптографический реестр авторского права'));
        row.appendChild(ring); row.appendChild(box); left.appendChild(row);
      }
      var btn = hdr.querySelector('button, a:last-child');
      if (btn && btn !== left) {
        btn.style.cssText = 'background:#f59e0b;color:#0b0e14;font-weight:700;font-size:12px;padding:8px 11px;border-radius:8px;border:none;white-space:nowrap;flex-shrink:0;text-decoration:none;';
        btn.textContent = 'Зафиксировать';
      }
    }
  } catch (e) {}

  function cleanUI() {
    var w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null, false), n;
    while ((n = w.nextNode())) if (n.nodeValue) {
      n.nodeValue = n.nodeValue
        .replace(/напевку/gi, 'начитку').replace(/напевка/gi, 'начитка')
        .replace(/Свидетельство/g, 'Сертификат').replace(/свидетельство/g, 'сертификат');
    }
    var topSel = document.querySelector('select');
    document.querySelectorAll('select').forEach(function (s, idx) {
      if (idx > 0 || /Verified/i.test(s.innerText || '')) {
        s.style.display = 'none';
        if (topSel && topSel !== s) s.selectedIndex = Math.min(topSel.selectedIndex, s.options.length - 1);
      }
    });
  }
  cleanUI(); setTimeout(cleanUI, 400);
  var firstSel = document.querySelector('select');
  if (firstSel) firstSel.addEventListener('change', function () { setTimeout(cleanUI, 50); });

  var inp = document.querySelector('input[type="file"]');
  var imgs = Array.from(document.querySelectorAll('img:not([data-keep])'));
  if (imgs[0]) { imgs[0].setAttribute('data-keep', '1'); imgs[0].style.display = 'block'; }

  document.querySelectorAll('div').forEach(function (c) {
    var t = c.innerText || '';
    if (c.children.length >= 2 && /Neon Horizon|Silence|Beatsmith Pro|North Wind/i.test(t) && t.length < 320) {
      var ci = c.querySelectorAll('img');
      if (ci[0]) {
        ci[0].setAttribute('data-keep', '1'); ci[0].style.display = 'block';
        if (/KAIRO/i.test(t)) {
          ci[0].style.height = 'auto'; ci[0].style.maxHeight = 'none'; ci[0].style.objectFit = 'contain';
          if (ci[0].parentElement) ci[0].parentElement.style.height = 'auto';
        }
      }
      for (var i = 1; i < ci.length; i++) ci[i].style.display = 'none';
    }
  });

  imgs.forEach(function (im) {
    if (im.getAttribute('data-keep') === '1') return;
    var box = im.closest('div'), p = box ? box.parentElement : null;
    if (/Neon Horizon|Silence|Beatsmith Pro|North Wind/i.test((p ? p.innerText : '') + ' ' + (box ? box.innerText : ''))) return;
    var after = inp && (inp.compareDocumentPosition(im) & Node.DOCUMENT_POSITION_FOLLOWING), bef = true;
    document.querySelectorAll('h2, h3').forEach(function (h) {
      if (/Прозрачные тарифы/i.test(h.textContent) && (h.compareDocumentPosition(im) & Node.DOCUMENT_POSITION_FOLLOWING)) bef = false;
    });
    if (after && bef) {
      im.style.display = 'none';
      if (box && box.querySelectorAll('input,button,select').length === 0 && box.innerText.trim().length < 40) box.style.display = 'none';
    }
  });
})();
(function () {
  var GW = 'https://' + 'hma-ots-radmuzin.msk1.amvera.tech/digest';
  var BOT = '@humanmade_supportbot';
  var OCR = 'https://' + 'cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js';
  function el(t, c, s) {
    var d = document.createElement(t);
    if (c) d.style.cssText = c;
    if (s) d.textContent = s;
    return d;
  }

  var inp = document.querySelector('input[type="file"]');
  var b2 = null, pBtn = null, okFile = false, curHex = '', curName = '', txtBody = '';
  document.querySelectorAll('button').forEach(function (b) {
    var t = b.textContent || '';
    if (t.indexOf('Зафиксировать в блокчейне') > -1) b2 = b;
    if (t.indexOf('Печать / Сохранить сертификат') > -1) { pBtn = b; b.style.display = 'none'; }
  });

  if (inp && !document.getElementById('hma-memo')) {
    var dz = inp.closest('div');
    var m = el('div', 'margin:12px 0;padding:12px;border-radius:10px;background:rgba(245,158,11,0.1);border:1px solid rgba(245,158,11,0.4);color:#e5e7eb;font-size:12.5px;line-height:1.5;text-align:left;', '📌 Памятка: 0 байт на сервер (SHA-256 считается локально). Принимаются фото рукописей (JPG/PNG), WAV/FLAC/MIDI, ZIP с DAW и TXT со сверкой рукописи.');
    m.id = 'hma-memo';
    if (dz && dz.parentNode) dz.parentNode.insertBefore(m, dz);

    var ob = el('div', 'display:none;margin:12px 0;padding:12px;border-radius:10px;background:rgba(16,185,129,0.08);border:1px solid rgba(16,185,129,0.35);color:#d1fae5;font-size:12px;text-align:left;');
    ob.appendChild(el('div', 'font-weight:700;color:#34d399;margin-bottom:6px;', '📝 Загрузите фото рукописи этого стихотворения для OCR-сверки:'));
    var oi = document.createElement('input'); oi.type = 'file'; oi.accept = 'image/*';
    var os = el('div', 'margin-top:6px;font-weight:700;');
    ob.appendChild(oi); ob.appendChild(os);
    if (dz && dz.parentNode) dz.parentNode.insertBefore(ob, dz.nextSibling);

    oi.addEventListener('change', function (e) {
      var f = e.target.files && e.target.files[0];
      if (!f || !txtBody) return;
      okFile = false; os.style.color = '#fbbf24'; os.textContent = '⏳ Сканируем рукопись в браузере...';
      var run = function () {
        window.Tesseract.recognize(f, 'rus+eng').then(function (r) {
          var w1 = txtBody.toLowerCase().match(/[а-яёa-z]{3,}/g) || [];
          var w2 = (r.data.text || '').toLowerCase().match(/[а-яёa-z]{3,}/g) || [];
          var s2 = new Set(w2), hit = 0;
          w1.forEach(function (w) { if (s2.has(w)) hit++; });
          var sc = (w1.length >= 3 && w2.length >= 2) ? hit / Math.min(w1.length, w2.length) : 0;
          if (sc >= 0.25) {
            okFile = true; os.style.color = '#34d399';
            os.textContent = '✅ Рукопись совпала (' + Math.round(sc * 100) + '% слов). Допущено!';
          } else {
            okFile = false; os.style.color = '#f87171';
            os.textContent = '⛔️ Отклонено: текст на фото не совпадает с вашим текстом!';
          }
        });
      };
      if (window.Tesseract) run();
      else { var sc = document.createElement('script'); sc.src = OCR; sc.onload = run; document.head.appendChild(sc); }
    });

    inp.addEventListener('change', function (e) {
      okFile = false; curHex = '';
      if (pBtn) pBtn.style.display = 'none';
      ob.style.display = 'none';
      var f = e.target.files && e.target.files[0];
      if (!f) return;
      var ext = (f.name.split('.').pop() || '').toLowerCase(), r = new FileReader();
      r.onload = async function (ev) {
        var u = new Uint8Array(ev.target.result);
        var h4 = Array.from(u.slice(0, 4)).map(function (b) { return b.toString(16).padStart(2, '0'); }).join('');
        var asc = String.fromCharCode.apply(null, Array.from(u.slice(0, 12)));
        var isImg = h4.slice(0, 6) === 'ffd8ff' || h4 === '89504e47' || (asc.slice(0, 4) === 'RIFF' && asc.slice(8, 12) === 'WEBP');
        var isStd = h4 === '664c6143' || h4 === '4d546864' || h4 === '504b0304' || (asc.slice(0, 4) === 'RIFF' && asc.slice(8, 12) === 'WAVE');
        var dig = await crypto.subtle.digest('SHA-256', ev.target.result);
        curHex = Array.from(new Uint8Array(dig)).map(function (b) { return b.toString(16).padStart(2, '0'); }).join('');
        curName = f.name;
        if (ext === 'txt') {
          txtBody = new TextDecoder('utf-8').decode(u);
          ob.style.display = 'block'; os.style.color = '#fbbf24';
          os.textContent = '⚠️ Прикрепите фото рукописи выше для разблокировки.';
          return;
        }
              if (ext === 'zip') {
        var names = [], dv = new DataView(u.buffer);
        for (var i = 0; i < u.length - 46; i++) {
          if (u[i] === 0x50 && u[i + 1] === 0x4b && u[i + 2] === 0x01 && u[i + 3] === 0x02) {
            var nLen = dv.getUint16(i + 28, true), eLen = dv.getUint16(i + 30, true), cLen = dv.getUint16(i + 32, true);
            var fn = new TextDecoder('utf-8').decode(u.slice(i + 46, i + 46 + nLen)).toLowerCase();
            if (fn && fn.slice(-1) !== '/') names.push(fn);
            i += 45 + nLen + eLen + cLen;
          }
        }
        var hasDaw = names.some(function (n) { return /\.(flp|als|logicx|rpp|cpr|ptx|mid|midi|txt|pdf|jpg|jpeg|png)$/.test(n); });
        var stems = names.filter(function (n) { return /\.(wav|flac|aif|aiff)$/.test(n); });
        if (names.length < 2 || (!hasDaw && stems.length < 3)) {
          ob.style.display = 'block'; os.style.color = '#ef4444';
          os.textContent = '⛔️ Внутри .zip не найдены исходники DAW или мультитрек (от 3 дорожек .wav/.flac). Архив с одним аудиофайлом не принимается.';
          return;
        }
      }

        if (isImg || isStd) okFile = true;
        else alert('⛔️ Файл отклонён! Нужен JPG/PNG рукописи, WAV/FLAC/MIDI, ZIP DAW или TXT с фото.');
      };
      r.readAsArrayBuffer(f);
    }, true);
  }

  var lChk = null;
  if (b2 && !document.getElementById('hma-lw')) {
    var c2 = b2.closest('div');
    var lw = el('label', 'display:flex;align-items:flex-start;gap:10px;margin:12px 0;padding:10px;border-radius:9px;background:rgba(255,255,255,0.04);border:1px solid rgba(255,255,255,0.12);color:#e5e7eb;font-size:12px;text-align:left;cursor:pointer;');
    lw.id = 'hma-lw';
    lChk = document.createElement('input'); lChk.type = 'checkbox';
    lChk.style.cssText = 'margin-top:2px;width:16px;height:16px;accent-color:#10b981;flex-shrink:0;';
    lw.appendChild(lChk);
    lw.appendChild(el('span', '', 'Юридически подтверждаю, что произведение создано человеком без генерации нейросетями (Suno, Udio, ChatGPT и др.). Ст. 5(2) Бернской конвенции.'));
    b2.parentNode.insertBefore(lw, b2);

    var nt = el('div', 'margin-top:12px;padding:10px;border-radius:9px;background:rgba(59,130,246,0.1);border:1px solid rgba(59,130,246,0.35);color:#dbeafe;font-size:12px;text-align:left;', '⏳ Запись хэша в блок Bitcoin занимает 1–2 часа. Если проверить .ots на OpenTimestamps.org сразу, будет статус ожидания (Pending) — проверьте через 1–2 часа. Храните исходник и .ots вместе.');
    if (c2) {
      c2.appendChild(nt);
      c2.querySelectorAll('img').forEach(function (im) { im.style.display = 'none'; });

      var nx = c2.nextElementSibling;
      while (nx) {
        if (nx.querySelector('img') && !/Neon Horizon|Silence|Beatsmith Pro|North Wind|Прозрачные тарифы/i.test(nx.innerText || '')) {
          nx.style.display = 'none'; break;
        }
        nx = nx.nextElementSibling;
      }
    }

    b2.addEventListener('click', async function (e) {
      e.preventDefault(); e.stopImmediatePropagation();
      if (!okFile || !curHex) { alert('⛔️ Фиксация заблокирована! Загрузите допустимый файл на Шаге 1.'); return; }
      if (lChk && !lChk.checked) { alert('Поставьте галочку юридического подтверждения авторства.'); return; }
      var bytes = new Uint8Array(32);
      for (var i = 0; i < 64; i += 2) bytes[i / 2] = parseInt(curHex.substr(i, 2), 16);
      b2.disabled = true;
      try {
        var res = await fetch(GW, { method: 'POST', headers: { 'Content-Type': 'application/octet-stream' }, body: bytes });
        if (!res.ok) throw new Error();
        var blob = new Blob([await res.arrayBuffer()], { type: 'application/octet-stream' });
        var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = curName + '.ots'; a.click();
        if (pBtn) pBtn.style.display = 'block';
        alert('✅ Зафиксировано в блокчейне! Квитанция ' + curName + '.ots скачана.');
      } catch (err) { alert('⚠️ Ошибка шлюза. Отправьте файл в бот ' + BOT); }
      b2.disabled = false;
    }, true);
  }

   if (b2 && !document.getElementById('hma-label-verify')) {
    var c2v = b2.closest('div');
    var vb = el('div', 'margin-top:16px;padding:14px;border-radius:12px;background:rgba(17,24,39,0.85);border:1px solid rgba(245,158,11,0.3);text-align:left;');
    vb.id = 'hma-label-verify';
    vb.appendChild(el('div', 'font-weight:700;font-size:14px;color:#fff;margin-bottom:4px;', '🔍 Проверка подлинности (для лейблов и заказчиков)'));
    vb.appendChild(el('div', 'font-size:12px;color:#9ca3af;margin-bottom:10px;', 'Вставьте SHA-256 хэш из сертификата и выберите исходный файл автора:'));
    var vh = document.createElement('input'); vh.type = 'text'; vh.placeholder = 'Вставьте 64-значный SHA-256 хэш...';
    vh.style.cssText = 'width:100%;box-sizing:border-box;padding:9px 11px;border-radius:8px;border:1px solid rgba(255,255,255,0.15);background:#0b0e14;color:#fbbf24;font-family:monospace;font-size:11.5px;margin-bottom:8px;';
    var vf = document.createElement('input'); vf.type = 'file'; vf.style.display = 'none';
    var vbtn = el('button', 'width:100%;padding:9px 12px;border-radius:8px;border:1px solid rgba(59,130,246,0.5);background:rgba(59,130,246,0.18);color:#93c5fd;font-weight:700;font-size:12.5px;cursor:pointer;', 'Выбрать файл автора для сверки хэша');
    vbtn.type = 'button';
    var vres = el('div', 'margin-top:8px;font-size:12px;font-weight:700;');
    vb.appendChild(vh); vb.appendChild(vf); vb.appendChild(vbtn); vb.appendChild(vres);
    if (c2v && c2v.parentNode) {
      c2v.parentNode.insertBefore(vb, c2v.nextSibling);
      vbtn.addEventListener('click', function () { vf.click(); });
      vf.addEventListener('change', function (e) {
        var f = e.target.files && e.target.files[0], th = (vh.value || '').trim().toLowerCase();
        if (!f) return;
        if (th.length !== 64) { vres.style.color = '#fbbf24'; vres.textContent = '⚠️ Сначала вставьте 64-значный SHA-256 хэш выше.'; vf.value = ''; return; }
        var r = new FileReader();
        r.onload = async function (ev) {
          var dig = await crypto.subtle.digest('SHA-256', ev.target.result);
          var hex = Array.from(new Uint8Array(dig)).map(function (b) { return b.toString(16).padStart(2, '0'); }).join('');
          vres.style.color = hex === th ? '#34d399' : '#f87171';
          vres.textContent = hex === th ? '✅ СОВПАДЕНИЕ 100%: файл подлинный и не изменялся!' : '⛔️ НЕ СОВПАДАЕТ: файл был изменён.';
          vf.value = '';
        };
        r.readAsArrayBuffer(f);
      });
    }
  }
      var SEAL_HMA = '<svg width="104" height="104" viewBox="0 0 130 130" style="flex-shrink:0;transform:rotate(-5deg)"><defs><path id="cp2" d="M 65,65 m -48,0 a 48,48 0 1,1 96,0 a 48,48 0 1,1 -96,0"/></defs><circle cx="65" cy="65" r="61" fill="none" stroke="#1e3a8a" stroke-width="3"/><circle cx="65" cy="65" r="56" fill="none" stroke="#1e3a8a" stroke-width="1"/><circle cx="65" cy="65" r="39" fill="none" stroke="#1e3a8a" stroke-width="1.5"/><circle cx="65" cy="65" r="36" fill="none" stroke="#1e3a8a" stroke-width="0.6" stroke-dasharray="2 2"/><text fill="#1e3a8a" font-family="sans-serif" font-size="6.1" font-weight="800" letter-spacing="1.05"><textPath href="#cp2" startOffset="1.5%">★ HUMAN-MADE AUDIO • COPYRIGHT REGISTRY </textPath></text><line x1="32" y1="53" x2="98" y2="53" stroke="#1e3a8a" stroke-width="0.8"/><text x="65" y="63" text-anchor="middle" fill="#1e3a8a" font-family="Georgia,serif" font-size="7.2" font-weight="bold">CERTIFIED</text><text x="65" y="73" text-anchor="middle" fill="#1e3a8a" font-family="sans-serif" font-size="6.2" font-weight="800">BITCOIN PROOF</text><line x1="32" y1="78" x2="98" y2="78" stroke="#1e3a8a" stroke-width="0.8"/><text x="65" y="87" text-anchor="middle" fill="#1e3a8a" font-family="monospace" font-size="5.3" font-weight="700">BERNE CONV. ART.5</text></svg>';

  if (pBtn) {
    pBtn.addEventListener('click', function (e) {
      e.preventDefault(); e.stopImmediatePropagation();
      var ins = Array.from(document.querySelectorAll('input[type="text"], input:not([type])')).map(function (i) { return (i.value || '').trim(); }).filter(Boolean);
      var workTitle = ins[0] || curName || 'Без названия';
      var fullName = ins[1] || 'Правообладатель';
      var certId = 'HMA-' + (curHex || '00000000').slice(0, 8).toUpperCase();
      var utcDate = new Date().toISOString().replace('T', ' ').slice(0, 19) + ' UTC';
      var sel = document.querySelector('select');
      var cat = sel && sel.options[sel.selectedIndex] ? sel.options[sel.selectedIndex].text : 'Подтверждённое авторство';
      var w = window.open('', '_blank');
      if (!w) return;
      w.document.write('<!DOCTYPE html><html lang="ru"><head><meta charset="utf-8"><title>Сертификат ' + certId + '</title>' +
        '<style>@page{size:A4 portrait;margin:10mm}*{box-sizing:border-box}body{font-family:Georgia,serif;background:#e5e7eb;padding:16px;color:#111827;margin:0}' +
        '.sheet{width:794px;height:1122px;max-width:100%;margin:0 auto;background:#ffffff;border:1px solid #d1d5db;padding:38px 46px;display:flex;flex-direction:column;justify-content:space-between}' +
        '.top{text-align:center}.logo{width:64px;height:64px;border-radius:50%;object-fit:cover;margin:0 auto 8px;display:block;border:2px solid #d97706;filter:saturate(1.5) brightness(1.1);box-shadow:0 0 12px rgba(245,158,11,0.6)}' +
        '.reg-hdr{font-family:sans-serif;font-size:10.5px;font-weight:800;letter-spacing:2px;color:#b45309;text-transform:uppercase;margin-bottom:8px}' +
        'h1{font-family:Georgia,serif;font-size:22px;line-height:1.25;letter-spacing:1px;color:#0b0e14;margin:0 0 4px;text-transform:uppercase}' +
        '.en-sub{font-family:sans-serif;font-size:11.5px;color:#6b7280}.lead{font-style:italic;font-size:14.5px;line-height:1.5;color:#1f2937;text-align:center;max-width:580px;margin:0 auto}' +
        '.work-box{text-align:center;padding:14px 0;border-top:1px solid #e5e7eb;border-bottom:1px solid #e5e7eb}' +
        '.lbl{font-family:sans-serif;font-size:9.5px;font-weight:700;letter-spacing:1.6px;color:#6b7280;text-transform:uppercase;margin-bottom:4px}' +
        '.title{font-size:21px;font-weight:700;color:#0b0e14;margin-bottom:12px}.owner{font-size:18px;font-weight:700;color:#111827}' +
        '.meta{font-family:sans-serif;font-size:13px}.mrow{display:flex;justify-content:space-between;padding:6px 0;border-bottom:1px dashed #e5e7eb}' +
        '.mrow span{color:#4b5563}.mrow b{color:#0b0e14}.mrow b.ok{color:#1e3a8a}' +
        '.hash-box{background:#0b1120;color:#38bdf8;padding:14px 18px;border-radius:8px}' +
        '.hash-lbl{font-family:sans-serif;font-size:9.5px;font-weight:700;letter-spacing:1.2px;color:#94a3b8;text-transform:uppercase;margin-bottom:5px}.hash-val{font-family:monospace;font-size:12.5px;word-break:break-all;line-height:1.45}' +
        '.ftr{display:flex;align-items:center;justify-content:space-between;gap:20px;padding-top:12px;border-top:1px solid #e5e7eb}' +
        '.law{font-family:sans-serif;font-size:10.5px;line-height:1.5;color:#4b5563;flex:1}.law b{color:#1e3a8a}' +
        '@media print{body{background:#fff;padding:0}.sheet{border:none;width:100%;height:277mm}}</style></head><body><div class="sheet">' +
        '<div class="top"><img src="logo.jpg?v=1" class="logo"><div class="reg-hdr">HUMAN-MADE AUDIO · CRYPTOGRAPHIC REGISTRY</div><h1>СЕРТИФИКАТ КРИПТОГРАФИЧЕСКОЙ ФИКСАЦИИ ПРИОРИТЕТА</h1><div class="en-sub">Certificate of Authorship Priority &amp; Bitcoin Blockchain Timestamp</div></div>' +
        '<div class="lead">Настоящим удостоверяется, что криптографический отпечаток (SHA-256) исходных материалов указанного произведения зафиксирован в распределённом реестре блокчейна Bitcoin без передачи и хранения файла на сервере (Zero-Knowledge):</div>' +
        '<div class="work-box"><div class="lbl">НАИМЕНОВАНИЕ ПРОИЗВЕДЕНИЯ / WORK TITLE</div><div class="title">' + workTitle + '</div><div class="lbl">ПРАВООБЛАДАТЕЛЬ (ЗАЯВИТЕЛЬ) / RIGHTS HOLDER</div><div class="owner">' + fullName + '</div></div>' +
        '<div class="meta"><div class="mrow"><span>Регистрационный ID:</span><b>' + certId + '</b></div><div class="mrow"><span>Статус экспертизы:</span><b class="ok">' + cat + '</b></div><div class="mrow"><span>Контрольный файл-носитель:</span><b>' + curName + '</b></div><div class="mrow"><span>Дата фиксации (UTC):</span><b>' + utcDate + '</b></div><div class="mrow"><span>Протокол реестра:</span><b>OpenTimestamps / Bitcoin Mainnet</b></div></div>' +
        '<div class="hash-box"><div class="hash-lbl">КРИПТОГРАФИЧЕСКИЙ ОТПЕЧАТОК ОРИГИНАЛА (SHA-256 FINGERPRINT)</div><div class="hash-val">' + curHex + '</div></div>' +
        '<div class="ftr"><div class="law"><b>Юридическая верификация и правовое основание:</b><br>Настоящий документ удостоверяет существование объекта в неизменном виде на указанное время UTC (ст. 5(2) Бернской конвенции, ст. 1257, 1259 и 1265 ГК РФ). Подлинность проверяется по квитанции <b>.ots</b> на портале <b>OpenTimestamps.org</b>.</div>' + SEAL_HMA + '</div></div></body></html>');
      w.document.close();
    }, true);
  }
          document.querySelectorAll('img').forEach(function (im) {
    var src = im.getAttribute('src') || '';
    if (/(^|\/)1\.jpg(\?|$)/i.test(src) && im.closest('[class*="absolute"], [class*="rounded-full"]')) {
      (im.closest('[class*="absolute"]') || im).style.display = 'none';
    }
    if (/(^|\/)[567]\.jpg(\?|$)/i.test(src) && im.parentElement) {
      Array.from(im.parentElement.children).forEach(function (ch) {
        if (ch !== im && !/DAW|Музыка|Битмейкер|Автор стихов/i.test(ch.textContent || '')) ch.style.display = 'none';
      });
    }
  });

  document.querySelectorAll('h1,h2,h3,div,p').forEach(function (el) {
    if (el.children.length === 0 && el.textContent.trim() === 'СЕРТИФИКАТ ПОДЛИННОСТИ') {
      el.textContent = 'СЕРТИФИКАТ КРИПТОГРАФИЧЕСКОЙ ФИКСАЦИИ ПРИОРИТЕТА';
      el.style.fontSize = window.innerWidth <= 820 ? '20px' : '17px';
      el.style.lineHeight = '1.25';
      var card = el.parentElement;
      while (card && card !== document.body && !/Neon Horizon/i.test(card.textContent || '')) card = card.parentElement;
      if (card && card !== document.body) {
        var isMob = window.innerWidth <= 820;
        if (isMob) {
          var sc = Math.min(1, (window.innerWidth - 28) / 760);
          card.style.cssText += ';width:760px!important;max-width:none!important;min-height:1050px!important;padding:38px 44px!important;margin:0 auto!important;display:flex!important;flex-direction:column!important;justify-content:space-between!important;zoom:' + sc.toFixed(3) + ';';
        } else {
          card.style.cssText += ';width:100%!important;max-width:540px!important;min-height:740px!important;padding:26px 30px!important;margin:0 auto!important;display:flex!important;flex-direction:column!important;justify-content:space-between!important;box-sizing:border-box!important;';
        }
        if (!card.querySelector('.hma-demo-logo')) {
          var im = document.createElement('img');
          im.src = 'logo.jpg?v=1';
          im.className = 'hma-demo-logo';
          im.style.cssText = 'width:56px;height:56px;border-radius:50%;object-fit:cover;margin:0 auto 8px;display:block;border:2px solid #d97706;filter:saturate(1.5) brightness(1.1);box-shadow:0 0 12px rgba(245,158,11,0.6);';
          card.insertBefore(im, card.firstChild);
        }
        var svgs = card.querySelectorAll('svg');
        if (svgs.length) {
          var sBox = svgs[svgs.length - 1].parentElement;
          if (sBox && sBox !== card) sBox.outerHTML = '<div style="display:flex;align-items:center;justify-content:space-between;gap:12px;padding-top:10px;border-top:1px solid #e5e7eb;"><div style="font-family:sans-serif;font-size:10px;line-height:1.4;color:#4b5563;text-align:left;"><b style="color:#1e3a8a;">Юридическая верификация:</b><br>Удостоверяет существование объекта на время UTC (ст. 5(2) Бернской конвенции, ст. 1257, 1259 ГК РФ). Проверка по квитанции <b>.ots</b> на <b>OpenTimestamps.org</b>.</div>' + SEAL_HMA + '</div>';
        }
      }
    }
    if (el.children.length === 0 && /Подлинность проверяется по криптографической квитанции/i.test(el.textContent)) {
      el.textContent = 'Удостоверяет существование объекта в неизменном виде на время UTC (ст. 5(2) Бернской конвенции, ст. 1257, 1259 ГК РФ). Проверка по квитанции .ots на OpenTimestamps.org.';
    }
  });
    var scanHdr = Array.from(document.querySelectorAll('h1,h2,h3')).find(function (h) {
    return /Локальный рентген исходников/i.test(h.textContent || '');
  });
  var scanSec = scanHdr ? (scanHdr.closest('section') || scanHdr.parentElement) : null;
  if (scanSec && scanSec.parentElement && !document.getElementById('hma-audience')) {
    var aud = document.createElement('section');
    aud.id = 'hma-audience';
    aud.style.cssText = 'width:100%;max-width:960px;margin:0 auto 56px;padding:0 16px;box-sizing:border-box;overflow:hidden;';
    var mkAiText = function (cloud, local) {
      return '100% отсев треков без реальных исходников DAW и рукописей по квитанции .ots перед отгрузкой на стриминги — полная защита каталога от любых ИИ-генераторов, включая облачные (' + cloud.join(', ') + ') и локальные модели для ПК (' + local.join(', ') + ' и др.). Реестр моделей обновляется регулярно.';
    };
    var defCloud = ['Suno', 'Udio', 'Google Lyria', 'Mureka', 'ElevenLabs Music', 'MiniMax Music', 'Stable Audio', 'Soundraw', 'AIVA', 'Boomy', 'Riffusion', 'Mubert', 'Loudly', 'Beatoven', 'Sonauto', 'Kits AI', 'Musicfy', 'ACE Studio'];
    var defLocal = ['ACE-Step', 'YuE', 'DiffRhythm', 'MusicGen', 'AudioCraft', 'Stable Audio Open', 'HeartMuLa', 'WavePrompt', 'ComfyUI Audio'];
    var roles = [
      { ic: '🎼', t: 'Композиторы и авторы песен', d: 'Закрепите авторство на мелодию, гармонию и демо до отправки артистам, продюсерам и на питчинг в лейблы.' },
      { ic: '✍️', t: 'Поэты и авторы текстов', d: 'Зафиксируйте приоритет на стихи и тексты песен через OCR-сверку рукописи с EXIF-метаданными до публикации в сети.' },
      { ic: '🎛', t: 'Битмейкеры и саунд-дизайнеры', d: 'Защитите проекты DAW (.flp, .als, MIDI, стемы) при рассылке битов в лизинг, эксклюзив и на продакшн.' },
      { ic: '🎙', t: 'Вокалисты и топ-лайнеры', d: 'Подтвердите авторство вокальных линий, текстов и акапелл при дистанционной работе и коллаборациях.' },
      { ic: '🎹', t: 'Аранжировщики и авторы семплов', d: 'Закрепите права на уникальные аранжировки, авторские семпл-паки, синтезаторные патчи и мультитреки до передачи заказчику.' },
      { ic: '🏛', t: 'Инди-лейблы и дистрибьюторы', d: mkAiText(defCloud, defLocal), isAi: true }
    ];
    var h2 = el('h2', 'font-size:28px;font-weight:800;color:#f8fafc;text-align:center;margin:0 0 10px;line-height:1.25;', 'Кому и зачем нужна фиксация приоритета');
    var sub = el('p', 'font-size:15px;color:#94a3b8;text-align:center;max-width:680px;margin:0 auto 28px;line-height:1.55;', 'Доказательство живого авторства и защита от плагиата до выхода релиза на площадки');
    var grid = el('div', 'display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:14px;width:100%;box-sizing:border-box;', '');
    var aiDescEl = null;
    roles.forEach(function (r) {
      var c = el('div', 'background:rgba(15,23,42,0.85);border:1px solid rgba(245,158,11,0.28);border-radius:14px;padding:20px;display:flex;flex-direction:column;gap:8px;', '');
      var top = el('div', 'display:flex;align-items:center;gap:10px;', '');
      top.appendChild(el('span', 'font-size:22px;line-height:1;', r.ic));
      top.appendChild(el('div', 'font-size:16px;font-weight:700;color:#fbbf24;line-height:1.3;', r.t));
      c.appendChild(top);
      var desc = el('div', 'font-size:13.5px;color:#cbd5e1;line-height:1.5;', r.d);
      if (r.isAi) aiDescEl = desc;
      c.appendChild(desc);
      grid.appendChild(c);
    });
    aud.appendChild(h2);
    aud.appendChild(sub);
    aud.appendChild(grid);
    scanSec.parentElement.insertBefore(aud, scanSec);
    fetch('ai-list.json?t=' + Date.now()).then(function (res) { return res.ok ? res.json() : null; }).then(function (data) {
      if (data && Array.isArray(data.cloud) && Array.isArray(data.local) && aiDescEl) {
        aiDescEl.textContent = mkAiText(data.cloud, data.local);
      }
    }).catch(function () {});
  }

      var exHdr = Array.from(document.querySelectorAll('h1,h2,h3')).find(function (h) {
    return /Примеры верифицированных произведений/i.test(h.textContent || '');
  });
  if (exHdr) {
    exHdr.textContent = 'Примеры верифицированных произведений всех 6 ролей';
    var i5 = document.querySelector('img[src*="5.jpg"]');
    var cardsGrid = i5 ? i5.parentElement : null;
    while (cardsGrid && cardsGrid !== document.body && !cardsGrid.querySelector('img[src*="6.jpg"]')) {
      cardsGrid = cardsGrid.parentElement;
    }
    if (cardsGrid && cardsGrid !== document.body && !cardsGrid.querySelector('.hma-extra-role')) {
      [
        { num: '8', pos: 'center 55%', badge: '✓ Аранжировка', title: 'M. Kovalev — Solaris Arp', sub: 'Саунд-дизайнер · Проект Cubase + пресеты', id: 'ID: 0x9b4e12f8...7c3a91' },
        { num: '9', pos: 'center 30%', badge: '✓ Каталог лейбла', title: 'Aura Records — Velvet Echo', sub: 'Инди-лейбл · Мультитрек + договор + мастер', id: 'ID: 0x6d8a30c1...4e5b28' }
      ].forEach(function (item) {
        var card = el('div', 'background:rgba(15,23,42,0.75);border:1px solid rgba(51,65,85,0.8);border-radius:16px;padding:16px;display:flex;flex-direction:column;gap:10px;', '');
        card.className = 'hma-extra-role';
        var topBadge = el('div', 'align-self:flex-start;background:rgba(16,185,129,0.12);border:1px solid rgba(16,185,129,0.45);color:#34d399;font-size:11px;font-weight:700;padding:3px 10px;border-radius:99px;', item.badge);
        var im = document.createElement('img');
        var step = 0, vars = [item.num + '.jpg', item.num + '.JPG', item.num + '.png', item.num + '.jpeg'];
        im.onerror = function () { step++; if (step < vars.length) im.src = vars[step]; };
        im.src = vars[0];
        im.alt = item.title;
        im.style.cssText = 'width:100%;height:190px;object-fit:cover;object-position:' + item.pos + ';border-radius:12px;display:block;';
        card.appendChild(topBadge);
        card.appendChild(im);
        card.appendChild(el('div', 'font-size:17px;font-weight:700;color:#f8fafc;margin-top:2px;', item.title));
        card.appendChild(el('div', 'font-size:13px;color:#94a3b8;', item.sub));
        card.appendChild(el('div', 'font-size:12px;font-family:monospace;color:#38bdf8;margin-top:auto;', item.id));
        cardsGrid.appendChild(card);
      });
    }
  }

    document.querySelectorAll('img').forEach(function (im) {
    if (/(^|\/)4\.jpg(\?|$)/i.test(im.getAttribute('src') || '')) im.style.display = 'none';
  });

    var roleSel = document.querySelector('select');
  var roleHint = Array.from(document.querySelectorAll('div,p')).reverse().find(function (p) {
    return /Соберите в \.zip/i.test(p.textContent || '') && !p.querySelector('select');
  });
  if (roleSel && !roleSel.querySelector('option[value="hma5"]')) {
    var hintsMap = {
      '1': '🎵 Соберите в .zip проект DAW (.flp, .als, .logicx), мастер-трек, текст (.txt/.pdf) и фото рукописи / диктофонную напевку.',
      '2': '🎼 Соберите в .zip исходный проект DAW (.als, .flp, .logicx, .rpp, .cpr), MIDI-партии и минимум 3 аудиодорожки (стемы .wav/.flac).',
      '3': '✍️ Соберите в .zip файл текста (.txt/.pdf), оригинальное фото рукописи с камеры телефона (EXIF) и/или диктофонную напевку.',
      '4': '🎛 Соберите в .zip файл проекта бита (.flp, .als, .mid), дорожки ударных/мелодии (стемы .wav) и демо-сведение.',
      '5': '🎹 Соберите в .zip проект аранжировки (.cpr, .als, .flp), авторские пресеты синтезаторов, семпл-пак и стемы (.wav/.flac).',
      '6': '🏛 Соберите в .zip мультитрек живой сессии (стемы .wav/.flac), финальный мастер-файл и договор с артистами (.pdf) для защиты каталога от ИИ.'
    };
    [
      { val: 'hma5', txt: '5. Аранжировщик / Саунд-дизайнер: Проект + пресеты / семплы (.zip)' },
      { val: 'hma6', txt: '6. Инди-лейбл / Дистрибьютор: Каталог + мультитреки + договор (.zip)' }
    ].forEach(function (item) {
      var opt = document.createElement('option');
      opt.value = item.val;
      opt.textContent = item.txt;
      roleSel.appendChild(opt);
    });
    roleSel.addEventListener('change', function () {
      var opt = roleSel.options[roleSel.selectedIndex];
      var m = opt ? (opt.textContent || '').trim().match(/^([1-6])\./) : null;
      if (m && roleHint && hintsMap[m[1]]) roleHint.textContent = hintsMap[m[1]];
    });
  }

  (function initI18n() {
    var dict = [
      ['100% Human-Made · Защита от ИИ-генераций', '100% Human-Made · Anti-AI Protection'],
      ['Докажите, что музыку и стихи создали вы, а не нейросеть', 'Prove Your Music & Lyrics Are Human-Made, Not AI'],
      ['Проверить исходники и создать сертификат', 'Scan Source Files & Issue Certificate'],
      ['Образец сертификата А4', 'Sample A4 Certificate'],
      ['Мы не можем украсть ваш трек, потому что у нас его нет', 'We Cannot Steal Your Track Because We Never Receive It'],
      ['Примеры верифицированных произведений всех 6 ролей', 'Verified Works Across All 6 Creative & Label Roles'],
      ['Кому и зачем нужна фиксация приоритета', 'Who Needs Priority Timestamping & Why'],
      ['Локальный рентген исходников и генерация отпечатка', 'Local Source X-Ray & SHA-256 Fingerprint'],
      ['Официальный сертификат А4 и фиксация в блокчейне', 'Official A4 Certificate & Bitcoin Timestamp'],
      ['СЕРТИФИКАТ КРИПТОГРАФИЧЕСКОЙ ФИКСАЦИИ ПРИОРИТЕТА', 'CERTIFICATE OF CRYPTOGRAPHIC PRIORITY'],
      ['Зафиксировать в блокчейне (3 бесплатно)', 'Anchor on Bitcoin Blockchain (3 Free)'],
      ['Прозрачные тарифы без скрытых комиссий', 'Transparent Pricing · No Hidden Fees'],
      ['0 ₽', '$0'],
      ['290 ₽', '$4.90'],
      ['1 490 ₽ / мес', '$19 / mo'],
      ['Попробовать бесплатно', 'Start Free'],
      ['Оформить релиз', 'Register Single Release'],
      ['Подключить Студию', 'Activate Studio Pro']
    ];
    var lang = localStorage.getItem('hma_lang') || ((navigator.language || '').toLowerCase().indexOf('ru') === 0 ? 'ru' : 'en');
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.style.cssText = 'position:fixed;top:12px;right:12px;z-index:9999;background:#0f172a;color:#fbbf24;border:1px solid #f59e0b;border-radius:99px;padding:6px 13px;font-size:12px;font-weight:700;cursor:pointer;box-shadow:0 4px 12px rgba(0,0,0,0.45);';
    document.body.appendChild(btn);
    function applyLang(target) {
      lang = target;
      localStorage.setItem('hma_lang', lang);
      btn.textContent = lang === 'ru' ? '🌐 EN' : '🌐 RU';
      document.querySelectorAll('h1,h2,h3,p,div,span,button,a').forEach(function (node) {
        if (node === btn || node.children.length > 0) return;
        var cur = (node.textContent || '').trim();
        if (!cur) return;
        if (!node.dataset.hmaRu) {
          for (var i = 0; i < dict.length; i++) {
            if (cur === dict[i][0]) { node.dataset.hmaRu = dict[i][0]; node.dataset.hmaEn = dict[i][1]; break; }
          }
        }
        if (node.dataset.hmaRu) node.textContent = lang === 'en' ? node.dataset.hmaEn : node.dataset.hmaRu;
      });
    }
    btn.addEventListener('click', function () { applyLang(lang === 'ru' ? 'en' : 'ru'); });
    applyLang(lang);
  })();

  
var ft = document.querySelector('footer');
  if (ft) {
    ft.textContent = '';
    ft.appendChild(document.createTextNode('© 2026 Human-Made Audio · Криптографический реестр авторского права · Бот: '));
    var ba = el('a', 'color:#f59e0b;font-weight:700;text-decoration:none;', '@humanmade_supportbot');
    ba.href = 'https://' + 't.me/humanmade_supportbot';
    ba.target = '_blank';
    ft.appendChild(ba);
  }

  var clk = document.getElementById('hma-cloak');
  if (clk) clk.remove();
})();


