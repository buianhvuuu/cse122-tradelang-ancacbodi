/* Trang Glossary: nhập nhiều thuật ngữ một lần từ file CSV.
   Đọc file -> kiểm từng dòng -> cho xem trước -> bấm Nhập mới ghi vào dữ liệu. */
(function () {
  var TL = window.TL;
  var $ = function (id) { return document.getElementById(id); };
  var MAX_ROWS = 500, MAX_SIZE = 1024 * 1024;
  var COLS = ['en', 'pos', 'vi', 'ex', 'topic', 'level'];
  // Tên cột tiếng Việt mà giảng viên hay gõ
  var ALIAS = { 'tieng anh': 'en', 'thuat ngu': 'en', 'tu': 'en', 'tu loai': 'pos', 'nghia': 'vi', 'tieng viet': 'vi', 'vi du': 'ex', 'cau vi du': 'ex', 'chu de': 'topic', 'cap do': 'level' };
  var POS = ['n.', 'v.', 'adj.', 'adv.'];
  var good = []; // các thuật ngữ hợp lệ đang chờ bấm Nhập

  function topicOf(text) {
    var k = TL.fold(text);
    return TL.db.topics.filter(function (t) { return [t.id, t.name, t.short].some(function (x) { return x && TL.fold(x) === k; }); })[0];
  }

  // Trả về {term} nếu dòng dùng được, {error} hoặc {skip} nếu không
  function check(cells, at, seen) {
    var v = {};
    COLS.forEach(function (c) { v[c] = at[c] === undefined ? '' : (cells[at[c]] || '').trim(); });
    var key = v.en.toLowerCase(), topic = topicOf(v.topic), pos = v.pos.toLowerCase().replace(/\.?$/, '.');
    if (!v.en) return { error: 'thiếu thuật ngữ tiếng Anh (cột en)' };
    if (!v.vi) return { error: '"' + v.en + '" thiếu nghĩa (cột vi)' };
    if (v.en.length > 60 || v.vi.length > 80) return { error: '"' + v.en.slice(0, 30) + '" quá dài (từ tối đa 60 ký tự, nghĩa 80)' };
    if (!topic) return { error: '"' + v.en + '" có chủ đề "' + v.topic + '" không tồn tại' };
    if (!/^[1-3]$/.test(v.level)) return { error: '"' + v.en + '" có level "' + v.level + '", cần 1, 2 hoặc 3' };
    if (v.pos && POS.indexOf(pos) < 0) return { error: '"' + v.en + '" có từ loại "' + v.pos + '", cần n., v., adj. hoặc adv.' };
    if (seen[key]) return { skip: '"' + v.en + '" ' + (seen[key] === 'db' ? 'đã có trong glossary' : 'bị lặp trong file') };
    seen[key] = 'file';
    return { term: { en: v.en, pos: v.pos ? pos : 'n.', vi: v.vi, ex: v.ex, topic: topic.id, level: Number(v.level) } };
  }

  function show(message, notes) {
    $('import-sum').textContent = message;
    TL.fillList($('import-notes'), notes.slice(0, 8).concat(notes.length > 8 ? ['và ' + (notes.length - 8) + ' dòng khác'] : []).map(function (t) {
      var li = document.createElement('li');
      li.textContent = t;
      return li;
    }));
    $('import-ok').disabled = !good.length;
    $('import-ok').textContent = good.length ? 'Nhập ' + good.length + ' từ' : 'Nhập';
  }

  function preview(text) {
    good = [];
    var rows = TL.csv.parse(text), at = {}, notes = [], seen = {}, bad = 0, skipped = 0;
    (rows[0] || []).forEach(function (h, i) {
      var k = TL.fold(h).trim();
      k = ALIAS[k] || k;
      if (COLS.indexOf(k) >= 0 && at[k] === undefined) at[k] = i;
    });
    var missing = ['en', 'vi', 'topic', 'level'].filter(function (c) { return at[c] === undefined; });
    if (missing.length) return show('Dòng đầu của file thiếu cột ' + missing.join(', ') + '. Tải file mẫu để xem đúng cách.', []);
    if (rows.length < 2) return show('File chưa có thuật ngữ nào dưới dòng tiêu đề.', []);
    if (rows.length - 1 > MAX_ROWS) return show('File có ' + (rows.length - 1) + ' dòng. Mỗi lần nhập tối đa ' + MAX_ROWS + ' dòng, hãy tách file.', []);
    TL.db.terms.forEach(function (t) { seen[t.en.toLowerCase()] = 'db'; });
    rows.slice(1).forEach(function (cells, i) {
      var r = check(cells, at, seen);
      if (r.term) good.push(r.term);
      else {
        if (r.error) bad++; else skipped++;
        notes.push('Dòng ' + (i + 2) + ': ' + (r.error || r.skip + ', bỏ qua'));
      }
    });
    show(good.length + ' từ dùng được' + (bad ? ', ' + bad + ' dòng lỗi' : '') + (skipped ? ', ' + skipped + ' từ trùng' : '') + '.', notes);
  }

  function reset() {
    good = [];
    $('import-file').value = '';
    show('', []);
  }

  $('btn-import').addEventListener('click', function () {
    reset();
    TL.openDialog('dlg-import');
  });
  $('import-sample').addEventListener('click', function () {
    var t = TL.db.topics[0];
    TL.csv.download('mau-thuat-ngu.csv', [COLS, ['warehouse', 'n.', 'kho hàng', 'The goods are in our warehouse.', t.name, 1], ['reorder', 'v.', 'đặt hàng lại', 'We want to reorder this item.', t.name, 2]]);
  });
  $('import-file').addEventListener('change', function () {
    var f = this.files[0];
    good = [];
    if (!f) return show('', []);
    if (f.size > MAX_SIZE) return show('File lớn hơn 1 MB, hãy tách nhỏ.', []);
    var reader = new FileReader();
    reader.onload = function () { preview(reader.result); };
    reader.onerror = function () { show('Không đọc được file này.', []); };
    reader.readAsText(f, 'utf-8');
  });

  $('form-import').addEventListener('submit', function (e) {
    e.preventDefault();
    if (!good.length) return;
    var dlg = $('dlg-import'), n = good.length;
    good.forEach(function (t) {
      var id = TL.slug(t.en) || TL.nextId('t');
      while (TL.term(id)) id += '-2';
      TL.db.terms.push(Object.assign({ id: id }, t));
    });
    TL.commit(dlg).then(function (ok) {
      if (!ok) return;
      dlg.close();
      TL.toast('Đã nhập ' + n + ' thuật ngữ', 'ok');
      document.dispatchEvent(new CustomEvent('terms-imported')); // trang vẽ lại bảng
    });
  });
})();
