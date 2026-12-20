/* Xử lý đăng nhập / đăng ký cho trang HTML tĩnh (không dùng innerHTML) */
document.addEventListener('DOMContentLoaded', function () {
  var params = new URLSearchParams(window.location.search);
  if (params.get('state')) return;

  var errEl = document.getElementById('authError');
  var loginForm = document.getElementById('loginForm');
  var registerForm = document.getElementById('registerForm');

  if (loginForm) {
    loginForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var email = document.getElementById('loginEmail').value;
      var pass = document.getElementById('loginPassword').value;
      var res = TL.login(email, pass);
      if (!res.ok) {
        if (errEl) errEl.textContent = res.error;
        return;
      }
      var next = params.get('next');
      window.location.href = next || TL.home(res.user.role);
    });
  }

  if (registerForm) {
    registerForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var name = document.getElementById('regName').value;
      var email = document.getElementById('regEmail').value;
      var pass = document.getElementById('regPassword').value;
      var res = TL.register({ name: name, email: email, pass: pass, role: 'student' });
      if (!res.ok) {
        if (errEl) errEl.textContent = res.error;
        return;
      }
      window.location.href = 'login.html';
    });
  }
});
