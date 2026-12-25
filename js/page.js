/* ============================================================
   page.js - Phần dùng chung cho các màn viết theo kiểu "HTML tĩnh":
   khung trang (thanh trên, menu trái, nội dung) viết sẵn trong file .html,
   JavaScript chỉ đổ dữ liệu vào. Dùng được cho mọi vai trò.
   Trong thẻ <body> khai báo: data-area="teacher" (vai trò của trang)
   và data-root="../" (đường dẫn về thư mục pages/).
   File này chỉ:
     1. Kiểm tra đăng nhập (sai vai trò thì chuyển trang; chưa đăng nhập thì về trang Đăng nhập)
     2. Điền tên giảng viên lên thanh trên, gắn nút mở menu và Đăng xuất
     3. Chạy 4 trạng thái: Đang tải / Rỗng / Lỗi / Thành công
   Xem riêng từng trạng thái bằng tham số trên địa chỉ trang:
     overview.html?state=loading | ?state=empty | ?state=error
   ============================================================ */
(function () {
  var TL = (window.TL = window.TL || {});
  var RETRY_WAIT = 400; // bấm Thử lại: hiện khung đang tải một nhịp để biết máy đang đọc lại (mili giây)
  TL.DEMO_VIEW = false; // true: chưa đăng nhập vẫn xem được màn bằng tài khoản mẫu

  // Tài khoản mẫu của một vai trò: ưu tiên 3 tài khoản ở trang Đăng nhập (có sẵn tiến độ),
  // bị khóa thì lấy tài khoản đầu tiên còn hoạt động
  function demoUser(role) {
    var found = TL.user({ student: 'u-an', teacher: 'u-trong', admin: 'u-admin' }[role]);
    if (found && (found.role !== role || found.status !== 'active')) found = null;
    TL.db.users.forEach(function (u) {
      if (!found && u.role === role && u.status !== 'locked' && u.status !== 'pending') found = u;
    });
    return found;
  }

  // ---------- 1. Kiểm tra đăng nhập ----------
  var forcedOut = false;
  window.addEventListener('beforeunload', function (e) { // bị buộc rời trang thì không hỏi "bài chưa lưu"
    if (forcedOut) e.stopImmediatePropagation();
  });
  // Đang mở trang mà bị khóa hoặc đổi vai trò (quản trị viên thao tác ở tab khác) thì rời trang ngay.
  // Chưa có server nên chỉ biết được thay đổi trong cùng trình duyệt.
  function watchAccount(id, area, root) {
    window.addEventListener('storage', function () {
      var u = TL.user(id);
      if (forcedOut || (u && u.status === 'active' && u.role === area)) return;
      forcedOut = true;
      TL.pinSession(id);
      location.replace(root + (u && u.status === 'active' ? TL.home(u.role) : 'login.html'));
    });
  }
  function checkLogin(area, root) {
    var user = TL.session();
    if (area === 'guest') return user || {};      // trang Khách ai cũng xem được
    if (user && user.role === area) { watchAccount(user.id, area, root); return user; }
    if (TL.blockedUser()) {                       // bị khóa: về Đăng nhập xem lý do, không mượn tài khoản mẫu
      location.replace(root + 'login.html');
      return null;
    }
    if (user) {
      location.replace(root + TL.home(user.role)); // đăng nhập vai trò khác: về trang của vai trò đó
      return null;
    }
    // Chưa đăng nhập: về trang Đăng nhập, đăng nhập xong thì quay lại đúng trang này (?next=).
    // Cần cho xem giao diện mà không đăng nhập thì đặt TL.DEMO_VIEW = true ở đầu file.
    var demo = TL.DEMO_VIEW ? demoUser(area) : null;
    if (demo) return demo;
    var file = location.pathname.split('/').pop();
    location.replace(root + 'login.html?next=' + encodeURIComponent(area + '/' + file + location.search));
    return null;
  }

  // ---------- 2. Thanh trên + menu ----------
  // Số việc đang chờ, hiện cạnh mục menu: <span class="nav-n" data-badge="...">
  var BADGES = {
    todo: function (u) { // bài tập sinh viên còn phải nộp
      return TL.todoWork(u.id).length;
    },
    cards: function (u) { // flashcard đến hạn ôn
      return TL.dueCards(u.id);
    },
    grade: function () { return TL.pendingCount(); },
    approve: function () { return TL.db.users.filter(function (x) { return x.status === 'pending'; }).length; }
  };
  function drawBadges() {
    if (!TL.me || TL.loadError) return;
    document.querySelectorAll('[data-badge]').forEach(function (el) {
      var n = BADGES[el.dataset.badge](TL.me);
      el.hidden = !n;
      el.textContent = n > 99 ? '99+' : n;
      el.setAttribute('aria-label', n + ' việc đang chờ');
      el.setAttribute('role', 'img');
    });
  }
  // Lưu dữ liệu xong (chấm bài, duyệt người...) thì số trên menu đổi theo ngay
  var save = TL.save;
  var waiting = false; // true: TL.commit đang gọi, nó tự báo lỗi
  TL.save = function () {
    var quiet = waiting, done = save();
    drawBadges();
    done.then(function (ok) { if (!ok && !quiet) TL.toast('Chưa lưu được. Web sẽ thử lại ở lần lưu sau.', 'bad'); });
    return done;
  };

  // Lưu một biểu mẫu: khóa các nút trong lúc chờ. Lưu hỏng thì trả dữ liệu về như cũ, báo lỗi ngay trong biểu mẫu
  // và giữ nguyên chữ đang nhập để bấm lại. box: thẻ form hoặc dialog, không có thì báo bằng thông báo nhỏ.
  // Trả về Promise<true|false>. Cách dùng: TL.commit(form).then(function (ok) { if (ok) đóng hộp thoại; });
  TL.commit = function (box) {
    var from = document.activeElement, err = box && box.querySelector('[data-err], .err');
    if (err) err.textContent = '';
    var btns = box ? Array.from(box.querySelectorAll('button:not(:disabled)')) : [];
    waiting = true;
    var done = TL.save();
    waiting = false;
    btns.forEach(function (b) { b.disabled = true; });
    if (box) box.setAttribute('aria-busy', 'true');
    return done.then(function (ok) {
      btns.forEach(function (b) { b.disabled = false; });
      if (box) box.removeAttribute('aria-busy');
      if (ok) return true;
      TL.undo();
      drawBadges();
      var msg = 'Chưa lưu được, máy chủ không trả lời. Những gì bạn nhập vẫn còn, bấm lưu lại nhé.';
      if (err) err.textContent = msg; else TL.toast('Chưa lưu được. Bạn thử lại nhé.', 'bad');
      if (from && from.focus) from.focus();
      return false;
    });
  };

  // Điền tên người đăng nhập vào mọi chỗ có hiện tên (gọi lại khi đổi tên ở Hồ sơ cá nhân)
  TL.showUser = function (user) {
    document.querySelectorAll('[data-user-name]').forEach(function (el) { el.textContent = user.name; });
    document.querySelectorAll('[data-user-short]').forEach(function (el) { el.textContent = user.name.split(' ').slice(-2).join(' '); });
    document.querySelectorAll('[data-user-initials]').forEach(function (el) { el.textContent = TL.initials(user); });
    document.querySelectorAll('[data-user-role]').forEach(function (el) { el.textContent = TL.roleLabel(user.role); });
  };

  function bindLayout(user, root) {
    if (user.name) TL.showUser(user);
    // Trang Khách: đã đăng nhập thì ẩn nút Đăng nhập/Đăng ký, hiện tên + nút Đăng xuất
    document.querySelectorAll('[data-guest-only]').forEach(function (el) { el.hidden = !!user.name; });
    document.querySelectorAll('[data-user-only]').forEach(function (el) { el.hidden = !user.name; });
    // Tên hệ thống và điểm đạt do quản trị viên đặt ở trang Cấu hình
    if (TL.db.settings) {
      document.querySelectorAll('.brand-name').forEach(function (el) { el.textContent = TL.db.settings.name; });
      document.querySelectorAll('[data-pass]').forEach(function (el) { el.textContent = TL.passScore(); });
    }
    // Ô chọn lớp ở đầu các trang của giảng viên. Đổi lớp thì mở lại trang để mọi số liệu tính lại theo lớp đó
    var pick = document.querySelector('[data-class-pick]');
    if (pick) {
      [['', 'Tất cả lớp']].concat(TL.classNames().map(function (c) { return [c, c]; }), TL.noClass() ? [['-', 'Chưa xếp lớp']] : []).forEach(function (o) {
        pick.add(new Option(o[1], o[0]));
      });
      pick.value = TL.classPicked();
      pick.addEventListener('change', function () { TL.pickClass(pick.value); location.href = location.pathname; });
    }
    var warn = document.getElementById('persist-warn');
    if (warn && !TL.persist) warn.hidden = false;

    // Nền trắng của mục đang mở là một phần tử riêng để khi chuyển trang nó trượt sang mục mới (css/port.css)
    var current = document.querySelector('.sidebar a.on');
    if (current) current.insertAdjacentHTML('afterbegin', '<span class="nav-pill"></span>');

    var body = document.body;
    body.addEventListener('click', function (e) {
      var btn = e.target.closest('[data-act]');
      if (!btn) return;
      if (btn.dataset.act === 'menu') body.classList.toggle('nav-open');
      if (btn.dataset.act === 'logout') { TL.logout(); location.href = root + 'index.html'; }
    });
    // Bấm một mục menu hoặc phím Esc thì đóng menu (trên điện thoại)
    var side = document.getElementById('sidebar');
    if (side) side.addEventListener('click', function (e) {
      if (e.target.closest('a')) body.classList.remove('nav-open');
    });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') body.classList.remove('nav-open'); });
  }

  // ---------- 3. Bốn trạng thái ----------
  // Trong file .html có 4 khối: data-state="loading" | "empty" | "error" | "success".
  // Hàm này hiện đúng 1 khối, ẩn 3 khối còn lại bằng thuộc tính hidden.
  TL.showState = function (name) {
    document.querySelectorAll('[data-state]').forEach(function (el) {
      el.hidden = el.dataset.state !== name;
    });
    var main = document.getElementById('main');
    if (name === 'loading') main.setAttribute('aria-busy', 'true'); else main.removeAttribute('aria-busy');
  };

  // Đọc trạng thái muốn xem từ địa chỉ trang (?state=...)
  TL.forcedState = function () {
    var m = /[?&]state=(loading|empty|error)(&|$)/.exec(location.search);
    return m ? m[1] : '';
  };

  /* Mỗi màn gọi:
       TL.page({
         isEmpty: function (user) { return true nếu không có dữ liệu },
         render:  function (user) { đổ dữ liệu vào khung HTML }
       });  */
  TL.page = function (page) {
    var area = document.body.dataset.area || 'guest', root = document.body.dataset.root || '';
    var user = checkLogin(area, root);
    if (!user) return;
    TL.me = user;
    bindLayout(user, root);
    drawBadges();

    // Trang mở ra ở trạng thái Đang tải (viết sẵn trong HTML). Mock API trả lời xong mới gọi show().
    // Bình thường nó trả lời ngay nên không thấy khung chờ; thêm ?slow=1 để xem.
    function open() {
      return TL.api.load().then(show, function () { TL.showState('error'); });
    }
    function show() {
      var forced = TL.forcedState();
      if (forced === 'loading') { TL.showState('loading'); return; } // giữ màn đang tải để xem
      if (forced === 'error' || TL.loadError) { TL.showState('error'); return; }
      if (forced === 'empty' || (page.isEmpty && page.isEmpty(user))) { TL.showState('empty'); return; }
      page.render(user);
      TL.showState('success');
    }

    // Nút "Thử lại" ở khối lỗi: bỏ ?state=error, đọc lại dữ liệu rồi chạy lại
    document.querySelectorAll('[data-retry]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        if (TL.forcedState()) history.replaceState(null, '', location.pathname);
        TL.load();
        TL.showState('loading');
        setTimeout(open, RETRY_WAIT);
      });
    });
    Promise.resolve().then(open); // chạy ngay khi file js của trang đọc xong, trước lần vẽ đầu tiên
  };

  // ---------- Hàm nhỏ dùng chung ----------
  /* Nhân bản một <template> trong HTML và điền chữ vào các ô có data-f.
     Dùng textContent nên không lo chèn mã HTML độc hại.
     Ví dụ: <template id="tpl-row"><tr><td data-f="name"></td></tr></template>
            TL.fromTemplate('tpl-row', { name: 'Nam' })  */
  TL.fromTemplate = function (id, data) {
    var node = document.getElementById(id).content.firstElementChild.cloneNode(true);
    node.querySelectorAll('[data-f]').forEach(function (el) {
      var key = el.dataset.f;
      if (data[key] !== undefined && data[key] !== null) el.textContent = data[key];
    });
    return node;
  };

  // Xóa nội dung cũ của một phần tử rồi thêm danh sách phần tử mới
  TL.fillList = function (box, nodes) {
    box.replaceChildren.apply(box, nodes);
  };

  // Đặt độ dài thanh tiến độ <div class="bar"><i></i></div> theo phần trăm.
  // label: tên thanh cho trình đọc màn hình (bỏ qua nếu HTML đã có aria-label)
  TL.setBar = function (bar, pct, kind, label) {
    if (label) bar.setAttribute('aria-label', label);
    pct = Math.max(0, Math.min(100, Math.round(pct)));
    bar.className = 'bar' + (kind ? ' ' + kind : '');
    bar.setAttribute('aria-valuenow', pct);
    bar.querySelector('i').className = 'pct-' + pct;
  };

  // ---------- Bộ lọc nhớ trên địa chỉ trang ----------
  // Lọc xong địa chỉ thành terms.html?topic=quote&level=2, nên tải lại trang, bấm Quay lại
  // hay gửi link cho bạn đều ra đúng kết quả đó. Giá trị rỗng thì bỏ khỏi địa chỉ.
  TL.query = function (name) { return new URLSearchParams(location.search).get(name) || ''; };
  TL.setQuery = function (values) {
    var p = new URLSearchParams(location.search);
    Object.keys(values).forEach(function (k) { if (values[k]) p.set(k, values[k]); else p.delete(k); });
    var s = p.toString();
    try { history.replaceState(null, '', location.pathname + (s ? '?' + s : '')); } catch (e) { /* vài trình duyệt chặn khi mở bằng file:// */ }
  };

  // Đang nhập dở mà đóng tab / sang trang khác: trình duyệt hỏi lại trước khi mất dữ liệu.
  // isDirty là hàm trả về true khi còn thay đổi chưa lưu.
  TL.warnUnsaved = function (isDirty) {
    window.addEventListener('beforeunload', function (e) {
      if (isDirty()) { e.preventDefault(); e.returnValue = ''; }
    });
  };
  // Hỏi trước khi bỏ thay đổi chưa lưu ngay trong trang. Trả về Promise<true|false>
  TL.confirmDiscard = function (dirty) {
    if (!dirty) return Promise.resolve(true);
    return TL.confirm({ title: 'Bỏ thay đổi chưa lưu?', message: 'Những gì bạn vừa nhập sẽ mất.', ok: 'Bỏ thay đổi', cancel: 'Ở lại', danger: true });
  };

  // ---------- Hộp thoại <dialog> ----------
  // Mở hộp thoại theo id, xóa lỗi cũ, đưa con trỏ vào ô nhập đầu tiên
  TL.openDialog = function (id) {
    var dlg = document.getElementById(id);
    var err = dlg.querySelector('[data-err]');
    if (err) err.textContent = '';
    dlg.showModal();
    var first = dlg.querySelector('input, select, textarea');
    if (first) first.focus();
    return dlg;
  };
  // Hiện thông báo lỗi kiểm tra dữ liệu trong hộp thoại
  TL.dialogError = function (dlg, msg) {
    dlg.querySelector('[data-err]').textContent = msg;
  };
  // Nút có data-close trong hộp thoại: đóng hộp thoại đó.
  // Bấm ra vùng tối bên ngoài hộp thoại cũng đóng.
  document.addEventListener('click', function (e) {
    var btn = e.target.closest('[data-close]');
    if (btn && btn.closest('dialog')) { btn.closest('dialog').close(); return; }
    if (e.target.tagName === 'DIALOG' && !e.target.hasAttribute('data-keep')) e.target.close();
  });
  // Hộp thoại soạn dài gắn data-keep: lỡ bấm ra ngoài hay bấm Esc thì không mất chữ đang gõ, muốn thoát thì bấm Hủy
  document.addEventListener('cancel', function (e) {
    if (e.target.tagName === 'DIALOG' && e.target.hasAttribute('data-keep')) e.preventDefault();
  }, true);

  // Đổi chữ và màu của một nhãn <span class="badge">
  TL.setBadge = function (el, text, kind) {
    el.textContent = text;
    el.className = 'badge' + (kind ? ' ' + kind : '');
  };
})();
