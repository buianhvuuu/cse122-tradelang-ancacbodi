/* ============================================================
   guides.js - Nội dung bài học kiểu 5 bước (tình huống → nghe và đoán nghĩa → mẫu câu → nhớ lại → tự nói).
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

      // Bước 2, phần nghe: chưa hiện chữ, nghe cả cuộc nói chuyện rồi trả lời một câu về ý chính
      listen: { ask: 'Lan và Tom đang làm gì?', options: [
        { text: 'Bàn giá cà phê', why: 'Không có con số nào, cũng không ai nói "price". Nghe lại xem câu đầu Lan nói gì.' },
        { text: 'Làm quen lần đầu', ok: true, why: 'Lan nói "My name is...", rồi "Let me introduce...". Tom đáp "Nice to meet you". Đó là lúc mới gặp.' },
        { text: 'Hẹn lại giờ họp', why: 'Không ai nhắc tới ngày hay giờ. Nghe lại xem Tom đưa cho Lan thứ gì.' }
      ] },

      // Bước 2, phần đọc: đoán nghĩa. Câu lấy từ văn bản mẫu của bài; line = đoạn phải còn trong văn bản thì câu hỏi mới đúng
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

      // Bước 5: tự nói. Cách chấm ở js/grade.js.
      // ideas = các ý phải có, mỗi ý có nhiều cách nói (any), trúng một cách là đủ.
      // Mẫu dò chạy trên câu viết thường, đã đổi "I'm" thành "i am", "he's" thành "he is".
      // tips = câu vẫn đạt nhưng có cách nói tự nhiên hơn.
      partner: 'Tom',
      turns: [
        { en: 'Good morning! I\'m Tom from Pacific Foods.', job: 'Chào lại, nói tên và công ty của bạn.',
          ideas: [
            { label: 'Lời chào', any: [
              /\b(good (morning|afternoon|evening|day)|hello|hi|hey|greetings|welcome|how do you do|how are you)\b/,
              /\b(nice|pleased|glad|great|good|happy|lovely|delighted|honou?red|pleasure)\b[^.!?]*\b(meet|meeting|see|seeing|know)\b/] },
            { label: 'Tên của bạn', any: [
              /\b(my (full )?name is|name is|call me|known as) [a-z]/,
              /\b(i am|this is|it is) (?!(from|at|in|on|with|for|the|an?|my|your|our|so|very|really|also|here|glad|happy|pleased|nice|great|good|delighted|honou?red|working|representing|responsible|currently|sorry|fine)\b)[a-z]/] },
            { label: 'Công ty của bạn', any: [
              /\b(work|works|working|worked|job|position|intern|employed|employee|staff|member|manager|director|representative|founder|owner|sales|marketing)\b[^.!?]* (for|at|in|with|of|by) (?!charge\b)[a-z0-9]/,
              /\b(i am|we are|here|name is [a-z]+( [a-z]+)?|am [a-z]+( [a-z]+)?|is [a-z]+( [a-z]+)?),? (from|with|at|of) [a-z0-9]/,
              /\b(come|comes|here|calling) from [a-z0-9]/, /\b(represent|representing|on behalf of|run|own) [a-z0-9]/, /\b(my|our) company\b[^.!?]* is [a-z0-9]/] }
          ],
          tips: [[/\bhey\b/, '"Hey" hơi suồng sã. Gặp đối tác lần đầu nên dùng "Hello" hoặc "Good morning".']] },
        { en: 'Nice to meet you. And who is this?', job: 'Giới thiệu đồng nghiệp và người đó phụ trách việc gì.',
          ideas: [
            { label: 'Giới thiệu người đó', any: [
              /\b(introduce|introducing|present|meet|this is|that is|here is|here comes|say hello to|with me is|(his|her) name is)\b/,
              /\bmy ([a-z]+ )?(colleague|co-?worker|teammate|team mate|partner|boss|manager|director|assistant|associate|friend|supervisor)\b/,
              /\b(he|she) is (?!(in|on|at|from|with|working|responsible|the|an?|our|very|here|also)\b)[a-z]+/] },
            { label: 'Công việc của người đó', any: [
              /\b(in charge of|responsible for|takes? care of|taking care of|looks? after|looking after|deals? with|dealing with|speciali[sz]es in|head of|works? on|working on) [a-z]/,
              /\b(handles?|handling|manages?|managing|leads?|leading|runs?|running|heads|oversees?|supervises?|covers?|does|is doing|organi[sz]es) (?!(you|me|to)\b)[a-z]/,
              /\b(works?|working|worked|job|position|role)\b[^.!?]* (in|as|for|at|with|is) [a-z]/,
              /\b(sales|marketing|exports?|exporting|imports?|purchasing|procurement|finance|accounting|logistics|production|hr|human resources|customer service|design|engineering|it|legal)( [a-z]+)? (department|team|sector|section|division|field|side|staff|manager|director|specialist|executive|officer|representative|assistant|guy|lead)\b/,
              /\b(our|the|an?|my) ([a-z]+ ){0,2}(manager|director|accountant|engineer|designer|assistant|secretary|supervisor|specialist|executive|representative|officer|buyer|seller|salesman|salesperson|marketer|interpreter|ceo)\b/] }
          ],
          tips: [
            [/\bhere is (?!my (colleague|co-?worker|partner|manager|boss|friend))[a-z]+/, 'Giới thiệu người thì nói "This is Tuan" tự nhiên hơn. "Here is..." thường dùng khi đưa đồ.'],
            [/\bworking in (?!the\b)[a-z]+ (sector|department|team|field)\b/, 'Nói về công việc lâu dài thì dùng "He works in marketing" hoặc "He works in the marketing department".']] },
        { en: 'Great to meet you both. How can I contact you later?', job: 'Đưa danh thiếp cho Tom.',
          ideas: [
            { label: 'Nhắc tới danh thiếp', any: [
              /\b(business|name|visiting|calling|contact) cards?\b/, /\b(my|this|our|a|the) cards?\b/] },
            { label: 'Mời Tom nhận hoặc liên hệ', any: [
              /\b(here is|here are|here you (are|go)|this is|these are)\b/,
              /\b(take|have|get|keep|accept|receive|give|giving|offer|hand|leave|pass|show|exchange|grab|see|check|use|look at)\b/,
              /\b(contact|reach|call|phone|email|e-mail|message|text|find|ring)\b/, /\b(is|are) on (my|the|this) card\b/] }
          ] }
      ],

      // Từ hay dùng trong các câu trả lời trên, để bắt lỗi chính tả
      spell: ('good morning afternoon evening hello nice glad pleased pleasure meet meeting name from work works working company represent ' +
        'representative introduce introducing colleague coworker teammate partner assistant manager director supervisor charge responsible ' +
        'handles manages marketing sales exports purchasing accounting logistics department sector team business card cards here this please ' +
        'take contact email phone').split(' ').concat(['business card', 'good morning'])
    }
  };

  // Bài có 5 bước hay không. Giảng viên sửa văn bản làm mất câu đang được hỏi thì
  // trả về null, sinh viên đọc văn bản mới theo trang cũ thay vì làm câu hỏi lệch nội dung.
  TL.guideOf = function (l) {
    var g = TL.GUIDES[l.id];
    return g && g.words.every(function (w) { return l.text.indexOf(w.line) >= 0; }) ? g : null;
  };
})();
