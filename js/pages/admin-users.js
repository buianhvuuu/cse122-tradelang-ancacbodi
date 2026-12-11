/* Quản trị viên: quản lý người dùng (Canva PC trang 18, mobile trang 41)
   4 trạng thái: đang tải (trang 20/43), không có kết quả (21/44), lỗi tải (22/45), thành công (18/41). */
TL.boot(function (main, me) {
  var S = { q: '', role: '', status: '', page: 1 }, SIZE = 6;
  var kinds = { active: 'ok', pending: 'warn', locked: 'bad' };

  function shell() {
    main.innerHTML = TL.head('Người dùng', 'Quản lý tài khoản sinh viên, giảng viên và quản trị viên.', '<button class="btn primary" id="add">+ Thêm người dùng</button>') +
      '<div class="card"><div class="filters"><div class="field field-grow"><label for="q">Tìm theo tên hoặc email</label><input id="q" type="search" value="' + TL.esc(S.q) + '"></div>' +
      '<div class="field"><label for="r">Vai trò</label><select id="r">' + TL.options([['', 'Tất cả vai trò'], ['student', 'Sinh viên'], ['teacher', 'Giảng viên'], ['admin', 'Quản trị viên']], S.role) + '</select></div>' +
      '<div class="field"><label for="s">Trạng thái</label><select id="s">' + TL.options([['', 'Tất cả trạng thái'], ['active', 'Hoạt động'], ['pending', 'Chờ duyệt'], ['locked', 'Bị khóa']], S.status) + '</select></div></div><div id="box"></div></div>';
    load();
  }
  // Tải danh sách qua TL.adminLoad: đang tải -> lỗi / rỗng / thành công (khớp mockup trang 20-22)
  function load() {
    TL.adminLoad({
      box: document.getElementById('box'),
      skeleton: '<p class="sr" role="status">Đang tải danh sách người dùng…</p>' + TL.skelLines(4) + '<p class="muted text-center">Đang tải danh sách người dùng…</p>',
      isEmpty: function () { return !filtered().length; },
      empty: emptyBox(),
      error: TL.stateBox('!', 'Không thể tải danh sách người dùng', 'Đã có lỗi khi đọc dữ liệu của trình duyệt. Vui lòng thử lại.', '<button class="btn primary" id="retry">Thử lại</button>', 'bad'),
      render: table
    });
  }
  function emptyBox() {
    return TL.stateBox('⌕', 'Không tìm thấy người dùng nào', 'Thử đổi từ khóa tìm kiếm hoặc bộ lọc.', '<button class="btn" id="clr">Xóa bộ lọc</button>');
  }
  function filtered() {
    var q = S.q.trim().toLowerCase();
    return TL.db.users.filter(function (u) {
      return (!S.role || u.role === S.role) && (!S.status || u.status === S.status) && (!q || (u.name + ' ' + u.email).toLowerCase().indexOf(q) >= 0);
    }).sort(function (a, b) { return a.created < b.created ? 1 : a.created > b.created ? -1 : 0; });
  }
  function table() {
    var box = document.getElementById('box');
    var list = filtered(), total = list.length, pages = Math.max(1, Math.ceil(total / SIZE)); if (S.page > pages) S.page = pages;
    if (!total) { box.innerHTML = emptyBox(); return; }
    var rows = list.slice((S.page - 1) * SIZE, S.page * SIZE).map(function (u) {
      var self = u.id === me.id;
      return '<tr><td><div class="cell-user"><strong>' + TL.esc(u.name) + '</strong><small>' + TL.esc(u.email) + '</small></div></td><td>' + TL.roleLabel(u.role) + '</td><td>' + TL.badge(TL.statusLabel(u.status), kinds[u.status]) + '</td><td>' + TL.fmtDate(u.created) + '</td>' +
        '<td><div class="actions"><button class="link" data-edit="' + u.id + '">Sửa</button>' +
        (u.status === 'pending' ? '<button class="link" data-approve="' + u.id + '">Duyệt</button>' : '') +
        (self ? '<span class="muted small">Tài khoản của bạn</span>' : u.status === 'locked' ? '<button class="link" data-unlock="' + u.id + '">Mở khóa</button>' : '<button class="link bad" data-lock="' + u.id + '">Khóa</button>') + '</div></td></tr>';
    }).join('');
    box.innerHTML = '<div class="table-wrap"><table class="t"><thead><tr><th>Người dùng</th><th>Vai trò</th><th>Trạng thái</th><th>Ngày đăng ký</th><th>Thao tác</th></tr></thead><tbody>' + rows + '</tbody></table></div>' + TL.pager(total, S.page, SIZE, 'người dùng');
  }

  function userModal(u) {
    var isNew = !u;
    var m = TL.modal('<h2>' + (isNew ? 'Thêm người dùng' : 'Sửa người dùng') + '</h2><div class="field"><label for="u-n">Họ và tên</label><input id="u-n" type="text" value="' + TL.esc(u ? u.name : '') + '"></div>' +
      '<div class="field"><label for="u-e">Email</label><input id="u-e" type="email" value="' + TL.esc(u ? u.email : '') + '"></div>' +
      '<div class="form-grid"><div class="field"><label for="u-r">Vai trò</label><select id="u-r"' + (u && u.id === me.id ? ' disabled' : '') + '>' + TL.options([['student', 'Sinh viên'], ['teacher', 'Giảng viên'], ['admin', 'Quản trị viên']], u ? u.role : 'student') + '</select></div>' +
      '<div class="field"><label for="u-s">Trạng thái</label><select id="u-s"' + (u && u.id === me.id ? ' disabled' : '') + '>' + TL.options([['active', 'Hoạt động'], ['pending', 'Chờ duyệt'], ['locked', 'Bị khóa']], u ? u.status : 'active') + '</select></div></div>' +
      (isNew ? '<div class="field"><label for="u-p">Mật khẩu ban đầu</label><input id="u-p" type="text" value="123456"><span class="hint">Ít nhất 6 ký tự. Người dùng đổi sau khi đăng nhập.</span></div>' : '') +
      '<div class="err" id="u-err" role="alert"></div><div class="modal-actions"><button class="btn" data-close="x">Hủy</button><button class="btn primary" id="u-ok">' + (isNew ? 'Thêm người dùng' : 'Lưu thay đổi') + '</button></div>');
    m.el.querySelector('#u-ok').onclick = function () {
      var g = function (id) { var el = m.el.querySelector('#' + id); return el ? el.value : ''; };
      var name = g('u-n').trim(), email = g('u-e').trim().toLowerCase(), err = function (t) { m.el.querySelector('#u-err').textContent = t; };
      if (!name) return err('Nhập họ và tên.');
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return err('Email chưa đúng định dạng.');
      if (TL.db.users.some(function (x) { return x.email.toLowerCase() === email && (!u || x.id !== u.id); })) return err('Email này đã được dùng cho tài khoản khác.');
      if (isNew) {
        if (g('u-p').length < 6) return err('Mật khẩu cần ít nhất 6 ký tự.');
        TL.db.users.unshift({ id: TL.nextId('u-'), name: name, email: email, role: g('u-r'), status: g('u-s'), created: TL.today(), pass: g('u-p') });
      } else { u.name = name; u.email = email; if (u.id !== me.id) { u.role = g('u-r'); u.status = g('u-s'); } }
      TL.save(); m.close(); TL.toast(isNew ? 'Đã thêm người dùng' : 'Đã lưu thay đổi', 'ok'); table();
    };
  }
  function setStatus(id, st, msg) { var u = TL.user(id); u.status = st; TL.save(); TL.toast(msg, 'ok'); table(); }

  main.addEventListener('click', function (e) {
    var t = e.target, b;
    if (t.closest('#add')) userModal(null);
    else if ((b = t.closest('[data-edit]'))) userModal(TL.user(b.dataset.edit));
    else if ((b = t.closest('[data-approve]'))) setStatus(b.dataset.approve, 'active', 'Đã duyệt tài khoản');
    else if ((b = t.closest('[data-unlock]'))) setStatus(b.dataset.unlock, 'active', 'Đã mở khóa tài khoản');
    else if ((b = t.closest('[data-lock]'))) {
      var u = TL.user(b.dataset.lock);
      TL.confirm({ title: 'Khóa tài khoản này?', message: u.name + ' sẽ không đăng nhập được cho đến khi bạn mở khóa.', ok: 'Khóa tài khoản', danger: true }).then(function (y) { if (y) setStatus(u.id, 'locked', 'Đã khóa tài khoản'); });
    }
    else if ((b = t.closest('[data-page]'))) { if (!b.disabled) { S.page = Number(b.dataset.page); table(); } }
    else if (t.closest('#clr')) { if (TL.forcedState()) history.replaceState(null, '', location.pathname); S.q = ''; S.role = ''; S.status = ''; S.page = 1; shell(); }
  });
  main.addEventListener('input', function (e) { if (e.target.id === 'q') { S.q = e.target.value; S.page = 1; table(); } });
  main.addEventListener('change', function (e) {
    if (e.target.id === 'r') { S.role = e.target.value; S.page = 1; table(); }
    if (e.target.id === 's') { S.status = e.target.value; S.page = 1; table(); }
  });
  shell();
});
