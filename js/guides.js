/* ============================================================
   guides.js - Bài học đi theo 5 bước:
     1 Vào việc (first)  →  2 Hiểu bài (main, words)  →  3 Lấy mẫu câu (patterns)
     →  4 Nhớ lại (recall)  →  5 Tự nói (turns)
   File này lo ghép nội dung, còn cách chạy từng bước ở js/pages/lesson-guide.js.
   Nội dung một bài lấy từ 3 nơi, nơi sau đè lên nơi trước:
     a) máy tự dựng từ văn bản mẫu và thuật ngữ của bài (autoGuide)
     b) nhóm soạn sẵn cho 24 bài mẫu, mỗi chủ đề một file trong js/guides/
     c) giảng viên soạn trong trang Lý thuyết, lưu ở lesson.guide

   Cách viết một bài trong js/guides/:
     first    [câu, đối tác phản ứng ra sao, vì sao]          câu ĐẦU TIÊN là câu đúng, máy tự xáo
     main     [câu hỏi ý chính, [đáp án, vì sao], ...]        đáp án ĐẦU TIÊN đúng
     words    [từ, câu chứa từ đó trong bài, nghĩa đúng, nghĩa sai, nghĩa sai, gợi ý]
     fields   [mã, nhãn, giá trị điền sẵn hoặc danh sách chọn]
     patterns [dùng khi nào, câu có {mã}, lưu ý]
     recall   ['tiles', yêu cầu, câu phải xếp, mã từ] hoặc ['gap', yêu cầu, vế trước, đáp án, vế sau, mã từ]
     turns    [đối tác nói, việc phải làm, [[tên ý, mẫu dò, ...], ...], câu gợi ý, góp ý]
              Câu gợi ý ghép từ số thứ tự mẫu câu hoặc chữ viết thẳng, ví dụ ['Good morning!', 0]
              Mẫu dò chạy trên câu đã qua hàm normal() trong js/grade.js. Trúng một mẫu là có ý đó.
   ============================================================ */
