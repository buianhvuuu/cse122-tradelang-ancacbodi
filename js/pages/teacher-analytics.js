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

  // ---------- Bản đồ nhiệt ----------
  var H = { page: 1, size: 10 };
  function cell(tag, text, cls) {
    var el = document.createElement(tag);
    el.textContent = text;
    if (cls) el.className = cls;
    return el;
  }
  // 4 mức màu. Trong ô luôn có số nên không phải nhìn màu mới hiểu
  function heat(v) { return v === null ? '' : v < 50 ? 'h0' : v < TL.passScore() ? 'h1' : v < 90 ? 'h2' : 'h3'; }
  function mean(list) {
    list = list.filter(function (v) { return v !== null; });
    return list.length ? Math.round(list.reduce(function (a, b) { return a + b; }, 0) / list.length) : null;
  }
  function byName(a, b) { // danh sách lớp Việt Nam xếp theo tên trước, họ sau
    function last(x) { return x.user.name.split(' ').pop(); }
    return last(a).localeCompare(last(b), 'vi') || a.user.name.localeCompare(b.user.name, 'vi');
  }
  function drawHeat() {
    var q = $('heat-q').value.trim(), sort = $('heat-sort').value;
    var list = rep.people.filter(function (x) { return x.user.status !== 'locked' && (!q || TL.matches(x.user.name, q)); });
    list.sort(sort === 'name' ? byName : function (a, b) {
      if (a.quizAvg === null || b.quizAvg === null) return (a.quizAvg === null) - (b.quizAvg === null) || byName(a, b); // chưa có điểm thì xuống cuối
      return (sort === 'low' ? a.quizAvg - b.quizAvg : b.quizAvg - a.quizAvg) || byName(a, b);
    });
    H.page = Math.min(H.page, Math.max(1, Math.ceil(list.length / H.size)));
    TL.fillList($('heat-head'), ['Sinh viên'].concat(rep.topics.map(function (t) { return t.topic.short; }), 'Trung bình').map(function (t) {
      var th = cell('th', t);
      th.scope = 'col';
      return th;
    }));
    TL.fillList($('heat-body'), list.slice((H.page - 1) * H.size, H.page * H.size).map(function (x) {
      var tr = document.createElement('tr'), th = cell('th', ''), b = cell('button', x.user.name, 'link');
      b.type = 'button';
      b.dataset.student = x.user.id;
      th.scope = 'row';
      th.append(b);
      tr.append(th);
      x.topicQuiz.concat(x.quizAvg).forEach(function (v) { tr.append(cell('td', v === null ? '—' : v, heat(v))); });
      return tr;
    }));
    // Hàng cuối: trung bình từng chủ đề của những người đang lọc, nhìn là biết chủ đề nào cả lớp yếu
    var foot = rep.topics.map(function (t, i) { return mean(list.map(function (x) { return x.topicQuiz[i]; })); });
    foot.push(mean(list.map(function (x) { return x.quizAvg; })));
    var name = cell('th', 'Cả danh sách');
    name.scope = 'row';
    TL.fillList($('heat-foot'), [name].concat(foot.map(function (v) { return cell('td', v === null ? '—' : v, heat(v)); })));
    document.querySelector('.heat').hidden = !list.length;
    $('heat-none').hidden = list.length > 0;
    $('heat-pager').outerHTML = TL.pager(list.length, H.page, H.size, 'sinh viên').replace('class="pager"', 'class="pager" id="heat-pager"');
  }
  // Ô tìm chỉ nghe "input": nghe thêm "change" thì lúc bấm vào tên, ô mất con trỏ, bảng vẽ lại và cú bấm bị mất
  function redrawHeat() { H.page = 1; drawHeat(); }
  $('heat-q').addEventListener('input', redrawHeat);
  $('heat-sort').addEventListener('change', redrawHeat);

  // Bảng điểm: mỗi sinh viên một dòng, mỗi bài tập một cột, theo lớp đang chọn
  function exportGrades() {
    var works = TL.db.assignments.filter(function (a) { return a.published; });
    var rows = [['Họ tên', 'Email', 'Lớp'].concat(works.map(function (a) { return a.title + ' L' + a.level + ' (' + TL.totalPoints(a) + ' điểm)'; }), 'Trung bình bài tập (%)', 'Trung bình kiểm tra (%)', 'Bài đã học')];
    rep.people.slice().sort(byName).forEach(function (x) {
      rows.push([x.user.name, x.user.email, x.user.group || ''].concat(works.map(function (a) {
        var s = x.work[a.id];
        return !s ? '' : TL.isPending(s) ? 'chờ chấm' : s.score;
      }), x.workAvg, x.quizAvg, x.learned));
    });
    var c = TL.classPicked();
    TL.csv.download('bang-diem' + (c === '-' ? '-chua-xep-lop' : c ? '-' + TL.slug(TL.noAccent(c)) : '') + '-' + TL.today() + '.csv', rows);
    TL.toast('Đã tải bảng điểm ' + (rows.length - 1) + ' sinh viên', 'ok');
  }
  $('btn-export').addEventListener('click', exportGrades);

  // ---------- Khen ----------
  var praising = null; // sinh viên đang xem trong hộp thoại
  function drawKudos() {
    var list = TL.kudosOf(praising);
    $('ds-kudos').hidden = !list.length;
    $('ds-kudos').textContent = 'Đã được khen: ' + list.slice(0, 3).map(function (k) { return k.badge + ' (' + TL.fmtDM(k.at) + ')'; }).join(', ') + (list.length > 3 ? ' và ' + (list.length - 3) + ' lần khác' : '');
  }
  $('btn-kudos').addEventListener('click', function () {
    $('form-kudos').reset();
    $('h-dlg-kudos').textContent = 'Khen ' + TL.user(praising).name;
    TL.openDialog('dlg-kudos');
  });
  $('form-kudos').addEventListener('submit', function (e) {
    e.preventDefault();
    var dlg = $('dlg-kudos'), on = e.target.querySelector('[name="badge"]:checked');
    var err = TL.giveKudos(TL.me, praising, on ? on.value : '', $('kudos-note').value.trim());
    if (err) return TL.dialogError(dlg, err);
    TL.commit(dlg).then(function (ok) {
      if (!ok) return;
      dlg.close();
      drawKudos();
      TL.toast('Đã gửi lời khen', 'ok');
    });
  });

  // Bấm tên sinh viên: xem từng bài tập đã nộp / chưa nộp, có link mở thẳng bài để chấm
  function openStudent(id) {
    var x = rep.people.filter(function (p) { return p.user.id === id; })[0];
    $('h-dlg-student').textContent = x.user.name;
    praising = id;
    drawKudos();
    $('ds-sub').textContent = (x.user.group || 'Chưa xếp lớp') + ' · ' + x.user.email + ' · học lần cuối: ' + TL.agoText(x.last).toLowerCase();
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
      drawHeat();
      TL.BADGES.forEach(function (name) {
        var chip = TL.fromTemplate('tpl-badge', { name: name });
        chip.querySelector('input').value = name;
        $('kudos-badges').append(chip);
      });
      var sv = TL.query('student'); // từ ô tìm nhanh: mở luôn bài làm của sinh viên đó
      TL.setQuery({ student: '' });
      if (rep.people.some(function (p) { return p.user.id === sv; })) setTimeout(function () { openStudent(sv); }, 0);
    }
  });

  $('toggle-all').addEventListener('click', function () { showAll = !showAll; drawHelpTable(); });
  document.getElementById('main').addEventListener('click', function (e) {
    var b = e.target.closest('[data-student]'), pg = e.target.closest('#heat-pager [data-page]');
    if (b) openStudent(b.dataset.student);
    if (pg && !pg.disabled) { H.page = Number(pg.dataset.page); drawHeat(); }
  });
})();
