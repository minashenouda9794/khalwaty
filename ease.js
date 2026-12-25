/* ===== خلوتي v600 — تسهيل الاستخدام =====
   الملف ده إضافات فقط فوق app.js: شريط سفلي، بحث سريع، قفل الاعتراف، تذكير بالنسخة الاحتياطية.
   مفيش هنا أي تعديل على نصوص أو مصادر أو بيانات التطبيق. */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  function get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function toast(m) { if (typeof showToast === 'function') showToast(m); }
  function G(t) { return typeof khGenderize === 'function' ? khGenderize(t) : t; }
  function wrap(name, fn) {
    var old = window[name];
    if (typeof old !== 'function') { console.warn('ease: missing', name); return; }
    window[name] = function () { return fn.call(this, old, arguments); };
  }

  /* ---------- نافذة صغيرة ---------- */
  function sheet(html) {
    var back = document.activeElement, w = document.createElement('div');
    w.className = 'kh-sheet'; w.setAttribute('role', 'dialog'); w.setAttribute('aria-modal', 'true');
    w.innerHTML = '<div>' + html + '</div>';
    function close() { w.remove(); document.removeEventListener('keydown', key); try { back.focus(); } catch (e) {} }
    function key(e) { if (e.key === 'Escape') close(); }
    w.addEventListener('click', function (e) { if (e.target === w || (e.target.closest && e.target.closest('[data-x]'))) close(); });
    document.addEventListener('keydown', key);
    document.body.appendChild(w);
    var i = w.querySelector('input'); if (i) i.focus();
    return { el: w, close: close, q: function (s) { return w.querySelector(s); } };
  }

  /* ---------- الدخول من غير ترنيمة ---------- */
  var skip = $('hymnSkipBtn');
  if (skip) {
    var pass = function (e) {
      e.stopPropagation();
      try {
        sessionStorage.setItem('khalwati_hymn_attempted', '1');
        sessionStorage.setItem('khalwati_hymn_session_done', '1');
      } catch (x) {}
      if (e.type === 'click') {
        hideHymnStartGate();
        try { armJesusVoiceTwoMinutesAfterHymn(); } catch (x) {}
      }
    };
    ['touchstart', 'pointerdown', 'click'].forEach(function (t) { skip.addEventListener(t, pass, { passive: true }); });
  }

  /* ---------- الشريط السفلي ---------- */
  function home() { closeModal(); window.scrollTo({ top: 0, behavior: 'smooth' }); }
  function lastTestament() { return get('khalwati_last_testament') === 'NT' ? 'newTestament' : 'oldTestament'; }
  wrap('openBible', function (old, a) { set('khalwati_last_testament', a[0] || 'OT'); return old.apply(this, a); });
  var nav = document.createElement('nav');
  nav.className = 'kh-nav no-print'; nav.setAttribute('aria-label', 'التنقل السريع');
  [['<img src="img/icon-sun.webp" alt="">', 'اليوم', home],
   ['<img src="img/icon-bible.webp" alt="">', 'الكتاب', function () { handleOpenItem(lastTestament(), 'bible'); }],
   ['<img src="img/icon-church.webp" alt="">', 'الأجبية', function () { handleOpenItem('agpeya', 'agpeya'); }],
   ['<span class="g">📂</span>', 'الأقسام', function () { $('openIcons').closest('.card').scrollIntoView({ behavior: 'smooth', block: 'start' }); }],
   ['<span class="g">🔍</span>', 'بحث', openSearch]
  ].forEach(function (x) {
    var b = document.createElement('button'); b.type = 'button'; b.innerHTML = x[0] + '<span>' + x[1] + '</span>'; b.onclick = x[2]; nav.appendChild(b);
  });
  document.body.appendChild(nav);

  /* ---------- البحث السريع ---------- */
  function norm(s) {
    return String(s || '').replace(/[٠-٩]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'.indexOf(d); })
      .replace(/[\u064B-\u065F\u0670\u0640]/g, '').replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي')
      .replace(/(^|\s)(ال|سفر |انجيل )/g, '$1').replace(/(^|\s)ال/g, '$1').replace(/\s+/g, ' ').trim().toLowerCase();
  }
  var EXTRA = {
    oldTestament: 'التكوين مزامير انبياء', agpeya: 'صلاة سواعي', bibleComment: 'شرح معنى اية', katameros: 'قراءات القداس', faithExamples: 'سنكسار قديس اليوم',
    fathers: 'بستان الرهبان اقوال الاباء', kiahkPsalmody: 'ابصلمودية كيهك تسبحة', saintsPraises: 'تمجيد مديح', servantFollow: 'مخدومين خدمة', prepare: 'درس بوستر بوربوينت خدمة',
    spiritualReading: 'كتب مكتبة مذكرات', toHeights: 'خطة قراءة راديو', dailyVirtue: 'تدريب'
  };
  var items = null;
  function build() {
    var L = [];
    function add(icon, name, kw, tag, go) { L.push({ icon: icon, name: name, key: norm(name + ' ' + (kw || '')), n: norm(name), tag: tag, go: go }); }
    openItems.forEach(function (o) { add(o.icon.replace(/style="[^"]*"/, ''), o.label, EXTRA[o.id], '', function () { handleOpenItem(o.id, o.type); }); });
    var e = function (x) { return '<span class="g">' + x + '</span>'; };
    add(e('🙏'), 'صلاة يسوع', 'يا ربي يسوع', '', function () { openPrayer('jesus'); });
    add(e('🙏'), 'كيرياليسون', 'يارب ارحم', '', function () { openPrayer('kyrie'); });
    add(e('🌿'), 'مساعد الاعتراف', 'توبة', '', function () { openConfessionHelper(); });
    add(e('📊'), 'مستوى الخلوة', 'متابعة تقدم', '', function () { openProgressChart(); });
    add(e('🕯'), 'على المذبح', 'تراحيم صلوات', '', function () { openAltarPanel(); });
    add(e('⭐'), 'آياتي المحفوظة', '', '', function () { openSavedVerses(); });
    add(e('📖'), 'قراءات لمستني', '', '', function () { openTextModal('likedReadings'); });
    add(e('🎵'), 'مزاميري اليوم', 'اختيار', '', function () { openPsalmSelector(); });
    add(e('📚'), 'قاموس الكلمات الصعبة', 'معنى كلمة', '', function () { openBibleDictionary(); });
    add(e('🔎'), 'بحث داخل نص الكتاب المقدس', 'اية', '', function () { ensureBibleLoaded(function () { openBibleSearchPage(); $('prayerModal').classList.add('active'); }); });
    add(e('⚙️'), 'الإعدادات', 'خط ليلي نهاري صوت تذكير منبه', '', function () { openSettings(); });
    add(e('💾'), 'نسخة احتياطية', 'استرجاع بيانات حفظ', '', function () { openDataRecoveryPanel(); });
    ['باكر', 'الثالثة', 'السادسة', 'التاسعة', 'الغروب', 'النوم', 'الستار', 'نصف الليل', 'قبل التناول', 'بعد التناول'].forEach(function (h) {
      add(e('⛪'), 'صلاة ' + h, 'اجبية', 'الأجبية', function () { handleOpenItem('agpeya', 'agpeya'); openAgpeyaHour(h); });
    });
    window.KH_HEIGHTS_OT.concat([['المزامير', 150]], window.KH_HEIGHTS_NT).forEach(function (b) {
      L.push({ icon: e('📜'), name: b[0], key: norm(b[0]) + (b[0] === 'المزامير' ? ' مزمور' : ''), n: norm(b[0]), tag: b[1] + ' إصحاح', max: b[1], book: b[0] });
    });
    return L;
  }
  function openSearch() {
    if (!items) items = build();
    var s = sheet('<h3>' + G('ابحثي عن أي حاجة') + '</h3><input type="search" enterkeyhint="go" autocomplete="off" aria-label="بحث" placeholder="مثلًا: باكر · سنكسار · يوحنا ٣"><div class="hits" aria-live="polite"></div>');
    var inp = s.q('input'), out = s.q('.hits'), now = [];
    function draw() {
      var q = norm(inp.value), m = /^(.*?)[\s:]+(\d{1,3})$/.exec(q), ch = 0, w = q;
      if (m) { w = m[1].trim(); ch = +m[2]; }
      now = !q ? items.slice(0, 8) : items.filter(function (x) {
        if (m) return x.book && x.key.indexOf(w) >= 0 && ch >= 1 && ch <= x.max;
        return q.split(' ').every(function (p) { return x.key.indexOf(p) >= 0; });
      }).sort(function (a, b) { return (b.n.indexOf(w) === 0) - (a.n.indexOf(w) === 0); }).slice(0, 12);
      now.ch = ch || 1;
      out.innerHTML = now.length ? now.map(function (x, i) {
        return '<button type="button" class="kh-hit" data-i="' + i + '">' + x.icon + '<span>' + x.name + (x.book && ch ? ' ' + ch : '') + '</span>' + (x.tag ? '<small>' + x.tag + '</small>' : '') + '</button>';
      }).join('') : '<p style="padding:16px 4px">مفيش نتيجة. ' + G('جرّبي') + ' اسم قسم، أو سفر ورقم الإصحاح.</p>';
    }
    function go(i) {
      var x = now[i]; if (!x) return;
      var ch = now.ch; s.close();
      try { if (x.book) { window._musicCtx = 'bible'; enterContentAudioPage(); $('prayerModal').classList.add('active'); $('prayerContent').innerHTML = '<p style="text-align:center;padding:24px;">جاري تحميل الكتاب المقدس…</p>'; khOpenPlanChapter(x.book === 'المزامير' ? 'مزمور' : x.book, ch); } else x.go(); }
      catch (er) { console.error(er); toast('تعذر الفتح'); }
    }
    inp.oninput = draw;
    inp.onkeydown = function (e) { if (e.key === 'Enter') { e.preventDefault(); go(0); } };
    out.onclick = function (e) { var b = e.target.closest('.kh-hit'); if (b) go(+b.dataset.i); };
    draw();
  }
  window.khQuickSearch = openSearch;

  /* ---------- قفل الاعتراف ----------
     قفل شاشة: بيمنع اللي ماسك الموبايل من فتح الاعتراف من جوه التطبيق. مش تشفير للبيانات. */
  var LOCK = 'khalwati_conf_lock', open = false;
  function hash(pin, salt) {
    if (!window.crypto || !crypto.subtle) return Promise.reject(new Error('no-crypto'));
    var t = new TextEncoder();
    return crypto.subtle.importKey('raw', t.encode(pin), 'PBKDF2', false, ['deriveBits']).then(function (k) {
      return crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: t.encode(salt), iterations: 150000 }, k, 256);
    }).then(function (b) { return Array.prototype.map.call(new Uint8Array(b), function (x) { return ('0' + x.toString(16)).slice(-2); }).join(''); });
  }
  function lock() { try { return JSON.parse(get(LOCK) || 'null'); } catch (e) { return null; } }
  var PIN = '<input type="password" inputmode="numeric" pattern="[0-9]*" maxlength="8" autocomplete="off" aria-label="الرقم السري">';
  function digits(v) { return String(v || '').replace(/[٠-٩]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'.indexOf(d); }).trim(); }
  function guard(run) {
    var L = lock();
    if (!L || open) return run();
    var s = sheet('<h3>🔒 الاعتراف مقفول</h3><p>' + G('اكتبي') + ' الرقم السري.</p>' + PIN + '<p class="err" role="alert"></p><div class="row"><button type="button" data-ok>فتح</button><button type="button" class="soft" data-x>رجوع</button></div><div class="row"><button type="button" class="soft" data-forgot>نسيت الرقم</button></div>');
    function ok() {
      hash(digits(s.q('input').value), L.s).then(function (h) {
        if (h === L.h) { open = true; s.close(); run(); }
        else { s.q('.err').textContent = 'الرقم غير صحيح.'; s.q('input').value = ''; s.q('input').focus(); }
      }).catch(function () { s.q('.err').textContent = 'القفل محتاج فتح التطبيق من رابط https.'; });
    }
    s.q('[data-ok]').onclick = ok;
    s.q('input').onkeydown = function (e) { if (e.key === 'Enter') ok(); };
    s.q('[data-forgot]').onclick = function () {
      s.close();
      ask('إلغاء القفل', 'الرقم السري مايترجعش. لإلغاء القفل لازم تتمسح كل نصوص الاعتراف المحفوظة على الجهاز. باقي بياناتك هتفضل زي ما هي.', 'امسح النصوص وألغِ القفل', function () { wipe(); set(LOCK, ''); open = false; toast('تم المسح وإلغاء القفل'); });
    };
  }
  function ask(title, text, yes, run) {
    var s = sheet('<h3>' + title + '</h3><p>' + text + '</p><div class="row"><button type="button" class="warn" data-ok>' + yes + '</button><button type="button" class="soft" data-x>رجوع</button></div>');
    s.q('[data-ok]').onclick = function () { s.close(); run(); };
  }
  var DAY = /^khalwati_\d{4}-\d{2}-\d{2}$/;
  function wipe() {
    Object.keys(localStorage).filter(function (k) { return DAY.test(k); }).forEach(function (k) {
      try {
        var d = JSON.parse(get(k) || '{}');
        if (d && typeof d.confession === 'string' && d.confession) { d.confessionDone = true; d.confession = ''; set(k, JSON.stringify(d)); }
      } catch (e) {}
    });
    set('khalwati_confession_history', '[]');
  }
  function setPin() {
    var s = sheet('<h3>قفل الاعتراف برقم سري</h3><p>من ٤ إلى ٨ أرقام. القفل بيمنع فتح الاعتراف من جوه التطبيق، لكنه مش تشفير للبيانات. لو الرقم اتنسى، نصوص الاعتراف بتتمسح.</p>' + PIN + '<p class="err" role="alert"></p><div class="row"><button type="button" data-ok>تفعيل القفل</button><button type="button" class="soft" data-x>رجوع</button></div>');
    s.q('[data-ok]').onclick = function () {
      var p = digits(s.q('input').value);
      if (!/^\d{4,8}$/.test(p)) { s.q('.err').textContent = 'الرقم لازم يكون من ٤ إلى ٨ أرقام.'; return; }
      var salt = String(Date.now()) + Math.random();
      hash(p, salt).then(function (h) { set(LOCK, JSON.stringify({ s: salt, h: h })); open = true; s.close(); toast('تم قفل الاعتراف'); renderConfessionHome(); })
        .catch(function () { s.q('.err').textContent = 'القفل محتاج فتح التطبيق من رابط https.'; });
    };
  }
  wrap('openConfessionHelper', function (old, a) { var me = this; guard(function () { old.apply(me, a); }); });
  wrap('openTextModal', function (old, a) { var me = this; if (a[0] === 'confession') guard(function () { old.apply(me, a); }); else return old.apply(me, a); });
  wrap('renderConfessionHome', function (old, a) {
    old.apply(this, a);
    var d = document.createElement('div'); d.className = 'helper-grid'; d.style.marginTop = '12px';
    d.innerHTML = '<button type="button" class="helper-btn">' + (lock() ? '🔓<br>إلغاء القفل' : '🔒<br>قفل برقم سري') + '</button><button type="button" class="helper-btn">🧹<br>مسح نصوص الاعتراف</button>';
    d.children[0].onclick = function () { if (lock()) { set(LOCK, ''); toast('تم إلغاء القفل'); renderConfessionHome(); } else setPin(); };
    d.children[1].onclick = function () {
      ask('مسح نصوص الاعتراف', 'هتتمسح كل نصوص الاعتراف المكتوبة والمحفوظة. تاريخ الاعتراف وميعاده الجاي هيفضلوا. المسح مايترجعش.', 'امسح النصوص', function () { wipe(); toast('تم مسح نصوص الاعتراف'); renderConfessionHome(); });
    };
    $('confessionBody').appendChild(d);
  });
  document.addEventListener('visibilitychange', function () {
    if (!document.hidden || !lock()) return;
    open = false;
    var t = $('textModal'), c = $('confessionModal');
    /* لا نقفل نافذة الكتابة نفسها حتى لا يضيع نص لم يُحفظ */
    if (c && c.classList.contains('active') && !(t && t.classList.contains('active'))) c.classList.remove('active');
  });

  /* ---------- النسخة الاحتياطية ---------- */
  var BK = 'khalwati_last_backup';
  wrap('exportAllDataBackup', function (old, a) { set(BK, String(Date.now())); var r = old.apply(this, a); remind(); return r; });
  function exportNoConfession() {
    migrateDayStorageKeys();
    set(BK, String(Date.now()));
    var dump = { exportedAt: new Date().toISOString(), version: 80, days: {}, meta: {} };
    Object.keys(localStorage).forEach(function (k) {
      if (k.indexOf('khalwati_') !== 0 || k === 'khalwati_confession_history' || k === LOCK) return;
      if (DAY.test(k)) {
        var d; try { d = JSON.parse(get(k) || '{}'); } catch (e) { return; }
        if (d && d.confession) { d.confessionDone = true; delete d.confession; }
        dump.days[k] = d;
      } else dump.meta[k] = get(k);
    });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([JSON.stringify(dump, null, 2)], { type: 'application/json' }));
    a.download = 'khalwati-backup-' + getDateKey(new Date()) + '-no-confession.json'; a.click();
    toast('تم تصدير نسخة بدون نصوص الاعتراف'); remind();
  }
  wrap('openDataRecoveryPanel', function (old, a) {
    old.apply(this, a);
    var full = document.querySelector('#prayerContent button[onclick="exportAllDataBackup()"]'); if (!full) return;
    full.textContent = '📤 تصدير نسخة كاملة (فيها الاعتراف)';
    var b = document.createElement('button'); b.type = 'button'; b.className = 'save-btn'; b.style.cssText = 'margin-top:14px;background:#5a7d4a;';
    b.textContent = '📤 تصدير نسخة بدون الاعتراف'; b.onclick = exportNoConfession;
    full.parentNode.insertBefore(b, full);
  });
  function remind() {
    var o = $('khRemind'); if (o) o.remove();
    var days = 0; try { days = Object.keys(localStorage).filter(function (k) { return DAY.test(k); }).length; } catch (e) {}
    var last = Math.max(+get(BK) || 0, +get('khalwati_backup_later') || 0);
    if (days < 5 || Date.now() - last < 14 * 864e5) return;
    var c = document.createElement('div'); c.id = 'khRemind'; c.className = 'kh-remind no-print';
    c.innerHTML = '<span>بياناتك محفوظة على الجهاز ده بس. ' + G('احفظي') + ' نسخة احتياطية عشان ماتضيعش.</span><button type="button">حفظ نسخة</button><button type="button" class="soft">بعدين</button>';
    c.children[1].onclick = function () { openDataRecoveryPanel(); };
    c.children[2].onclick = function () { set('khalwati_backup_later', String(Date.now())); c.remove(); };
    $('mainContent').insertBefore(c, $('mainContent').firstChild);
  }
  setTimeout(remind, 1500);

  /* ---------- تنبيه التفسير + «قريبًا» ---------- */
  wrap('openBibleComment', function (old, a) {
    var r = old.apply(this, a), c = $('prayerContent');
    if (c && !c.querySelector('.kh-note')) c.insertAdjacentHTML('afterbegin', '<p class="kh-note">التفسير هنا مكتوب بالذكاء الاصطناعي وممكن يغلط. للتأكد: ' + G('راجعي') + ' «من أقوال الآباء» و«روابط التفاسير» أو أب اعترافك.</p>');
    return r;
  });
  function soon() { var q = document.querySelector('#openIcons .daily-item[onclick*="qithara"]'); if (q) q.setAttribute('data-soon', '1'); }
  wrap('renderDailyIcons', function (old, a) { var r = old.apply(this, a); soon(); return r; });
  soon();

  /* على اللاب: كليك يمين بدل الضغط المطوّل لقراءة المزمور (الكود الأصلي بيدعمه) */
  wrap('openPsalmSelector', function (old, a) {
    var r = old.apply(this, a);
    if (window.matchMedia('(hover:hover) and (pointer:fine)').matches) {
      var w = document.createTreeWalker($('psalmModal'), NodeFilter.SHOW_TEXT), n;
      while ((n = w.nextNode())) if (n.nodeValue.indexOf('اضغط مطوّلًا') >= 0) n.nodeValue = n.nodeValue.replace('اضغط مطوّلًا', 'كليك يمين');
    }
    return r;
  });

  /* ---------- الكيبورد على اللاب ----------
     Enter يفتح أي أيقونة، Esc يقفل النافذة، Ctrl+K يفتح البحث */
  var KEYS = '.daily-item,.service-item,.text-box,.wheel-hotspot,#currentDate';
  function keys() {
    document.querySelectorAll(KEYS).forEach(function (e) {
      if (e.hasAttribute('data-kh-key')) return;
      e.setAttribute('data-kh-key', ''); e.tabIndex = 0; e.setAttribute('role', 'button');
      var c = e.querySelector('input[type=checkbox]'); if (c) c.tabIndex = -1;
    });
  }
  wrap('renderDailyIcons', function (old, a) { var r = old.apply(this, a); keys(); return r; });
  wrap('renderServices', function (old, a) { var r = old.apply(this, a); keys(); return r; });
  keys();
  document.addEventListener('keydown', function (e) {
    if ((e.ctrlKey || e.metaKey) && !e.shiftKey && !e.altKey && e.code === 'KeyK') {
      e.preventDefault(); if (!document.querySelector('.kh-sheet')) openSearch(); return;
    }
    var t = e.target;
    if ((e.key === 'Enter' || e.key === ' ') && t.hasAttribute && t.hasAttribute('data-kh-key')) { e.preventDefault(); t.click(); return; }
    if (e.key !== 'Escape' || document.querySelector('.kh-sheet')) return;
    /* وأنت بتكتب: أول Esc يسيب الخانة بس، عشان الكلام ما يضيعش */
    if (/^(TEXTAREA|INPUT|SELECT)$/.test(t.nodeName) || t.isContentEditable) { t.blur(); return; }
    var open = document.querySelectorAll('.modal.active'), m = open[open.length - 1], x = m && m.querySelector('.modal-close');
    if (x) x.click();
  });
})();
