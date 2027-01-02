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
        '<style>@page{size:A4 portrait;margin:12mm}*{box-sizing:border-box}body{font-family:Georgia,serif;background:#e5e7eb;padding:16px;color:#111827;margin:0}' +
        '.sheet{width:100%;max-width:794px;min-height:1050px;margin:0 auto;background:#ffffff;border:1px solid #d1d5db;padding:42px 48px;display:flex;flex-direction:column;justify-content:space-between}' +
        '.top{text-align:center;margin-bottom:22px}.logo{width:68px;height:68px;border-radius:50%;object-fit:cover;margin:0 auto 10px;display:block;border:2px solid #d97706}' +
        '.reg-hdr{font-family:sans-serif;font-size:11px;font-weight:800;letter-spacing:2.2px;color:#b45309;text-transform:uppercase;margin-bottom:10px}' +
        'h1{font-family:Georgia,serif;font-size:24px;line-height:1.25;letter-spacing:1.2px;color:#0b0e14;margin:0 0 6px;text-transform:uppercase}' +
        '.en-sub{font-family:sans-serif;font-size:12px;color:#6b7280;margin-bottom:24px}.lead{font-style:italic;font-size:15.5px;line-height:1.6;color:#1f2937;text-align:center;max-width:580px;margin:0 auto 24px}' +
        '.work-box{text-align:center;padding:18px 0;border-top:1px solid #e5e7eb;border-bottom:1px solid #e5e7eb;margin-bottom:22px}' +
        '.lbl{font-family:sans-serif;font-size:10px;font-weight:700;letter-spacing:1.8px;color:#6b7280;text-transform:uppercase;margin-bottom:5px}' +
        '.title{font-size:23px;font-weight:700;color:#0b0e14;margin-bottom:16px}.owner{font-size:19px;font-weight:700;color:#111827}' +
        '.meta{margin-bottom:22px;font-family:sans-serif;font-size:13.5px}.mrow{display:flex;justify-content:space-between;padding:7px 0;border-bottom:1px dashed #e5e7eb}' +
        '.mrow span{color:#4b5563}.mrow b{color:#0b0e14}.mrow b.ok{color:#0284c7}' +
        '.hash-box{background:#0b1120;color:#38bdf8;padding:16px 20px;border-radius:10px;margin-bottom:24px}' +
        '.hash-lbl{font-family:sans-serif;font-size:10px;font-weight:700;letter-spacing:1.2px;color:#94a3b8;text-transform:uppercase;margin-bottom:6px}.hash-val{font-family:monospace;font-size:13px;word-break:break-all;line-height:1.5}' +
        '.ftr{display:flex;align-items:flex-end;justify-content:space-between;gap:20px;padding-top:14px;border-top:1px solid #e5e7eb;margin-top:auto}' +
        '.law{font-family:sans-serif;font-size:11px;line-height:1.55;color:#4b5563;flex:1}.law b{color:#1d4ed8}' +
        '.seal{width:96px;height:96px;border-radius:50%;border:2.5px solid #0284c7;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;font-family:sans-serif;font-size:7.5px;font-weight:800;color:#0284c7;flex-shrink:0;padding:4px}' +
        '@media print{body{background:#fff;padding:0}.sheet{border:none;width:100%;max-width:100%;min-height:273mm}}</style></head><body><div class="sheet"><div>' +
        '<div class="top"><img src="logo-gold.jpg?v=2" class="logo">' +

        '<div class="reg-hdr">HUMAN-MADE AUDIO · CRYPTOGRAPHIC REGISTRY</div><h1>СЕРТИФИКАТ КРИПТОГРАФИЧЕСКОЙ ФИКСАЦИИ ПРИОРИТЕТА</h1>' +
        '<div class="en-sub">Certificate of Authorship Priority &amp; Bitcoin Blockchain Timestamp</div></div>' +
        '<div class="lead">Настоящим удостоверяется, что криптографический отпечаток (SHA-256) исходных материалов указанного произведения зафиксирован в распределённом реестре блокчейна Bitcoin без передачи и хранения файла на сервере (Zero-Knowledge):</div>' +
        '<div class="work-box"><div class="lbl">НАИМЕНОВАНИЕ ПРОИЗВЕДЕНИЯ / WORK TITLE</div><div class="title">' + workTitle + '</div>' +
        '<div class="lbl">ПРАВООБЛАДАТЕЛЬ (ЗАЯВИТЕЛЬ) / RIGHTS HOLDER</div><div class="owner">' + fullName + '</div></div>' +
        '<div class="meta"><div class="mrow"><span>Регистрационный ID:</span><b>' + certId + '</b></div>' +
        '<div class="mrow"><span>Статус экспертизы:</span><b class="ok">' + cat + '</b></div>' +
        '<div class="mrow"><span>Контрольный файл-носитель:</span><b>' + curName + '</b></div>' +
        '<div class="mrow"><span>Дата фиксации (UTC):</span><b>' + utcDate + '</b></div>' +
        '<div class="mrow"><span>Протокол реестра:</span><b>OpenTimestamps / Bitcoin Mainnet</b></div></div>' +
        '<div class="hash-box"><div class="hash-lbl">КРИПТОГРАФИЧЕСКИЙ ОТПЕЧАТОК ОРИГИНАЛА (SHA-256 FINGERPRINT)</div><div class="hash-val">' + curHex + '</div></div></div>' +
        '<div class="ftr"><div class="law"><b>Юридическая верификация и правовое основание:</b><br>Настоящий документ удостоверяет существование объекта в неизменном виде на указанное время UTC (ст. 5(2) Бернской конвенции, ст. 1257, 1259 и 1265 ГК РФ). Подлинность проверяется по квитанции <b>.ots</b> на портале <b>OpenTimestamps.org</b>.</div>' +
        '<div class="seal">100% HUMAN-MADE<svg width="30" height="34" viewBox="0 0 24 28" style="margin:3px 0"><path d="M12 1L2 5.5v7c0 6.5 4.3 12.5 10 14.5 5.7-2 10-8 10-14.5v-7L12 1z" fill="#0284c7"/><path d="M7.5 14l3 3 6-6.5" fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/></svg>BLOCKCHAIN VERIFIED</div></div></div></body></html>');
      w.document.close();
    }, true);
  }

  

  var ft = document.querySelector('footer');
  if (ft) {
    ft.textContent = '';
    ft.appendChild(document.createTextNode('© 2026 Human-Made Audio · Криптографический реестр авторского права · Бот: '));
    var ba = el('a', 'color:#f59e0b;font-weight:700;text-decoration:none;', BOT);
    ba.href = 'https://t.me'; ba.target = '_blank';
    ft.appendChild(ba);
  }
