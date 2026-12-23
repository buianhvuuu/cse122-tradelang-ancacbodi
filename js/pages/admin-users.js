/* Quản trị viên: Quản lý người dùng (Canva PC 18, mobile 41).
   4 trạng thái viết sẵn trong pages/admin/users.html:
   đang tải (Canva 20/43), không có kết quả (21/44), lỗi (22/45), thành công (18/41).
   File này chỉ: lọc dữ liệu, đổ dòng bảng từ <template>, xử lý nút và hộp thoại. */
(function () {
  var SIZE = 6;                                             // số người dùng mỗi trang
  var KINDS = { active: 'ok', pending: 'warn', locked: 'bad' };
  var S = { q: '', role: '', status: '', page: 1 };         // trạng thái bộ lọc hiện tại
  var me = {};                                              // quản trị viên đang dùng trang (gán khi render)
  var editing = null;                                       // người dùng đang sửa (null = thêm mới)
  var locking = null;                                       // người dùng sắp bị khóa

  // ---------- Lọc + sắp xếp (mới đăng ký lên đầu) ----------
  function filtered() {
    var q = S.q.trim().toLowerCase();
    return TL.db.users.filter(function (u) {
      return (!S.role || u.role === S.role) &&
             (!S.status || u.status === S.status) &&
             (!q || (u.name + ' ' + u.email).toLowerCase().indexOf(q) >= 0);
    }).sort(function (a, b) { return a.created < b.created ? 1 : a.created > b.created ? -1 : 0; });
  }

  // ---------- Một dòng bảng từ <template id="tpl-user"> ----------
  function makeRow(u) {
    var row = TL.fromTemplate('tpl-user', {
      name: u.name, email: u.email, role: TL.roleLabel(u.role), created: TL.fmtDate(u.created)
    });
    row.dataset.id = u.id;
    row.querySelector('time').dateTime = u.created;
    TL.setBadge(row.querySelector('.badge'), TL.statusLabel(u.status), KINDS[u.status]);

    // Chỉ giữ lại nút hợp với trạng thái của người này
    var self = u.id === me.id;
    row.querySelector('[data-do="approve"]').hidden = u.status !== 'pending';
    row.querySelector('[data-do="lock"]').hidden = self || u.status === 'locked';
    row.querySelector('[data-do="unlock"]').hidden = self || u.status !== 'locked';
    row.querySelector('[data-self]').hidden = !self;
    return row;
  }

  // ---------- Nút phân trang (tạo bằng DOM, không ghép chuỗi) ----------
  function pageButton(label, page, opts) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'pg' + (opts.on ? ' on' : '');
    b.textContent = label;
    b.dataset.page = page;
    if (opts.on) b.setAttribute('aria-current', 'page');
    if (opts.disabled) b.disabled = true;
    return b;
  }
  function renderPager(total, pages) {
    var from = (S.page - 1) * SIZE + 1, to = Math.min(total, S.page * SIZE);
    document.getElementById('pager-info').textContent = 'Hiển thị ' + from + '–' + to + ' trên ' + total + ' người dùng';
    // Chỉ hiện trang đầu, trang cuối và các trang quanh trang hiện tại; chỗ bị bỏ qua hiện dấu …
    var show = [1, pages, S.page - 1, S.page, S.page + 1].filter(function (n, i, a) {
      return n >= 1 && n <= pages && a.indexOf(n) === i;
    }).sort(function (a, b) { return a - b; });
    var btns = [pageButton('‹ Trước', S.page - 1, { disabled: S.page <= 1 })];
    show.forEach(function (n, i) {
      if (i && n - show[i - 1] > 1) {
        var gap = document.createElement('span');
        gap.className = 'gap';
        gap.textContent = '…';
        btns.push(gap);
      }
      btns.push(pageButton(String(n), n, { on: n === S.page }));
    });
    btns.push(pageButton('Sau ›', S.page + 1, { disabled: S.page >= pages }));
    TL.fillList(document.getElementById('pager-btns'), btns);
  }

  // ---------- Vẽ lại bảng theo bộ lọc ----------
  function render() {
    var list = filtered(), total = list.length;
    if (!total) { TL.showState('empty'); return; }     // lọc không ra ai: trạng thái Rỗng
    var pages = Math.ceil(total / SIZE);
    if (S.page > pages) S.page = pages;
    TL.fillList(document.getElementById('user-body'), list.slice((S.page - 1) * SIZE, S.page * SIZE).map(makeRow));
    renderPager(total, pages);
    TL.showState('success');
  }

  // ---------- Hộp thoại Thêm / Sửa ----------
  var form = document.getElementById('form-user');
  function openUserDialog(u) {
    editing = u;
    var isNew = !u, self = u && u.id === me.id;
    document.getElementById('h-dlg-user').textContent = isNew ? 'Thêm người dùng' : 'Sửa người dùng';
    document.getElementById('u-submit').textContent = isNew ? 'Thêm người dùng' : 'Lưu thay đổi';
    form.elements.name.value = u ? u.name : '';
    form.elements.email.value = u ? u.email : '';
    form.elements.role.value = u ? u.role : 'student';
    form.elements.status.value = u ? u.status : 'active';
    form.elements.pass.value = isNew ? '123456' : '';
    document.getElementById('u-pass-label').textContent = isNew ? 'Mật khẩu ban đầu' : 'Đặt lại mật khẩu';
    document.getElementById('u-pass-hint').textContent = 'Ít nhất 6 ký tự.' + (isNew ? '' : ' Để trống nếu không đổi.');
    form.elements.role.disabled = form.elements.status.disabled = !!self;   // không tự đổi vai trò của mình
    TL.openDialog('dlg-user');
  }
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var dlg = document.getElementById('dlg-user'), f = form.elements;
    var name = f.name.value.trim(), email = f.email.value.trim().toLowerCase();
    if (!name) return TL.dialogError(dlg, 'Nhập họ và tên.');
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return TL.dialogError(dlg, 'Email chưa đúng định dạng.');
    var taken = TL.db.users.some(function (x) { return x.email.toLowerCase() === email && (!editing || x.id !== editing.id); });
    if (taken) return TL.dialogError(dlg, 'Email này đã được dùng cho tài khoản khác.');

    if ((!editing || f.pass.value) && f.pass.value.length < 6) return TL.dialogError(dlg, 'Mật khẩu cần ít nhất 6 ký tự.');

    if (!editing) {
      TL.db.users.unshift({ id: TL.nextId('u-'), name: name, email: email, role: f.role.value, status: f.status.value, created: TL.today(), pass: f.pass.value });
    } else {
      editing.name = name; editing.email = email;
      if (f.pass.value) editing.pass = f.pass.value;
      if (editing.id !== me.id) { editing.role = f.role.value; editing.status = f.status.value; }
    }
    TL.save();
    dlg.close();
    TL.toast(editing ? 'Đã lưu thay đổi' : 'Đã thêm người dùng', 'ok');
    render();
  });

  // ---------- Hộp thoại xác nhận khóa ----------
  document.getElementById('form-lock').addEventListener('submit', function (e) {
    e.preventDefault();
    setStatus(locking, 'locked', 'Đã khóa tài khoản');
    document.getElementById('dlg-lock').close();
  });
  function setStatus(u, status, msg) { u.status = status; TL.save(); TL.toast(msg, 'ok'); render(); }

  // ---------- Bộ lọc ----------
  var filters = document.getElementById('filters');
  filters.addEventListener('input', function () {
    S.q = filters.elements.q.value; S.role = filters.elements.role.value; S.status = filters.elements.status.value; S.page = 1;
    render();
  });
  filters.addEventListener('submit', function (e) { e.preventDefault(); });
  document.getElementById('btn-clear').addEventListener('click', function () {
    if (TL.forcedState()) history.replaceState(null, '', location.pathname);
    filters.reset(); S.q = S.role = S.status = ''; S.page = 1;
    render();
  });
  document.getElementById('btn-add').addEventListener('click', function () { openUserDialog(null); });

  // ---------- Nút trong bảng và phân trang (ủy quyền sự kiện) ----------
  document.getElementById('main').addEventListener('click', function (e) {
    var pg = e.target.closest('[data-page]');
    if (pg && !pg.disabled) { S.page = Number(pg.dataset.page); render(); return; }
    var btn = e.target.closest('[data-do]');
    if (!btn) return;
    var u = TL.user(btn.closest('tr').dataset.id);
    if (btn.dataset.do === 'edit') openUserDialog(u);
    if (btn.dataset.do === 'approve') setStatus(u, 'active', 'Đã duyệt tài khoản');
    if (btn.dataset.do === 'unlock') setStatus(u, 'active', 'Đã mở khóa tài khoản');
    if (btn.dataset.do === 'lock') {
      locking = u;
      document.getElementById('lock-name').textContent = u.name;
      TL.openDialog('dlg-lock');
    }
  });

  // ---------- Chạy 4 trạng thái ----------
  TL.page({
    isEmpty: function () { return !filtered().length; },
    render: function (user) {
      me = user;
      // Từ Tổng quan bấm vào "chờ duyệt" / "bị khóa": mở sẵn bộ lọc (?status=pending)
      var st = new URLSearchParams(location.search).get('status');
      if (['active', 'pending', 'locked'].indexOf(st) >= 0) { filters.elements.status.value = st; S.status = st; }
      render();
      if (/[?&]new=1/.test(location.search)) openUserDialog(null);  // từ Tổng quan bấm "+ Thêm người dùng"
    }
  });
})();
