/* ============================================================
   ui.js - Các hàm dùng chung cho giao diện:
   escape HTML, định dạng ngày, hộp thoại, thông báo, phân trang
   và "khung" trang (thanh trên + menu bên trái).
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
  TL.badge = function (text, kind) { return '<span class="badge ' + (kind || '') + '">' + TL.esc(text) + '</span>'; };
  TL.bar = function (pct, kind) {
    pct = Math.max(0, Math.min(100, Math.round(pct)));
    return '<div class="bar ' + (kind || '') + '" role="progressbar" aria-valuenow="' + pct + '" aria-valuemin="0" aria-valuemax="100"><i class="pct-' + pct + '"></i></div>';
  };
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
  TL.head = function (title, sub, actions) {
    return '<div class="page-head"><div><h1>' + TL.esc(title) + '</h1>' + (sub ? '<p class="muted">' + TL.esc(sub) + '</p>' : '') + '</div>' +
      (actions ? '<div class="page-actions">' + actions + '</div>' : '') + '</div>';
  };
  TL.stateBox = function (icon, title, text, actionHtml, kind) {
    return '<div class="state ' + (kind || '') + '"><div class="state-icon" aria-hidden="true">' + icon + '</div><h3>' + TL.esc(title) + '</h3>' +
      (text ? '<p class="muted">' + TL.esc(text) + '</p>' : '') + (actionHtml || '') + '</div>';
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
  TL.ipaHtml = function (en) {
    var v = TL.ipa(en);
    return v ? '<span class="ipa">' + TL.esc(v) + '</span>' : '';
  };

  // Tô vàng các thuật ngữ trong văn bản mẫu; BẤM vào chữ vàng để xem nghĩa + phiên âm IPA
  TL.annotate = function (text, notes) {
    var html = TL.esc(text);
    var map = {}, parts = [];
    (notes || []).forEach(function (n) {
      if (!n.term) return;
      var key = TL.esc(n.term).toLowerCase();
      map[key] = { term: n.term, note: n.note };
      parts.push(TL.esc(n.term).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
    });
    if (parts.length) {
      parts.sort(function (a, b) { return b.length - a.length; });
      html = html.replace(new RegExp('(' + parts.join('|') + ')', 'gi'), function (m) {
        var n = map[m.toLowerCase()] || { term: m, note: '' };
        var t = TL.termByEn(n.term);
        return '<mark class="term" role="button" tabindex="0" aria-expanded="false" data-word="' + TL.esc(n.term) + '" data-ipa="' + TL.esc(TL.ipa(n.term)) +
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

  // ---------- Sự kiện ----------
  // Gắn 1 listener ở phần tử cha, xử lý cho mọi phần tử con khớp selector (kể cả phần tử vẽ lại sau)
  TL.on = function (root, type, selector, fn) {
    root.addEventListener(type, function (e) {
      var el = e.target.closest ? e.target.closest(selector) : null;
      if (el && root.contains(el)) fn(el, e);
    });
  };

  // ---------- Thông báo nhanh ----------
  TL.toast = function (msg, kind) {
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
    setTimeout(function () { t.classList.add('out'); setTimeout(function () { t.remove(); }, 250); }, 2600);
  };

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

  // ---------- Khung trang ----------
  var NAVS = {
    guest: [['home', 'Trang chủ', 'index.html'], ['terms', 'Xem thử thuật ngữ', 'guest-terms.html'], ['dialog', 'Xem thử hội thoại', 'guest-dialog.html']],
    student: [['overview', 'Tổng quan', 'student/overview.html'], ['lessons', 'Bài học', 'student/lessons.html'], ['terms', 'Thuật ngữ', 'student/terms.html'], ['flash', 'Flashcard', 'student/flashcards.html'],
      ['dialog', 'Hội thoại', 'student/dialog.html'], ['quiz', 'Kiểm tra từ vựng', 'student/quiz.html'], ['assignments', 'Bài tập', 'student/assignments.html']],
    teacher: [['overview', 'Tổng quan', 'teacher/overview.html'], ['glossary', 'Glossary & hội thoại', 'teacher/glossary.html'], ['theory', 'Quản lý lý thuyết', 'teacher/theory.html'],
      ['assignments', 'Soạn & chấm bài tập', 'teacher/assignments.html'], ['analytics', 'Phân tích lớp', 'teacher/analytics.html']],
    admin: [['overview', 'Tổng quan', 'admin/overview.html'], ['users', 'Người dùng', 'admin/users.html'], ['settings', 'Cấu hình hệ thống', 'admin/settings.html']]
  };
  var TAGS = { guest: 'KHÁCH', student: 'SINH VIÊN', teacher: 'GIẢNG VIÊN', admin: 'QUẢN TRỊ VIÊN' };
  var ROOTS = { guest: 'Khách', student: 'Sinh viên', teacher: 'Giảng viên', admin: 'Quản trị viên' };

  // Mỗi trang gọi TL.boot(function (main, user) { ... vẽ nội dung vào main ... })
  TL.boot = function (render) {
    var b = document.body, area = b.dataset.area || 'guest', nav = b.dataset.nav, crumb = b.dataset.crumb || '', root = b.dataset.root || '';
    var user = TL.session();

    if (area !== 'guest' && (!user || user.role !== area)) {
      if (user) { location.replace(root + TL.home(user.role)); return; }
      var file = location.pathname.split('/').pop();
      location.replace(root + 'login.html?next=' + encodeURIComponent((area + '/') + file + location.search));
      return;
    }

    var s = TL.db.settings;
    document.title = crumb + ' · ' + s.name;
    var links = NAVS[area].map(function (n) {
      return '<a href="' + root + n[2] + '"' + (n[0] === nav ? ' class="on" aria-current="page"' : '') + '>' + TL.esc(n[1]) + '</a>';
    }).join('');
    var right;
    if (user) {
      right = '<div class="who"><div class="who-text"><strong>' + TL.esc(user.name) + '</strong><span>' + TL.roleLabel(user.role) + '</span></div>' +
        '<span class="avatar" aria-hidden="true">' + TL.initials(user) + '</span></div>';
    } else {
      right = '<a class="btn" href="' + root + 'login.html">Đăng nhập</a><a class="btn primary" href="' + root + 'register.html">Đăng ký</a>';
    }
    b.insertAdjacentHTML('afterbegin',
      '<header class="topbar"><button class="icon-btn menu-btn" data-act="menu" aria-label="Mở menu">☰</button>' +
      '<a class="brand" href="' + root + (user ? TL.home(user.role) : 'index.html') + '"><span class="logo">T</span><span class="brand-name">' + TL.esc(s.name) + '</span></a>' +
      '<span class="role-tag">' + TAGS[area] + '</span><div class="topbar-right">' + right + '</div></header>' +
      '<div class="shell"><aside class="sidebar" id="sidebar" aria-label="Menu chính"><nav>' + links + '</nav>' +
      (user ? '<button class="logout" data-act="logout">↪ Đăng xuất</button>' : '') + '</aside><div class="scrim" data-act="menu"></div>' +
      '<main class="content" id="main"><div class="crumb">' + ROOTS[area] + ' &nbsp;/&nbsp; ' + TL.esc(crumb) + '</div>' +
      (TL.persist ? '' : '<div class="notice warn">Trình duyệt đang chặn lưu dữ liệu. Các thay đổi sẽ mất khi bạn tải lại trang.</div>') +
      '<div id="page"></div><div id="page-state" class="is-hidden"></div></main></div>');

    if (area === 'guest' || area === 'student') {
      var mainEl = document.getElementById('main');
      var pageEl = document.getElementById('page');
      var stateEl = document.getElementById('page-state');
      var bar = document.createElement('div');
      bar.className = 'state-switcher';
      bar.setAttribute('aria-label', 'Chuyển đổi trạng thái');
      bar.innerHTML =
        '<span class="state-switcher-label">Trạng thái:</span>' +
        '<button type="button" class="state-btn on" data-ui-state="success">Thành công</button>' +
        '<button type="button" class="state-btn" data-ui-state="loading">Đang tải</button>' +
        '<button type="button" class="state-btn" data-ui-state="empty">Rỗng</button>' +
        '<button type="button" class="state-btn" data-ui-state="error">Lỗi</button>';
      mainEl.insertBefore(bar, pageEl);

      var setUiState = function (st) {
        bar.querySelectorAll('[data-ui-state]').forEach(function (btn) {
          btn.classList.toggle('on', btn.dataset.uiState === st);
        });
        if (st === 'success') {
          pageEl.classList.remove('is-hidden');
          stateEl.classList.add('is-hidden');
          stateEl.innerHTML = '';
          return;
        }
        pageEl.classList.add('is-hidden');
        stateEl.classList.remove('is-hidden');
        if (st === 'loading') {
          stateEl.innerHTML = TL.stateBox('⏳', 'Đang tải dữ liệu...', 'Hệ thống đang chuẩn bị nội dung cho bạn.', '', 'loading');
        } else if (st === 'empty') {
          stateEl.innerHTML = TL.stateBox('📭', 'Chưa có dữ liệu', 'Hiện chưa có nội dung nào để hiển thị ở màn hình này.', '', 'empty');
        } else if (st === 'error') {
          stateEl.innerHTML = TL.stateBox('⚠️', 'Không thể tải dữ liệu', 'Đã xảy ra lỗi kết nối. Vui lòng thử lại.', '<button type="button" class="btn primary" data-ui-retry>Thử lại</button>', 'error');
          var retryBtn = stateEl.querySelector('[data-ui-retry]');
          if (retryBtn) {
            retryBtn.addEventListener('click', function () {
              setUiState('loading');
              setTimeout(function () { setUiState('success'); }, 500);
            });
          }
        }
      };

      bar.addEventListener('click', function (e) {
        var btn = e.target.closest('[data-ui-state]');
        if (btn) setUiState(btn.dataset.uiState);
      });
    }

    b.addEventListener('click', function (e) {
      var a = e.target.closest('[data-act]');
      if (!a) return;
      if (a.dataset.act === 'menu') b.classList.toggle('nav-open');
      if (a.dataset.act === 'logout') { TL.logout(); location.href = root + 'index.html'; }
    });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') b.classList.remove('nav-open'); });
    document.getElementById('sidebar').addEventListener('click', function (e) { if (e.target.closest('a')) b.classList.remove('nav-open'); });

    render(document.getElementById('page'), user);
  };
})();
