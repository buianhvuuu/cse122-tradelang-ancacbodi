/* Quản trị viên: Quản lý người dùng (Canva PC 18, mobile 41).
   4 trạng thái viết sẵn trong pages/admin/users.html:
   đang tải (Canva 20/43), không có kết quả (21/44), lỗi (22/45), thành công (18/41).
   File này chỉ: lọc dữ liệu, đổ dòng bảng từ <template>, xử lý nút và hộp thoại. */
(function () {
  var SIZE = 10;                                            // số người dùng mỗi trang (đổi được ở cuối bảng)
  var picked = {};                                          // id các dòng đang được chọn
  var KINDS = { active: 'ok', pending: 'warn', locked: 'bad' };
  var S = { q: '', role: '', status: '', sort: '-created', page: 1 };         // trạng thái bộ lọc hiện tại
  var me = {};                                              // quản trị viên đang dùng trang (gán khi render)
  var editing = null;                                       // người dùng đang sửa (null = thêm mới)
  var locking = [];                                         // những người sắp bị khóa

  // ---------- Lọc + sắp xếp (mới đăng ký lên đầu) ----------
  function filtered() {
    var q = S.q.trim();
    return TL.db.users.filter(function (u) {
      return (!S.role || u.role === S.role) &&
             (!S.status || u.status === S.status) &&
             (!q || TL.matches(u.name + ' ' + u.email + ' ' + (u.group || ''), q));
    }).sort(compare);
  }
  // S.sort = 'name' hoặc 'created', có dấu trừ phía trước là giảm dần
  function compare(a, b) {
    var down = S.sort.charAt(0) === '-', key = S.sort.replace('-', '');
    var r = key === 'name' ? firstName(a).localeCompare(firstName(b), 'vi') || a.name.localeCompare(b.name, 'vi')
      : a.created < b.created ? -1 : a.created > b.created ? 1 : 0;
    return down ? -r : r;
  }
  function firstName(u) { return u.name.trim().split(/\s+/).pop(); } // danh sách lớp Việt Nam xếp theo tên, không theo họ

  // ---------- Một dòng bảng từ <template id="tpl-user"> ----------
  function makeRow(u) {
    var row = TL.fromTemplate('tpl-user', {
      name: u.name, email: u.email, role: TL.roleLabel(u.role), group: u.role !== 'student' ? '' : u.group || 'Chưa xếp lớp', created: TL.fmtDate(u.created)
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
    var why = row.querySelector('[data-f="reason"]');
    why.hidden = !(u.status === 'locked' && u.lockReason);
    why.textContent = 'Lý do: ' + u.lockReason;
    var box = row.querySelector('[data-pick]');
    box.checked = !!picked[u.id];
    box.disabled = self; // không tự khóa mình
    box.setAttribute('aria-label', 'Chọn ' + u.name);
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

  // ---------- Chọn nhiều người ----------
  function pickedUsers() { return Object.keys(picked).map(TL.user).filter(Boolean); }
  function isStudent(u) { return u.role === 'student'; }
  function drawBulk() {
    var list = pickedUsers(), boxes = Array.from(document.querySelectorAll('#user-body [data-pick]:not(:disabled)'));
    function n(status) { return list.filter(function (u) { return u.status === status; }).length; }
    document.getElementById('bulk').hidden = !list.length;
    document.getElementById('bulk-n').textContent = list.length;
    // Chỉ hiện nút dùng được, kèm số người sẽ bị tác động
    [['approve', 'Duyệt', n('pending')], ['lock', 'Khóa', n('active') + n('pending')], ['unlock', 'Mở khóa', n('locked')], ['class', 'Xếp lớp', list.filter(isStudent).length]].forEach(function (b) {
      var btn = document.querySelector('[data-bulk="' + b[0] + '"]');
      btn.hidden = !b[2];
      btn.textContent = b[1] + ' (' + b[2] + ')';
    });
    var all = document.getElementById('pick-all'), on = boxes.filter(function (b) { return b.checked; }).length;
    all.checked = boxes.length > 0 && on === boxes.length;
    all.indeterminate = on > 0 && on < boxes.length;
  }

  // ---------- Nhật ký ----------
  function drawLogs() {
    var logs = TL.db.logs || [];
    document.getElementById('log-empty').hidden = logs.length > 0;
    TL.fillList(document.getElementById('log-list'), logs.slice(0, 20).map(function (x) {
      return TL.fromTemplate('tpl-log', { at: TL.fmtDM(x.at), text: x.by + ' ' + x.action + (x.target ? ' ' + x.target : ''), note: x.note });
    }));
  }

  // ---------- Vẽ lại bảng theo bộ lọc ----------
  function render() {
    TL.fillList(document.getElementById('class-list'), TL.classNames().map(function (c) { return new Option(c, c); }));
    var list = filtered(), total = list.length;
    drawLogs();
    TL.setQuery({ q: S.q.trim(), role: S.role, status: S.status, sort: S.sort === '-created' ? '' : S.sort, page: S.page > 1 ? S.page : '' });
    document.getElementById('clear-top').hidden = !(S.q.trim() || S.role || S.status);
    document.querySelectorAll('[data-col]').forEach(function (th) {
      if (S.sort.replace('-', '') !== th.dataset.col) th.removeAttribute('aria-sort');
      else th.setAttribute('aria-sort', S.sort.charAt(0) === '-' ? 'descending' : 'ascending');
    });
    if (!total) {                                      // lọc không ra ai: trạng thái Rỗng
      var allDone = S.status === 'pending' && !S.q && !S.role;
      document.getElementById('empty-title').textContent = allDone ? 'Không còn tài khoản nào chờ duyệt' : 'Không tìm thấy người dùng nào';
      document.getElementById('empty-text').textContent = allDone ? 'Bạn đã xử lý hết. Bấm nút dưới để xem tất cả người dùng.' : 'Thử đổi từ khóa tìm kiếm hoặc bộ lọc.';
      TL.showState('empty');
      return;
    }
    var pages = Math.ceil(total / SIZE);
    if (S.page > pages) S.page = pages;
    TL.fillList(document.getElementById('user-body'), list.slice((S.page - 1) * SIZE, S.page * SIZE).map(makeRow));
    drawBulk();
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
    form.elements.group.value = (u && u.group) || '';
    showGroup();
    form.elements.pass.value = isNew ? '123456' : '';
    document.getElementById('u-pass-label').textContent = isNew ? 'Mật khẩu ban đầu' : 'Đặt lại mật khẩu';
    document.getElementById('u-pass-hint').textContent = 'Ít nhất 6 ký tự.' + (isNew ? '' : ' Để trống nếu không đổi.');
    form.elements.role.disabled = form.elements.status.disabled = !!self;   // không tự đổi vai trò của mình
    TL.openDialog('dlg-user');
  }
  function showGroup() { document.getElementById('u-group-field').hidden = form.elements.role.value !== 'student'; } // chỉ sinh viên mới có lớp
  form.elements.role.addEventListener('change', showGroup);
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var dlg = document.getElementById('dlg-user'), f = form.elements;
    var name = f.name.value.trim(), email = f.email.value.trim().toLowerCase();
    if (!name) return TL.dialogError(dlg, 'Nhập họ và tên.');
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return TL.dialogError(dlg, 'Email chưa đúng định dạng.');
    var taken = TL.db.users.some(function (x) { return x.email.toLowerCase() === email && (!editing || x.id !== editing.id); });
    if (taken) return TL.dialogError(dlg, 'Email này đã được dùng cho tài khoản khác.');

    if ((!editing || f.pass.value) && f.pass.value.length < 6) return TL.dialogError(dlg, 'Mật khẩu cần ít nhất 6 ký tự.');

    // Quyền quản trị viên rất rộng nên phải hỏi lại trước khi cấp
    var makesAdmin = f.role.value === 'admin' && (!editing || editing.role !== 'admin');
    if (!makesAdmin) { saveUser(name, email); return; }
    dlg.close();
    TL.confirm({ title: 'Cấp quyền quản trị viên cho ' + name + '?', message: 'Người này sẽ khóa được tài khoản, đặt lại mật khẩu của mọi người và đổi cấu hình hệ thống.', ok: 'Cấp quyền', danger: true })
      .then(function (yes) { if (yes) saveUser(name, email); else dlg.showModal(); }); // hủy thì quay lại biểu mẫu, chữ đã nhập còn nguyên
  });

  var LAST_ADMIN = 'Đây là quản trị viên cuối cùng đang hoạt động. Cấp quyền quản trị viên cho người khác trước.';
  function saveUser(name, email) {
    var f = form.elements, u = editing, role = f.role.value, status = f.status.value, done = [];
    var group = role === 'student' ? className(f.group.value) : '';
    if (u && u.role === 'admin' && u.status === 'active' && (role !== 'admin' || status !== 'active') && !TL.adminLeftWithout([u])) {
      return TL.dialogError(document.getElementById('dlg-user'), LAST_ADMIN);
    }
    if (!u) {
      u = { id: TL.nextId('u-'), name: name, email: email, role: role, status: status, created: TL.today(), pass: f.pass.value, group: group };
      TL.db.users.unshift(u);
      TL.log(me, 'thêm tài khoản', name, TL.roleLabel(role));
    } else {
      if (u.name !== name || u.email !== email) done.push('sửa tên hoặc email');
      if ((u.group || '') !== group) done.push('lớp: ' + (group || 'chưa xếp'));
      u.name = name; u.email = email; u.group = group;
      if (f.pass.value) { u.pass = f.pass.value; done.push('đặt lại mật khẩu'); }
      if (u.id !== me.id) {
        if (u.role !== role) done.push('vai trò: ' + TL.roleLabel(u.role) + ' → ' + TL.roleLabel(role));
        if (u.status !== status) done.push('trạng thái: ' + TL.statusLabel(u.status) + ' → ' + TL.statusLabel(status));
        u.role = role; u.status = status;
        if (status !== 'locked') delete u.lockReason;
      }
      if (done.length) TL.log(me, 'sửa tài khoản', name, done.join(', '));
    }
    var dlg = document.getElementById('dlg-user');
    if (!dlg.open) dlg.showModal(); // vừa hỏi xong việc cấp quyền quản trị viên
    TL.commit(dlg).then(function (ok) {
      if (!ok) return;
      dlg.close();
      TL.toast(editing ? 'Đã lưu thay đổi' : 'Đã thêm người dùng', 'ok');
      render();
    });
  }

  // ---------- Xếp lớp ----------
  // Gõ "lớp 01" khi đã có "Lớp 01" thì dùng tên đang có, tránh sinh ra hai lớp gần giống nhau
  function className(text) {
    text = text.trim().replace(/\s+/g, ' ');
    return TL.classNames().filter(function (c) { return TL.fold(c) === TL.fold(text); })[0] || text;
  }
  document.getElementById('form-class').addEventListener('submit', function (e) {
    e.preventDefault();
    var dlg = document.getElementById('dlg-class'), group = className(document.getElementById('class-name').value), users = pickedUsers().filter(isStudent);
    if (!group) return TL.dialogError(dlg, 'Nhập tên lớp.');
    users.forEach(function (u) { u.group = group; });
    TL.log(me, 'xếp vào ' + group, users.length === 1 ? users[0].name : users.length + ' sinh viên');
    TL.commit(dlg).then(function (ok) {
      if (!ok) return;
      dlg.close();
      TL.toast('Đã xếp ' + users.length + ' sinh viên vào ' + group, 'ok');
      picked = {};
      render();
    });
  });

  // ---------- Khóa / mở khóa / duyệt, dùng chung cho 1 người và nhiều người ----------
  var ACTIONS = {
    approve: { from: ['pending'], to: 'active', log: 'duyệt tài khoản', msg: 'Đã duyệt' },
    unlock: { from: ['locked'], to: 'active', log: 'mở khóa tài khoản', msg: 'Đã mở khóa' },
    lock: { from: ['active', 'pending'], to: 'locked', log: 'khóa tài khoản', msg: 'Đã khóa' }
  };
  function apply(users, name, reason, dlg) {
    var act = ACTIONS[name];
    users.forEach(function (u) {
      u.status = act.to;
      if (name === 'lock' && reason) u.lockReason = reason; else delete u.lockReason;
      TL.log(me, act.log, u.name, name === 'lock' ? reason : '');
    });
    TL.commit(dlg).then(function (ok) {
      if (!ok) { if (!dlg) render(); return; }
      if (dlg) dlg.close();
      TL.toast(act.msg + ' ' + (users.length === 1 ? users[0].name : users.length + ' tài khoản'), 'ok');
      picked = {};
      render();
    });
  }
  function run(name, users) {
    users = users.filter(function (u) { return u.id !== me.id && ACTIONS[name].from.indexOf(u.status) >= 0; });
    if (!users.length) return;
    if (name !== 'lock') { apply(users, name); return; }
    locking = users;
    document.getElementById('lock-name').textContent = users.length === 1 ? users[0].name : users.length + ' tài khoản đang chọn';
    document.getElementById('lock-reason').value = '';
    TL.openDialog('dlg-lock');
  }
  document.getElementById('form-lock').addEventListener('submit', function (e) {
    e.preventDefault();
    var dlg = document.getElementById('dlg-lock'), reason = document.getElementById('lock-reason').value.trim().replace(/\.+$/, '');
    if (!reason) return TL.dialogError(dlg, 'Nhập lý do để người bị khóa biết vì sao.');
    if (!TL.adminLeftWithout(locking)) return TL.dialogError(dlg, LAST_ADMIN); // khóa hết thì không ai mở lại được
    apply(locking, 'lock', reason, dlg);
  });

  // ---------- Bộ lọc ----------
  var filters = document.getElementById('filters');
  filters.addEventListener('input', function () {
    S.q = filters.elements.q.value; S.role = filters.elements.role.value; S.status = filters.elements.status.value; S.page = 1; picked = {};
    render();
  });
  filters.addEventListener('submit', function (e) { e.preventDefault(); });
  ['btn-clear', 'clear-top'].forEach(function (id) {
    document.getElementById(id).addEventListener('click', function () {
      if (TL.forcedState()) history.replaceState(null, '', location.pathname);
      filters.reset(); S.q = S.role = S.status = ''; S.page = 1; picked = {};
      render();
      filters.elements.q.focus();
    });
  });
  document.querySelectorAll('[data-sort]').forEach(function (b) {
    b.addEventListener('click', function () { // bấm lần đầu: tên A-Z, ngày mới nhất; bấm lại thì đảo chiều
      var k = b.dataset.sort, first = k === 'name' ? 'name' : '-created';
      S.sort = S.sort === first ? (k === 'name' ? '-name' : 'created') : first;
      S.page = 1;
      render();
    });
  });
  document.getElementById('btn-add').addEventListener('click', function () { openUserDialog(null); });

  document.getElementById('page-size').addEventListener('change', function () { SIZE = Number(this.value); S.page = 1; render(); });
  document.getElementById('pick-all').addEventListener('change', function () { // chọn cả trang đang xem
    var on = this.checked;
    document.querySelectorAll('#user-body [data-pick]:not(:disabled)').forEach(function (b) {
      b.checked = on;
      if (on) picked[b.closest('tr').dataset.id] = 1; else delete picked[b.closest('tr').dataset.id];
    });
    drawBulk();
  });
  document.getElementById('user-body').addEventListener('change', function (e) {
    if (!e.target.matches('[data-pick]')) return;
    var id = e.target.closest('tr').dataset.id;
    if (e.target.checked) picked[id] = 1; else delete picked[id];
    drawBulk();
  });
  document.getElementById('bulk').addEventListener('click', function (e) {
    var b = e.target.closest('[data-bulk]');
    if (!b) return;
    if (b.dataset.bulk === 'none') { picked = {}; render(); }
    else if (b.dataset.bulk === 'class') { document.getElementById('form-class').reset(); TL.openDialog('dlg-class'); }
    else run(b.dataset.bulk, pickedUsers());
  });

  // ---------- Nút trong bảng và phân trang (ủy quyền sự kiện) ----------
  document.getElementById('main').addEventListener('click', function (e) {
    var pg = e.target.closest('[data-page]');
    if (pg && !pg.disabled) { S.page = Number(pg.dataset.page); render(); return; }
    var btn = e.target.closest('[data-do]');
    if (!btn) return;
    var u = TL.user(btn.closest('tr').dataset.id);
    if (btn.dataset.do === 'edit') openUserDialog(u); else run(btn.dataset.do, [u]);
  });

  // ---------- Chạy 4 trạng thái ----------
  // Bộ lọc nhớ trên địa chỉ trang. Trang Tổng quan cũng dùng cách này: ?status=pending
  function readUrl() {
    var f = filters.elements;
    ['q', 'role', 'status'].forEach(function (k) { f[k].value = TL.query(k); });
    if (!f.role.value) f.role.value = '';       // giá trị lạ: về "Tất cả"
    if (!f.status.value) f.status.value = '';
    S.q = f.q.value; S.role = f.role.value; S.status = f.status.value;
    if (/^-?(name|created)$/.test(TL.query('sort'))) S.sort = TL.query('sort');
    S.page = Math.max(1, parseInt(TL.query('page'), 10) || 1);
  }

  TL.page({
    isEmpty: function (user) {
      me = user;
      readUrl();
      if (filtered().length) return false;
      render(); // không ai khớp bộ lọc trên địa chỉ trang: điền chữ cho khối Rỗng
      return true;
    },
    render: function (user) {
      me = user;
      render();
      if (TL.query('new') === '1') { TL.setQuery({ new: '' }); openUserDialog(null); }  // từ Tổng quan bấm "+ Thêm người dùng"
    }
  });
})();
