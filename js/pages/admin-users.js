/* Quản trị viên: quản lý người dùng (Canva PC trang 18, mobile trang 41)
   4 trạng thái: đang tải (trang 20/43), không có kết quả (21/44), lỗi tải (22/45), thành công (18/41). */
TL.boot(function (main, me) {
  var S = { q: '', role: '', status: '', page: 1 }, SIZE = 6;
  var kinds = { active: 'ok', pending: 'warn', locked: 'bad' };

  var THEAD = '<thead><tr><th>Người dùng</th><th>Vai trò</th><th>Trạng thái</th><th>Ngày đăng ký</th><th>Thao tác</th></tr></thead>';

  // Khung trang: thanh lọc + nút thêm nằm cùng một hàng (mockup trang 18), bảng nằm trong thẻ riêng
  function shell() {
    main.innerHTML = TL.head('Người dùng', 'Quản lý tài khoản sinh viên, giảng viên và quản trị viên.') +
      '<div class="toolbar">' +
      '<div class="field tb-search"><label class="sr" for="q">Tìm theo tên hoặc email</label><input id="q" type="search" placeholder="Tìm theo tên hoặc email" value="' + TL.esc(S.q) + '"></div>' +
      '<div class="field"><label class="sr" for="r">Vai trò</label><select id="r">' + TL.options([['', 'Tất cả vai trò'], ['student', 'Sinh viên'], ['teacher', 'Giảng viên'], ['admin', 'Quản trị viên']], S.role) + '</select></div>' +
      '<div class="field"><label class="sr" for="s">Trạng thái</label><select id="s">' + TL.options([['', 'Tất cả trạng thái'], ['active', 'Hoạt động'], ['pending', 'Chờ duyệt'], ['locked', 'Bị khóa']], S.status) + '</select></div>' +
      '<button class="btn primary tb-add" id="add"><span class="desk-only">+ Thêm người dùng</span><span class="mob-only" aria-hidden="true">+ Thêm</span></button></div>' +
      '<div class="card table-card" id="box"></div>';
    load();
  }

  // Khung chung cho trạng thái rỗng / lỗi: vẫn giữ hàng tiêu đề bảng như mockup trang 21-22
  function stateInTable(html) {
    return '<div class="table-wrap desk-only"><table class="t">' + THEAD + '</table></div>' + html;
  }
  function emptyBox() {
    return stateInTable(TL.stateBox('○', 'Không tìm thấy người dùng nào', 'Thử đổi từ khóa tìm kiếm hoặc bộ lọc.', '<button class="btn" id="clr">Xóa bộ lọc</button>', 'info'));
  }
  // Khung xương: máy tính là các hàng bảng, điện thoại là các thẻ (mockup trang 20 và 43)
  function skeleton() {
    var cell = '<td><div class="skel"></div></td>', rows = '', cards = '';
    for (var i = 0; i < SIZE; i++) {
      rows += '<tr><td><div class="skel skel-name"></div><div class="skel skel-short"></div></td>' + cell + '<td><div class="skel skel-pill"></div></td>' + cell + cell + '</tr>';
      cards += '<li class="m-card">' + TL.skelLines(3) + '</li>';
    }
    return '<p class="sr" role="status">Đang tải danh sách người dùng…</p>' +
      '<div class="table-wrap desk-only"><table class="t">' + THEAD + '<tbody>' + rows + '</tbody></table></div>' +
      '<ul class="m-cards mob-only">' + cards + '</ul>';
  }

  // Tải danh sách qua TL.adminLoad: đang tải -> lỗi / rỗng / thành công (khớp mockup trang 20-22)
  function load() {
    TL.adminLoad({
      box: document.getElementById('box'),
      skeleton: skeleton(),
      isEmpty: function () { return !filtered().length; },
      empty: emptyBox(),
      error: stateInTable(TL.stateBox('!', 'Không thể tải danh sách người dùng', 'Đã có lỗi khi kết nối tới máy chủ. Vui lòng thử lại.', '<button class="btn primary" id="retry">Thử lại</button>', 'bad')),
      render: table
    });
  }
  function filtered() {
    var q = S.q.trim().toLowerCase();
    return TL.db.users.filter(function (u) {
      return (!S.role || u.role === S.role) && (!S.status || u.status === S.status) && (!q || (u.name + ' ' + u.email).toLowerCase().indexOf(q) >= 0);
    }).sort(function (a, b) { return a.created < b.created ? 1 : a.created > b.created ? -1 : 0; });
  }
  // Nút thao tác của một người dùng (dùng chung cho bảng và thẻ)
  function actions(u) {
    var self = u.id === me.id;
    return '<button class="link" data-edit="' + u.id + '">Sửa</button>' +
      (u.status === 'pending' ? '<button class="link" data-approve="' + u.id + '">Duyệt</button>' : '') +
      (self ? '<span class="muted small">Tài khoản của bạn</span>' : u.status === 'locked' ? '<button class="link bad" data-unlock="' + u.id + '">Mở khóa</button>' : '<button class="link bad" data-lock="' + u.id + '">Khóa</button>');
  }
  function table() {
    var box = document.getElementById('box');
    var list = filtered(), total = list.length, pages = Math.max(1, Math.ceil(total / SIZE)); if (S.page > pages) S.page = pages;
    if (!total) { box.innerHTML = emptyBox(); return; }
    var pageList = list.slice((S.page - 1) * SIZE, S.page * SIZE);
    var rows = pageList.map(function (u) {
      return '<tr><td><div class="cell-user"><strong>' + TL.esc(u.name) + '</strong><small>' + TL.esc(u.email) + '</small></div></td><td>' + TL.roleLabel(u.role) + '</td><td>' + TL.badge(TL.statusLabel(u.status), kinds[u.status]) + '</td><td>' + TL.fmtDate(u.created) + '</td>' +
        '<td><div class="actions">' + actions(u) + '</div></td></tr>';
    }).join('');
    // Điện thoại: mỗi người dùng là một thẻ (mockup trang 41)
    var cards = pageList.map(function (u) {
      return '<li class="m-card"><div class="m-card-top"><div class="cell-user"><strong>' + TL.esc(u.name) + '</strong><small>' + TL.esc(u.email) + '</small></div>' + TL.badge(TL.statusLabel(u.status), kinds[u.status]) + '</div>' +
        '<div class="m-card-bottom"><small class="muted">' + TL.roleLabel(u.role) + ' · ' + TL.fmtDate(u.created) + '</small><div class="actions">' + actions(u) + '</div></div></li>';
    }).join('');
    box.innerHTML = '<div class="table-wrap desk-only"><table class="t">' + THEAD + '<tbody>' + rows + '</tbody></table></div>' +
      '<ul class="m-cards mob-only">' + cards + '</ul>' + TL.pager(total, S.page, SIZE, 'người dùng');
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
