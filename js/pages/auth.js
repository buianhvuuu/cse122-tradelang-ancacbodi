/* Đăng nhập (pages/login.html) và Đăng ký (pages/register.html).
   Form viết sẵn trong HTML; file này chỉ kiểm tra dữ liệu và gọi TL.login / TL.register.
   4 trạng thái: Đang tải, Lỗi (đọc dữ liệu hỏng), Rỗng (login: chưa có tài khoản;
   register: quản trị viên đang đóng đăng ký), Thành công (hiện form). */
(function () {
  var loginForm = document.getElementById('form-login');
  var registerForm = document.getElementById('form-register');

  // Chỉ chấp nhận ?next= là trang nội bộ đúng vai trò, tránh bị chuyển hướng ra trang lạ
  function goAfter(user) {
    var next = new URLSearchParams(location.search).get('next') || '';
    var ok = /^(student|teacher|admin)\/[a-z-]+\.html(\?[\w=&%-]*)?$/.test(next) && next.indexOf(user.role + '/') === 0;
    location.href = ok ? next : TL.home(user.role);
  }
  function showError(form, msg) { form.querySelector('[data-err]').textContent = msg; }

  TL.drawFullShip(document.getElementById('ship')); // con tàu phía sau form, chỉ để trang trí

  // ---------- Đăng nhập ----------
  if (loginForm) {
    var DEMOS = [['u-an', 'Sinh viên'], ['u-trong', 'Giảng viên'], ['u-admin', 'Quản trị viên']];

    TL.page({
      isEmpty: function () { return TL.db.users.length === 0; },
      render: function () {
        var buttons = DEMOS.map(function (d) {
          var u = TL.user(d[0]);
          if (!u) return null;
          var btn = TL.fromTemplate('tpl-demo', { role: d[1], name: u.name });
          btn.dataset.demo = u.id;
          return btn;
        }).filter(Boolean);
        TL.fillList(document.getElementById('demo-list'), buttons);
        document.getElementById('support-email').textContent = TL.db.settings.email;
        var blocked = TL.blockedUser(); // vừa bị đưa về đây vì tài khoản bị khóa: nói lý do một lần
        if (blocked) { showError(loginForm, TL.blockReason(blocked)); TL.logout(); }
      }
    });

    function login(email, pass) {
      var r = TL.login(email, pass);
      if (!r.ok) { showError(loginForm, r.error); return; } // sai mật khẩu, bị khóa, chờ duyệt
      goAfter(r.user);
    }
    loginForm.addEventListener('submit', function (e) {
      e.preventDefault();
      login(loginForm.elements.email.value, loginForm.elements.pass.value);
    });
    // Bấm 1 tài khoản mẫu: đăng nhập luôn vào đúng vai (gắn 1 lần cho cả danh sách)
    document.getElementById('demo-list').addEventListener('click', function (e) {
      var btn = e.target.closest('[data-demo]');
      if (!btn) return;
      var u = TL.user(btn.dataset.demo);
      login(u.email, u.pass);
    });
    document.getElementById('reset').addEventListener('click', function () {
      TL.confirm({ title: 'Đặt lại dữ liệu mẫu?', message: 'Mọi thay đổi bạn đã làm trên trình duyệt này (tài khoản, bài tập, điểm...) sẽ bị xóa.', ok: 'Đặt lại', danger: true }).then(function (yes) {
        if (yes) { TL.reset(); TL.toast('Đã đặt lại dữ liệu mẫu', 'ok'); }
      });
    });
  }

  // ---------- Đăng ký ----------
  if (registerForm) {
    TL.page({
      isEmpty: function () { return !TL.db.settings.allowRegister; },
      render: function () {
        if (TL.db.settings.teacherNeedsApproval) {
          registerForm.elements.role.querySelector('[value=teacher]').textContent = 'Giảng viên (cần quản trị viên duyệt)';
        }
      }
    });
    document.getElementById('admin-email').textContent = TL.db.settings.email;

    registerForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var f = registerForm; // dùng f.elements.name vì f.name là thuộc tính tên của chính form
      var r = TL.register({ name: f.elements.name.value, email: f.elements.email.value, pass: f.elements.pass.value, role: f.elements.role.value });
      if (!r.ok) { showError(f, r.error); return; }
      TL.commit(f).then(function (ok) {
        if (!ok) return;
        if (r.pending) {
          TL.showState('none'); // ẩn cả 4 khối
          document.getElementById('register-done').hidden = false;
        } else {
          location.href = TL.home(r.user.role);
        }
      });
    });
  }
})();
