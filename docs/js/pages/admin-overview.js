/* Quản trị viên: Tổng quan hệ thống */
TL.boot(function (main) {
  var us = TL.db.users;
  var count = function (f) { return us.filter(f).length; };
  var stu = count(function (u) { return u.role === 'student'; }), tea = count(function (u) { return u.role === 'teacher'; }), adm = count(function (u) { return u.role === 'admin'; });
  var locked = count(function (u) { return u.status === 'locked'; });
  var kinds = { active: 'ok', pending: 'warn', locked: 'bad' };
  var recent = us.slice().sort(function (a, b) { return a.created < b.created ? 1 : -1; }).slice(0, 5).map(function (u) {
    return '<tr><td><strong>' + TL.esc(u.name) + '</strong></td><td>' + TL.roleLabel(u.role) + '</td><td>' + TL.fmtDate(u.created) + '</td><td>' + TL.badge(TL.statusLabel(u.status), kinds[u.status]) + '</td></tr>';
  }).join('');
  var dist = [['Sinh viên', stu], ['Giảng viên', tea], ['Quản trị viên', adm]].map(function (r) {
    return '<div class="hbar" style="grid-template-columns:110px minmax(0,1fr) 46px"><span>' + r[0] + '</span>' + TL.bar(r[1] / us.length * 100) + '<span class="v">' + r[1] + '</span></div>';
  }).join('');
  main.innerHTML = TL.head('Tổng quan hệ thống', 'Số liệu chung về người dùng, vai trò và trạng thái hệ thống.') +
    '<div class="grid g4">' +
    '<div class="card stat"><div class="label">Tổng người dùng</div><div class="value">' + us.length + '</div><div class="sub">Tất cả vai trò</div></div>' +
    '<div class="card stat"><div class="label">Sinh viên</div><div class="value">' + stu + '</div><div class="sub">Tổng số sinh viên</div></div>' +
    '<div class="card stat"><div class="label">Giảng viên</div><div class="value">' + tea + '</div><div class="sub">Tổng số giảng viên</div></div>' +
    '<div class="card stat"><div class="label">Tài khoản bị khóa</div><div class="value">' + locked + '</div><div class="sub">Cần xem lại</div></div></div>' +
    '<div class="split mt"><div class="card"><div class="card-head"><h2>Tài khoản đăng ký gần đây</h2><a class="link" href="users.html">Xem tất cả</a></div><div class="table-wrap"><table class="t"><thead><tr><th>Họ tên</th><th>Vai trò</th><th>Ngày đăng ký</th><th>Trạng thái</th></tr></thead><tbody>' + recent + '</tbody></table></div></div>' +
    '<div class="card"><h2>Phân bổ vai trò</h2><div class="mt-s">' + dist + '</div><p class="muted mt-s">Tổng: ' + us.length + ' người dùng</p></div></div>';
});
