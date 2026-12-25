/* ============================================================
   ui.js - Các hàm dùng chung cho giao diện:
   escape HTML, định dạng ngày, ô chọn, phiên âm, hộp xác nhận, thông báo
   và phân trang. Khung trang (thanh trên + menu) giờ viết sẵn trong file .html,
   phần chạy 4 trạng thái nằm ở js/page.js.
   ============================================================ */
(function () {
  var TL = (window.TL = window.TL || {});

  // ---------- Văn bản ----------
  var MAP = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  // Luôn escape dữ liệu người dùng trước khi chèn vào innerHTML để tránh chèn mã độc
  TL.esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return MAP[c]; }); };
  TL.cap = function (s) { s = String(s || ''); return s.charAt(0).toUpperCase() + s.slice(1); };
  TL.fmtDate = function (iso) { // 2026-11-24 -> 24/11/2026
    var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso || '');
    return m ? m[3] + '/' + m[2] + '/' + m[1] : '';
  };
  TL.fmtDM = function (iso) { // 2026-11-24T09:30 -> 24/11 09:30
    var m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/.exec(iso || '');
    return m ? m[3] + '/' + m[2] + ' ' + m[4] + ':' + m[5] : TL.fmtDate(iso);
  };
  TL.initials = function (u) {
    if (u.role === 'teacher') return 'GV';
    if (u.role === 'admin') return 'AD';
    var w = u.name.trim().split(/\s+/);
    return ((w.length > 1 ? w[w.length - 2][0] : '') + w[w.length - 1][0]).toUpperCase();
  };
  TL.roleLabel = function (role) { return { student: 'Sinh viên', teacher: 'Giảng viên', admin: 'Quản trị viên' }[role] || ''; };
  TL.statusLabel = function (s) { return { active: 'Hoạt động', pending: 'Chờ duyệt', locked: 'Bị khóa' }[s] || s; };

  // ---------- Mảnh HTML nhỏ ----------
  TL.options = function (list, selected) { // list: [[value, label], ...]
    return list.map(function (o) {
      return '<option value="' + TL.esc(o[0]) + '"' + (String(o[0]) === String(selected) ? ' selected' : '') + '>' + TL.esc(o[1]) + '</option>';
    }).join('');
  };
  TL.topicOptions = function (selected, withAll) {
    var list = TL.db.topics.map(function (t) { return [t.id, t.name]; });
    if (withAll) list.unshift(['', 'Tất cả chủ đề']);
    return TL.options(list, selected);
  };
  TL.levelOptions = function (selected, withAll) {
    var list = [[1, 'Level 1 · Cơ bản'], [2, 'Level 2 · Trung cấp'], [3, 'Level 3 · Nâng cao']];
    if (withAll) list.unshift(['', 'Tất cả level']);
    return TL.options(list, selected);
  };

  // ---------- Phiên âm IPA ----------
  // Ưu tiên phiên âm giảng viên nhập (term.ipa), không có thì dùng bảng TL.IPA trong data.js
  TL.termByEn = function (en) {
    var k = String(en || '').toLowerCase();
    var list = (TL.db && TL.db.terms) || [];
    for (var i = 0; i < list.length; i++) if (list[i].en.toLowerCase() === k) return list[i];
    return null;
  };
  TL.ipa = function (en) {
    var t = TL.termByEn(en);
    var raw = (t && t.ipa) || (TL.IPA && TL.IPA[String(en || '').toLowerCase()]) || '';
    raw = String(raw).trim().replace(/^\/+|\/+$/g, '');
    return raw ? '/' + raw + '/' : '';
  };
  // Đoạn HTML nhỏ hiển thị IPA (rỗng nếu chưa có)

  // Tô vàng các thuật ngữ trong văn bản mẫu; BẤM vào chữ vàng để xem nghĩa + phiên âm IPA
  TL.annotate = function (text, notes) {
    var html = TL.esc(text);
    var map = {}, parts = [];
    (notes || []).forEach(function (n) {
      if (!n.term) return;
      var key = TL.esc(n.term).toLowerCase();
      map[key] = { term: n.term, note: n.note };
      parts.push(TL.esc(n.term));
    });
    if (parts.length) {
      parts.sort(function (a, b) { return b.length - a.length; });
      html = html.replace(TL.wordRe(parts, 'gi'), function (all, before, m) {
        var n = map[m.toLowerCase()] || { term: m, note: '' };
        var t = TL.termByEn(n.term);
        return before + '<mark class="term" role="button" tabindex="0" aria-expanded="false" data-word="' + TL.esc(n.term) + '" data-ipa="' + TL.esc(TL.ipa(n.term)) +
          '" data-pos="' + TL.esc(t ? t.pos : '') + '" data-note="' + TL.esc(n.note || (t ? t.vi : '')) + '">' + m + '</mark>';
      });
    }
    return html.replace(/\n/g, '<br>');
  };

  // Popup nghĩa + IPA: chỉ mở khi BẤM (hoặc Enter/Space khi đang focus), bấm ra ngoài / Esc để đóng
  var pop = null, popFor = null;
  function closePop() {
    if (pop) { pop.remove(); pop = null; }
    if (popFor) { popFor.setAttribute('aria-expanded', 'false'); popFor = null; }
  }
  function openPop(mark) {
    closePop();
    var ipa = mark.dataset.ipa, pos = mark.dataset.pos, note = mark.dataset.note;
    pop = document.createElement('div');
    pop.className = 'term-pop';
    pop.setAttribute('role', 'dialog');
    pop.setAttribute('aria-label', 'Chú thích: ' + mark.dataset.word);
    pop.innerHTML = '<div class="term-pop-head"><strong>' + TL.esc(mark.dataset.word) + '</strong>' +
      (pos ? ' <span class="muted">' + TL.esc(pos) + '</span>' : '') + '</div>' +
      (ipa ? '<div class="ipa">' + TL.esc(ipa) + '</div>' : '<div class="ipa none">Chưa có phiên âm</div>') +
      '<div class="term-pop-note">' + TL.esc(note || 'Chưa có chú thích.') + '</div>';
    document.body.appendChild(pop);
    popFor = mark; mark.setAttribute('aria-expanded', 'true');
    // Đặt ngay dưới chữ được bấm; hết chỗ phía dưới thì đặt phía trên; luôn nằm trong khung nhìn
    var r = mark.getBoundingClientRect(), w = pop.offsetWidth, h = pop.offsetHeight;
    var left = Math.max(8, Math.min(r.left, window.innerWidth - w - 8));
    var top = r.bottom + 8;
    if (top + h > window.innerHeight - 8 && r.top - h - 8 > 8) top = r.top - h - 8;
    pop.style.left = left + 'px'; pop.style.top = top + 'px';
  }
  if (!TL._popInit) {
    TL._popInit = true;
    document.addEventListener('click', function (e) {
      var m = e.target.closest ? e.target.closest('mark.term') : null;
      if (m) { if (m === popFor) closePop(); else openPop(m); return; }
      if (pop && !(e.target.closest && e.target.closest('.term-pop'))) closePop();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { var f = popFor; closePop(); if (f) f.focus(); return; }
      var m = e.target.closest ? e.target.closest('mark.term') : null;
      if (m && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); if (m === popFor) closePop(); else openPop(m); }
    });
    window.addEventListener('resize', closePop);
    window.addEventListener('scroll', closePop, true);
  }

  // ---------- Thông báo nhanh ----------
  // action (không bắt buộc) = { label: 'Hoàn tác', run: hàm }: thêm nút vào thông báo và để lâu hơn cho kịp bấm
  TL.toast = function (msg, kind, action) {
    var box = document.getElementById('toasts');
    if (!box) {
      box = document.createElement('div');
      box.id = 'toasts';
      box.setAttribute('aria-live', 'polite');
      document.body.appendChild(box);
    }
    var t = document.createElement('div');
    t.className = 'toast ' + (kind || '');
    t.textContent = msg;
    box.appendChild(t);
    function hide() { t.classList.add('out'); setTimeout(function () { t.remove(); }, 250); }
    if (action) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'toast-btn';
      b.textContent = action.label;
      b.addEventListener('click', function () { b.disabled = true; action.run(); hide(); });
      t.appendChild(b);
    }
    setTimeout(hide, action ? 7000 : 2600);
  };

  // ---------- Nghe phát âm ----------
  // Dùng giọng đọc có sẵn của trình duyệt, không cần file âm thanh. Nút trong HTML:
  // <button type="button" class="say" data-say="invoice" aria-label="Nghe phát âm">...</button>
  var canSpeak = 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window;
  if (!canSpeak) document.documentElement.classList.add('no-speech'); // CSS ẩn hết nút nghe
  // Các giọng tiếng Anh của máy, giọng Mỹ đứng trước
  function voicesEn() {
    function us(v) { return /^en[-_]US/i.test(v.lang) ? 0 : 1; }
    return speechSynthesis.getVoices().filter(function (v) { return /^en/i.test(v.lang); }).sort(function (a, b) { return us(a) - us(b); });
  }
  function utter(text, voice) {
    var u = new SpeechSynthesisUtterance(text);
    u.voice = voice || null;
    u.lang = voice ? voice.lang : 'en-US';
    u.rate = 0.9; // chậm hơn bình thường một chút cho dễ nghe
    return u;
  }
  TL.speak = function (text, btn) {
    if (!canSpeak || !text) return;
    var u = utter(text, voicesEn()[0]);
    function off() { if (btn) btn.classList.remove('on'); }
    u.onend = off;
    u.onerror = function (e) {
      off();
      if (e.error !== 'canceled' && e.error !== 'interrupted') TL.toast('Máy này chưa có giọng đọc tiếng Anh', 'bad');
    };
    speechSynthesis.cancel(); // bấm từ khác thì dừng từ đang đọc
    if (btn) btn.classList.add('on');
    speechSynthesis.speak(u);
  };
  // Đọc cả cuộc nói chuyện, mỗi người một giọng. lines = [{ who, en }].
  // on.line(i): đang đọc câu i; on.end(): đọc hết; on.fail(): máy không đọc được.
  // Trả về hàm dừng. Bấm nghe câu khác giữa chừng cũng là dừng, lúc đó gọi on.stop().
  TL.speakTalk = function (lines, on) {
    var over = false, timer, kept = []; // giữ các câu lại, không thì Chrome có thể dọn mất trước khi báo đọc xong
    function finish(how) { if (over) return; over = true; clearTimeout(timer); on[how](); }
    if (!canSpeak) { finish('fail'); return function () {}; }
    var voices = voicesEn(), names = [];
    speechSynthesis.cancel();
    lines.forEach(function (l, i) {
      if (names.indexOf(l.who) < 0) names.push(l.who);
      var k = names.indexOf(l.who), u = utter(l.en, voices[k % (voices.length || 1)]);
      u.pitch = k % 2 ? 0.8 : 1.15; // máy chỉ có một giọng thì vẫn phân biệt được hai người
      u.onstart = function () { clearTimeout(timer); if (!over) on.line(i); };
      u.onend = function () { if (i === kept.length - 1) finish('end'); };
      u.onerror = function (e) { finish(e.error === 'canceled' || e.error === 'interrupted' ? 'stop' : 'fail'); };
      kept.push(u);
      speechSynthesis.speak(u);
    });
    timer = setTimeout(function () { speechSynthesis.cancel(); finish('fail'); }, 4000); // có máy im lặng, không báo lỗi
    return function () { finish('stop'); speechSynthesis.cancel(); };
  };
  if (canSpeak) window.addEventListener('pagehide', function () { speechSynthesis.cancel(); }); // sang trang khác thì thôi đọc
  // Bắt ở pha capture để bấm nút nghe trên flashcard không làm lật thẻ
  document.addEventListener('click', function (e) {
    var b = e.target.closest ? e.target.closest('[data-say]') : null;
    if (!b) return;
    e.preventDefault(); e.stopPropagation();
    TL.speak(b.dataset.say, b);
  }, true);

  // ---------- Hộp thoại ----------
  TL.modal = function (html, opts) {
    opts = opts || {};
    var back = document.createElement('div');
    back.className = 'modal-back';
    back.innerHTML = '<div class="modal ' + (opts.cls || '') + '" role="dialog" aria-modal="true" tabindex="-1">' + html + '</div>';
    document.body.appendChild(back);
    var box = back.firstChild, prev = document.activeElement;
    function close(v) {
      document.removeEventListener('keydown', onKey);
      back.remove();
      if (prev && prev.focus) prev.focus();
      if (opts.onClose) opts.onClose(v);
    }
    function onKey(e) { if (e.key === 'Escape') close('cancel'); }
    back.addEventListener('mousedown', function (e) { if (e.target === back) close('cancel'); });
    box.addEventListener('click', function (e) {
      var c = e.target.closest('[data-close]');
      if (c) close(c.getAttribute('data-close'));
    });
    document.addEventListener('keydown', onKey);
    var first = box.querySelector('input, select, textarea');
    (first || box.querySelector('button') || box).focus();
    return { el: box, close: close };
  };

  // Hộp xác nhận (dùng trước khi xóa). Trả về Promise<true|false>
  TL.confirm = function (o) {
    return new Promise(function (resolve) {
      TL.modal(
        '<h2>' + TL.esc(o.title) + '</h2><p class="muted">' + TL.esc(o.message || '') + '</p>' +
        '<div class="modal-actions"><button class="btn" data-close="cancel">' + TL.esc(o.cancel || 'Hủy') + '</button>' +
        '<button class="btn ' + (o.danger ? 'danger' : 'primary') + '" data-close="ok">' + TL.esc(o.ok || 'Đồng ý') + '</button></div>',
        { cls: 'small', onClose: function (v) { resolve(v === 'ok'); } }
      );
    });
  };

  // ---------- Phân trang ----------
  TL.pager = function (total, page, size, unit) {
    var pages = Math.max(1, Math.ceil(total / size));
    page = Math.min(Math.max(1, page), pages);
    var from = total ? (page - 1) * size + 1 : 0, to = Math.min(total, page * size);
    var set = {}, nums = [];
    [1, 2, 3, pages, page - 1, page, page + 1].forEach(function (n) { if (n >= 1 && n <= pages) set[n] = 1; });
    Object.keys(set).map(Number).sort(function (a, b) { return a - b; }).forEach(function (n, i, arr) {
      if (i && n - arr[i - 1] > 1) nums.push('<span class="gap">…</span>');
      nums.push('<button class="pg' + (n === page ? ' on' : '') + '" data-page="' + n + '"' + (n === page ? ' aria-current="page"' : '') + '>' + n + '</button>');
    });
    return '<div class="pager"><span class="muted">Hiển thị ' + from + '–' + to + ' trên ' + total + ' ' + unit + '</span>' +
      '<div class="pager-btns"><button class="pg" data-page="' + (page - 1) + '"' + (page <= 1 ? ' disabled' : '') + '>‹ Trước</button>' +
      nums.join('') +
      '<button class="pg" data-page="' + (page + 1) + '"' + (page >= pages ? ' disabled' : '') + '>Sau ›</button></div></div>';
  };


  // Thẻ "việc cần làm ngay" ở Tổng quan và Bài học: bài học kế tiếp, hết bài thì bài kiểm tra, xong cả thì ôn thẻ.
  // Trả về chủ đề và level đang học để trang mở sẵn đúng chỗ.
  TL.showNext = function (uid) {
    var next = TL.nextLesson(uid), title, sub, cta, href, focus;
    var left = TL.db.topics.filter(function (t) { return !TL.levelPassed(uid, t.id, 3); })[0];
    if (next) {
      focus = { topic: next.topic, level: next.level, lesson: next };
      title = next.title; cta = TL.progress(uid).learned.length ? 'Học tiếp' : 'Bắt đầu học';
      sub = 'Bài tiếp theo của bạn, chủ đề ' + TL.topic(next.topic).name;
      href = 'lesson.html?id=' + encodeURIComponent(next.id);
    } else if (left) {
      focus = { topic: left.id, level: TL.unlockedLevel(uid, left.id) };
      title = 'Bài kiểm tra Level ' + focus.level; cta = 'Làm bài kiểm tra';
      sub = 'Bạn đã học hết bài đang mở, chủ đề ' + left.name;
      href = 'quiz.html?topic=' + encodeURIComponent(left.id) + '&level=' + focus.level;
    } else {
      focus = { topic: TL.db.topics[0].id, level: 3 };
      title = 'Ôn lại từ vựng'; cta = 'Ôn flashcard'; href = 'flashcards.html';
      sub = 'Bạn đã hoàn thành tất cả chủ đề';
    }
    document.getElementById('next-title').textContent = title;
    document.getElementById('next-sub').textContent = sub;
    var a = document.getElementById('continue');
    a.textContent = cta;
    a.href = href;
    return focus;
  };

  // Một câu cho biết sinh viên đang ở đâu trong chủ đề
  TL.topicInfo = function (uid, t) {
    var lv = TL.unlockedLevel(uid, t.id);
    if (TL.topicDone(uid, t.id)) return 'Đã hoàn thành';
    if (TL.levelPassed(uid, t.id, 3)) return 'Qua 3/3 level, còn ' + (TL.lessonsOf(t.id).length - TL.learnedIn(uid, t.id).length) + ' bài chưa học';
    if (!TL.learnedIn(uid, t.id).length && lv === 1) return 'Chưa bắt đầu';
    return 'Đang học Level ' + lv + ' – ' + TL.levelName(lv);
  };
})();
