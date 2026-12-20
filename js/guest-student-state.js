/* Helper bật/tắt 4 trạng thái (?state=loading|empty|error) và menu mobile cho Khách & Sinh viên */
(function () {
  document.addEventListener('DOMContentLoaded', function () {
    var params = new URLSearchParams(window.location.search);
    var state = params.get('state') || 'success';
    var valid = ['success', 'loading', 'empty', 'error'];
    if (valid.indexOf(state) === -1) state = 'success';

    var panels = document.querySelectorAll('[data-state]');
    panels.forEach(function (el) {
      el.hidden = el.getAttribute('data-state') !== state;
    });

    // Mobile drawer menu
    document.body.addEventListener('click', function (e) {
      var act = e.target.closest('[data-act]');
      if (!act) return;
      if (act.dataset.act === 'menu') {
        document.body.classList.toggle('nav-open');
      }
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') document.body.classList.remove('nav-open');
    });

    // Retry button in error state
    document.querySelectorAll('[data-retry]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var url = new URL(window.location.href);
        url.searchParams.delete('state');
        window.location.href = url.toString();
      });
    });
  });
})();
