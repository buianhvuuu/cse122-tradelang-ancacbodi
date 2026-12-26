/* ============================================================
   grade.js - Chấm câu tự viết ở bước "Tự nói" của bài học 5 bước.
   Không so từng chữ với câu mẫu. Làm 3 việc:
     1. Tìm từ gõ sai chính tả, chỉ rõ sai chỗ nào (thừa, thiếu, đảo, nhầm chữ)
     2. Sửa tạm các từ đó rồi dò từng ý. Mỗi ý có nhiều cách nói, trúng một cách là đủ
     3. Câu đủ ý nhưng dùng từ chưa tự nhiên thì góp ý thêm, vẫn tính là đạt
   Giới hạn: đây là luật viết tay, chạy ngay trong trình duyệt. Không chấm được ngữ pháp,
   và cách nói quá lạ thì có thể chưa nhận ra. Gặp trường hợp đó thì thêm mẫu vào js/guides/.
   ============================================================ */
(function () {
  var TL = (window.TL = window.TL || {});

  // Từ có thật nhưng viết gần giống từ khóa (card/car, meet/meat) và tên người Việt: không coi là gõ sai
  var REAL = {};
  ('accompany accountant anger angles anh ankles apartment assistance assistants assisting bake barking beam ' +
    'beating betting blessed booking boring bundles burning businesses cake came candle candles car care cared ' +
    'cares carl cars cart carter ceased chandler change charged charger charges clad cleaned cleared ' +
    'colleagues college command compact compare compass comply conduct connect constant contacted contacts ' +
    'contain content contest context contract contracts contrast convict cooking cord cork counting damages ' +
    'dame danger deleting departments detector dice direct directed direction directly directors directory ' +
    'directs duc dung earning eating efforts emails evenings expects expert experts expires exploits explores ' +
    'export exported fake fame farther feeding feeling feet food forcing fork form forming frog game garner ' +
    'getting god gold goods grad greeting han handed handle handled handler hands hanh hard hare hear heard ' +
    'heating hector hell her herb herd heres hero hers hey hi hire his hoa hood hung hurdles ice imports ' +
    'intact introduced introduces irresponsible jake joining joking keeping khanh lad lake lame lan lead ' +
    'leader leading leads leaked lease leased led leisure letting linh locking long looking looks lots lurking ' +
    'mai mail make males manage managed managers manner manning marking mate mates mating meaning measure meat ' +
    'meetings meets melt melting men mere messing met mice minh mining mocking mood mornings mounting mourning ' +
    'moving nam named names needing nicer niche nick niece nine opening ours owning painter panther parker ' +
    'parking parties partnered partners phones phuong placed played plead pleaded pleas pleasures pledged pork ' +
    'porter ports present pressed pressure prom prone quan quynh ranger ranges released renting reports ' +
    'representation representatives represented represents resistant responsive resting rice rocking rom runs ' +
    'sake sale same saves scales seating sectors seeing seeking setting son sorting sports stake steam ' +
    'superior supervised supervision supervisors tae take taken takes tale tales tam tame tape targeting tate ' +
    'tea teach team teammates teams tear term testing texting than thanh thao that them then there they thi ' +
    'thin thu thuong thus tis trang treasure trong tuan turning tweeting van vector vice vy wake waking wales ' +
    'walking ward wards warming warner warning were where wiring wood word wording words wore worked worker ' +
    'workers worm worms worn worrying yard yards yen york zoning ').split(' ').forEach(function (w) { REAL[w] = 1; });

  // ---------- 1. Chính tả ----------
  // Bảng khoảng cách sửa chữ: d[i][j] = số thao tác ít nhất để đổi i chữ đầu của a thành j chữ đầu của b
  function table(a, b) {
    var d = [], i, j;
    for (i = 0; i <= a.length; i++) {
      d[i] = [i];
      for (j = 1; j <= b.length; j++) {
        if (!i) { d[i][j] = j; continue; }
        d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
        if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
      }
    }
    return d;
  }
  function distance(a, b) { return table(a, b)[a.length][b.length]; }

  // Sai như thế nào: đi ngược bảng trên để biết từng thao tác
  TL.explainTypo = function (wrong, right) {
    var a = wrong.toLowerCase(), b = right.toLowerCase(), d = table(a, b), i = a.length, j = b.length, out = [];
    function name(c) { return c === ' ' ? 'dấu cách' : 'chữ "' + c + '"'; }
    while (i || j) {
      if (i && j && a[i - 1] === b[j - 1] && d[i][j] === d[i - 1][j - 1]) { i--; j--; }
      else if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1] && d[i][j] === d[i - 2][j - 2] + 1) {
        out.unshift('đảo chỗ "' + b[j - 2] + '" và "' + b[j - 1] + '"'); i -= 2; j -= 2;
      }
      else if (i && d[i][j] === d[i - 1][j] + 1) { out.unshift('thừa ' + name(a[i - 1])); i--; }
      else if (j && d[i][j] === d[i][j - 1] + 1) { out.unshift('thiếu ' + name(b[j - 1])); j--; }
      else { out.unshift('viết "' + a[i - 1] + '" thay vì "' + b[j - 1] + '"'); i--; j--; }
    }
    return out.join(', ');
  };

  // Từ có thật khác hay bị nhầm là gõ sai từ khóa của các bài còn lại (sorry/worry, price/prize)
  ('worry worries prize pride prime prince power tower older border chance chances nearly likely while quite quiet right light night ' +
    'sight might eight weight height great treat thing think thank these those three where whole whose other another around ground ' +
    'found sound round about above along alone sooner sell seller sold send sent spend spent pay pays paid buy bought cheap ' +
    'cheaper large larger later letter better best worse less more most very much many still again already never always often ' +
    'please want wants need would could should shall must first last next then until till since because before after during within')
    .split(' ').forEach(function (w) { REAL[w] = 1; });
  // Mọi từ đã xuất hiện trong bài học, thuật ngữ, hội thoại của web cũng là từ có thật
  var seen = null;
  function inSite(word) {
    if (!seen) {
      seen = {};
      TL.db.lessons.map(function (l) { return l.text; }).concat(TL.db.terms.map(function (t) { return t.en + ' ' + t.ex; }),
        TL.db.dialogs.map(function (d) { return d.turns.map(function (t) { return t.en; }).join(' '); })
      ).join(' ').toLowerCase().split(/[^a-z]+/).forEach(function (w) { seen[w] = 1; });
    }
    return seen[word];
  }
  // order / orders / ordered / ordering là cùng một từ, không phải gõ sai
  function sameWord(word, key) {
    var a = word.length < key.length ? word : key, b = a === word ? key : word, stem = a.replace(/[ey]$/, '');
    return b.indexOf(stem) === 0 && /^(e|y|s|es|d|ed|ing|r|er|ly|ies|ied)?$/.test(b.slice(stem.length)) && (b.indexOf(a) === 0 || stem !== a);
  }

  function allowed(key) { return key.length < 7 ? 1 : 2; } // từ dài được phép sai nhiều hơn
  function nearest(word, keys) {
    var best = null, min = 9;
    keys.forEach(function (k) {
      if (Math.abs(k.length - word.length) > 2) return;
      var n = distance(word, k);
      if (n <= allowed(k) && n < min) { min = n; best = k; }
    });
    return best;
  }
  // Gõ gần đúng đáp án thì trả về chỗ sai, khác hẳn thì trả về rỗng
  TL.typoOf = function (typed, answer) {
    return !REAL[typed] && distance(typed, answer) <= allowed(answer) ? TL.explainTypo(typed, answer) : '';
  };
  function likeCase(word, model) { return /^[A-Z]/.test(model) ? word[0].toUpperCase() + word.slice(1) : word; }

  // names: tên riêng người học đã nhập ở bước 3, không bắt lỗi
  function fixSpelling(text, keys, names) {
    var errors = [], skip = {};
    names.join(' ').toLowerCase().split(/[^a-z]+/).forEach(function (w) { skip[w] = 1; });
    var fixed = text.replace(/[A-Za-z]+/g, function (word, at) {
      var low = word.toLowerCase(), start = /(^|[.!?]\s*)$/.test(text.slice(0, at));
      if (low.length < 3 || keys.indexOf(low) >= 0 || REAL[low] || skip[low] || inSite(low) || keys.some(function (k) { return sameWord(low, k); })) return word;
      if (text[at - 1] === "'" || text[at + word.length] === "'") return word; // don't, I'm
      if (/^[A-Z]/.test(word) && !start && low.length < 7) return word;        // viết hoa giữa câu: tên riêng
      var right = nearest(low, keys);
      if (!right) return word;
      if (!errors.some(function (e) { return e.wrong === word; })) errors.push({ wrong: word, right: right, how: TL.explainTypo(word, right) });
      return likeCase(right, word);
    });
    return { text: fixed, errors: errors };
  }

  // ---------- 2. Dò ý ----------
  // Đưa về một dạng để mẫu dò ngắn lại: viết thường, bỏ viết tắt, bỏ phần bị phủ định
  function normal(s) {
    return (' ' + s.toLowerCase() + ' ')
      .replace(/can't/g, 'can not').replace(/won't/g, 'will not').replace(/n't\b/g, ' not')
      .replace(/\b(i)'m\b/g, '$1 am').replace(/\b(you|we|they)'re\b/g, '$1 are').replace(/\b(i|you|we|they)'ve\b/g, '$1 have')
      .replace(/\b(he|she|it|that|here|name|who)'s\b/g, '$1 is').replace(/\bheres\b/g, 'here is').replace(/\bim\b/g, 'i am')
      .replace(/\bdo not (hesitate|worry|forget)\b/g, '$1')
      .replace(/\b(am|is|are|do|does|did|can|will|have|has) not\b[^.,;!?]*/g, ' ')
      .replace(/[^a-z0-9.,;!?&' -]/g, ' ').replace(/\s+/g, ' ');
  }
  function has(idea, s) { return idea.any.some(function (re) { return re.test(s); }); }

  // Ý còn thiếu nhưng chỉ sai một chữ là đủ (car -> card): gợi ý, không tự cho đạt vì từ đó có nghĩa khác
  function maybe(idea, text, keys) {
    var found = null;
    text.replace(/[A-Za-z]{3,}/g, function (word, at) {
      var low = word.toLowerCase();
      if (found || keys.indexOf(low) >= 0) return;
      keys.forEach(function (k) {
        if (found || distance(low, k) !== 1) return;
        if (has(idea, normal(text.slice(0, at) + k + text.slice(at + word.length)))) found = { wrong: word, right: k, how: TL.explainTypo(word, k) };
      });
    });
    return found;
  }

  /* Trả về { ok, ideas: [{ label, ok, maybe }], typos: [{ wrong, right, how }], tips: [chữ], fixed }
     turn.ideas = [{ label, any: [mẫu dò] }], turn.tips = [[mẫu dò, góp ý]] */
  TL.gradeSentence = function (text, turn, keys, names) {
    var spell = fixSpelling(text.replace(/[’‘`]/g, "'"), keys, names || []), s = normal(spell.text);
    var ideas = turn.ideas.map(function (idea) {
      var ok = has(idea, s);
      return { label: idea.label, ok: ok, maybe: ok ? null : maybe(idea, spell.text, keys) };
    });
    return {
      ok: ideas.every(function (x) { return x.ok; }), ideas: ideas, typos: spell.errors, fixed: spell.text,
      tips: (turn.tips || []).filter(function (t) { return t[0].test(s); }).map(function (t) { return t[1]; })
    };
  };
})();
