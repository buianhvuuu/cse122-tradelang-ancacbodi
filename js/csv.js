/* ============================================================
   csv.js - Đọc và ghi file CSV (mở được bằng Excel, Google Sheets).
   Dùng ở: Phân tích lớp (xuất bảng điểm), Glossary (nhập thuật ngữ).
   ============================================================ */
(function () {
  var TL = (window.TL = window.TL || {});
  TL.csv = {};

  // Chuỗi CSV -> mảng các dòng, mỗi dòng là mảng ô. Excel tiếng Việt hay ngăn ô bằng dấu chấm phẩy
  // nên nhìn dòng đầu xem dấu nào nhiều hơn. Ô nằm trong ngoặc kép được chứa dấu ngăn và xuống dòng.
  TL.csv.parse = function (text) {
    text = String(text || '').replace(/^\uFEFF/, '');
    var head = text.split('\n')[0], sep = [',', ';', '\t'].sort(function (a, b) { return head.split(b).length - head.split(a).length; })[0];
    var rows = [], row = [], cell = '', quoted = false;
    function endCell() { row.push(cell.trim()); cell = ''; }
    function endRow() { endCell(); if (row.some(Boolean)) rows.push(row); row = []; } // bỏ dòng trống
    for (var i = 0; i < text.length; i++) {
      var c = text[i];
      if (quoted) {
        if (c === '"' && text[i + 1] === '"') { cell += '"'; i++; } // "" trong ô nghĩa là một dấu "
        else if (c === '"') quoted = false;
        else cell += c;
      } else if (c === '"' && !cell.trim()) { quoted = true; cell = ''; }
      else if (c === sep) endCell();
      else if (c === '\n') endRow();
      else if (c !== '\r') cell += c;
    }
    endRow();
    return rows;
  };

  // Mảng các dòng -> chuỗi CSV. Ô chữ bắt đầu bằng = + - @ thì thêm dấu ' để Excel không chạy nó như công thức.
  TL.csv.stringify = function (rows) {
    return rows.map(function (r) {
      return r.map(function (v) {
        var s = v === null || v === undefined ? '' : String(v);
        if (typeof v === 'string' && /^[=+\-@\t\r]/.test(s)) s = "'" + s;
        return /[",;\n\r]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
      }).join(',');
    }).join('\r\n');
  };

  // Tải về máy. \uFEFF ở đầu file để Excel hiện đúng tiếng Việt.
  TL.csv.download = function (name, rows) {
    var url = URL.createObjectURL(new Blob(['\uFEFF' + TL.csv.stringify(rows)], { type: 'text/csv;charset=utf-8' }));
    var a = document.createElement('a');
    a.href = url;
    a.download = name;
    a.click();
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
  };
})();
