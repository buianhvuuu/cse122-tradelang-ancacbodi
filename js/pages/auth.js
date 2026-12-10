/* Đăng nhập và đăng ký (dùng chung một file, phân biệt bằng data-page) */
(function () {
  var page = document.body.dataset.page;
  var s = TL.db.settings;
  var app = document.getElementById('auth');

  function brand() {
    return '<a class="brand" href="index.html"><span class="logo">T</span><span class="brand-name">' + TL.esc(s.name) + '</span></a>';
  }
  function goAfter(user) {
    var next = new URLSearchParams(location.search).get('next') || '';
    // chỉ chấp nhận đường dẫn nội bộ đúng vai trò, tránh chuyển hướng ra ngoài
    var ok = /^(student|teacher|admin)\/[a-z-]+\.html(\?[\w=&%-]*)?$/.test(next) && next.indexOf(user.role + '/') === 0;
    location.href = ok ? next : TL.home(user.role);
  }

  if (page === 'login') {
    document.title = 'Đăng nhập · ' + s.name;
    var demos = [['u-an', 'Sinh viên'], ['u-trong', 'Giảng viên'], ['u-admin', 'Quản trị viên']].map(function (d) {
      var u = TL.user(d[0]);
      return u ? '<button type="button" data-demo="' + u.id + '"><span><strong>' + d[1] + '</strong><br><span class="small muted">' + TL.esc(u.name) + '</span></span><span class="small muted">' + TL.esc(u.email) + '</span></button>' : '';
    }).join('');
    app.innerHTML = '<div class="auth-card">' + brand() + '<div><h1>Đăng nhập</h1><p class="muted mt-s">Chưa có tài khoản? <a href="register.html">Đăng ký miễn phí</a></p></div>' +
      '<form id="f" class="stack tight" novalidate><div class="field"><label for="email">Email</label><input id="email" type="email" autocomplete="username" placeholder="ten@example.com"></div>' +
      '<div class="field"><label for="pass">Mật khẩu</label><input id="pass" type="password" autocomplete="current-password"></div>' +
      '<div class="err" id="err" role="alert"></div><button class="btn primary block" type="submit">Đăng nhập</button></form>' +
      '<div><p class="label-s">Tài khoản mẫu để dùng thử (mật khẩu 123456)</p><div class="demo-accounts mt-s">' + demos + '</div></div>' +
      '<p class="small muted"><button type="button" class="link" id="reset">Đặt lại dữ liệu mẫu</button> · <a href="index.html">Về trang chủ</a></p></div>';
    var email = document.getElementById('email'), pass = document.getElementById('pass'), err = document.getElementById('err');
    document.getElementById('f').addEventListener('submit', function (e) {
      e.preventDefault();
      var r = TL.login(email.value, pass.value);
      if (!r.ok) { err.textContent = r.error; return; }
      goAfter(r.user);
    });
    TL.on(app, 'click', '[data-demo]', function (b) {
      var u = TL.user(b.dataset.demo);
      email.value = u.email; pass.value = u.pass; err.textContent = '';
      document.querySelector('#f button[type=submit]').focus();
    });
    document.getElementById('reset').addEventListener('click', function () {
      TL.confirm({ title: 'Đặt lại dữ liệu mẫu?', message: 'Mọi thay đổi bạn đã làm trên trình duyệt này (tài khoản, bài tập, điểm...) sẽ bị xóa.', ok: 'Đặt lại', danger: true }).then(function (yes) {
        if (yes) { TL.reset(); TL.toast('Đã đặt lại dữ liệu mẫu', 'ok'); }
      });
    });
  }

  if (page === 'register') {
    document.title = 'Đăng ký · ' + s.name;
    if (!s.allowRegister) {
      app.innerHTML = '<div class="auth-card">' + brand() + TL.stateBox('!', 'Đang tạm đóng đăng ký', 'Liên hệ ' + s.email + ' nếu bạn cần tài khoản.', '<a class="btn" href="login.html">Đăng nhập</a>') + '</div>';
      return;
    }
    app.innerHTML = '<div class="auth-card">' + brand() + '<div><h1>Đăng ký miễn phí</h1><p class="muted mt-s">Đã có tài khoản? <a href="login.html">Đăng nhập</a></p></div>' +
      '<form id="f" class="stack tight" novalidate>' +
      '<div class="field"><label for="name">Họ và tên</label><input id="name" type="text" autocomplete="name"></div>' +
      '<div class="field"><label for="email">Email</label><input id="email" type="email" autocomplete="email" placeholder="ten@example.com"></div>' +
      '<div class="field"><label for="pass">Mật khẩu</label><input id="pass" type="password" autocomplete="new-password"><span class="hint">Ít nhất 6 ký tự.</span></div>' +
      '<div class="field"><label for="role">Bạn đăng ký với vai trò</label><select id="role"><option value="student">Sinh viên</option><option value="teacher">Giảng viên' +
      (s.teacherNeedsApproval ? ' (cần quản trị viên duyệt)' : '') + '</option></select></div>' +
      '<div class="err" id="err" role="alert"></div><button class="btn primary block" type="submit">Tạo tài khoản</button></form></div>';
    document.getElementById('f').addEventListener('submit', function (e) {
      e.preventDefault();
      var r = TL.register({ name: document.getElementById('name').value, email: document.getElementById('email').value, pass: document.getElementById('pass').value, role: document.getElementById('role').value });
      if (!r.ok) { document.getElementById('err').textContent = r.error; return; }
      if (r.pending) {
        app.innerHTML = '<div class="auth-card">' + brand() + TL.stateBox('✓', 'Đã gửi đăng ký', 'Quản trị viên sẽ duyệt tài khoản giảng viên của bạn. Sau khi được duyệt bạn đăng nhập được ngay.', '<a class="btn primary" href="login.html">Về trang đăng nhập</a>') + '</div>';
      } else {
        location.href = TL.home(r.user.role);
      }
    });
  }
})();
