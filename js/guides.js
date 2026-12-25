/* ============================================================
   guides.js - Nội dung bài học kiểu 5 bước (tình huống → đoán nghĩa → mẫu câu → nhớ lại → tự nói).
   Mã bài (l-1...) nào có mặt ở đây thì trang Bài học chạy 5 bước, các bài khác giữ trang đọc như cũ.
   Nội dung nằm trong file, không nằm trong localStorage, nên sửa ở đây là mọi máy thấy ngay.
   Cách chạy các bước: js/pages/lesson-guide.js
   ============================================================ */
(function () {
  var TL = (window.TL = window.TL || {});

  TL.GUIDES = {
    'l-1': {
      goal: 'Học xong, bạn tự chào, giới thiệu mình và đồng nghiệp với một đối tác nước ngoài.',
      me: 'Lan', // vai của người học trong văn bản mẫu, câu của vai này nằm bên phải

      // Bước 1: chọn câu để nói. react = đối tác phản ứng ra sao, why = vì sao
      first: [
        { en: 'Hello Tom. Do you want to buy our coffee?', react: 'Tom lùi lại một chút.', why: 'Anh ấy chưa biết bạn là ai mà đã bị mời mua. Chào và xưng tên trước đã.' },
        { en: 'Good morning, Tom. My name is Lan, and I work for ABC Trading.', ok: true, react: 'Tom mỉm cười và bắt tay bạn.', why: 'Đủ ba thứ người ta cần ở câu đầu: lời chào, tên, công ty.' },
        { en: 'Hey Tom, what\'s up?', react: 'Tom hơi khựng lại.', why: 'Câu này để nói với bạn bè. Gặp đối tác lần đầu thì dùng "Good morning".' }
      ],

      // Bước 2: đoán nghĩa. Câu lấy từ văn bản mẫu của bài; line = đoạn phải còn trong văn bản thì câu hỏi mới đúng
      words: [
        { term: 'greeting', line: 'What a warm greeting!', vi: 'lời chào', options: ['thời tiết', 'lời chào', 'món quà'], hint: 'Lan vừa nói "Good morning" và xưng tên. Tom đang khen việc đó.' },
        { term: 'introduce', line: 'Let me introduce my manager, Mr. Nam.', vi: 'giới thiệu', options: ['giới thiệu', 'thay thế', 'gọi điện cho'], hint: 'Ngay sau từ này, Lan nói tên và công việc của anh Nam cho Tom biết.' },
        { term: 'business card', line: 'Here is my business card.', vi: 'danh thiếp', options: ['thẻ ngân hàng', 'hợp đồng', 'danh thiếp'], hint: 'Hai người mới gặp thường đưa nhau thứ gì có ghi tên và số điện thoại?' }
      ],

      // Bước 3: mẫu câu. {name} {co} {mate} {he} {role} được thay bằng thông tin người học nhập
      patterns: [
        { use: 'Nói mình là ai', en: 'My name is {name}, and I work for {co}.', note: 'Nói "work for" rồi tới tên công ty.' },
        { use: 'Giới thiệu người đi cùng', en: 'Let me introduce my colleague, {mate}. {he} is in charge of {role}.', note: '"in charge of" là phụ trách. Đồng nghiệp là "colleague", sếp là "manager".' },
        { use: 'Đưa danh thiếp', en: 'Here is my business card.', note: 'Vừa nói vừa đưa. Không cần câu dài hơn.' }
      ],

      // Bước 4: nhớ lại. Có tiles thì xếp từ thành câu, có before/after thì gõ phần còn thiếu
      recall: [
        { ask: 'Bạn muốn nói mình làm cho công ty ABC Trading.', before: 'My name is Lan, and I', after: 'ABC Trading.', answer: 'work for' },
        { ask: 'Bạn muốn giới thiệu sếp của mình.', tiles: ['manager', 'introduce', 'Let', 'my', 'me'], answer: 'Let me introduce my manager', term: 'introduce' },
        { ask: 'Bạn khen lời chào của người ta ấm áp.', before: 'What a warm', after: '!', answer: 'greeting', term: 'greeting' },
        { ask: 'Bạn đưa danh thiếp cho khách.', tiles: ['business', 'is', 'card', 'Here', 'my'], answer: 'Here is my business card', term: 'business card' }
      ],

      // Bước 5: tự nói. checks = [ý cần có, mẫu dò]. Chỉ dò đủ ý, không chấm ngữ pháp
      partner: 'Tom',
      turns: [
        { en: 'Good morning! I\'m Tom from Pacific Foods.', job: 'Chào lại, nói tên và công ty của bạn.', checks: [
          ['Có lời chào', /\b(good (morning|afternoon|evening)|hello|hi|nice to meet)\b/i],
          ['Có xưng tên', /\b(my name is|my name's|i am|i'm)\b/i],
          ['Có nói công ty', /\b(work (for|at)|from)\s+\w/i]] },
        { en: 'Nice to meet you. And who is this?', job: 'Giới thiệu đồng nghiệp và người đó phụ trách việc gì.', checks: [
          ['Có câu giới thiệu', /\b(introduce|this is|meet my)\b/i],
          ['Có nói công việc', /\b(in charge of|responsible for|manager|director|works? in)\b/i]] },
        { en: 'Great to meet you both. How can I contact you later?', job: 'Đưa danh thiếp cho Tom.', checks: [
          ['Có nhắc tới danh thiếp', /\bbusiness card\b/i],
          ['Có câu đưa đồ', /\b(here is|here's|this is|take|have)\b/i]] }
      ]
    }
  };

  // Bài có 5 bước hay không. Giảng viên sửa văn bản làm mất câu đang được hỏi thì
  // trả về null, sinh viên đọc văn bản mới theo trang cũ thay vì làm câu hỏi lệch nội dung.
  TL.guideOf = function (l) {
    var g = TL.GUIDES[l.id];
    return g && g.words.every(function (w) { return l.text.indexOf(w.line) >= 0; }) ? g : null;
  };
})();
