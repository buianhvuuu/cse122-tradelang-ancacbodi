/* Giảng viên: Phân tích lớp (số liệu mẫu cố định, chỉ để xem giao diện) */
TL.boot(function (main) {
  var an = TL.db.analytics, students = TL.db.users.filter(function (u) { return u.role === 'student'; }).length, N = TL.db.terms.length;
  var showAll = false;
  function kind(v, hi) { return v < (hi ? 40 : 45) ? 'bad' : v < (hi ? 60 : 60) ? 'warn' : ''; }
  function wrongKind(v) { return v >= 50 ? 'bad' : v >= 40 ? 'warn' : ''; }
  function bars(list, fn) {
    return list.map(function (x) { return '<div class="hbar"><span>' + TL.esc(x.label || TL.cap(x.en)) + '</span>' + TL.bar(x.v, fn(x.v)) + '<span class="v">' + x.v + '%</span></div>'; }).join('');
  }
  function helpTable() {
    var list = showAll ? an.help : an.help.slice(0, 4);
    return '<div class="table-wrap"><table class="t"><thead><tr><th>Sinh viên</th><th>Mức nắm từ</th><th>Bài chưa nộp</th><th>Học lần cuối</th></tr></thead><tbody>' +
      list.map(function (h) { var u = TL.user(h.userId); return '<tr><td>' + TL.esc(u ? u.name : h.userId) + '</td><td><strong>' + h.mastery + '%</strong></td><td>' + h.missing + ' bài</td><td>' + TL.esc(h.last) + '</td></tr>'; }).join('') + '</tbody></table></div>';
  }
  function draw() {
    main.innerHTML = TL.head('Phân tích lớp', 'Báo cáo mức nắm từ vựng và những chỗ sinh viên hay sai của cả lớp. Dữ liệu mẫu.',
      '<select aria-label="Lớp"><option>Tiếng Anh thương mại</option></select><select aria-label="Khoảng thời gian"><option>30 ngày qua</option></select>') +
      '<div class="grid g4">' +
      '<div class="card stat"><div class="label">Mức nắm từ trung bình</div><div class="value">' + an.avgMastery + '%</div><div class="sub">Tăng ' + an.delta + '% so với kỳ trước</div></div>' +
      '<div class="card stat"><div class="label">Từ nắm chắc</div><div class="value">' + Math.round(an.solidPct / 100 * N) + ' / ' + N + '</div><div class="sub">' + an.solidPct + '% bộ glossary</div></div>' +
      '<div class="card stat"><div class="label">Từ hay sai</div><div class="value">' + an.hardCount + '</div><div class="sub">Cần ôn lại trong tuần tới</div></div>' +
      '<div class="card stat"><div class="label">Sinh viên cần hỗ trợ</div><div class="value">' + an.help.length + '</div><div class="sub">Trên tổng số ' + students + ' sinh viên</div></div></div>' +
      '<div class="split even mt"><div class="card"><h2>Mức nắm từ theo chủ đề</h2><p class="muted small">Tỷ lệ trả lời đúng ở level mà đa số sinh viên đang học</p><div class="mt-s">' + bars(an.byTopic, function (v) { return kind(v); }) + '</div><p class="hint">Cam / đỏ: dưới 60%, cần ôn lại</p></div>' +
      '<div class="card"><h2>Từ vựng hay sai nhất</h2><p class="muted small">Tỷ lệ sinh viên trả lời sai</p><div class="mt-s">' + bars(an.hardTerms, wrongKind) + '</div></div></div>' +
      '<div class="split even mt"><div class="card"><div class="card-head"><h2>Sinh viên cần hỗ trợ (' + an.help.length + ')</h2><button class="link" id="all">' + (showAll ? 'Thu gọn' : 'Xem tất cả') + '</button></div>' + helpTable() + '</div>' +
      '<div class="card"><h2>Chỗ hay sai trong hội thoại</h2><p class="muted small">Tỷ lệ sinh viên trả lời sai ở các hội thoại mẫu</p><div class="mt-s">' + bars(an.dialogErrors, wrongKind) + '</div></div></div>';
    document.getElementById('all').onclick = function () { showAll = !showAll; draw(); };
  }
  draw();
});