(function () {
  var TL = (window.TL = window.TL || {});
  var GUIDES = {};

  // Xáo theo hạt giống cố định: đáp án đúng không nằm mãi một chỗ, mà mở lại bài thì thứ tự vẫn vậy
  function shuffled(list, key) {
    var seed = 7;
    for (var i = 0; i < key.length; i++) seed = (seed * 31 + key.charCodeAt(i)) | 0;
    var r = TL.rng(seed), out = list.slice();
    for (var k = out.length - 1; k > 0; k--) { var j = Math.floor(r() * (k + 1)), t = out[k]; out[k] = out[j]; out[j] = t; }
    return out;
  }
  function makeFirst(rows, key) {
    return shuffled(rows.map(function (o, i) { return { en: o[0], react: o[1], why: o[2], ok: i === 0 }; }), key + 'first');
  }
  function makeMain(ask, rows) {
    return { ask: ask, options: shuffled(rows.map(function (o, i) { return { text: o[0], why: o[1], ok: i === 0 }; }), ask) };
  }
  function makeTiles(ask, answer, term) {
    var words = answer.split(' '), tiles = shuffled(words, answer);
    if (tiles.join(' ') === answer) tiles.reverse();
    return { ask: ask, tiles: tiles, answer: answer, term: term };
  }
  function makeRecall(q) {
    return q[0] === 'tiles' ? makeTiles(q[1], q[2], q[3]) : { ask: q[1], before: q[2], answer: q[3], after: q[4], term: q[5] };
  }

  TL.addGuide = function (id, g) {
    GUIDES[id] = {
      goal: g.goal, ask: g.ask, intro: g.intro, me: g.me || '', scene: !!g.scene, write: !!g.write,
      open: g.open ? { who: g.open[0], en: g.open[1] } : null,
      first: makeFirst(g.first, id), main: makeMain(g.main[0], g.main.slice(1)),
      words: g.words.map(function (w) { return { term: w[0], line: w[1], vi: w[2], options: shuffled([w[2], w[3], w[4]], id + w[0]), hint: w[5] }; }),
      fields: g.fields, patterns: g.patterns.map(function (p) { return { use: p[0], en: p[1], note: p[2] }; }),
      recall: g.recall.map(makeRecall), partner: g.partner,
      turns: g.turns.map(function (t) {
        return { en: t[0], job: t[1], ideas: t[2].map(function (x) { return { label: x[0], any: x.slice(1) }; }), hint: [].concat(t[3]).map(function (h) { return typeof h === 'number' ? g.patterns[h][1] : h; }).join(' '), tips: t[4] || [] };
      }),
      done: g.done, spell: g.spell.split(' ')
    };
  };

  // ---------- Bài chưa ai soạn: máy tự dựng bước 2, 4, 5 từ văn bản mẫu ----------
  function sentences(text) {
    return text.split('\n').reduce(function (all, line) {
      line = line.replace(/^[A-Z][\w. ]{0,20}:\s+/, ''); // bỏ tên người nói
      // "Mr. Smith", "No. 25": dấu chấm này không phải hết câu
      return all.concat(line.replace(/\b(Mr|Ms|Mrs|Dr|No)\. /g, '$1.\u00a0').split(/(?<=[.!?]) +/).map(function (s) { return s.replace(/\u00a0/g, ' ').trim(); }));
    }, []).filter(Boolean);
  }
  function autoGuide(l) {
    var all = sentences(l.text), used = [];
    l.termIds.map(TL.term).forEach(function (t) {
      var s = t && all.filter(function (x) { return TL.hasWord(x, t.en); })[0];
      if (s) used.push({ t: t, s: s });
    });
    if (used.length < 2) return null; // ít từ quá thì để sinh viên đọc như trang thường
    return {
      goal: '', ask: '', intro: '', me: '', first: null, main: null, fields: [], patterns: [], partner: 'Bài học', write: true,
      words: used.map(function (x) {
        var q = TL.termQuestion(x.t, 'vi', TL.rng(x.t.id.length * 97 + x.t.en.charCodeAt(0)));
        return { term: x.t.en, line: x.s, vi: x.t.vi, options: q.options, hint: x.t.ex && x.t.ex !== x.s ? 'Xem thêm một câu có từ này: "' + x.t.ex + '"' : 'Đọc lại cả câu và câu ngay trước nó.' };
      }),
      recall: used.map(function (x) {
        var m = TL.wordRe([x.t.en], 'i').exec(x.s), at = m.index + m[1].length;
        return { ask: 'Điền từ có nghĩa "' + x.t.vi + '".', before: x.s.slice(0, at).trim(), answer: m[2], after: x.s.slice(at + m[2].length).trim(), term: x.t.id };
      }),
      turns: used.slice(0, 2).map(function (x) {
        return { en: '', job: 'Viết một câu của bạn có dùng "' + x.t.en + '" (' + x.t.vi + ').', tips: [], hint: x.t.ex,
          ideas: [{ label: 'Có dùng "' + x.t.en + '"', any: [TL.wordRe([x.t.en], 'i')] }, { label: 'Đủ một câu, từ 4 chữ trở lên', any: [/([a-z0-9']+[ ,]+){3,}[a-z0-9']+/] }] };
      }),
      done: 'Đây là các câu bạn vừa viết', spell: used.map(function (x) { return x.t.en.toLowerCase(); }).join(' ').split(' ')
    };
  }

  // ---------- Phần giảng viên soạn (lesson.guide, xem js/pages/teacher-theory.js) ----------
  // keys: "deposit, percent / %": dấu phẩy ngăn các ý, dấu / ngăn các cách nói của cùng một ý
  function keyIdeas(keys) {
    return keys.split(',').map(function (k) {
      var ways = k.split('/').map(function (w) { return w.trim(); }).filter(Boolean);
      return ways.length ? { label: ways.join(' hoặc '), any: [TL.wordRe(ways, 'i')] } : null;
    }).filter(Boolean);
  }
  // Lượt nói ở bước 5 dựng từ phần giảng viên soạn. Trang soạn cũng dùng để chấm thử câu mẫu trước khi lưu.
  TL.speakTurn = function (s) {
    return { en: s.en, job: s.job, ideas: keyIdeas(s.keys), tips: [], hint: s.model };
  };
  function withTeacher(base, own, id) {
    var g = Object.assign({}, base);
    if (own.goal) g.goal = 'Học xong, bạn ' + own.goal.charAt(0).toLowerCase() + own.goal.slice(1).replace(/\.$/, '') + '.';
    if (own.first) {
      g.ask = own.first.ask; g.intro = ''; g.open = null; g.scene = false;
      g.first = makeFirst(own.first.rows.map(function (r, i) { return [r[0], i ? 'Chưa ổn.' : 'Đúng rồi.', r[1]]; }), id);
    }
    if (own.main) g.main = makeMain(own.main.ask, own.main.rows);
    if (own.speak) {
      g.partner = own.speak.who || 'Đối tác';
      g.turns = [TL.speakTurn(own.speak)];
      g.done = 'Đây là câu trả lời của bạn';
    }
    return g;
  }

  // Bài có 5 bước hay không. Giảng viên sửa văn bản làm mất câu đang được hỏi thì bỏ bản soạn sẵn,
  // dùng bản máy dựng từ văn bản mới, thay vì hỏi câu không còn trong bài.
  TL.guideOf = function (l) {
    if (TL.lessonBlank(l)) return null;
    var ready = GUIDES[l.id];
    if (ready && !ready.words.every(function (w) { return l.text.indexOf(w.line) >= 0; })) ready = null;
    var base = ready || autoGuide(l);
    return base && l.guide ? withTeacher(base, l.guide, l.id) : base;
  };
  TL.hasReadyGuide = function (l) { return !!GUIDES[l.id]; };
  // Các bước bài này có. Bước không có nội dung thì bỏ qua, không hiện trang trống.
  TL.guideSteps = function (g) {
    return [!!g.first, true, g.patterns.length > 0, true, true];
  };
  // "Học xong, bạn viết được..." -> "Viết được...", để hiện gọn trong danh sách bài
  TL.goalOf = function (l) {
    var goal = (TL.guideOf(l) || {}).goal || '';
    return TL.cap(goal.replace(/^Học xong, bạn /, '')).replace(/\.$/, '');
  };
})();
