/**
 * Kanji units: the ~100 kanji JLPT N5 uses. Kind "kanji": a card shows the kanji and
 * plays its reading; kanji may appear in English-side text. Japanese sentences stay in
 * the learner's script. Questions follow the two JLPT kanji formats: how is this read
 * (漢字読み), and which kanji is this word (表記).
 */
import { P, W, type UnitSource } from "./curriculum";

type Row = [kanji: string, meaning: string, readings: string, word: string];
const table = (rows: Row[]) => ({ head: ["kanji", "meaning", "readings", "in a word"], rows: rows.map((r) => [...r]) });
const SPEAK = { goal: "Read the kanji words aloud.", opener: ["にほんご_を べんきょう します。", "I study Japanese."] as [string, string], prompts: ["Read each card aloud.", "Say one word that uses each kanji."] };

export const KANJI: UnitSource[] = [
  {
    kind: "kanji", title: "Kanji 1: numbers, money and days",
    canDo: "Read the number kanji, prices, and the days of the week.",
    notes: [
      { heading: "How kanji readings work", body: [
        "Most kanji have two kinds of reading: a Chinese-based one used in compounds (on), and a native Japanese one used when the kanji stands alone (kun). 一 is いち in numbers and ひと in ひとつ.",
        "Don't learn readings as a list. Learn the word: さんびゃく えん is 三百円, and the readings come with it."],
        table: table([
          ["一", "one", "いち / ひと", "ひとつ, one thing"], ["二", "two", "に / ふた", "ふたり, two people"], ["三", "three", "さん / みっつ", "さんがつ, March"], ["四", "four", "よん / よ / し", "よじ, four o'clock"],
          ["五", "five", "ご / いつ", "ごふん, five minutes"], ["六", "six", "ろく / むっつ", "ろっぴゃく, six hundred"], ["七", "seven", "なな / しち", "しちじ, seven o'clock"], ["八", "eight", "はち / よう", "ようか, the eighth"],
          ["九", "nine", "きゅう / く", "くじ, nine o'clock"], ["十", "ten", "じゅう / とお", "じゅっぷん, ten minutes"], ["百", "hundred", "ひゃく", "さんびゃく, three hundred"], ["千", "thousand", "せん", "せんえん, a thousand yen"],
          ["万", "ten thousand", "まん", "いちまんえん, ten thousand yen"], ["円", "yen; circle", "えん", "ひゃくえん, a hundred yen"], ["日", "day; sun", "にち / ひ / か", "にちようび, Sunday"], ["月", "moon; month", "げつ / がつ / つき", "げつようび, Monday"],
          ["火", "fire", "か / ひ", "かようび, Tuesday"], ["水", "water", "すい / みず", "すいようび, Wednesday"], ["木", "tree", "もく / き", "もくようび, Thursday"], ["金", "gold; money", "きん / かね", "きんようび, Friday"], ["土", "earth", "ど / つち", "どようび, Saturday"]]),
        trap: "四, 七 and 九 each have two number readings. Clock times use よじ, しちじ and くじ; the JLPT tests exactly these." },
    ],
    vocabulary: [
      ["いち", "one", "一"], ["に", "two", "二"], ["さん", "three", "三"], ["よん", "four", "四"], ["ご", "five", "五"], ["ろく", "six", "六"], ["なな", "seven", "七"],
      ["はち", "eight", "八"], ["きゅう", "nine", "九"], ["じゅう", "ten", "十"], ["ひゃく", "hundred", "百"], ["せん", "thousand", "千"], ["まん", "ten thousand", "万"],
      ["えん", "yen", "円"], ["にち", "day; sun", "日"], ["つき", "moon; month", "月"], ["ひ", "fire", "火"], ["みず", "water", "水"], ["き", "tree", "木"], ["かね", "gold; money", "金"], ["つち", "earth", "土"],
    ],
    grammar: [
      { title: "Prices in kanji", explanation: "Prices are written 三百円 and read さんびゃく えん. Read the number, then add えん.",
        examples: [["さんびゃく えん_です。", "It's 300 yen (三百円)."], ["せん はっぴゃく えん", "1,800 yen (千八百円)"]] },
      { title: "The days of the week", explanation: "Each day is a kanji + 曜日 (ようび): 月曜日 is げつようび.",
        examples: [["げつようび", "Monday (月曜日)"], ["にちようび", "Sunday (日曜日)"], ["すいようび", "Wednesday (水曜日)"]] },
    ],
    dialogue: [],
    questions: [
      P("q1", "vocabulary", "How is 三月 (March) read?", ["さんがつ", "みつき", "さんげつ"], "三月 is さんがつ. Months use がつ; げつ is for げつようび."),
      P("q2", "vocabulary", "How is 九時 (nine o'clock) read?", ["くじ", "きゅうじ", "くうじ"], "Nine o'clock is くじ."),
      P("q3", "vocabulary", "How is 水 read on its own?", ["みず", "すい", "き"], "On its own, 水 is みず, water. In 水曜日 it is すい."),
      P("q4", "vocabulary", "How is 六百円 read?", ["ろっぴゃくえん", "ろくひゃくえん", "ろっひゃくえん"], "Six hundred contracts: ろっぴゃく."),
      P("q5", "vocabulary", "Which kanji is えん (yen)?", ["円", "月", "日"], "円 is yen.", { en: true }),
      P("q6", "vocabulary", "Which kanji is せん (thousand)?", ["千", "十", "万"], "千 is a thousand; 十 is ten; 万 is ten thousand.", { en: true }),
      P("q7", "vocabulary", "Which kanji is き (tree)?", ["木", "本", "水"], "木 is a tree. 本 has an extra line at the bottom.", { en: true }),
      P("q8", "vocabulary", "Which kanji is かね (money)?", ["金", "土", "火"], "金 is gold or money.", { en: true }),
      P("q9", "reading", "What day is 土曜日?", ["Saturday", "Sunday", "Tuesday"], "土 is earth: どようび, Saturday.", { en: true }),
      P("q10", "reading", "How much is 八百円?", ["800 yen", "8,000 yen", "80 yen"], "八百 is はっぴゃく, eight hundred.", { en: true }),
      P("q11", "listening", "Listen. Which kanji is it?", ["月", "日", "目"], "The word was つき, moon.", { audio: "つき", en: true }),
      P("q12", "listening", "Listen. Which kanji is the day?", ["火", "水", "木"], "かようび, Tuesday, is 火曜日.", { audio: "かようび", en: true }),
    ],
    writing: [
      W("w1", "Type how 四時 (four o'clock) is read.", ["よじ"]),
      W("w2", "Type how 千円 (a thousand yen) is read.", ["せんえん", "せん えん"]),
    ],
    speaking: SPEAK,
  },
  {
    kind: "kanji", title: "Kanji 2: time and people",
    canDo: "Read the kanji for times, weeks and years, and for people and family.",
    notes: [
      { heading: "Time and people", body: ["These kanji turn up in every timetable, form and message."],
        table: table([
          ["年", "year", "ねん / とし", "らいねん, next year"], ["時", "hour; time", "じ / とき", "じかん, time"], ["分", "minute; understand", "ふん / わ(かる)", "わかる, understand"], ["半", "half", "はん", "さんじはん, half past three"],
          ["今", "now", "こん / いま", "いま, now"], ["午", "noon", "ご", "ごご, p.m."], ["前", "before; in front", "ぜん / まえ", "ごぜん, a.m."], ["後", "after; behind", "ご / あと / うしろ", "うしろ, behind"],
          ["毎", "every", "まい", "まいにち, every day"], ["週", "week", "しゅう", "こんしゅう, this week"], ["何", "what", "なに / なん", "なんにん, how many people"], ["間", "between; interval", "かん / あいだ", "いちじかん, one hour"],
          ["人", "person", "じん / にん / ひと", "にほんじん, Japanese person"], ["男", "man", "だん / おとこ", "おとこのひと, man"], ["女", "woman", "じょ / おんな", "おんなのひと, woman"], ["子", "child", "し / こ", "こども, child"],
          ["父", "father", "ちち / とう", "おとうさん, father"], ["母", "mother", "はは / かあ", "おかあさん, mother"], ["友", "friend", "ゆう / とも", "ともだち, friend"], ["名", "name", "めい / な", "なまえ, name"]]),
        trap: "午前 is a.m. and 午後 is p.m.: both start with 午 (noon), and 前 means before, 後 after." },
    ],
    vocabulary: [
      ["ねん", "year", "年"], ["じ", "o'clock; hour", "時"], ["ふん", "minute", "分"], ["はん", "half", "半"], ["いま", "now", "今"], ["ご", "noon (in a.m., p.m.)", "午"],
      ["まえ", "before; in front", "前"], ["あと", "after", "後"], ["まい", "every", "毎"], ["しゅう", "week", "週"], ["なに", "what", "何"], ["あいだ", "between", "間"],
      ["ひと", "person", "人"], ["おとこ", "man", "男"], ["おんな", "woman", "女"], ["こ", "child", "子"], ["ちち", "father", "父"], ["はは", "mother", "母"], ["とも", "friend", "友"], ["な", "name", "名"],
    ],
    grammar: [
      { title: "a.m., p.m. and every", explanation: "午前 (ごぜん) and 午後 (ごご) go before the time. 毎 (まい) makes every: 毎日 is まいにち.",
        examples: [["ごぜん くじ_です。", "It's 9 a.m. (午前九時)"], ["まいにち にほんご_を べんきょう します。", "I study Japanese every day (毎日)."]] },
      { title: "People words", explanation: "人 after a country makes its people: 日本人 is にほんじん. 男 is man and 女 is woman.",
        examples: [["にほんじん_です。", "I'm Japanese (日本人)."], ["あの おんな_の ひと_は だれ_ですか。", "Who is that woman (女)?"]] },
    ],
    dialogue: [],
    questions: [
      P("q1", "vocabulary", "How is 午後 read?", ["ごご", "ごぜん", "こご"], "午後 is ごご, p.m. 午前 is ごぜん."),
      P("q2", "vocabulary", "How is 毎日 read?", ["まいにち", "まいひ", "めいにち"], "毎日 is まいにち, every day."),
      P("q3", "vocabulary", "How is 友達 (friend) read?", ["ともだち", "ゆうだち", "ともたち"], "友 is とも: ともだち, friend. You will usually see the second half in hiragana."),
      P("q4", "vocabulary", "How is 何人 read?", ["なんにん", "なにじん", "なにひと"], "何人, how many people, is なんにん."),
      P("q5", "vocabulary", "Which kanji is いま (now)?", ["今", "分", "会"], "今 is now.", { en: true }),
      P("q6", "vocabulary", "Which kanji is はは (mother)?", ["母", "父", "毎"], "母 is mother. 毎 (every) looks similar: it has a hat.", { en: true }),
      P("q7", "vocabulary", "Which kanji is おとこ (man)?", ["男", "女", "田"], "男 is a field (田) over strength: man.", { en: true }),
      P("q8", "vocabulary", "Which kanji is しゅう (week)?", ["週", "近", "道"], "週 is week: こんしゅう, this week.", { en: true }),
      P("q9", "reading", "What does 来年 mean?", ["next year", "last year", "this year"], "来年, らいねん: next year.", { en: true }),
      P("q10", "reading", "What does 名前 mean?", ["name", "before", "noon"], "名前, なまえ: name.", { en: true }),
      P("q11", "listening", "Listen. Which kanji is it?", ["半", "分", "年"], "The word was はん, half.", { audio: "はん", en: true }),
      P("q12", "listening", "Listen. Which word is it?", ["午前", "午後", "毎日"], "ごぜん is 午前, a.m.", { audio: "ごぜん", en: true }),
    ],
    writing: [
      W("w1", "Type how 午前 (a.m.) is read.", ["ごぜん"]),
      W("w2", "Type how 一時間 (one hour) is read.", ["いちじかん"]),
    ],
    speaking: SPEAK,
  },
  {
    kind: "kanji", title: "Kanji 3: body, direction and school",
    canDo: "Read the kanji for the body, left and right, the compass, and school words.",
    notes: [
      { heading: "Body, direction and school", body: ["Many of these are small pictures: 口 is a mouth, 目 an eye, 上 and 下 point up and down."],
        table: table([
          ["口", "mouth", "こう / くち", "でぐち, exit"], ["目", "eye", "もく / め", "め, eye"], ["耳", "ear", "じ / みみ", "みみ, ear"], ["手", "hand", "しゅ / て", "てがみ, letter"], ["足", "foot, leg", "そく / あし", "あし, foot"],
          ["上", "up, above", "じょう / うえ", "うえ, above"], ["下", "down, below", "か / した", "ちかてつ, subway"], ["中", "inside, middle", "ちゅう / なか", "なか, inside"], ["外", "outside", "がい / そと", "がいこく, foreign country"],
          ["左", "left", "さ / ひだり", "ひだり, left"], ["右", "right", "う / みぎ", "みぎ, right"], ["東", "east", "とう / ひがし", "とうきょう, Tokyo"], ["西", "west", "せい / にし", "にしぐち, west exit"], ["南", "south", "なん / みなみ", "みなみ, south"], ["北", "north", "ほく / きた", "きた, north"],
          ["国", "country", "こく / くに", "くに, country"], ["学", "study", "がく", "がくせい, student"], ["校", "school", "こう", "がっこう, school"], ["先", "ahead; previous", "せん / さき", "せんせい, teacher"], ["生", "life; birth", "せい / う(まれる)", "がくせい, student"]]),
        trap: "左 and 右 differ at the bottom: 左 (left) has 工, 右 (right) has 口." },
    ],
    vocabulary: [
      ["くち", "mouth", "口"], ["め", "eye", "目"], ["みみ", "ear", "耳"], ["て", "hand", "手"], ["あし", "foot, leg", "足"], ["うえ", "up, above", "上"], ["した", "down, below", "下"],
      ["なか", "inside", "中"], ["そと", "outside", "外"], ["ひだり", "left", "左"], ["みぎ", "right", "右"], ["ひがし", "east", "東"], ["にし", "west", "西"], ["みなみ", "south", "南"],
      ["きた", "north", "北"], ["くに", "country", "国"], ["がく", "study", "学"], ["こう", "school", "校"], ["さき", "ahead; previous", "先"], ["せい", "life; birth", "生"],
    ],
    grammar: [
      { title: "School words", explanation: "学生 (がくせい) is student, 学校 (がっこう) school, 先生 (せんせい) teacher. You read all three in hiragana in unit 6.",
        examples: [["がっこう_の せんせい_です。", "I'm a school teacher (学校, 先生)."], ["がくせい_は きょうしつ_に います。", "The students are in the classroom (学生)."]] },
      { title: "Directions on signs", explanation: "Station exits are named by direction: 東口 (ひがしぐち) is the east exit, 西口 (にしぐち) the west exit.",
        examples: [["ひがしぐち_で まって います。", "I'll wait at the east exit (東口)."], ["みぎ_に まがって ください。", "Please turn right (右)."]] },
    ],
    dialogue: [],
    questions: [
      P("q1", "vocabulary", "How is 学校 read?", ["がっこう", "がくこう", "かっこう"], "学校, がっこう: がく and こう contract with a small つ."),
      P("q2", "vocabulary", "How is 出口 read?", ["でぐち", "でくち", "いりぐち"], "出口 is でぐち, exit: くち voices to ぐち."),
      P("q3", "vocabulary", "How is 外国 read?", ["がいこく", "そとくに", "かいこく"], "外国 is がいこく, a foreign country."),
      P("q4", "vocabulary", "How is 左 read?", ["ひだり", "みぎ", "ひたり"], "左 is ひだり, left."),
      P("q5", "vocabulary", "Which kanji is みぎ (right)?", ["右", "左", "石"], "右 has 口 at the bottom; 左 has 工.", { en: true }),
      P("q6", "vocabulary", "Which kanji is なか (inside)?", ["中", "上", "下"], "中 is a line through the middle of a box.", { en: true }),
      P("q7", "vocabulary", "Which kanji is て (hand)?", ["手", "毛", "千"], "手 is hand.", { en: true }),
      P("q8", "vocabulary", "Which kanji is きた (north)?", ["北", "比", "東"], "北 is north.", { en: true }),
      P("q9", "reading", "What does 先生 mean?", ["teacher", "student", "school"], "先生, せんせい: teacher.", { en: true }),
      P("q10", "reading", "Which way is 東口?", ["The east exit", "The west exit", "The south exit"], "東 is east; 口 is mouth, here an exit.", { en: true }),
      P("q11", "listening", "Listen. Which kanji is it?", ["目", "耳", "口"], "The word was め, eye.", { audio: "め", en: true }),
      P("q12", "listening", "Listen. Which word is it?", ["学生", "先生", "学校"], "がくせい is 学生, student.", { audio: "がくせい", en: true }),
    ],
    writing: [
      W("w1", "Type how 先生 (teacher) is read.", ["せんせい"]),
      W("w2", "Type how 上 (above) is read on its own.", ["うえ"]),
    ],
    speaking: SPEAK,
  },
  {
    kind: "kanji", title: "Kanji 4: places, nature and size",
    canDo: "Read the kanji for places, the outdoors, weather and size.",
    notes: [
      { heading: "Places, nature and size", body: ["電 (electricity) appears in 電車 (train) and 電話 (telephone). 気 appears in 天気 (weather) and 元気 (well)."],
        table: table([
          ["会", "meet", "かい / あ(う)", "かいしゃ, company"], ["社", "company", "しゃ", "かいしゃ, company"], ["駅", "station", "えき", "えき, station"], ["店", "shop", "てん / みせ", "みせ, shop"], ["道", "road", "どう / みち", "みち, road"],
          ["電", "electricity", "でん", "でんしゃ, train"], ["車", "car", "しゃ / くるま", "くるま, car"], ["山", "mountain", "さん / やま", "やま, mountain"], ["川", "river", "せん / かわ", "かわ, river"], ["天", "heaven, sky", "てん", "てんき, weather"],
          ["気", "spirit, air", "き", "げんき, well"], ["雨", "rain", "う / あめ", "あめ, rain"], ["花", "flower", "か / はな", "はな, flower"], ["空", "sky", "くう / そら", "そら, sky"], ["本", "book; origin", "ほん", "にほん, Japan"],
          ["語", "language", "ご", "にほんご, Japanese"], ["大", "big", "だい / おお(きい)", "だいがく, university"], ["小", "small", "しょう / ちい(さい)", "ちいさい, small"], ["高", "tall; expensive", "こう / たか(い)", "たかい, expensive"], ["安", "cheap", "あん / やす(い)", "やすい, cheap"]]),
        trap: "電車 (でんしゃ, train) and 電話 (でんわ, telephone) share 電. Read the second kanji before you answer." },
    ],
    vocabulary: [
      ["かい", "meet; meeting", "会"], ["しゃ", "company", "社"], ["えき", "station", "駅"], ["みせ", "shop", "店"], ["みち", "road", "道"], ["でん", "electricity", "電"],
      ["くるま", "car", "車"], ["やま", "mountain", "山"], ["かわ", "river", "川"], ["てん", "heaven, sky", "天"], ["き", "spirit, air", "気"], ["あめ", "rain", "雨"],
      ["はな", "flower", "花"], ["そら", "sky", "空"], ["ほん", "book", "本"], ["ご", "language", "語"], ["だい", "big", "大"], ["しょう", "small", "小"], ["たかい", "tall; expensive", "高"], ["やすい", "cheap", "安"],
    ],
    grammar: [
      { title: "Words made of two kanji", explanation: "Two kanji often make one word read with their on readings: 電車 is でんしゃ, 天気 is てんき, 日本語 is にほんご.",
        examples: [["でんしゃ_で いきます。", "I'll go by train (電車)."], ["きょう_は いい てんき_です。", "The weather is nice today (天気)."]] },
      { title: "Adjectives with kanji", explanation: "An adjective's kanji covers the stem and the ending stays in hiragana: 高 is the たか of たかい, 安 the やす of やすい.",
        examples: [["この みせ_は やすい_です。", "This shop is cheap (安)."], ["あの やま_は たかい_です。", "That mountain is high (高)."]] },
    ],
    dialogue: [],
    questions: [
      P("q1", "vocabulary", "How is 電車 read?", ["でんしゃ", "でんわ", "てんしゃ"], "電車, でんしゃ: train. 電話 is でんわ."),
      P("q2", "vocabulary", "How is 天気 read?", ["てんき", "でんき", "げんき"], "天気 is てんき, weather."),
      P("q3", "vocabulary", "How is 会社 read?", ["かいしゃ", "かいしや", "あいしゃ"], "会社, かいしゃ: company."),
      P("q4", "vocabulary", "Which reading goes with 安 (cheap)?", ["やすい", "たかい", "あんい"], "安 is the やす of やすい, cheap."),
      P("q5", "vocabulary", "Which kanji is あめ (rain)?", ["雨", "電", "雪"], "雨 is rain. 電 has 雨 on top too, and is electricity.", { en: true }),
      P("q6", "vocabulary", "Which kanji is えき (station)?", ["駅", "馬", "店"], "駅 is station.", { en: true }),
      P("q7", "vocabulary", "Which kanji is やま (mountain)?", ["山", "川", "出"], "山 looks like three peaks.", { en: true }),
      P("q8", "vocabulary", "Which word is にほんご (Japanese)?", ["日本語", "日本人", "本"], "語 is language: 日本語.", { en: true }),
      P("q9", "reading", "What does 大学 mean?", ["university", "big school", "teacher"], "大学, だいがく: university.", { en: true }),
      P("q10", "reading", "What does 花 mean?", ["flower", "sky", "rain"], "花, はな: flower.", { en: true }),
      P("q11", "listening", "Listen. Which kanji is it?", ["川", "山", "空"], "The word was かわ, river.", { audio: "かわ", en: true }),
      P("q12", "listening", "Listen. Which word is it?", ["電話", "電車", "天気"], "でんわ is 電話, telephone.", { audio: "でんわ", en: true }),
    ],
    writing: [
      W("w1", "Type how 天気 (weather) is read.", ["てんき"]),
      W("w2", "Type how 日本語 (Japanese) is read.", ["にほんご"]),
    ],
    speaking: SPEAK,
  },
  {
    kind: "kanji", title: "Kanji 5: verbs and adjectives",
    canDo: "Read the N5 verb kanji and the last adjectives.",
    notes: [
      { heading: "Verbs and adjectives", body: ["A verb's kanji covers its stem, and the ending stays in hiragana: 行 is the い of いきます, 食 the た of たべます."],
        table: table([
          ["行", "go", "こう / い(く)", "いきます, go"], ["来", "come", "らい / く(る)", "らいしゅう, next week"], ["見", "see", "けん / み(る)", "みます, see"], ["聞", "hear, ask", "ぶん / き(く)", "しんぶん, newspaper"],
          ["読", "read", "どく / よ(む)", "よみます, read"], ["書", "write", "しょ / か(く)", "かきます, write"], ["話", "speak", "わ / はな(す)", "でんわ, telephone"], ["食", "eat", "しょく / た(べる)", "たべます, eat"],
          ["飲", "drink", "いん / の(む)", "のみます, drink"], ["買", "buy", "ばい / か(う)", "かいます, buy"], ["休", "rest", "きゅう / やす(む)", "やすみ, holiday"], ["出", "go out", "しゅつ / で(る)", "でぐち, exit"],
          ["入", "enter", "にゅう / はい(る)", "いりぐち, entrance"], ["言", "say", "げん / い(う)", "いいます, say"], ["立", "stand", "りつ / た(つ)", "たちます, stand"], ["長", "long", "ちょう / なが(い)", "ながい, long"],
          ["新", "new", "しん / あたら(しい)", "しんぶん, newspaper"], ["古", "old", "こ / ふる(い)", "ふるい, old"], ["白", "white", "はく / しろ", "しろい, white"], ["多", "many", "た / おお(い)", "おおい, many"], ["少", "few, a little", "しょう / すこ(し)", "すこし, a little"]]),
        trap: "休 is a person (亻) leaning on a tree (木): rest. 体 (body) looks close; it isn't N5." },
    ],
    vocabulary: [
      ["いく", "go", "行"], ["くる", "come", "来"], ["みる", "see", "見"], ["きく", "hear, ask", "聞"], ["よむ", "read", "読"], ["かく", "write", "書"], ["はなす", "speak", "話"],
      ["たべる", "eat", "食"], ["のむ", "drink", "飲"], ["かう", "buy", "買"], ["やすむ", "rest", "休"], ["でる", "go out", "出"], ["はいる", "enter", "入"], ["いう", "say", "言"],
      ["たつ", "stand", "立"], ["ながい", "long", "長"], ["あたらしい", "new", "新"], ["ふるい", "old", "古"], ["しろい", "white", "白"], ["おおい", "many", "多"], ["すこし", "a little", "少"],
    ],
    grammar: [
      { title: "Kanji plus hiragana endings", explanation: "The kanji is the stem and the hiragana ending changes as the verb conjugates: 食 is the た of たべます, たべました and たべて.",
        examples: [["ほん_を よみました。", "I read a book (読)."], ["コーヒー_を のみませんか。", "Would you like some coffee (飲)?"]] },
      { title: "Entrance and exit", explanation: "入口 (いりぐち) is the entrance and 出口 (でぐち) the exit: you'll see both on every station sign.",
        examples: [["いりぐち_は あちら_です。", "The entrance (入口) is that way."], ["でぐち_で まって います。", "I'll wait at the exit (出口)."]] },
    ],
    dialogue: [],
    questions: [
      P("q1", "vocabulary", "How is 来週 read?", ["らいしゅう", "らいしゅ", "きしゅう"], "来週, らいしゅう: next week."),
      P("q2", "vocabulary", "How is 新聞 read?", ["しんぶん", "しんもん", "あたらぶん"], "新聞, しんぶん: newspaper."),
      P("q3", "vocabulary", "Which word is written with 休 (a day off)?", ["やすみ", "たいみ", "きゅうみ"], "休 is the やす of やすみ, a day off."),
      P("q4", "vocabulary", "How is 入口 read?", ["いりぐち", "でぐち", "はいくち"], "入口 is いりぐち, entrance."),
      P("q5", "vocabulary", "Which kanji is かう (buy)?", ["買", "売", "貝"], "買 is buy; 売 is sell; 貝 is a shell.", { en: true }),
      P("q6", "vocabulary", "Which kanji is よむ (read)?", ["読", "話", "語"], "読 is read; 話 is speak; 語 is language.", { en: true }),
      P("q7", "vocabulary", "Which kanji is たべる (eat)?", ["食", "飲", "良"], "食 is eat; 飲 is drink.", { en: true }),
      P("q8", "vocabulary", "Which kanji is しろい (white)?", ["白", "百", "日"], "白 is white: 百 (hundred) has an extra line on top.", { en: true }),
      P("q9", "reading", "What does 出口 mean?", ["exit", "entrance", "mouth"], "出口, でぐち: exit.", { en: true }),
      P("q10", "reading", "What does 古 mean?", ["old", "new", "long"], "古, as in ふるい: old.", { en: true }),
      P("q11", "listening", "Listen. Which kanji is it?", ["見", "聞", "言"], "The word was みる, see.", { audio: "みる", en: true }),
      P("q12", "listening", "Listen. Which kanji is it?", ["長", "立", "多"], "The word was ながい, long.", { audio: "ながい", en: true }),
    ],
    writing: [
      W("w1", "Type the ～ます form of the verb written 行 (go).", ["いきます"]),
      W("w2", "Type the ～ます form of the verb written 書 (write).", ["かきます"]),
    ],
    speaking: SPEAK,
  },
];
