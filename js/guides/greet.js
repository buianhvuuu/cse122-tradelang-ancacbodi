/* Bài học 5 bước, chủ đề Chào hỏi (l-1 đến l-6).
   Cách viết từng phần: xem chú thích đầu file js/guides.js */
(function () {
  var add = window.TL.addGuide;

  // Giới thiệu bản thân
  add('l-1', {
    goal: 'Học xong, bạn tự chào, giới thiệu mình và đồng nghiệp với một đối tác nước ngoài.',
    me: 'Lan', scene: true,
    ask: 'Tom bước tới gian hàng của bạn. Bạn nói gì?',
    intro: 'Bạn là Lan, nhân viên ABC Trading ở hội chợ. Cứ chọn theo cảm giác, sai cũng được.',
    first: [
      ['Good morning, Tom. My name is Lan, and I work for ABC Trading.', 'Tom mỉm cười và bắt tay bạn.', 'Đủ ba thứ người ta cần ở câu đầu: lời chào, tên, công ty.'],
      ['Hello Tom. Do you want to buy our coffee?', 'Tom lùi lại một chút.', 'Anh ấy chưa biết bạn là ai mà đã bị mời mua. Chào và xưng tên trước đã.'],
      ['Hey Tom, what\'s up?', 'Tom hơi khựng lại.', 'Câu này để nói với bạn bè. Gặp đối tác lần đầu thì dùng "Good morning".']],
    main: ['Lan và Tom đang làm gì?',
      ['Làm quen lần đầu', 'Lan nói "My name is...", rồi "Let me introduce...". Tom đáp "Nice to meet you". Đó là lúc mới gặp.'],
      ['Bàn giá cà phê', 'Không có con số nào, cũng không ai nói "price". Nghe lại xem câu đầu Lan nói gì.'],
      ['Hẹn lại giờ họp', 'Không ai nhắc tới ngày hay giờ. Nghe lại xem Tom đưa cho Lan thứ gì.']],
    words: [
      ['greeting', 'What a warm greeting!', 'lời chào', 'thời tiết', 'món quà', 'Lan vừa nói "Good morning" và xưng tên. Tom đang khen việc đó.'],
      ['introduce', 'Let me introduce my manager, Mr. Nam.', 'giới thiệu', 'thay thế', 'gọi điện cho', 'Ngay sau từ này, Lan nói tên và công việc của anh Nam cho Tom biết.'],
      ['business card', 'Here is my business card.', 'danh thiếp', 'thẻ ngân hàng', 'hợp đồng', 'Hai người mới gặp thường đưa nhau thứ gì có ghi tên và số điện thoại?']],
    fields: [['name', 'Tên bạn', ''], ['co', 'Công ty', 'Hai Phong Coffee'],
      ['title', 'Đồng nghiệp là', [['Ms.', 'Nữ (Ms.)'], ['Mr.', 'Nam (Mr.)']]], ['mate', 'Tên đồng nghiệp', 'Hoa'],
      ['role', 'Người đó phụ trách', [['sales', 'bán hàng (sales)'], ['exports', 'xuất khẩu (exports)'], ['purchasing', 'mua hàng (purchasing)'], ['marketing', 'marketing']]]],
    patterns: [
      ['Nói mình là ai', 'My name is {name}, and I work for {co}.', 'Nói "work for" rồi tới tên công ty.'],
      ['Giới thiệu người đi cùng', 'Let me introduce my colleague, {title} {mate}. {he} is in charge of {role}.', '"in charge of" là phụ trách. Đồng nghiệp là "colleague", sếp là "manager".'],
      ['Đưa danh thiếp', 'Here is my business card.', 'Vừa nói vừa đưa. Không cần câu dài hơn.']],
    recall: [
      ['gap', 'Bạn muốn nói mình làm cho công ty ABC Trading.', 'My name is Lan, and I', 'work for', 'ABC Trading.'],
      ['tiles', 'Bạn muốn giới thiệu sếp của mình.', 'Let me introduce my manager', 'introduce'],
      ['gap', 'Bạn khen lời chào của người ta ấm áp.', 'What a warm', 'greeting', '!', 'greeting'],
      ['tiles', 'Bạn đưa danh thiếp cho khách.', 'Here is my business card', 'business-card']],
    partner: 'Tom',
    turns: [
      ['Good morning! I\'m Tom from Pacific Foods.', 'Chào lại, nói tên và công ty của bạn.', [
          ['Lời chào',
            /\b(good (morning|afternoon|evening|day)|hello|hi|hey|greetings|welcome|how do you do|how are you)\b/,
            /\b(nice|pleased|glad|great|good|happy|lovely|delighted|honou?red|pleasure)\b[^.!?]*\b(meet|meeting|see|seeing|know)\b/],
          ['Tên của bạn',
            /\b(my (full )?name is|name is|call me|known as) [a-z]/,
            /\b(i am|this is|it is) (?!(from|at|in|on|with|for|the|an?|my|your|our|so|very|really|also|here|glad|happy|pleased|nice|great|good|delighted|honou?red|working|representing|responsible|currently|sorry|fine)\b)[a-z]/],
          ['Công ty của bạn',
            /\b(work|works|working|worked|job|position|intern|employed|employee|staff|member|manager|director|representative|founder|owner|sales|marketing)\b[^.!?]* (for|at|in|with|of|by) (?!charge\b)[a-z0-9]/,
            /\b(i am|we are|here|name is [a-z]+( [a-z]+)?|am [a-z]+( [a-z]+)?|is [a-z]+( [a-z]+)?),? (from|with|at|of) [a-z0-9]/,
            /\b(come|comes|here|calling) from [a-z0-9]/, /\b(represent|representing|on behalf of|run|own) [a-z0-9]/, /\b(my|our) company\b[^.!?]* is [a-z0-9]/]
        ], ['Good morning!', 0], [[/\bhey\b/, '"Hey" hơi suồng sã. Gặp đối tác lần đầu nên dùng "Hello" hoặc "Good morning".']]],
      ['Nice to meet you. And who is this?', 'Giới thiệu đồng nghiệp và người đó phụ trách việc gì.', [
          ['Giới thiệu người đó',
            /\b(introduce|introducing|present|meet|this is|that is|here is|here comes|say hello to|with me is|(his|her) name is)\b/,
            /\bmy ([a-z]+ )?(colleague|co-?worker|teammate|team mate|partner|boss|manager|director|assistant|associate|friend|supervisor)\b/,
            /\b(he|she) is (?!(in|on|at|from|with|working|responsible|the|an?|our|very|here|also)\b)[a-z]+/],
          ['Công việc của người đó',
            /\b(in charge of|responsible for|takes? care of|taking care of|looks? after|looking after|deals? with|dealing with|speciali[sz]es in|head of|works? on|working on) [a-z]/,
            /\b(handles?|handling|manages?|managing|leads?|leading|runs?|running|heads|oversees?|supervises?|covers?|does|is doing|organi[sz]es) (?!(you|me|to)\b)[a-z]/,
            /\b(works?|working|worked|job|position|role)\b[^.!?]* (in|as|for|at|with|is) [a-z]/,
            /\b(sales|marketing|exports?|exporting|imports?|purchasing|procurement|finance|accounting|logistics|production|hr|human resources|customer service|design|engineering|it|legal)( [a-z]+)? (department|team|sector|section|division|field|side|staff|manager|director|specialist|executive|officer|representative|assistant|guy|lead)\b/,
            /\b(our|the|an?|my) ([a-z]+ ){0,2}(manager|director|accountant|engineer|designer|assistant|secretary|supervisor|specialist|executive|representative|officer|buyer|seller|salesman|salesperson|marketer|interpreter|ceo)\b/]
        ], 1, [
          [/\bhere is (?!my (colleague|co-?worker|partner|manager|boss|friend))[a-z]+/, 'Giới thiệu người thì nói "This is Tuan" tự nhiên hơn. "Here is..." thường dùng khi đưa đồ.'],
          [/\bworking in (?!the\b)[a-z]+ (sector|department|team|field)\b/, 'Nói về công việc lâu dài thì dùng "He works in marketing" hoặc "He works in the marketing department".']]],
      ['Great to meet you both. How can I contact you later?', 'Đưa danh thiếp cho Tom.', [
          ['Nhắc tới danh thiếp',
            /\b(business|name|visiting|calling|contact) cards?\b/, /\b(my|this|our|a|the) cards?\b/],
          ['Mời Tom nhận hoặc liên hệ',
            /\b(here is|here are|here you (are|go)|this is|these are)\b/,
            /\b(take|have|get|keep|accept|receive|give|giving|offer|hand|leave|pass|show|exchange|grab|see|check|use|look at)\b/,
            /\b(contact|reach|call|phone|email|e-mail|message|text|find|ring)\b/, /\b(is|are) on (my|the|this) card\b/]
        ], 2]
    ],
    done: 'Đây là lời giới thiệu của bạn',
    spell: 'good morning afternoon evening hello nice glad pleased pleasure meet meeting name from work works working company represent representative introduce introducing colleague coworker teammate partner assistant manager director supervisor charge responsible handles manages marketing sales exports purchasing accounting logistics department sector team business card cards here this please take contact email phone'
  });

  // Đến gặp đối tác theo hẹn
  add('l-2', {
    goal: 'Học xong, bạn tới công ty đối tác, nói đúng mình hẹn ai và nhờ chuyển danh thiếp.',
    me: 'Visitor',
    ask: 'Bạn vừa bước vào công ty đối tác. Bạn nói gì với lễ tân?',
    intro: 'Bạn có hẹn với ông Smith lúc 9 giờ. Cứ chọn theo cảm giác, sai cũng được.',
    open: ['Lễ tân', 'Good morning. How can I help you?'],
    first: [
      ['Good morning. I have an appointment with Mr. Smith at nine.', 'Cô lễ tân mở sổ hẹn và thấy tên bạn ngay.', 'Đủ ba điều cô cần: bạn có hẹn, hẹn với ai, lúc mấy giờ.'],
      ['I want to see Mr. Smith now.', 'Cô hơi cau mày.', '"I want... now" nghe như đòi hỏi, và cô chưa biết bạn có hẹn trước.'],
      ['Where is Mr. Smith?', 'Cô nhìn bạn dò xét.', 'Người lạ hỏi chỗ của sếp thì không ai chỉ ngay. Nói mình có hẹn trước đã.']],
    main: ['Cuối cùng khách phải làm gì?',
      ['Ngồi đợi, cô Hoa ra gặp trước', 'Lễ tân nói "Ms. Hoa will meet you first", rồi mời "Please have a seat".'],
      ['Vào thẳng phòng ông Smith', 'Ông Smith "is in a short meeting", tức là đang họp nên chưa gặp được.'],
      ['Về và quay lại hôm khác', 'Không ai nói hủy hẹn. Chú ý câu cuối của lễ tân.']],
    words: [
      ['appointment', 'I have an appointment with Mr. Smith at nine.', 'cuộc hẹn', 'đơn xin việc', 'danh thiếp', 'Đi sau nó là một người và một giờ cụ thể: "with Mr. Smith at nine".'],
      ['reception', 'Please sign your name here at the reception.', 'quầy lễ tân', 'phòng họp', 'bãi đỗ xe', 'Đây là chỗ khách vừa bước vào và ký tên.'],
      ['colleague', 'His colleague, Ms. Hoa, will meet you first.', 'đồng nghiệp', 'khách hàng', 'hàng xóm', 'Cô Hoa làm cùng chỗ với ông Smith nên ra tiếp khách thay ông.']],
    fields: [['host', 'Người bạn hẹn gặp', 'Ms. Green'], ['time', 'Giờ hẹn (tiếng Anh)', 'ten']],
    patterns: [
      ['Nói mình có hẹn', 'Good morning. I have an appointment with {host} at {time}.', 'Hẹn với ai thì dùng "with", lúc mấy giờ thì dùng "at".'],
      ['Hỏi người đó có ở đây không', 'Is {host} in the office now?', '"In the office" là đang có mặt ở công ty.'],
      ['Nhờ đưa danh thiếp', 'Could you give {host} my business card?', '"Could you...?" là cách nhờ lịch sự, dùng được với bất kỳ ai.']],
    recall: [
      ['tiles', 'Bạn báo mình có hẹn với ông Smith.', 'I have an appointment with Mr. Smith', 'appointment'],
      ['gap', 'Lễ tân mời bạn ký tên ở quầy.', 'Please sign your name here at the', 'reception', '.', 'reception'],
      ['gap', 'Bạn nói cô Hoa là đồng nghiệp của mình.', 'Ms. Hoa is my', 'colleague', '.', 'colleague'],
      ['tiles', 'Bạn hỏi ông Smith có ở công ty không.', 'Is Mr. Smith in the office now']],
    partner: 'Lễ tân',
    turns: [
      ['Good morning. How can I help you?', 'Nói bạn có hẹn với ai và lúc mấy giờ.', [
        ['Bạn có hẹn', /\b(appointment|meeting|booked|scheduled)\b/, /\bsupposed to (meet|see)\b/, /\b(here|come|came) to (see|meet)\b/],
        ['Hẹn với ai', /\b(with|see|meet|meeting) (?!(you|at|in|on|the|a|an)\b)[a-z]/],
        ['Mấy giờ', /\b(at|for|from) (?!(the|my|your|a|an|all)\b)[a-z0-9]/, /\b[0-9]{1,2}\b/]], 0],
      ['I am sorry, there is a short meeting now. Would you like to leave anything?', 'Nhờ đưa danh thiếp của bạn cho người đó.', [
        ['Nhắc tới danh thiếp', /\bcards?\b/],
        ['Nhờ chuyển', /\b(give|pass|leave|hand|send|take|deliver|forward|have|keep)\b/]], 2]],
    done: 'Đây là những gì bạn nói với lễ tân', spell: 'appointment reception office business card'
  });

  // Gặp gỡ đối tác (thư cảm ơn sau hội chợ)
  add('l-3', {
    goal: 'Học xong, bạn viết được thư cảm ơn và mời đối tác tới công ty sau một lần gặp.',
    ask: 'Tuần trước bạn gặp cô Tanaka ở hội chợ. Câu đầu thư bạn viết gì?',
    intro: 'Cô ấy gặp hàng chục người mỗi ngày nên có thể không nhớ bạn là ai.',
    first: [
      ['It was a pleasure to meet you at the trade fair last week.', 'Cô Tanaka nhớ ra bạn và đọc tiếp.', 'Câu này vừa lịch sự vừa nhắc hai người đã gặp ở đâu, lúc nào.'],
      ['Do you remember me?', 'Cô thấy hơi khó xử.', 'Bắt người ta phải tự nhớ. Nhắc thẳng nơi gặp thì đỡ cho họ hơn.'],
      ['Please visit our factory next Tuesday.', 'Cô không biết ai đang mời mình.', 'Lời mời đúng nhưng tới quá sớm. Nhắc lại lần gặp và nói mình là ai trước đã.']],
    main: ['Người viết gửi thư này để làm gì?',
      ['Mời cô Tanaka tới công ty', 'Có câu "We would like to invite you to our office next Tuesday".'],
      ['Báo giá sản phẩm mới', 'Thư có nhắc "new products" nhưng không có con số nào về giá.'],
      ['Xin lỗi vì lỡ hẹn', 'Không có chữ "sorry" nào. Hai người đã gặp nhau ở hội chợ rồi.']],
    words: [
      ['pleasure', 'It was a pleasure to meet you at the trade fair last week.', 'niềm hân hạnh', 'áp lực', 'sự bất ngờ', 'Đây là câu mở đầu thư lịch sự, nói về cảm giác khi được gặp.'],
      ['representative', 'I am the sales representative of ABC Trading in Hai Phong.', 'người đại diện', 'khách hàng', 'giám đốc ngân hàng', 'Người viết thay mặt công ty đi bán hàng và liên hệ với khách.'],
      ['agenda', 'I have attached the agenda for the meeting.', 'chương trình họp', 'vé máy bay', 'bảng giá', 'Thứ này gửi kèm trước buổi họp. Ngay sau đó là những việc sẽ làm hôm ấy.']],
    fields: [['event', 'Gặp nhau ở đâu (tiếng Anh)', 'the coffee fair'], ['co', 'Công ty của bạn', 'Hai Phong Coffee'], ['day', 'Ngày mời', 'next Monday']],
    patterns: [
      ['Nhắc lần gặp trước', 'It was a pleasure to meet you at {event}.', 'Đã gặp rồi nên dùng "was". Lần đầu gặp mặt thì nói "It is a pleasure".'],
      ['Nói mình là ai', 'I am the sales representative of {co}.', 'Nói chức vụ cùng tên công ty để người ta biết ai đang viết.'],
      ['Mời tới công ty', 'We would like to invite you to our office {day}.', '"Would like to" nhẹ hơn "want to". Trước "next Monday" không cần "on".'],
      ['Gửi kèm chương trình', 'I have attached the agenda for the meeting.', '"Attached" là đã đính kèm vào thư.']],
    recall: [
      ['tiles', 'Bạn nói rất vui vì đã được gặp.', 'It was a pleasure to meet you', 'pleasure'],
      ['gap', 'Bạn là đại diện bán hàng của ABC Trading.', 'I am the sales', 'representative', 'of ABC Trading.', 'representative'],
      ['gap', 'Bạn báo đã gửi kèm chương trình họp.', 'I have attached the', 'agenda', 'for the meeting.', 'agenda'],
      ['tiles', 'Bạn mời khách tới văn phòng.', 'We would like to invite you to our office']],
    partner: 'Cô Tanaka', write: true,
    turns: [
      ['Hello. I am sorry, have we met before?', 'Nhắc lại hai người gặp ở đâu và nói bạn làm cho công ty nào.', [
        ['Đã gặp ở đâu', /\b(met|meet|meeting|saw|see|talked|spoke)\b[^.!?]* (at|in|during) [a-z]/, /\b(fair|exhibition|conference|event|show)\b/],
        ['Bạn là ai', /\b(representative|work for|work at|working for|manager|staff|employee)\b/, /\bi am [a-z]+( [a-z]+)? (from|of|at|with) [a-z]/, /\bfrom [a-z]+/, /\bmy company is\b/]], [0, 1]],
      ['Oh yes, I remember you! What can I do for you?', 'Mời cô ấy tới công ty và nói ngày nào.', [
        ['Lời mời', /\b(invite|invitation|visit|come (to|and)|welcome you|join us|show you)\b/],
        ['Ngày nào', /\b(next|this|tomorrow|monday|tuesday|wednesday|thursday|friday|saturday|sunday|week|month)\b/, /\bon [a-z0-9]/]], 2]],
    done: 'Đây là phần chính bức thư của bạn', spell: 'pleasure representative agenda invite office attached meeting'
  });

  // Chuẩn bị cuộc họp (email cho cả nhóm)
  add('l-4', {
    goal: 'Học xong, bạn viết được email nhắc cả nhóm chuẩn bị họp với khách.',
    ask: 'Thứ Năm nhóm bạn họp với khách. Bạn mở đầu email cho nhóm thế nào?',
    intro: 'Mọi người đang bận và chỉ liếc qua dòng đầu.',
    first: [
      ['Our meeting with Pacific Foods is on Thursday at ten.', 'Ai cũng ghi ngay vào lịch.', 'Dòng đầu có đủ: họp với ai, ngày nào, mấy giờ.'],
      ['There is a meeting soon. Be ready.', 'Ba người nhắn lại hỏi "Khi nào?".', '"Soon" là bao giờ? Thiếu ngày giờ thì không ai chuẩn bị được.'],
      ['I am writing this email to tell you about something important.', 'Nhiều người chưa đọc hết câu đã lướt qua.', 'Câu dài mà chưa có thông tin gì. Email công việc nên vào thẳng việc.']],
    main: ['Trước buổi họp, mọi người phải làm gì?',
      ['Đọc bảng giá và chuẩn bị hai câu hỏi', 'Câu bắt đầu bằng "Before the meeting" nói đúng hai việc đó.'],
      ['Gửi email cho khách', 'Việc đó Nam tự làm, và làm sau buổi họp ("After the meeting, I will...").'],
      ['Ghi biên bản', 'Việc đó giao riêng cho Mai: "Mai will take notes".']],
    words: [
      ['attend', 'Everyone in the sales team should attend.', 'tham dự', 'trả lời', 'nghỉ phép', 'Câu trước nói giờ họp. Câu này nói mọi người nên làm gì với buổi họp đó.'],
      ['follow up', 'I will follow up with the customer by email.', 'theo dõi tiếp', 'hủy bỏ', 'đi cùng xe', 'Việc này làm sau buổi họp, bằng email, để chuyện không bị bỏ dở.'],
      ['regards', 'Best regards,', 'lời chào trân trọng', 'phần thưởng', 'địa chỉ', 'Nó đứng cuối thư, ngay trên tên người viết.']],
    fields: [['who', 'Họp với công ty nào', 'Blue Ocean'], ['day', 'Ngày họp', 'Monday'], ['time', 'Giờ họp (tiếng Anh)', 'nine']],
    patterns: [
      ['Báo lịch họp', 'Our meeting with {who} is on {day} at {time}.', 'Ngày thì dùng "on", giờ thì dùng "at".'],
      ['Nhắc mọi người dự', 'Everyone in the team should attend.', 'Sau "attend" không có "to": nói "attend the meeting".'],
      ['Giao việc trước buổi họp', 'Before the meeting, please read the price list.', 'Giao việc cho đồng nghiệp thì thêm "please".'],
      ['Nhận việc sau buổi họp', 'After the meeting, I will follow up with the customer by email.', '"Follow up with" ai, "by" cách nào.']],
    recall: [
      ['tiles', 'Bạn nhắc cả nhóm nên tham dự.', 'Everyone in the team should attend', 'attend'],
      ['gap', 'Bạn sẽ liên hệ tiếp với khách sau buổi họp.', 'I will', 'follow up', 'with the customer.', 'follow-up'],
      ['gap', 'Bạn kết thư trước khi ghi tên.', 'Best', 'regards', ',', 'regards'],
      ['tiles', 'Bạn báo ngày giờ họp.', 'Our meeting is on Thursday at ten']],
    partner: 'Mai', write: true,
    turns: [
      ['Hi! When is the meeting with the customer? Do I need to come?', 'Nói ngày giờ họp và nhắc Mai nên dự.', [
        ['Ngày họp', /\b(monday|tuesday|wednesday|thursday|friday|saturday|sunday|tomorrow|today|next week)\b/, /\bon [a-z0-9]/],
        ['Giờ họp', /\bat (?!(the|our|your|my)\b)[a-z0-9]/, /\b[0-9]{1,2}\b/],
        ['Nhắc Mai dự', /\b(attend|come|join|be there|should|need you|need to|must|everyone|yes)\b/]], [0, 1]],
      ['OK. What will you do after the meeting?', 'Nói bạn sẽ liên hệ tiếp với khách và bằng cách nào.', [
        ['Liên hệ tiếp với khách', /\bfollow(ing)? up\b/, /\b(contact|write|email|e-mail|call|phone|message|talk|send)\b/],
        ['Bằng cách nào', /\bby (email|e-mail|phone|message|telephone)\b/, /\b(an?|the) (email|e-mail|call|message)\b/, /\b(call|email|phone) (them|him|her|the)\b/]], 3]],
    done: 'Đây là tin bạn nhắn cho nhóm', spell: 'attend follow meeting customer everyone email'
  });

  // Dời lịch hẹn
  add('l-5', {
    goal: 'Học xong, bạn xin dời lịch hẹn mà đối tác vẫn vui vẻ.',
    ask: 'Thứ Sáu bạn không tới họp được. Bạn viết gì cho ông Lee?',
    intro: 'Ông ấy đã để trống cả buổi cho bạn.',
    first: [
      ['I am sorry, but I cannot come this Friday. Could we reschedule to Monday at two?', 'Ông Lee mở lịch, thấy thứ Hai còn trống.', 'Xin lỗi, báo rõ, rồi đưa luôn giờ mới. Ông ấy chỉ cần trả lời có hoặc không.'],
      ['I cannot come on Friday.', 'Ông Lee không biết cuộc hẹn còn hay mất.', 'Thiếu lời xin lỗi và thiếu ngày thay thế, nên ông ấy phải hỏi lại.'],
      ['You must change our meeting to Monday.', 'Ông Lee khó chịu.', '"You must" là ra lệnh. Người đổi lịch là bạn, nên phải nhờ: "Could we...?".']],
    main: ['Ngoài việc dời lịch, thư còn rủ ông Lee làm gì?',
      ['Gặp cô Park trong bữa tối thứ Hai', 'Có "networking dinner" và "I would be happy to introduce you to her".'],
      ['Mua cà phê cho khách sạn', 'Người mua cà phê cho ba khách sạn là cô Park, không phải ông Lee.'],
      ['Tham quan nhà máy', 'Không có chữ "factory" nào. Chú ý chuyện diễn ra sau buổi họp ("After our meeting").']],
    words: [
      ['reschedule', 'Could we reschedule it to Monday at two?', 'dời lịch', 'hủy hẳn', 'ghi âm', 'Câu trước nói thứ Sáu không tới được. Câu này đưa ra ngày giờ khác.'],
      ['acquaintance', 'An old acquaintance of mine, Ms. Park, will also be in the city on Monday.', 'người quen biết', 'sếp', 'đối thủ', 'Người viết biết cô Park đã lâu ("old") và định giới thiệu cô với ông Lee.'],
      ['networking', 'After our meeting, there is a networking dinner at the Grand Hotel', 'xây dựng quan hệ', 'sửa mạng máy tính', 'chỉ có gia đình', 'Bữa tối này để mọi người trong nghề gặp và làm quen với nhau.']],
    fields: [['old', 'Ngày không tới được', 'Tuesday'], ['day', 'Ngày mới', 'Thursday'], ['time', 'Giờ mới (tiếng Anh)', 'three']],
    patterns: [
      ['Xin lỗi và báo bận', 'I am sorry, but I cannot come to our meeting on {old}.', '"I am sorry, but..." làm tin xấu nhẹ đi.'],
      ['Đề nghị giờ mới', 'Could we reschedule it to {day} at {time}?', 'Dời "to" ngày mới. Luôn đưa sẵn ngày giờ để họ chỉ cần gật.'],
      ['Hỏi lại cho chắc', 'Please let me know if {day} works for you.', '"Works for you" là hợp với lịch của bạn, không nói về đi làm.']],
    recall: [
      ['tiles', 'Bạn hỏi xem dời sang thứ Hai được không.', 'Could we reschedule the meeting to Monday', 'reschedule'],
      ['gap', 'Cô Park là người quen cũ của bạn.', 'Ms. Park is an old', 'acquaintance', 'of mine.', 'acquaintance'],
      ['gap', 'Bữa tối để mọi người làm quen.', 'There is a', 'networking', 'dinner at the hotel.', 'networking'],
      ['tiles', 'Bạn hỏi thứ Hai có tiện cho họ không.', 'Please let me know if Monday works for you']],
    partner: 'Ông Lee', write: true,
    turns: [
      ['Hello! I look forward to our meeting this week.', 'Xin lỗi, báo không tới được, rồi xin dời sang ngày giờ khác.', [
        ['Lời xin lỗi', /\b(sorry|apologi[sz]e|apologies|afraid|unfortunately|regret)\b/],
        ['Xin dời lịch', /\b(reschedule|postpone|move|change|delay|another (day|time)|meet on|instead|put off|push)\b/],
        ['Ngày hoặc giờ mới', /\b(to|on|at|until|till) (?!(our|the|your|my|come|meet|a|an|be|reschedule|move|change)\b)[a-z0-9]/]], [0, 1]],
      ['No problem, but let me check my calendar first.', 'Cảm ơn, rồi nhờ ông ấy báo lại xem ngày đó có tiện không.', [
        ['Nhờ báo lại', /\b(let me know|tell me|inform me|reply|confirm|get back|email me|call me|contact me|write (to )?me|waiting for)\b/],
        ['Ngày đó có tiện không', /\b(works?|suits?|fine|ok|okay|good|possible|free|available|convenient)\b/, /\bif\b/]], 2]],
    done: 'Đây là thư dời lịch của bạn', spell: 'reschedule sorry meeting monday tuesday wednesday thursday friday calendar'
  });

  // Đón tiếp đoàn khách
  add('l-6', {
    goal: 'Học xong, bạn đón một đoàn khách nước ngoài đúng phép lịch sự.',
    ask: 'Giám đốc Sato bước xuống xe trước cổng công ty. Bạn chào thế nào?',
    intro: 'Ông là khách từ Nhật, đây là lần đầu hai người gặp nhau.',
    first: [
      ['Good morning, Mr. Sato. Welcome to our company.', 'Ông Sato cúi chào lại và mỉm cười.', 'Chào theo buổi, gọi "Mr." kèm họ, rồi đón khách. Vừa đủ trang trọng.'],
      ['Hi, Sato!', 'Ông Sato hơi sững lại.', 'Gọi trống tên là cách nói với bạn bè. Khách trang trọng thì cần "Mr." hoặc "Ms.".'],
      ['You are late, Mr. Sato.', 'Không khí chùng xuống.', 'Đúng giờ hay không thì câu đầu vẫn phải là lời chào.']],
    main: ['Bài này dặn nhân viên điều gì?',
      ['Cách đón và nói chuyện với đoàn khách Nhật', 'Bài dặn dùng "formal language", cho xe ra sân bay và tặng quà nhỏ.'],
      ['Cách đặt vé sang Nhật', 'Đoàn khách từ Nhật tới thăm ("will visit our factory"), không phải mình đi.'],
      ['Cách giới thiệu sản phẩm', 'Có nhắc "tour" nhưng không nói gì về sản phẩm. Để ý câu có "Say ... not ...".']],
    words: [
      ['delegation', 'A delegation from Japan will visit our factory next month.', 'đoàn đại biểu', 'lô hàng', 'bức thư', 'Câu sau nói rõ: có sáu người, trong đó hai người là giám đốc.'],
      ['formal', 'Please use formal language when you speak to our guests.', 'trang trọng', 'nhanh gọn', 'thân mật', 'Ví dụ ngay sau đó: nói "Good morning, Mr. Sato", đừng nói "Hi, Sato".'],
      ['courtesy', 'As a courtesy, we will send a car to the airport', 'sự lịch sự', 'sự bắt buộc', 'khoản phí', 'Không ai yêu cầu, nhưng công ty vẫn cho xe đón và tặng quà.']],
    fields: [['guest', 'Tên khách', 'Ms. Kim'], ['time', 'Giờ bắt đầu (tiếng Anh)', 'ten']],
    patterns: [
      ['Đón khách', 'Good morning, {guest}. Welcome to our company.', 'Sau "Mr." hoặc "Ms." là họ của khách.'],
      ['Nói lịch trong ngày', 'The tour starts at {time} and ends with lunch.', 'Lịch cố định thì dùng thì hiện tại: "starts", "ends".'],
      ['Mời dùng xe của công ty', 'As a courtesy, we will send a car to your hotel.', '"As a courtesy" báo rằng khách không phải trả tiền.']],
    recall: [
      ['gap', 'Một đoàn khách từ Nhật sẽ tới thăm.', 'A', 'delegation', 'from Japan will visit us.', 'delegation'],
      ['tiles', 'Bạn nhắc đồng nghiệp nói năng trang trọng.', 'Please use formal language', 'formal'],
      ['gap', 'Bạn cho xe đón khách vì phép lịch sự.', 'As a', 'courtesy', ', we will send a car.', 'courtesy'],
      ['tiles', 'Bạn đón khách ở cổng.', 'Good morning and welcome to our company']],
    partner: 'Khách',
    turns: [
      ['Good morning. We are the group from Seoul.', 'Chào và đón khách tới công ty.', [
        ['Lời chào', /\b(good (morning|afternoon|day)|hello|hi)\b/, /\b(nice|pleasure|glad|pleased|honou?r|happy)\b[^.!?]*\b(meet|have|see|welcome)\b/],
        ['Đón khách', /\bwelcome\b/, /\b(glad|happy|pleased|honou?red|pleasure)\b[^.!?]*\b(have|here|visit)\b/, /\bthank you for (coming|visiting)\b/]], 0],
      ['Thank you. What is the plan for today?', 'Nói chuyến tham quan bắt đầu lúc mấy giờ.', [
        ['Chuyến tham quan', /\b(tour|visit|factory|program|programme|schedule|show you)\b/],
        ['Mấy giờ', /\b(at|from) (?!(the|our|your|a)\b)[a-z0-9]/, /\b[0-9]{1,2}\b/]], 1]],
    done: 'Đây là lời đón khách của bạn', spell: 'delegation formal courtesy welcome company morning factory'
  });
})();