document.querySelectorAll('img:not([data-keep])').forEach(function (im) {
  var sec = im.closest('section') || im.parentElement;
  if (sec && /не можем украсть/i.test(sec.innerText || '')) im.style.display = 'block';
  else im.style.display = 'none';
});
    document.querySelectorAll('h1,h2,h3,div,p').forEach(function (el) {
    if (el.children.length === 0 && el.textContent.trim() === 'СЕРТИФИКАТ ПОДЛИННОСТИ') {
      el.textContent = 'СЕРТИФИКАТ КРИПТОГРАФИЧЕСКОЙ ФИКСАЦИИ ПРИОРИТЕТА';
      el.style.fontSize = '18px';
    }
    if (el.children.length === 0 && /Подлинность проверяется по криптографической квитанции/i.test(el.textContent)) {
      el.textContent = 'Удостоверяет существование объекта в неизменном виде на время UTC (ст. 5(2) Бернской конвенции, ст. 1257, 1259 ГК РФ). Проверка по квитанции .ots на OpenTimestamps.org.';
    }
  });
  document.querySelectorAll('div').forEach(function (el) {
    if (el.children.length === 0 && el.textContent.trim() === 'HUMAN-MADE AUDIO · CRYPTOGRAPHIC REGISTRY' && !el.parentNode.querySelector('.hma-demo-logo')) {
      var im = document.createElement('img');
      im.src = 'logo-gold.jpg?v=2'; im.className = 'hma-demo-logo';
      im.style.cssText = 'width:62px;height:62px;border-radius:50%;object-fit:cover;margin:0 auto 10px;display:block;border:2px solid #d97706;';
      el.parentNode.insertBefore(im, el);
    }
  });

  var clk = document.getElementById('hma-cloak'); if (clk) clk.remove();

})();
