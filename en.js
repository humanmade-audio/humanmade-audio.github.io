(function () {
  if (window.HMA_LANG !== 'en') return;
  var dict = {
    'Криптографический реестр авторского права': 'Cryptographic Copyright Registry',
    '100% Human-Made · Защита от ИИ-генераций': '100% Human-Made · Anti-AI Verification',
    'Докажите, что музыку и стихи создали вы, а не нейросеть': 'Prove Your Music & Lyrics Are Human-Made, Not AI',
    'Проверить исходники и создать сертификат': 'Scan Source Files & Issue Certificate',
    'Образец сертификата А4': 'Sample A4 Certificate',
    'Мы не можем украсть ваш трек, потому что у нас его нет': 'We Cannot Steal Your Track Because We Never Receive It',
    'Примеры верифицированных произведений всех 6 ролей': 'Verified Works Across All 6 Creative & Label Roles',
    'Кому и зачем нужна фиксация приоритета': 'Who Needs Priority Timestamping & Why',
    'Доказательство живого авторства и защита от плагиата до выхода релиза на площадки': 'Cryptographic proof of human authorship before pitching, leasing, or releasing on streaming platforms',
    'Композиторы и авторы песен': 'Composers & Songwriters',
    'Поэты и авторы текстов': 'Lyricists & Poets',
    'Битмейкеры и саунд-дизайнеры': 'Beatmakers & Producers',
    'Вокалисты и топ-лайнеры': 'Vocalists & Top-Liners',
    'Аранжировщики и авторы семплов': 'Arrangers & Sound Designers',
    'Инди-лейблы и дистрибьюторы': 'Indie Labels & Distributors',
    'Локальный рентген исходников и генерация отпечатка': 'Local Source X-Ray & SHA-256 Fingerprint',
    'Официальный сертификат А4 и фиксация в блокчейне': 'Official A4 Certificate & Bitcoin Timestamp',
    'Прозрачные тарифы без скрытых комиссий': 'Transparent Pricing · No Hidden Fees',
    'Начните бесплатно и убедитесь, что ваши файлы никогда не покидают устройство.': 'Start free and verify that your source files never leave your device.',
    'СТАРТ': 'STARTER',
    '0 ₽': '$0',
    'Попробовать бесплатно': 'Start Free',
    'СИНГЛ · РАЗОВО': 'SINGLE RELEASE',
    '290 ₽': '$4.90',
    'Оформить релиз': 'Register Single Release',
    'СТУДИЯ PRO': 'STUDIO PRO',
    '1 490 ₽': '$19',
    '/ мес': '/ mo',
    'Подключить Студию': 'Activate Studio Pro',
    'ЧАСТЫЕ ВОПРОСЫ · FAQ': 'FREQUENTLY ASKED QUESTIONS · FAQ',
    'Правовая сила, соавторство и блокчейн': 'Legal Validity, Co-Authorship & Blockchain',
    'Всё, что нужно знать авторам музыки, текстов и битмейкерам перед фиксацией трека': 'Everything songwriters, lyricists, and beatmakers need to know before timestamping a release'
  };
  var rx = [
    [/^✓\s*DAW \+ Стемы/, '✓ DAW + Stems'],
    [/^✓\s*Музыка \+ Слова/, '✓ Music + Lyrics'],
    [/^✓\s*Битмейкер/, '✓ Beatmaker'],
    [/^✓\s*Поэт/, '✓ Lyricist'],
    [/^✓\s*Аранжировка/, '✓ Arrangement'],
    [/^✓\s*Каталог лейбла/, '✓ Label Catalog'],
    [/^Закрепите авторство на мелодию/, 'Lock in priority on melodies, chord progressions, and demos before sending to artists or A&R teams.'],
    [/^Зафиксируйте приоритет на стихи/, 'Anchor lyrics and drafts using camera EXIF metadata and OCR manuscript matching prior to publication.'],
    [/^Защитите проекты DAW/, 'Protect DAW projects (.flp, .als, MIDI, stems) when sending beats for lease or exclusive buyouts.'],
    [/^Подтвердите авторство вокальных/, 'Prove authorship of vocal melodies, lyrics, and dry acapellas during remote collaborations.'],
    [/^Закрепите права на уникальные/, 'Secure rights to custom arrangements, sample packs, synth patches, and multitracks before delivery.'],
    [/^100% отсев треков без реальных/, '100% screening of tracks lacking real DAW sources or manuscripts via .ots receipts before distribution — full catalog protection against cloud & local AI generators.'],
    [/^Выберите вашу роль и загрузите/, 'Select your role and drop a .zip archive with source proof. Standalone MP3s without project files are rejected.'],
    [/^ШАГ 1 · ВЫБЕРИТЕ ВАШУ РОЛЬ/, 'STEP 1 · SELECT YOUR ROLE (STRICT SOURCE AUDIT):'],
    [/^Перетащите \.zip архив/, 'Drop .zip archive or project file here'],
    [/^Выбрать файл на устройстве/, 'Select File on Device'],
    [/^После аудита исходников вы получаете/, 'Receive a printable international A4 Certificate and an independent .ots proof file anchored on Bitcoin Mainnet.'],
    [/^Шаг 2 · Фиксация в сети Bitcoin/, 'Step 2 · Anchor on Bitcoin Blockchain'],
    [/^Зафиксировать в блокчейне/, 'Anchor on Bitcoin Blockchain (3 Free)'],
    [/^↗ Проверить квитанцию/, '↗ Verify .ots proof & Bitcoin block on OpenTimestamps.org'],
    [/^🔍 Проверка подлинности/, '🔍 Authenticity Verification (For Labels & Clients)'],
    [/^Выбрать файл автора для сверки хэша/, 'Select Author File to Verify Hash'],
    [/^✓ 3 фиксации в блокчейне Bitcoin/, '✓ 3 Bitcoin blockchain timestamps'],
    [/^✓ Локальный рентген исходников/, '✓ Local source X-Ray audit'],
    [/^✓ Файл квитанции \.ots \+ PDF А4/, '✓ .ots proof file + A4 Certificate'],
    [/^✓ 1 полная регистрация релиза/, '✓ 1 full release registration'],
    [/^✓ Бессрочное хранение в блокчейне/, '✓ Permanent Bitcoin anchoring'],
    [/^✓ Штамп 100% Human-Made Audio/, '✓ 100% Human-Made Audio seal'],
    [/^✓ До 30 регистраций в месяц/, '✓ Up to 30 registrations / month'],
    [/^✓ Пакетная проверка альбомов и битов/, '✓ Batch album & beat verification'],
    [/^✓ Приоритетная поддержка лейблов/, '✓ Priority label & distributor support'],
    [/^▶ 1\. Как указывать авторов/, '▶ 1. How do I credit co-authors if different people wrote the music and lyrics?'],
    [/^▶ 2\. Имеет ли такой сертификат/, '▶ 2. Is an OpenTimestamps (.ots) receipt legally valid in copyright disputes?'],
    [/^▶ 3\. Что делать, если кто-то украдёт/, '▶ 3. What if someone steals my track and releases it before me?'],
    [/^▶ 4\. Что если я использую сэмплы/, '▶ 4. What if I use Splice samples or VST plugins?'],
    [/^▶ 5\. Нужен ли мне криптокошелёк/, '▶ 5. Do I need a crypto wallet or cryptocurrency?'],
    [/^▶ 6\. Какие форматы и размеры/, '▶ 6. What file formats and sizes are supported?'],
    [/^▶ 7\. Какой срок действия/, '▶ 7. How long does the certificate remain valid? Are there renewal fees?'],
    [/^▶ 8\. Сколько стоит регистрация/, '▶ 8. How much does registration cost and how do plans work?'],
    [/^▶ 9\. Загружается ли мой трек/, '▶ 9. Are my audio or DAW files uploaded to your servers?']
  ];
    rx.push(
    [/1\s*490\s*₽/, '$19'],
    [/^1\.\s*Автор песни/, '1. Songwriter (Music + Lyrics · Full .zip Package)'],
    [/^2\.\s*Автор музыки/, '2. Composer / Producer: DAW Project + Stem Archive (.zip)'],
    [/^3\.\s*Автор стихов/, '3. Lyricist / Poet: Lyrics + Handwritten Photo / Demo (.zip)'],
    [/^4\.\s*Битмейкер/, '4. Beatmaker: Beat + DAW Project / MIDI (.zip)'],
    [/^5\.\s*Аранжировщик/, '5. Arranger / Sound Designer: Project + Presets / Samples (.zip)'],
    [/^6\.\s*Инди-лейбл/, '6. Indie Label / Distributor: Catalog + Multitracks + Contract (.zip)'],
    [/^🎵 Соберите в \.zip/, '🎵 Pack your DAW project (.flp, .als, .logicx), master audio, lyrics (.txt/.pdf), and handwritten draft photo into a single .zip archive.'],
    [/^📌 Памятка: 0 байт/, '📌 Note: 0 bytes uploaded to server (SHA-256 computed locally). Accepts handwritten photos (JPG/PNG), WAV/FLAC/MIDI, and DAW ZIP archives.'],
    [/^Поддерживаются: \.zip/, 'Supports: .zip, .flp, .als, .logicx, .rpp, .cpr, .mid, .txt, .pdf'],
    [/^Закрепите отпечаток в блокчейне/, 'Lock your SHA-256 fingerprint into Bitcoin Mainnet to download your cryptographic .ots receipt and printable A4 PDF.'],
    [/^Юридически подтверждаю/, 'I legally confirm this work was created by a human without generative AI (Suno, Udio, etc.) under Berne Convention Art. 5(2).'],
    [/^⏳ Запись хэша в блок Bitcoin/, '⏳ Anchoring hash into a Bitcoin block takes 1–2 hours. If checked immediately on OpenTimestamps.org, status will show Pending — check back in 1–2 hours.'],
    [/^Вставьте SHA-256 хэш из сертификата/, 'Paste the SHA-256 hash from the certificate and select the author’s source file:'],
    [/^1\.\s*Как указывать авторов/, '1. How do I credit co-authors if different people wrote the music and lyrics?'],
    [/^2\.\s*Имеет ли такой сертификат/, '2. Is an OpenTimestamps (.ots) receipt legally valid in copyright disputes?'],
    [/^3\.\s*Что делать, если кто-то украдёт/, '3. What if someone steals my track and releases it before me?'],
    [/^4\.\s*Что если я использую сэмплы/, '4. What if I use Splice samples or VST plugins?'],
    [/^5\.\s*Нужен ли мне криптокошелёк/, '5. Do I need a crypto wallet or cryptocurrency?'],
    [/^6\.\s*Какие форматы и размеры/, '6. What file formats and sizes are supported?'],
    [/^7\.\s*Какой срок действия/, '7. How long does the certificate remain valid? Are there renewal fees?'],
    [/^8\.\s*Сколько стоит регистрация/, '8. How much does registration cost and how do plans work?'],
    [/^9\.\s*Загружается ли мой трек/, '9. Are my audio or DAW files uploaded to your servers?'],
    [/^© 2026 Human-Made Audio/, '© 2027 Human-Made Audio · Cryptographic Copyright Registry · Bot: @humanmade_supportbot']
  );
  rx.push(
    [/1[\s\u00A0]*490[\s\u00A0]*₽/, '$19'],
    [/^СЕРТИФИКАТ КРИПТОГРАФИЧЕСКОЙ ФИКСАЦИИ ПРИОРИТЕТА/, 'CERTIFICATE OF CRYPTOGRAPHIC PRIORITY'],
    [/^Настоящим удостоверяется, что криптографический/, 'This certifies that the cryptographic SHA-256 fingerprint of the original human-created source materials has been anchored in the Bitcoin blockchain:'],
    [/^Регистрационный ID:/, 'Registry ID:'],
    [/^Статус аудита:/, 'Audit Status:'],
    [/^Дата фиксации \(UTC\):/, 'Timestamp (UTC):'],
    [/^Протокол реестра:/, 'Ledger Protocol:'],
    [/^Удостоверяет существование объекта в неизменном/, 'Establishes existence and priority at the stated UTC time under Berne Convention Art. 5(2). Independently verifiable via .ots proof on OpenTimestamps.org.'],
    [/^В поле «Автор \/ соавторы»/, 'List each role separated by commas in the Author field, e.g. "Music: J. Doe, Lyrics: A. Smith". Pack your DAW project, master audio, and split-sheet (.pdf) into a single ZIP archive to generate one unified SHA-256 fingerprint.'],
    [/^Да\. Согласно ст\. 1259 ГК РФ/, 'Yes. Under Berne Convention Art. 5(2) (181 member countries), copyright exists automatically upon creation, and disputes depend on proving priority in time. An OpenTimestamps proof anchors your SHA-256 hash into the Bitcoin blockchain at an immutable UTC timestamp.'],
    [/^У вас на руках остаётся исходный файл/, 'You hold the original source package, a printable A4 Certificate, and an immutable Bitcoin timestamp (.ots) predating the thief’s release — accepted by streaming distributors (DistroKid, TuneCore, Believe) and courts for takedowns.'],
    [/^Использование лицензионных сэмплов/, 'Using licensed Splice samples or VST instruments is completely allowed. Our audit verifies that the arrangement and composition were assembled by a human in a DAW rather than generated end-to-end by AI.'],
    [/^Нет\. Никакая криптовалюта/, 'No crypto wallet or cryptocurrency is required. Our gateway anchors your SHA-256 hash into Bitcoin automatically and issues your .ots receipt.'],
    [/^Поддерживаются ZIP-архивы/, 'Supports ZIP archives with DAW projects (.flp, .als, .logicx, .rpp, .cpr), MIDI, WAV/FLAC stems, PDF/TXT lyrics, and EXIF manuscript photos. Files never leave your device.'],
    [/^Сертификат и квитанция \.ots действуют бессрочно/, 'Both the A4 Certificate and .ots proof are valid forever with zero renewal fees, permanently recorded on Bitcoin Mainnet.'],
    [/^Первые 3 фиксации в блокчейне полностью бесплатны/, 'Your first 3 Bitcoin timestamps are completely free. After that, choose $4.90 per single release or $19/mo for Studio Pro (up to 30 releases).'],
    [/^Нет\. Ни один байт/, 'No. Zero bytes of your audio or DAW files are ever uploaded to our servers. Hashing runs 100% locally in your browser.']
  );

  var htmlRx = [
    [/Автономный рентген исходников в браузере[\s\S]*?на сервер\./, 'Client-side source X-Ray in your browser (DAW projects, MIDI, drafts & manuscript EXIF), immutable Bitcoin blockchain timestamping, and an official A4 Certificate. <strong>0 bytes of your files ever leave your device.</strong>'],
    [/Архитектура Zero-Knowledge:[\s\S]*?хэш\./, '<strong>Zero-Knowledge Architecture:</strong> archive X-Ray audit and SHA-256 hashing run locally inside your browser. Only an irreversible 64-character hex hash is transmitted.'],
    [/1[\s\u00A0]*490[\s\u00A0]*₽/, '$19'],
    [/Удостоверяет существование объекта в неизменном[\s\S]*?OpenTimestamps\.org\./, 'Establishes existence and priority at the stated UTC time under <strong>Berne Convention Art. 5(2)</strong>. Independently verifiable via <strong>.ots</strong> proof on <strong>OpenTimestamps.org</strong>.']
  ];

  function translate() {
    document.querySelectorAll('a[href="en.html"]').forEach(function (a) { a.href = 'index.html'; a.textContent = '🌐 RU'; });
    document.querySelectorAll('input[placeholder]').forEach(function (inp) {
      if (/E-mail или @Telegram/.test(inp.placeholder)) inp.placeholder = 'Your E-mail or @Telegram for receipt';
      if (/64-значный SHA-256/.test(inp.placeholder)) inp.placeholder = 'Paste 64-character SHA-256 hash...';
    });
    document.querySelectorAll('h1,h2,h3,p,div,span,button,a,option,summary').forEach(function (el) {
      if (el.children.length === 0) {
        var t = (el.textContent || '').trim();
        if (!t) return;
        if (dict[t]) { el.textContent = dict[t]; return; }
        for (var i = 0; i < rx.length; i++) {
          if (rx[i][0].test(t)) { el.textContent = rx[i][1]; return; }
        }
      } else if (el.children.length <= 4 && !el.querySelector('input,select,button,img,svg,div,p')) {
        var h = el.innerHTML;
        for (var j = 0; j < htmlRx.length; j++) {
          if (htmlRx[j][0].test(h)) { el.innerHTML = h.replace(htmlRx[j][0], htmlRx[j][1]); break; }
        }
      }
    });
    var ft = document.querySelector('footer');
    if (ft && /Криптографический реестр/.test(ft.textContent || '')) {
      ft.innerHTML = '© 2027 Human-Made Audio · Cryptographic Copyright Registry · Bot: <a href="https://t.me" target="_blank" style="color:#f59e0b;font-weight:700;text-decoration:none">@humanmade_supportbot</a>';
    }
  }
  setInterval(translate, 350);
})();

  
