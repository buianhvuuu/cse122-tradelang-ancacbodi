/* Giảng viên: Phân tích lớp
   Khung giao diện nằm trong pages/teacher/analytics.html.
   Số liệu phân tích là số mẫu cố định trong js/data.js (TL.db.analytics). */
(function () {
  var showAll = false; // bảng "Sinh viên cần hỗ trợ": false = 4 dòng đầu, true = tất cả

  // Màu thanh theo mức nắm từ: dưới 45% đỏ, dưới 60% cam
  function masteryKind(v) { return v < 45 ? 'bad' : v < 60 ? 'warn' : ''; }
  // Màu thanh theo tỷ lệ sai: từ 50% đỏ, từ 40% cam
  function wrongKind(v) { return v >= 50 ? 'bad' : v >= 40 ? 'warn' : ''; }

  // Vẽ danh sách thanh ngang vào một <ul>
  function drawBars(listId, items, kindFn) {
    var nodes = items.map(function (x) {
      var li = TL.fromTemplate('tpl-hbar', { label: x.label || TL.cap(x.en), value: x.v + '%' });
      TL.setBar(li.querySelector('.bar'), x.v, kindFn(x.v));
      return li;
    });
    TL.fillList(document.getElementById(listId), nodes);
  }

  function drawHelpTable() {
    var help = TL.db.analytics.help;
    var list = showAll ? help : help.slice(0, 4);
    var rows = list.map(function (h) {
      var u = TL.user(h.userId);
      return TL.fromTemplate('tpl-help', { name: u ? u.name : h.userId, mastery: h.mastery + '%', missing: h.missing + ' bài', last: h.last });
    });
    TL.fillList(document.getElementById('help-body'), rows);
    var btn = document.getElementById('toggle-all');
    btn.textContent = showAll ? 'Thu gọn' : 'Xem tất cả';
    btn.setAttribute('aria-expanded', showAll);
  }

  TL.page({
    isEmpty: function () { return !TL.db.analytics || TL.db.analytics.byTopic.length === 0; },

    render: function () {
      var an = TL.db.analytics, N = TL.db.terms.length;
      var students = TL.db.users.filter(function (u) { return u.role === 'student'; }).length;

      document.getElementById('st-avg').textContent = an.avgMastery + '%';
      document.getElementById('st-delta').textContent = an.delta;
      document.getElementById('st-solid').textContent = Math.round(an.solidPct / 100 * N) + ' / ' + N;
      document.getElementById('st-solid-pct').textContent = an.solidPct;
      document.getElementById('st-hard').textContent = an.hardCount;
      document.getElementById('st-help').textContent = an.help.length;
      document.getElementById('help-count').textContent = an.help.length;
      document.getElementById('st-students').textContent = students;

      drawBars('by-topic', an.byTopic, masteryKind);
      drawBars('hard-terms', an.hardTerms, wrongKind);
      drawBars('dialog-errors', an.dialogErrors, wrongKind);
      drawHelpTable();
    }
  });

  document.getElementById('toggle-all').addEventListener('click', function () {
    showAll = !showAll;
    drawHelpTable();
  });
})();
