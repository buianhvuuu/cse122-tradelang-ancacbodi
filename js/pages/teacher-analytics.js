/* Giảng viên: Phân tích lớp
   Khung giao diện nằm trong pages/teacher/analytics.html.
   Số liệu do TL.classReport() trong js/report.js tính từ dữ liệu thật của lớp. */
(function () {
  var showAll = false; // bảng "Sinh viên cần hỗ trợ": false = 4 dòng đầu, true = tất cả
  var rep;             // báo cáo của lần mở trang này

  function $(id) { return document.getElementById(id); }
  // Màu thanh theo điểm: dưới 45% đỏ, dưới 60% cam
  function scoreKind(v) { return v < 45 ? 'bad' : v < 60 ? 'warn' : ''; }
  // Màu thanh theo tỷ lệ sai: từ 50% đỏ, từ 40% cam
  function wrongKind(v) { return v >= 50 ? 'bad' : v >= 40 ? 'warn' : ''; }

  // Vẽ danh sách thanh ngang vào một <ul>. v = null: chủ đề chưa có điểm nào
  function drawBars(listId, items, kindFn) {
    TL.fillList($(listId), items.map(function (x) {
      var li = TL.fromTemplate('tpl-hbar', { label: x.label || TL.cap(x.en), value: x.v === null ? '—' : x.v + '%' });
      TL.setBar(li.querySelector('.bar'), x.v || 0, x.v === null ? '' : kindFn(x.v), x.label || x.en);
      return li;
    }));
  }

  function pctText(v) { return v === null ? '—' : v + '%'; }

  function drawHelpTable() {
    var list = showAll ? rep.help : rep.help.slice(0, 4);
    TL.fillList($('help-body'), list.map(function (h) {
      var tr = TL.fromTemplate('tpl-help', { name: h.user.name, quiz: pctText(h.quizAvg), work: pctText(h.workAvg), why: h.why.join(' · '), last: TL.agoText(h.last) });
      tr.querySelector('[data-student]').dataset.student = h.user.id;
      return tr;
    }));
    $('help-none').hidden = rep.help.length > 0;
    var btn = $('toggle-all');
    btn.hidden = rep.help.length <= 4;
    btn.textContent = showAll ? 'Thu gọn' : 'Xem tất cả';
    btn.setAttribute('aria-expanded', showAll);
  }

  // Bấm tên sinh viên: xem từng bài tập đã nộp / chưa nộp, có link mở thẳng bài để chấm
  function openStudent(id) {
    var x = rep.people.filter(function (p) { return p.user.id === id; })[0];
    $('h-dlg-student').textContent = x.user.name;
    $('ds-sub').textContent = x.user.email + ' · học lần cuối: ' + TL.agoText(x.last).toLowerCase();
    // Điểm từ đâu ra: đã học mấy bài, làm kiểm tra mấy lượt, lượt đầu được bao nhiêu
    $('ds-learned').textContent = x.learned + ' / ' + TL.db.lessons.filter(function (l) { return l.published; }).length;
    $('ds-quiz').textContent = pctText(x.quizAvg);
    $('ds-first').textContent = pctText(x.firstAvg);
    $('ds-tries').textContent = x.tries + (x.quit ? ' (bỏ dở ' + x.quit + ')' : '');
    $('ds-work').textContent = pctText(x.workAvg);
    $('ds-why').hidden = !x.why.length;
    $('ds-why').textContent = 'Cần để ý: ' + x.why.join(' · ');
    TL.fillList($('ds-list'), TL.db.assignments.filter(function (a) { return a.published || x.work[a.id]; }).map(function (a) {
      var s = x.work[a.id], late = !s && a.due < TL.today() && a.due >= x.user.created;
      var shut = !s && a.level > TL.unlockedLevel(id, a.topic); // chưa qua level nên chưa mở được đề
      var li = TL.fromTemplate('tpl-work', { title: a.title });
      TL.setBadge(li.querySelector('.badge'),
        !s ? (late ? 'Quá hạn' : 'Chưa nộp') + (shut ? ' · chưa mở level' : '') : TL.isPending(s) ? 'Chờ chấm' : s.score + '/' + TL.totalPoints(a),
        !s ? (late ? 'bad' : '') : TL.isPending(s) ? 'warn' : s.score / TL.totalPoints(a) * 100 < TL.passScore() ? 'bad' : 'ok');
      var link = li.querySelector('a');
      if (s) { link.href = 'assignments.html?grade=' + encodeURIComponent(s.id); link.textContent = TL.isPending(s) ? 'Chấm' : 'Xem bài'; }
      else link.remove();
      return li;
    }));
    TL.openDialog('dlg-student');
  }

  TL.page({
    // Chưa có bài kiểm tra hay bài tập nào có điểm thì chưa phân tích được
    isEmpty: function () { rep = TL.classReport(); return rep.avg === null; },

    render: function () {
      $('st-avg').textContent = pctText(rep.avg);
      if (rep.delta !== null) {
        $('st-delta').textContent = 'Bài tập 7 ngày qua ' + (rep.delta > 0 ? 'tăng ' + rep.delta + ' điểm %' : rep.delta < 0 ? 'giảm ' + -rep.delta + ' điểm %' : 'không đổi') + ' so với trước đó';
      }
      $('st-solid').textContent = rep.solid + ' / ' + TL.db.terms.length;
      $('st-hard').textContent = rep.hard.length;
      $('st-help').textContent = rep.help.length;
      $('help-count').textContent = rep.help.length;
      $('st-students').textContent = rep.people.length;

      drawBars('by-topic', rep.topics.map(function (t) { return { label: t.topic.short, v: t.avg }; }), scoreKind);
      drawBars('hard-terms', rep.worstTerms, wrongKind);
      drawBars('dialog-errors', rep.dialogErrors, wrongKind);
      $('hard-none').hidden = rep.worstTerms.length > 0;
      $('dialog-none').hidden = rep.dialogErrors.length > 0;
      drawHelpTable();
      var sv = TL.query('student'); // từ ô tìm nhanh: mở luôn bài làm của sinh viên đó
      TL.setQuery({ student: '' });
      if (rep.people.some(function (p) { return p.user.id === sv; })) setTimeout(function () { openStudent(sv); }, 0);
    }
  });

  $('toggle-all').addEventListener('click', function () { showAll = !showAll; drawHelpTable(); });
  $('help-body').addEventListener('click', function (e) {
    var b = e.target.closest('[data-student]');
    if (b) openStudent(b.dataset.student);
  });
})();
