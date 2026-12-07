/**
 * Days 1-20: about an hour a day. Each day teaches a few new kana (the kana block, always
 * shown in kana) and one everyday conversation (shown in the learner's display setting).
 *
 * The learner already knows the old course's units 1-5 in romaji: greetings and
 * introductions, は and です, か and じゃ ありません, の, これ / それ / あれ, and
 * あります / います. The conversations build on those and never re-teach them.
 * Notation and rules as in ./curriculum.ts. Original practice material, unreviewed.
 */
import { P, W, type KanaBlock, type NoteSource, type UnitSource } from "./curriculum";

const HEAD = ["", "a", "i", "u", "e", "o"];
const chart = (rows: string[][]): NoteSource["table"] => ({ head: HEAD, rows });
const kana = (notes: NoteSource[], cards: KanaBlock["cards"], questions: KanaBlock["questions"]): KanaBlock => ({ notes, cards, questions });
const SPEAK = (goal: string, opener: [string, string], prompts: string[]) => ({ goal, opener, prompts });

export const DAYS: UnitSource[] = [
  {
    kind: "kana", title: "The vowels · Thanks, sorry and goodbye",
    canDo: "Read the five vowels. Thank people, apologise, and say goodbye.",
    kana: kana([
      { heading: "Kana of the day: あ い う え お", body: [
        "Hiragana is the first Japanese script: every sound in the language can be written with it, one kana per beat. Today: the five vowels. Their sound never changes.",
        "あ is a as in father, い is i as in machine, う is u as in food with flat lips, え is e as in get, お is o as in go without the w."],
        table: chart([["", "あ", "い", "う", "え", "お"]]),
        trap: "あ and お both have a cross and a loop. お has an extra dash at the top right, like a little flag." },
      { heading: "How to learn kana so they stick", body: [
        "Tap each card and say the sound aloud. Then write each one five times on paper while saying it.",
        "Tomorrow, run today's Drill once more before you start the next day. Recalling a kana is what makes it stick; rereading the chart is not."] },
    ], [
      ["あ", "a, as in father"], ["い", "i, as in machine"], ["う", "u, as in food"], ["え", "e, as in get"], ["お", "o, as in go"],
      ["あい", "ai: love"], ["いえ", "ie: house"], ["うえ", "ue: up, above"], ["あおい", "aoi: blue"],
    ], [
      P("k1", "vocabulary", "Which kana is 'a'?", ["あ", "お", "え"], "あ is a. お has the extra dash at the top right."),
      P("k2", "vocabulary", "Which kana is 'u'?", ["う", "え", "い"], "う is u: a dash over a curve. え is e."),
      P("k3", "vocabulary", "How do you read this?", ["e", "u", "o"], "え is e.", { ja: "え", en: true }),
      P("k4", "vocabulary", "How do you read this?", ["o", "a", "e"], "お is o: look for the little flag.", { ja: "お", en: true }),
      P("k5", "reading", "What does this word mean?", ["house", "love", "blue"], "いえ, ie, is house. あい is love and あおい blue.", { ja: "いえ", en: true }),
      P("k6", "listening", "Listen. Which kana is it?", ["い", "う", "え"], "The sound was i.", { audio: "い" }),
    ]),
    notes: [
      { heading: "Polite by default", body: [
        "With people you don't know well, use the longer polite forms: ありがとう_ございます rather than just ありがとう. With friends and family the short forms are fine.",
        "Japanese thanks and apologises more often than English. すみません is the word you will hear most of all: it means excuse me, sorry, and thanks for the trouble.",
        "Japanese avoids saying you. Use the person's name with さん instead, as in the conversation below."] },
    ],
    vocabulary: [
      ["ありがとう_ございます", "thank you"], ["どうも", "thanks (short)"], ["どういたしまして", "you're welcome"], ["すみません", "excuse me; sorry"],
      ["ごめんなさい", "I'm sorry (to friends, family)"], ["だいじょうぶ_です", "it's okay; I'm fine"], ["あのう", "um (before asking something)"],
      ["しつれいします", "excuse me (as you enter or leave)"], ["さようなら", "goodbye"], ["また あした", "see you tomorrow"],
    ],
    grammar: [
      { title: "Thank you, from short to very polite", explanation: "どうも is a quick thanks. ありがとう_ございます is the everyday polite one, and どうも ありがとう_ございます is warmer still. Answer with どういたしまして, or just いいえ.",
        examples: [["どうも ありがとう_ございます。", "Thank you very much."], ["いいえ、 どういたしまして。", "Not at all, you're welcome."], ["どうも。", "Thanks."]] },
      { title: "すみません: excuse me, sorry, thanks", explanation: "Use すみません to get someone's attention, to say sorry for something small, and to thank someone who went to some trouble for you. ごめんなさい is a more personal sorry, for friends and family.",
        examples: [["あのう、 すみません。", "Um, excuse me."], ["あ、 すみません！", "Oh, sorry!"], ["ほんとう_に ごめんなさい。", "I'm really sorry."]] },
    ],
    dialogue: [
      ["A", "あのう、 すみません。 この かさ_は ^ヤマダ_さん_の_ですか。", "Um, excuse me. Is this umbrella yours, Ms Yamada?"],
      ["B", "あ、 はい！ どうも ありがとう_ございます。", "Oh, yes! Thank you very much."],
      ["A", "いいえ、 どういたしまして。", "Not at all, you're welcome."],
      ["B", "じゃあ、 しつれいします。 また あした。", "Well, I'll be going. See you tomorrow."],
      ["A", "さようなら。", "Goodbye."],
    ],
    questions: [
      P("q1", "vocabulary", "How do you say 'thank you very much'?", ["どうも ありがとう_ございます。", "どういたしまして。", "ごめんなさい。"], "どうも ありがとう_ございます is a warm, polite thank you. どういたしまして is the reply."),
      P("q2", "vocabulary", "Someone thanks you. What do you say?", ["どういたしまして。", "すみません。", "さようなら。"], "どういたしまして: you're welcome."),
      P("q3", "vocabulary", "You want to call a waiter over. What do you say?", ["すみません。", "ごめんなさい。", "しつれいします。"], "すみません gets someone's attention. ごめんなさい is only an apology."),
      P("q4", "vocabulary", "You're leaving the office for the day. What do you say?", ["しつれいします。", "どういたしまして。", "だいじょうぶ_です。"], "しつれいします is the polite way to leave, or enter, a room."),
      P("q5", "reading", "What does this mean?", ["See you tomorrow.", "Good night.", "You're welcome."], "また あした: see you tomorrow.", { ja: "また あした。", en: true }),
      P("q6", "listening", "Listen. What does the speaker mean?", ["It's okay.", "I'm sorry.", "Thank you."], "だいじょうぶ_です: it's okay, or I'm fine.", { audio: "だいじょうぶ_です。", en: true }),
    ],
    writing: [
      W("w1", "Write in Japanese: 'Thank you very much.'", ["どうも ありがとう_ございます。", "ありがとう_ございます。"]),
      W("w2", "Write in Japanese: 'Goodbye. See you tomorrow.'", ["さようなら。 また あした。"]),
    ],
    speaking: SPEAK("Thank someone, apologise and say goodbye.", ["あ、 すみません！ だいじょうぶ_ですか。", "Oh, sorry! Are you okay?"],
      ["Tell Haru you're fine.", "Thank Haru for something.", "Say goodbye and see you tomorrow."]),
  },
  {
    kind: "kana", title: "The k row · Ordering at a café",
    canDo: "Read the k row. Order drinks and food at a café.",
    kana: kana([
      { heading: "Kana of the day: か き く け こ", body: [
        "Put k in front of the five vowels and you get the k row: ka, ki, ku, ke, ko. The vowels sound exactly as they did yesterday.",
        "You can already read two words you know from speech: ここ (koko, here) and いいえ (iie, no)."],
        table: chart([["k", "か", "き", "く", "け", "こ"]]),
        trap: "い and こ are both two short strokes: い stands side by side, こ lies one above the other. き is like か's cousin with two crossbars." },
    ], [
      ["か", "ka"], ["き", "ki"], ["く", "ku"], ["け", "ke"], ["こ", "ko"],
      ["えき", "eki: station"], ["かお", "kao: face"], ["あき", "aki: autumn"], ["ここ", "koko: here"],
    ], [
      P("k1", "vocabulary", "Which kana is 'ki'?", ["き", "か", "け"], "き has two crossbars; か has one."),
      P("k2", "vocabulary", "Which kana is 'ko'?", ["こ", "い", "く"], "こ is two strokes one above the other. い stands side by side."),
      P("k3", "vocabulary", "How do you read this?", ["ku", "ko", "ke"], "く is ku, shaped like a beak.", { ja: "く", en: true }),
      P("k4", "vocabulary", "How do you read this?", ["ke", "ka", "ki"], "け is ke.", { ja: "け", en: true }),
      P("k5", "reading", "How do you read this word?", ["eki", "ike", "aki"], "え + き: eki, station.", { ja: "えき", en: true }),
      P("k6", "listening", "Listen. Which word is it?", ["かお", "あき", "こえ"], "ka-o: かお, face.", { audio: "かお" }),
    ]),
    notes: [
      { heading: "Ordering made easy", body: [
        "Name the thing, then add ください (please give me) or おねがいします (please). That's all you need to order anything: コーヒー_を ください.",
        "Staff greet you with いらっしゃいませ (welcome). You don't answer it; a nod is fine.",
        "To order by pointing, use the これ you already know: これ_を ください."] },
    ],
    vocabulary: [
      ["いらっしゃいませ", "welcome (said by staff)"], ["コーヒー", "coffee"], ["こうちゃ", "black tea"], ["おちゃ", "green tea"], ["ケーキ", "cake"],
      ["サンドイッチ", "sandwich"], ["ください", "please give me"], ["おねがいします", "please (asking for something)"], ["ホット", "hot (drink)"],
      ["アイス", "iced (drink)"], ["メニュー", "menu"], ["ひとつ", "one (thing)"], ["ふたつ", "two (things)"], ["どうぞ", "here you are; go ahead"],
    ],
    grammar: [
      { title: "～を ください: ..., please", explanation: "Put を after the thing you want, then ください. It works in any shop or café.",
        examples: [["コーヒー_を ください。", "A coffee, please."], ["この ケーキ_を ください。", "This cake, please."], ["メニュー_を ください。", "Can I have the menu, please?"]] },
      { title: "How many: ひとつ, ふたつ", explanation: "The number goes after を, just before ください. ひとつ is one thing and ふたつ two.",
        examples: [["コーヒー_を ふたつ ください。", "Two coffees, please."], ["アイス_コーヒー_を ひとつ おねがいします。", "One iced coffee, please."]] },
    ],
    dialogue: [
      ["A", "いらっしゃいませ。 メニュー_です、 どうぞ。", "Welcome. Here's the menu."],
      ["B", "ホット_コーヒー_を ひとつ ください。", "One hot coffee, please."],
      ["A", "はい。 ケーキ_は いかが_ですか。", "Sure. Would you like some cake?"],
      ["B", "じゃあ、 この ケーキ_を ひとつ おねがいします。", "Then one of these cakes, please."],
      ["A", "ありがとう_ございます。", "Thank you."],
    ],
    questions: [
      P("q1", "vocabulary", "How do you say 'please give me'?", ["ください", "いらっしゃいませ", "どうも"], "ください goes after what you want."),
      P("q2", "vocabulary", "What do café staff say when you come in?", ["いらっしゃいませ。", "どういたしまして。", "しつれいします。"], "いらっしゃいませ: welcome. You don't need to answer it."),
      P("q3", "grammar", "Choose: A coffee, please.", ["コーヒー_を ください。", "コーヒー_は ください。", "ください_を コーヒー。"], "The thing, then を, then ください."),
      P("q4", "grammar", "Choose: Two cakes, please.", ["ケーキ_を ふたつ ください。", "ふたつ_を ケーキ ください。", "ケーキ_を ひとつ ください。"], "The number goes after を, before ください. ふたつ is two."),
      P("q5", "reading", "What is this customer ordering?", ["One iced coffee", "Two iced coffees", "One hot coffee"], "アイス is iced, and ひとつ is one.", { ja: "アイス_コーヒー_を ひとつ おねがいします。", en: true }),
      P("q6", "listening", "Listen. What does the customer want?", ["Two black teas", "Two coffees", "One green tea"], "こうちゃ is black tea, and ふたつ is two.", { audio: "こうちゃ_を ふたつ ください。", en: true }),
    ],
    writing: [
      W("w1", "Write in Japanese: 'A coffee, please.'", ["コーヒー_を ください。", "コーヒー_を おねがいします。", "コーヒー_を ひとつ ください。", "コーヒー_を ひとつ おねがいします。"]),
      W("w2", "Write in Japanese: 'Can I have the menu, please?'", ["メニュー_を ください。", "メニュー_を おねがいします。"]),
    ],
    speaking: SPEAK("Order a drink and something to eat at a café.", ["いらっしゃいませ。 メニュー_です、 どうぞ。", "Welcome. Here's the menu."],
      ["Order a drink with ください.", "Say how many you want.", "Thank Haru."]),
  },
  {
    kind: "kana", title: "The s row · Numbers and prices",
    canDo: "Read the s row. Count to ten and ask how much things cost.",
    kana: kana([
      { heading: "Kana of the day: さ し す せ そ", body: ["The s row. One sound breaks the pattern: し is shi, never si."],
        table: chart([["s", "さ", "し", "す", "せ", "そ"]]),
        trap: "さ and き look alike: き has two crossbars, さ only one." },
    ], [
      ["さ", "sa"], ["し", "shi"], ["す", "su"], ["せ", "se"], ["そ", "so"],
      ["すし", "sushi"], ["いす", "isu: chair"], ["あさ", "asa: morning"], ["かさ", "kasa: umbrella"],
    ], [
      P("k1", "vocabulary", "Which kana is 'shi'?", ["し", "す", "そ"], "し is a single hook: shi."),
      P("k2", "vocabulary", "Which kana is 'se'?", ["せ", "さ", "そ"], "せ is se."),
      P("k3", "vocabulary", "How do you read this?", ["su", "so", "shi"], "す is su.", { ja: "す", en: true }),
      P("k4", "vocabulary", "How do you read this?", ["so", "se", "sa"], "そ is so.", { ja: "そ", en: true }),
      P("k5", "reading", "What does this word mean?", ["chair", "morning", "umbrella"], "いす, isu, is chair.", { ja: "いす", en: true }),
      P("k6", "listening", "Listen. Which word is it?", ["あさ", "かさ", "あし"], "a-sa: あさ, morning.", { audio: "あさ" }),
    ]),
    notes: [
      { heading: "Counting to ten, then hundreds", body: [
        "いち、 に、 さん、 よん、 ご、 ろく、 なな、 はち、 きゅう、 じゅう: one to ten.",
        "For prices, ひゃく is a hundred and せん a thousand: ひゃく えん is 100 yen and せん えん 1,000 yen. Three hundred is さんびゃく."],
        trap: "Four is よん and seven is なな when you count or say prices. Four also has the reading し, but it sounds like the word for death, so prices avoid it." },
    ],
    vocabulary: [
      ["いち", "one"], ["に", "two"], ["さん", "three"], ["よん", "four"], ["ご", "five"], ["ろく", "six"], ["なな", "seven"], ["はち", "eight"],
      ["きゅう", "nine"], ["じゅう", "ten"], ["ひゃく", "hundred"], ["せん", "thousand"], ["えん", "yen"], ["いくら", "how much"], ["ぜんぶ_で", "altogether"],
    ],
    grammar: [
      { title: "いくら_ですか: how much is it?", explanation: "Point and ask これ_は いくら_ですか. The answer is a number + えん.",
        examples: [["これ_は いくら_ですか。", "How much is this?"], ["ひゃく えん_です。", "It's 100 yen."], ["さんびゃく えん_です。", "It's 300 yen."]] },
      { title: "Building prices", explanation: "Say the hundreds, then the tens: にひゃく ごじゅう えん is 250 yen. ぜんぶ_で means altogether.",
        examples: [["にひゃく ごじゅう えん_です。", "It's 250 yen."], ["ぜんぶ_で せん えん_です。", "That's 1,000 yen altogether."]] },
    ],
    dialogue: [
      ["A", "すみません、 これ_は いくら_ですか。", "Excuse me, how much is this?"],
      ["B", "ごひゃく えん_です。", "It's 500 yen."],
      ["A", "じゃあ、 これ_を ふたつ ください。", "Then two of these, please."],
      ["B", "ぜんぶ_で せん えん_です。", "That's 1,000 yen altogether."],
      ["A", "はい、 せん えん_です。", "Here's 1,000 yen."],
      ["B", "ありがとう_ございます。", "Thank you."],
    ],
    questions: [
      P("q1", "vocabulary", "Which number is seven?", ["なな", "はち", "ろく"], "なな is seven. はち is eight and ろく six."),
      P("q2", "vocabulary", "Which number is nine?", ["きゅう", "じゅう", "ご"], "きゅう is nine. じゅう is ten and ご five."),
      P("q3", "vocabulary", "How do you ask 'how much is it?'", ["いくら_ですか。", "なん_ですか。", "どこ_ですか。"], "いくら asks a price. なん is what and どこ is where."),
      P("q4", "vocabulary", "How do you say three hundred?", ["さんびゃく", "さんひゃく", "さんぴゃく"], "Three hundred is さんびゃく: the ひゃく softens to びゃく."),
      P("q5", "reading", "How much is it?", ["250 yen", "2,500 yen", "205 yen"], "にひゃく is 200 and ごじゅう 50.", { ja: "にひゃく ごじゅう えん_です。", en: true }),
      P("q6", "listening", "Listen. How much is it?", ["500 yen", "5,000 yen", "50 yen"], "ごひゃく えん: 500 yen.", { audio: "ごひゃく えん_です。", en: true }),
    ],
    writing: [
      W("w1", "Write in Japanese: 'How much is this?'", ["これ_は いくら_ですか。"]),
      W("w2", "Write in Japanese: 'It's 500 yen.'", ["ごひゃく えん_です。"]),
    ],
    speaking: SPEAK("Ask prices and buy something.", ["いらっしゃいませ。 どうぞ。", "Welcome. Have a look."],
      ["Ask how much something is.", "Say how many you want.", "Ask for the total with ぜんぶ_で."]),
  },
  {
    kind: "kana", title: "The t row · How are you?",
    canDo: "Read the t row. Ask how someone is and say how you feel.",
    kana: kana([
      { heading: "Kana of the day: た ち つ て と", body: ["The t row has two sounds that break the pattern: ち is chi, and つ is tsu, like the end of cats."],
        table: chart([["t", "た", "ち", "つ", "て", "と"]]),
        trap: "さ and ち are near mirror images: さ opens to the left at the bottom, ち opens to the right." },
    ], [
      ["た", "ta"], ["ち", "chi"], ["つ", "tsu"], ["て", "te"], ["と", "to"],
      ["くつ", "kutsu: shoes"], ["した", "shita: under"], ["あした", "ashita: tomorrow"], ["ちかてつ", "chikatetsu: subway"],
    ], [
      P("k1", "vocabulary", "Which kana is 'chi'?", ["ち", "さ", "た"], "ち opens to the right; さ opens to the left."),
      P("k2", "vocabulary", "Which kana is 'tsu'?", ["つ", "し", "て"], "つ is one curved stroke: tsu."),
      P("k3", "vocabulary", "How do you read this?", ["te", "to", "ta"], "て is te.", { ja: "て", en: true }),
      P("k4", "vocabulary", "How do you read this?", ["to", "te", "so"], "と is to.", { ja: "と", en: true }),
      P("k5", "reading", "What does this word mean?", ["tomorrow", "under", "shoes"], "あした, ashita, is tomorrow.", { ja: "あした", en: true }),
      P("k6", "listening", "Listen. Which word is it?", ["くつ", "くち", "かつ"], "ku-tsu: くつ, shoes.", { audio: "くつ" }),
    ]),
    notes: [
      { heading: "Asking how someone is", body: [
        "おげんき_ですか means how are you, but it's for someone you haven't seen for a while. Between people who meet every day, it sounds odd.",
        "The usual answer is はい、 げんき_です, often with おかげさま_で (thanks for asking) in front. If you're not great, まあまあ_です means so-so."] },
    ],
    vocabulary: [
      ["ひさしぶり_です_ね", "long time no see"], ["おげんき_ですか", "how are you? (after a while)"], ["げんき_です", "I'm well"], ["おかげさま_で", "thanks for asking"],
      ["まあまあ_です", "so-so"], ["つかれました", "I'm tired"], ["ねむい_です", "I'm sleepy"], ["いそがしい_です", "I'm busy"], ["ちょっと", "a little, a bit"],
      ["そう_ですか", "oh, really? I see"], ["よかった_です_ね", "that's good, I'm glad"], ["たいへん_です_ね", "that sounds hard"],
    ],
    grammar: [
      { title: "Asking and answering", explanation: "Ask おげんき_ですか. Answer はい、 げんき_です, or more politely はい、 おかげさま_で. Then ask back with the person's name and は？",
        examples: [["おげんき_ですか。", "How are you?"], ["はい、 おかげさま_で げんき_です。", "I'm well, thanks."], ["^タナカ_さん_は？", "And you, Mr Tanaka?"]] },
      { title: "Saying how you feel", explanation: "つかれました, ねむい_です and いそがしい_です are complete sentences. React to someone else's news with たいへん_です_ね or よかった_です_ね.",
        examples: [["ちょっと ねむい_です。", "I'm a bit sleepy."], ["たいへん_です_ね。", "That sounds hard."], ["よかった_です_ね。", "I'm glad to hear it."]] },
    ],
    dialogue: [
      ["A", "あ、 ^タナカ_さん！ ひさしぶり_です_ね。", "Oh, Mr Tanaka! Long time no see."],
      ["B", "ひさしぶり_です。 おげんき_ですか。", "Long time no see. How are you?"],
      ["A", "はい、 おかげさま_で。 ^タナカ_さん_は？", "I'm well, thanks. And you?"],
      ["B", "まあまあ_です。 ちょっと いそがしい_です。", "So-so. I'm a bit busy."],
      ["A", "そう_ですか。 たいへん_です_ね。", "I see. That sounds hard."],
    ],
    questions: [
      P("q1", "vocabulary", "You meet a friend you haven't seen for months. What do you say first?", ["ひさしぶり_です_ね。", "はじめまして。", "しつれいします。"], "ひさしぶり: long time no see. はじめまして is only for a first meeting."),
      P("q2", "vocabulary", "How do you say 'I'm tired'?", ["つかれました。", "ねむい_です。", "いそがしい_です。"], "つかれました is I'm tired. ねむい is sleepy and いそがしい busy."),
      P("q3", "vocabulary", "What does まあまあ_です mean?", ["So-so.", "Very well.", "I'm sleepy."], "まあまあ is so-so.", { en: true }),
      P("q4", "grammar", "Someone says they're very busy. How do you react?", ["たいへん_です_ね。", "よかった_です_ね。", "げんき_です。"], "たいへん_です_ね: that sounds hard. よかった is for good news."),
      P("q5", "reading", "How is this person?", ["Well", "Tired", "Busy"], "げんき_です: I'm well.", { ja: "おかげさま_で げんき_です。", en: true }),
      P("q6", "listening", "Listen. How does the speaker feel?", ["A bit sleepy", "Very busy", "Well"], "ちょっと ねむい_です: I'm a bit sleepy.", { audio: "きょう_は ちょっと ねむい_です。", en: true }),
    ],
    writing: [
      W("w1", "Write in Japanese: 'How are you?'", ["おげんき_ですか。"]),
      W("w2", "Write in Japanese: 'I'm well, thanks.'", ["おかげさま_で げんき_です。", "はい、 おかげさま_で げんき_です。", "げんき_です。", "はい、 げんき_です。"]),
    ],
    speaking: SPEAK("Catch up with a friend you haven't seen for a while.", ["あ、 ひさしぶり_です_ね！ おげんき_ですか。", "Oh, long time no see! How are you?"],
      ["Say how you are.", "Ask Haru how they are.", "React with たいへん_です_ね or よかった_です_ね."]),
  },
  {
    kind: "kana", title: "The n row · Sorry, I don't understand",
    canDo: "Read the n row. Ask people to repeat, slow down, or say a word in Japanese.",
    kana: kana([
      { heading: "Kana of the day: な に ぬ ね の", body: ["The n row follows the pattern exactly: na, ni, nu, ne, no. You already know の as the particle that joins nouns; now you can read it."],
        table: chart([["n", "な", "に", "ぬ", "ね", "の"]]),
        trap: "ぬ and ね both end in a loop: ぬ starts with a short slanted stroke, ね with a straight vertical one." },
    ], [
      ["な", "na"], ["に", "ni"], ["ぬ", "nu"], ["ね", "ne"], ["の", "no"],
      ["いぬ", "inu: dog"], ["ねこ", "neko: cat"], ["なに", "nani: what"], ["おかね", "okane: money"],
    ], [
      P("k1", "vocabulary", "Which kana is 'no'?", ["の", "ぬ", "ね"], "の is a single swirl: no."),
      P("k2", "vocabulary", "Which kana is 'ni'?", ["に", "こ", "な"], "に is a vertical stroke with こ beside it."),
      P("k3", "vocabulary", "How do you read this?", ["ne", "nu", "no"], "ね is ne.", { ja: "ね", en: true }),
      P("k4", "vocabulary", "How do you read this?", ["na", "ni", "ta"], "な is na.", { ja: "な", en: true }),
      P("k5", "reading", "What does this word mean?", ["cat", "dog", "money"], "ねこ, neko, is cat.", { ja: "ねこ", en: true }),
      P("k6", "listening", "Listen. Which word is it?", ["いぬ", "いね", "きぬ"], "i-nu: いぬ, dog.", { audio: "いぬ" }),
    ]),
    notes: [
      { heading: "Keeping a conversation going", body: [
        "Every learner gets lost. These phrases let you stay in the conversation instead of going quiet.",
        "わかりません means I don't understand; わかりました means I understand, or got it. Ask for help with もう いちど (once more) or ゆっくり (slowly), plus おねがいします."],
        trap: "わかりました is also how you say OK, will do. It doesn't only mean you understood a word." },
    ],
    vocabulary: [
      ["わかりません", "I don't understand"], ["わかりました", "I understand; got it"], ["もう いちど", "once more"], ["ゆっくり", "slowly"],
      ["にほんご", "Japanese (language)"], ["えいご", "English"], ["すこし", "a little"], ["いみ", "meaning"], ["ちょっと まって ください", "wait a moment, please"],
      ["わかります", "I understand"],
    ],
    grammar: [
      { title: "もう いちど / ゆっくり おねがいします", explanation: "Add おねがいします to ask for something politely: もう いちど おねがいします (once more, please), ゆっくり おねがいします (slowly, please).",
        examples: [["すみません、 もう いちど おねがいします。", "Sorry, once more, please."], ["ゆっくり おねがいします。", "Slowly, please."], ["わかりました。 ありがとう_ございます。", "Got it. Thank you."]] },
      { title: "～は にほんご_で なん_ですか", explanation: "To ask the Japanese word for something, point and say これ_は にほんご_で なん_ですか. Here で means in, as in in Japanese.",
        examples: [["これ_は にほんご_で なん_ですか。", "What's this in Japanese?"], ["にほんご_は すこし わかります。", "I understand a little Japanese."], ["えいご_で おねがいします。", "In English, please."]] },
    ],
    dialogue: [
      ["A", "これ_は にほんご_で なん_ですか。", "What's this in Japanese?"],
      ["B", "とけい_です。", "It's a clock."],
      ["A", "すみません、 もう いちど おねがいします。", "Sorry, once more, please."],
      ["B", "とけい_です。 わかりましたか。", "A clock. Got it?"],
      ["A", "はい、 わかりました。 ありがとう_ございます。", "Yes, got it. Thank you."],
    ],
    questions: [
      P("q1", "vocabulary", "How do you say 'I don't understand'?", ["わかりません。", "わかりました。", "すみません。"], "わかりません: I don't understand. わかりました means got it."),
      P("q2", "vocabulary", "You didn't catch what someone said. What do you say?", ["もう いちど おねがいします。", "どういたしまして。", "また あした。"], "もう いちど: once more."),
      P("q3", "vocabulary", "What does ゆっくり mean?", ["slowly", "once more", "a little"], "ゆっくり is slowly.", { en: true }),
      P("q4", "grammar", "Choose: What's this in Japanese?", ["これ_は にほんご_で なん_ですか。", "これ_は にほんご_を なん_ですか。", "これ_で にほんご_は なん_ですか。"], "で means in: にほんご_で, in Japanese."),
      P("q5", "reading", "What is the speaker asking for?", ["English, please.", "Japanese, please.", "Slowly, please."], "えいご_で: in English.", { ja: "すみません、 えいご_で おねがいします。", en: true }),
      P("q6", "listening", "Listen. What does the speaker mean?", ["I understand a little Japanese.", "I don't understand Japanese.", "Please speak slowly."], "すこし わかります: I understand a little.", { audio: "にほんご_は すこし わかります。", en: true }),
    ],
    writing: [
      W("w1", "Write in Japanese: 'Once more, please.'", ["もう いちど おねがいします。"]),
      W("w2", "Write in Japanese: 'What's this in Japanese?'", ["これ_は にほんご_で なん_ですか。"]),
    ],
    speaking: SPEAK("Keep a conversation going when you don't understand.", ["こんにちは！ きょう_は いい てんき_です_ね。", "Hi! Nice weather today, isn't it?"],
      ["Ask Haru to say it once more.", "Ask Haru to speak slowly.", "Say you understand with わかりました."]),
  },
  {
    kind: "kana", title: "The h row · Leaving and coming home",
    canDo: "Read the h row. Use the everyday phrases for leaving, coming home and going to bed.",
    kana: kana([
      { heading: "Kana of the day: は ひ ふ へ ほ", body: [
        "ふ is fu, said with the lips barely touching, between f and h. The rest follow the pattern.",
        "は and へ have a second job as particles: the topic は is said wa, and へ meaning towards is said e. The kana stay the same; only the sound changes."],
        table: chart([["h", "は", "ひ", "ふ", "へ", "ほ"]]),
        trap: "は and ほ: ほ has a second crossbar on the right." },
    ], [
      ["は", "ha (wa as a particle)"], ["ひ", "hi"], ["ふ", "fu"], ["へ", "he (e as a particle)"], ["ほ", "ho"],
      ["ひと", "hito: person"], ["はな", "hana: flower; nose"], ["ふね", "fune: boat"], ["ほし", "hoshi: star"],
    ], [
      P("k1", "vocabulary", "Which kana is 'fu'?", ["ふ", "ひ", "へ"], "ふ is fu."),
      P("k2", "vocabulary", "Which kana is 'ho'?", ["ほ", "は", "け"], "ほ has two crossbars on the right; は has one."),
      P("k3", "vocabulary", "How do you read this?", ["hi", "he", "ho"], "ひ is hi.", { ja: "ひ", en: true }),
      P("k4", "vocabulary", "How do you read this kana in a word?", ["he", "hi", "ha"], "へ is he in a word. As a particle it is said e.", { ja: "へ", en: true }),
      P("k5", "reading", "How do you read this word?", ["hana", "hone", "hane"], "は + な: hana, flower or nose.", { ja: "はな", en: true }),
      P("k6", "listening", "Listen. Which word is it?", ["ひと", "ほし", "ふね"], "hi-to: ひと, person.", { audio: "ひと" }),
    ]),
    notes: [
      { heading: "Set phrases for the front door", body: [
        "Japanese homes have fixed phrases for leaving and coming back. They are said every single day, so they are worth learning early.",
        "Leaving: you say いってきます (I'm off) and the family answers いってらっしゃい (see you later). Coming back: ただいま (I'm home), and they answer おかえりなさい (welcome back)."] },
    ],
    vocabulary: [
      ["いってきます", "I'm off (leaving home)"], ["いってらっしゃい", "see you later (to someone leaving)"], ["ただいま", "I'm home"], ["おかえりなさい", "welcome back"],
      ["おはよう", "morning! (casual)"], ["こんばんは", "good evening"], ["おやすみなさい", "good night"], ["き_を つけて", "take care"], ["じゃあ_ね", "see you (casual)"],
      ["つかれましたか", "are you tired?"],
    ],
    grammar: [
      { title: "Leaving and coming back", explanation: "Each phrase has a fixed answer. いってきます gets いってらっしゃい, and ただいま gets おかえりなさい.",
        examples: [["いってきます！", "I'm off!"], ["いってらっしゃい。 き_を つけて。", "See you later. Take care."], ["ただいま。", "I'm home."], ["おかえりなさい。", "Welcome back."]] },
      { title: "Greetings by time of day", explanation: "おはよう_ございます in the morning, こんにちは in the day, こんばんは in the evening, and おやすみなさい before bed. With family and friends, おはよう and おやすみ are enough.",
        examples: [["こんばんは。", "Good evening."], ["おやすみなさい。 また あした。", "Good night. See you tomorrow."], ["おはよう！", "Morning!"]] },
    ],
    dialogue: [
      ["A", "いってきます！", "I'm off!"],
      ["B", "いってらっしゃい。 き_を つけて_ね。", "See you later. Take care."],
      ["A", "ただいま。", "I'm home."],
      ["B", "おかえりなさい。 つかれましたか。", "Welcome back. Are you tired?"],
      ["A", "はい、 ちょっと。 おやすみなさい。", "Yes, a bit. Good night."],
      ["B", "おやすみなさい。", "Good night."],
    ],
    questions: [
      P("q1", "vocabulary", "You're leaving home in the morning. What do you say?", ["いってきます。", "いってらっしゃい。", "ただいま。"], "いってきます: I'm off. The family answers いってらっしゃい."),
      P("q2", "vocabulary", "Your sister comes home and says ただいま. What do you answer?", ["おかえりなさい。", "いってきます。", "おやすみなさい。"], "ただいま gets おかえりなさい, welcome back."),
      P("q3", "vocabulary", "You meet a neighbour at 8 p.m. What do you say?", ["こんばんは。", "こんにちは。", "おはよう_ございます。"], "In the evening it's こんばんは."),
      P("q4", "vocabulary", "What does き_を つけて mean?", ["Take care.", "Welcome back.", "Good night."], "き_を つけて: take care.", { en: true }),
      P("q5", "reading", "When would you hear this?", ["When you leave home", "When you come home", "When you go to bed"], "いってらっしゃい is said to someone leaving.", { ja: "いってらっしゃい。", en: true }),
      P("q6", "listening", "Listen. When is the speaker saying this?", ["Before going to bed", "In the morning", "When coming home"], "おやすみなさい: good night.", { audio: "おやすみなさい。", en: true }),
    ],
    writing: [
      W("w1", "Write in Japanese: 'I'm home.'", ["ただいま。"]),
      W("w2", "Write in Japanese: 'Good night. See you tomorrow.'", ["おやすみなさい。 また あした。"]),
    ],
    speaking: SPEAK("Use the front-door phrases and greetings.", ["おかえりなさい！ きょう_は つかれましたか。", "Welcome back! Are you tired today?"],
      ["Answer how you feel.", "Say good night.", "Say what you'll say tomorrow morning as you leave."]),
  },
  {
    kind: "kana", title: "The m row · At the table",
    canDo: "Read the m row. Use the mealtime phrases and say how food tastes.",
    kana: kana([
      { heading: "Kana of the day: ま み む め も", body: ["The m row follows the pattern: ma, mi, mu, me, mo."],
        table: chart([["m", "ま", "み", "む", "め", "も"]]),
        trap: "ぬ and め: ぬ ends in a loop, め doesn't. ま has a loop at the bottom; も is a hook with two crossbars." },
    ], [
      ["ま", "ma"], ["み", "mi"], ["む", "mu"], ["め", "me"], ["も", "mo"],
      ["みせ", "mise: shop"], ["まち", "machi: town"], ["さむい", "samui: cold"], ["あたま", "atama: head"],
    ], [
      P("k1", "vocabulary", "Which kana is 'me'?", ["め", "ぬ", "ね"], "め has no loop at the end; ぬ and ね do."),
      P("k2", "vocabulary", "Which kana is 'mo'?", ["も", "ま", "し"], "も is a hook with two crossbars."),
      P("k3", "vocabulary", "How do you read this?", ["mu", "mo", "ma"], "む is mu.", { ja: "む", en: true }),
      P("k4", "vocabulary", "How do you read this?", ["mi", "me", "mu"], "み is mi.", { ja: "み", en: true }),
      P("k5", "reading", "What does this word mean?", ["shop", "town", "head"], "みせ, mise, is shop.", { ja: "みせ", en: true }),
      P("k6", "listening", "Listen. Which word is it?", ["さむい", "あまい", "あつい"], "sa-mu-i: さむい, cold.", { audio: "さむい" }),
    ]),
    notes: [
      { heading: "Before and after eating", body: [
        "Before eating, everyone says いただきます: a thank-you for the food. After eating, ごちそうさま_でした: thank you for the meal. Many people say them even when eating alone.",
        "おいしい means tasty. Say it often: it's the easiest compliment in Japanese."] },
    ],
    vocabulary: [
      ["いただきます", "said before eating"], ["ごちそうさま_でした", "said after eating"], ["おいしい", "tasty"], ["おなか_が すきました", "I'm hungry"],
      ["のど_が かわきました", "I'm thirsty"], ["おなか_が いっぱい_です", "I'm full"], ["もっと", "more"], ["あまい", "sweet"], ["からい", "spicy"],
      ["とても", "very"], ["どう_ですか", "how is it?"], ["ごはん", "a meal; cooked rice"],
    ],
    grammar: [
      { title: "いただきます and ごちそうさま", explanation: "Say いただきます before the first bite. When you finish, say ごちそうさま_でした. With family, ごちそうさま is enough.",
        examples: [["いただきます。", "Let's eat. (thanks for the food)"], ["ごちそうさま_でした。", "Thank you for the meal."], ["ごちそうさま。", "Thanks for the meal. (casual)"]] },
      { title: "Saying how it tastes", explanation: "Put the adjective before です: おいしい_です, あまい_です, からい_です. Add ね to share the feeling: おいしい_です_ね.",
        examples: [["これ、 おいしい_です_ね！", "This is tasty, isn't it!"], ["ちょっと からい_です。", "It's a bit spicy."], ["おなか_が いっぱい_です。", "I'm full."]] },
    ],
    dialogue: [
      ["A", "ごはん_です_よ。 どうぞ。", "Food's ready. Help yourself."],
      ["B", "いただきます。", "Let's eat."],
      ["A", "どう_ですか。", "How is it?"],
      ["B", "とても おいしい_です！", "It's really tasty!"],
      ["A", "もっと どうぞ。", "Have some more."],
      ["B", "いいえ、 おなか_が いっぱい_です。 ごちそうさま_でした。", "No thanks, I'm full. Thank you for the meal."],
    ],
    questions: [
      P("q1", "vocabulary", "What do you say before you start eating?", ["いただきます。", "ごちそうさま_でした。", "おやすみなさい。"], "いただきます comes before the meal, ごちそうさま after."),
      P("q2", "vocabulary", "You've finished dinner at a friend's home. What do you say?", ["ごちそうさま_でした。", "いただきます。", "いってきます。"], "ごちそうさま_でした: thank you for the meal."),
      P("q3", "vocabulary", "How do you say 'I'm hungry'?", ["おなか_が すきました。", "おなか_が いっぱい_です。", "のど_が かわきました。"], "おなか_が すきました: I'm hungry. いっぱい is full; のど_が かわきました is thirsty."),
      P("q4", "grammar", "Choose: It's a bit spicy.", ["ちょっと からい_です。", "ちょっと からい_ですか。", "ちょっと あまい_です。"], "からい is spicy; adding か makes a question."),
      P("q5", "reading", "What does the speaker mean?", ["Have some more.", "That was tasty.", "I'm full."], "もっと is more, and どうぞ invites you to take it.", { ja: "もっと どうぞ。", en: true }),
      P("q6", "listening", "Listen. How is the food?", ["Very sweet", "Very spicy", "Not tasty"], "とても あまい: very sweet.", { audio: "とても あまい_です_ね。", en: true }),
    ],
    writing: [
      W("w1", "Write in Japanese: 'It's very tasty.'", ["とても おいしい_です。"]),
      W("w2", "Write in Japanese: 'Thank you for the meal.' (after eating)", ["ごちそうさま_でした。"]),
    ],
    speaking: SPEAK("Eat a meal with Haru and talk about the food.", ["ごはん_です_よ。 どうぞ！", "Food's ready. Help yourself!"],
      ["Say the phrase before eating.", "Say how the food tastes.", "Say you're full and thank Haru for the meal."]),
  },
  {
    kind: "kana", title: "The y and w rows and n · Asking the way",
    canDo: "Read や ゆ よ, わ, を and ん. Ask where places are and follow simple directions.",
    kana: kana([
      { heading: "Kana of the day: や ゆ よ, わ を ん", body: [
        "や, ゆ and よ have only three sounds: ya, yu, yo. わ is wa.",
        "を is only ever the particle after an object, and is said o. ん is the only kana with no vowel: a soft n."],
        table: chart([["y", "や", "", "ゆ", "", "よ"], ["w", "わ", "", "", "", "を"], ["n", "ん", "", "", "", ""]]),
        trap: "を and お are both said o. お starts words; を is only ever the particle." },
    ], [
      ["や", "ya"], ["ゆ", "yu"], ["よ", "yo"], ["わ", "wa"], ["を", "o (the particle)"], ["ん", "n"],
      ["やま", "yama: mountain"], ["ゆき", "yuki: snow"], ["ほん", "hon: book"], ["てんき", "tenki: weather"],
    ], [
      P("k1", "vocabulary", "Which kana is 'yu'?", ["ゆ", "よ", "や"], "ゆ is yu."),
      P("k2", "vocabulary", "Which kana is 'n'?", ["ん", "そ", "の"], "ん is n: the only kana with no vowel."),
      P("k3", "vocabulary", "How do you read this?", ["wa", "ne", "nu"], "わ is wa.", { ja: "わ", en: true }),
      P("k4", "vocabulary", "How do you read this?", ["yo", "yu", "ya"], "よ is yo.", { ja: "よ", en: true }),
      P("k5", "reading", "What does this word mean?", ["weather", "snow", "mountain"], "てんき, tenki, is weather.", { ja: "てんき", en: true }),
      P("k6", "listening", "Listen. Which word is it?", ["やま", "ゆき", "よむ"], "ya-ma: やま, mountain.", { audio: "やま" }),
    ]),
    notes: [
      { heading: "Finding your way", body: [
        "You already know ～は どこ_ですか. Today adds the answers: みぎ (right), ひだり (left), まっすぐ (straight on), and near and far.",
        "Directions usually come as polite requests ending in ください: まっすぐ いって ください (go straight on). You'll learn how that verb form is made later; for now, learn it as a phrase."] },
    ],
    vocabulary: [
      ["トイレ", "toilet"], ["えき", "station"], ["みぎ", "right"], ["ひだり", "left"], ["まっすぐ", "straight on"], ["かど", "corner"],
      ["ちかい", "near"], ["とおい", "far"], ["こちら", "this way"], ["まっすぐ いって ください", "please go straight on"], ["みぎ_に まがって ください", "please turn right"],
    ],
    grammar: [
      { title: "Asking: ～は どこ_ですか", explanation: "Start with すみません, then the place + は どこ_ですか. Ask ちかい_ですか to check it's near.",
        examples: [["すみません、 トイレ_は どこ_ですか。", "Excuse me, where's the toilet?"], ["えき_は ちかい_ですか。", "Is the station near?"], ["あそこ_です。", "It's over there."]] },
      { title: "Understanding the answer", explanation: "Listen for みぎ, ひだり and まっすぐ. ～に まがって ください means please turn towards.",
        examples: [["まっすぐ いって ください。", "Go straight on."], ["あの かど_を みぎ_に まがって ください。", "Turn right at that corner."], ["ひだり_に あります。", "It's on the left."]] },
    ],
    dialogue: [
      ["A", "すみません、 えき_は どこ_ですか。", "Excuse me, where's the station?"],
      ["B", "えき_です_か。 まっすぐ いって ください。", "The station? Go straight on."],
      ["A", "まっすぐ_です_ね。", "Straight on, right?"],
      ["B", "はい。 あの かど_を ひだり_に まがって ください。", "Yes. Then turn left at that corner."],
      ["A", "とおい_ですか。", "Is it far?"],
      ["B", "いいえ、 ちかい_です_よ。", "No, it's close."],
    ],
    questions: [
      P("q1", "vocabulary", "Which word means right (the direction)?", ["みぎ", "ひだり", "まっすぐ"], "みぎ is right, ひだり left, まっすぐ straight on."),
      P("q2", "vocabulary", "How do you ask where the toilet is?", ["トイレ_は どこ_ですか。", "トイレ_は いくら_ですか。", "トイレ_を ください。"], "どこ asks where."),
      P("q3", "vocabulary", "What does とおい mean?", ["far", "near", "straight on"], "とおい is far; ちかい is near.", { en: true }),
      P("q4", "grammar", "Choose: Please turn left.", ["ひだり_に まがって ください。", "みぎ_に まがって ください。", "まっすぐ いって ください。"], "ひだり is left; まがって ください is please turn."),
      P("q5", "reading", "Where is the toilet?", ["On the left", "On the right", "Straight ahead"], "ひだり_に あります: it's on the left.", { ja: "トイレ_は ひだり_に あります。", en: true }),
      P("q6", "listening", "Listen. Which way should you go?", ["Straight on, then right", "Straight on, then left", "Right, then straight on"], "まっすぐ, then みぎ.", { audio: "まっすぐ いって、 みぎ_に まがって ください。", en: true }),
    ],
    writing: [
      W("w1", "Write in Japanese: 'Excuse me, where is the station?'", ["すみません、 えき_は どこ_ですか。"]),
      W("w2", "Write in Japanese: 'Is it far?'", ["とおい_ですか。"]),
    ],
    speaking: SPEAK("Ask the way to the station and check you understood.", ["こんにちは。 どう しましたか。", "Hello. Can I help you?"],
      ["Ask where the station is.", "Ask if it's far.", "Repeat the direction back to check, then thank Haru."]),
  },
  {
    kind: "kana", title: "The r row · Trains and buses",
    canDo: "Read the r row, the last of the basic hiragana. Ask where a train goes and how much the fare is.",
    kana: kana([
      { heading: "Kana of the day: ら り る れ ろ", body: [
        "The r sound sits between l and r: a quick tap of the tongue behind the top teeth.",
        "With today's row you have learned all 46 basic hiragana. The next days add small marks and small kana to them."],
        table: chart([["r", "ら", "り", "る", "れ", "ろ"]]),
        trap: "る has a loop at the bottom; ろ doesn't. ね, れ and わ share a left side: ね ends in a loop, れ kicks out, わ curves in." },
    ], [
      ["ら", "ra"], ["り", "ri"], ["る", "ru"], ["れ", "re"], ["ろ", "ro"],
      ["くるま", "kuruma: car"], ["はる", "haru: spring"], ["そら", "sora: sky"], ["いろ", "iro: colour"],
    ], [
      P("k1", "vocabulary", "Which kana is 'ru'?", ["る", "ろ", "ら"], "る has a loop at the bottom; ろ doesn't."),
      P("k2", "vocabulary", "Which kana is 're'?", ["れ", "ね", "わ"], "れ kicks out at the end."),
      P("k3", "vocabulary", "How do you read this?", ["ri", "i", "ru"], "り is ri: its right stroke is longer than in い.", { ja: "り", en: true }),
      P("k4", "vocabulary", "How do you read this?", ["ro", "ru", "ra"], "ろ is ro.", { ja: "ろ", en: true }),
      P("k5", "reading", "What does this word mean?", ["car", "spring", "sky"], "くるま, kuruma, is car.", { ja: "くるま", en: true }),
      P("k6", "listening", "Listen. Which word is it?", ["そら", "それ", "これ"], "so-ra: そら, sky.", { audio: "そら" }),
    ]),
    notes: [
      { heading: "Getting around", body: [
        "Ask where a train or bus goes with ～に いきますか (does it go to ...?). Ask the fare with ～まで いくら_ですか (how much to ...?).",
        "On trains you'll hear つぎ_は ... (next is ...) before each station."] },
    ],
    vocabulary: [
      ["でんしゃ", "train"], ["バス", "bus"], ["きっぷ", "ticket"], ["のりば", "platform; bus stop"], ["つぎ", "next"], ["まで", "as far as, to"],
      ["いきます", "go"], ["いきません", "doesn't go"], ["のります", "get on"], ["おります", "get off"], ["なんばん", "what number"],
    ],
    grammar: [
      { title: "Does this go to ...?", explanation: "Name the place and add に いきますか.",
        examples: [["この でんしゃ_は ^シブヤ_に いきますか。", "Does this train go to Shibuya?"], ["^ウエノ_まで いくら_ですか。", "How much is it to Ueno?"], ["つぎ_は ^ウエノ_です。", "Next is Ueno."]] },
      { title: "Getting on and off", explanation: "のります is get on and おります get off. Trains and buses take に: でんしゃ_に のります.",
        examples: [["バス_に のります。", "I get on the bus."], ["つぎ_で おります。", "I get off at the next stop."]] },
    ],
    dialogue: [
      ["A", "すみません、 この バス_は ^シブヤ_に いきますか。", "Excuse me, does this bus go to Shibuya?"],
      ["B", "いいえ、 いきません。 さんばん_の のりば_です。", "No, it doesn't. It's stop number three."],
      ["A", "さんばん_です_ね。 ありがとう_ございます。", "Number three. Thank you."],
      ["B", "^シブヤ_まで にひゃく えん_です_よ。", "It's 200 yen to Shibuya, by the way."],
    ],
    questions: [
      P("q1", "vocabulary", "Which word is ticket?", ["きっぷ", "でんしゃ", "のりば"], "きっぷ is a ticket. でんしゃ is a train and のりば a platform or stop."),
      P("q2", "vocabulary", "What does おります mean?", ["get off", "get on", "go"], "おります is get off; のります is get on.", { en: true }),
      P("q3", "grammar", "Choose: Does this train go to Ueno?", ["この でんしゃ_は ^ウエノ_に いきますか。", "この でんしゃ_は ^ウエノ_を いきますか。", "この でんしゃ_は ^ウエノ_に いきます。"], "The place takes に, and か makes it a question."),
      P("q4", "grammar", "Choose: How much is it to Shibuya?", ["^シブヤ_まで いくら_ですか。", "^シブヤ_まで なん_ですか。", "^シブヤ_は どこ_ですか。"], "まで is as far as, and いくら asks the price."),
      P("q5", "reading", "What does the announcement say?", ["The next stop is Shibuya.", "This train doesn't stop at Shibuya.", "Change here for Shibuya."], "つぎ_は: next is.", { ja: "つぎ_は ^シブヤ_です。", en: true }),
      P("q6", "listening", "Listen. Which stop does the bus leave from?", ["Number five", "Number nine", "Number two"], "ごばん: number five.", { audio: "ごばん_の のりば_です。", en: true }),
    ],
    writing: [
      W("w1", "Write in Japanese: 'Does this bus go to Shibuya?'", ["この バス_は ^シブヤ_に いきますか。"]),
      W("w2", "Write in Japanese: 'Next is Ueno.'", ["つぎ_は ^ウエノ_です。"]),
    ],
    speaking: SPEAK("Buy a ticket and check which train to take.", ["こんにちは。 どちら_まで_ですか。", "Hello. Where to?"],
      ["Say where you want to go with まで.", "Ask how much it is.", "Ask which platform with なんばん."]),
  },
  {
    kind: "kana", title: "The g and z sounds · At a restaurant",
    canDo: "Read the g and z sounds. Get a table, order and ask for the bill.",
    kana: kana([
      { heading: "Kana of the day: the g and z rows", body: [
        "No new shapes today, just one rule. Two small strokes at the top right make a sound voiced: か becomes が (ga) and さ becomes ざ (za).",
        "じ is ji and ず is zu."],
        table: chart([["g", "が", "ぎ", "ぐ", "げ", "ご"], ["z", "ざ", "じ", "ず", "ぜ", "ぞ"]]),
        trap: "Check the top right of every kana. The marks are small but they change the word: かき is a persimmon, かぎ is a key." },
    ], [
      ["が", "ga"], ["ぎ", "gi"], ["ぐ", "gu"], ["げ", "ge"], ["ご", "go"], ["ざ", "za"], ["じ", "ji"], ["ず", "zu"], ["ぜ", "ze"], ["ぞ", "zo"],
      ["かぎ", "kagi: key"], ["かぜ", "kaze: wind; a cold"], ["みず", "mizu: water"], ["かぞく", "kazoku: family"],
    ], [
      P("k1", "vocabulary", "Which kana is 'ga'?", ["が", "か", "ざ"], "が is か with the two small strokes."),
      P("k2", "vocabulary", "Which kana is 'ji'?", ["じ", "し", "ず"], "じ is し with the two small strokes."),
      P("k3", "vocabulary", "How do you read this?", ["gu", "ku", "zu"], "ぐ is gu.", { ja: "ぐ", en: true }),
      P("k4", "vocabulary", "How do you read this?", ["ze", "se", "ge"], "ぜ is ze.", { ja: "ぜ", en: true }),
      P("k5", "reading", "How do you read this word?", ["kagi", "kaki", "gaki"], "か + ぎ: kagi, key. Without the marks, かき is a persimmon.", { ja: "かぎ", en: true }),
      P("k6", "listening", "Listen. Which word is it?", ["みず", "みす", "みぞ"], "mi-zu: みず, water.", { audio: "みず" }),
    ]),
    notes: [
      { heading: "Restaurant phrases", body: [
        "Staff will ask なんめいさま_ですか (how many people?). Answer with the number of people: ひとり_です (one), ふたり_です (two).",
        "To ask for the bill, say おかいけい_を おねがいします. In most restaurants you then pay at the register on the way out, not at the table."] },
    ],
    vocabulary: [
      ["なんめいさま_ですか", "how many people? (staff)"], ["ひとり", "one person"], ["ふたり", "two people"], ["さんにん", "three people"], ["こちら_へ どうぞ", "this way, please"],
      ["おすすめ", "recommendation"], ["これ_に します", "I'll have this"], ["おかいけい", "the bill"], ["カード", "card"], ["げんきん", "cash"], ["カレー", "curry"],
    ],
    grammar: [
      { title: "Counting people", explanation: "One and two people are irregular: ひとり and ふたり. From three on, add にん: さんにん, よにん.",
        examples: [["ふたり_です。", "Two people."], ["さんにん_です。", "Three of us."], ["ひとり_です。", "Just me."]] },
      { title: "Ordering: ～に します", explanation: "Ask おすすめ_は なん_ですか (what do you recommend?), then decide with ～に します: これ_に します, I'll have this.",
        examples: [["おすすめ_は なん_ですか。", "What do you recommend?"], ["じゃあ、 これ_に します。", "Then I'll have this."], ["おかいけい_を おねがいします。", "The bill, please."]] },
    ],
    dialogue: [
      ["A", "いらっしゃいませ。 なんめいさま_ですか。", "Welcome. How many people?"],
      ["B", "ふたり_です。", "Two."],
      ["A", "こちら_へ どうぞ。", "This way, please."],
      ["B", "すみません、 おすすめ_は なん_ですか。", "Excuse me, what do you recommend?"],
      ["A", "この カレー_です。", "This curry."],
      ["B", "じゃあ、 それ_を ふたつ おねがいします。", "Then two of those, please."],
    ],
    questions: [
      P("q1", "vocabulary", "How do you say 'two people'?", ["ふたり", "ふたつ", "ににん"], "ふたり is two people; ふたつ is two things."),
      P("q2", "vocabulary", "What do the staff mean by なんめいさま_ですか?", ["How many people?", "What would you like?", "Cash or card?"], "なんめいさま asks how many people.", { en: true }),
      P("q3", "vocabulary", "How do you ask for the bill?", ["おかいけい_を おねがいします。", "おすすめ_は なん_ですか。", "いただきます。"], "おかいけい is the bill."),
      P("q4", "grammar", "Choose: I'll have this.", ["これ_に します。", "これ_を します。", "これ_に ください。"], "Deciding what to order is ～に します."),
      P("q5", "reading", "What is the customer asking?", ["Can I pay by card?", "Can I see the menu?", "Is there a table for one?"], "カード_で いいですか: is card okay?", { ja: "カード_で いいですか。", en: true }),
      P("q6", "listening", "Listen. How many people are in the group?", ["Three", "Two", "One"], "さんにん: three people.", { audio: "さんにん_です。", en: true }),
    ],
    writing: [
      W("w1", "Write in Japanese: 'Two people.'", ["ふたり_です。"]),
      W("w2", "Write in Japanese: 'The bill, please.'", ["おかいけい_を おねがいします。"]),
    ],
    speaking: SPEAK("Get a table, order and ask for the bill.", ["いらっしゃいませ！ なんめいさま_ですか。", "Welcome! How many people?"],
      ["Say how many people.", "Ask what Haru recommends, then order with ～に します.", "Ask for the bill."]),
  },
  {
    kind: "kana", title: "The d, b and p sounds · Likes and dislikes",
    canDo: "Read the d, b and p sounds. Say what you like and don't like.",
    kana: kana([
      { heading: "Kana of the day: the d, b and p rows", body: [
        "The same two strokes make だ (da) from た and ば (ba) from は. A small circle instead makes ぱ (pa).",
        "ぢ and づ exist but are rare: they sound like じ and ず."],
        table: chart([["d", "だ", "ぢ", "づ", "で", "ど"], ["b", "ば", "び", "ぶ", "べ", "ぼ"], ["p", "ぱ", "ぴ", "ぷ", "ぺ", "ぽ"]]),
        trap: "ば and ぱ differ only in the mark: two strokes for b, a circle for p." },
    ], [
      ["だ", "da"], ["で", "de"], ["ど", "do"], ["ば", "ba"], ["び", "bi"], ["ぶ", "bu"], ["べ", "be"], ["ぼ", "bo"], ["ぱ", "pa"], ["ぴ", "pi"], ["ぷ", "pu"], ["ぽ", "po"],
      ["でんわ", "denwa: telephone"], ["ともだち", "tomodachi: friend"], ["かばん", "kaban: bag"], ["さんぽ", "sanpo: a walk"],
    ], [
      P("k1", "vocabulary", "Which kana is 'pa'?", ["ぱ", "ば", "は"], "The small circle makes p: ぱ."),
      P("k2", "vocabulary", "Which kana is 'de'?", ["で", "て", "ど"], "で is て with the two small strokes."),
      P("k3", "vocabulary", "How do you read this?", ["bu", "pu", "fu"], "ぶ is bu: two strokes, not a circle.", { ja: "ぶ", en: true }),
      P("k4", "vocabulary", "How do you read this?", ["bo", "po", "ho"], "ぼ is bo.", { ja: "ぼ", en: true }),
      P("k5", "reading", "What does this word mean?", ["telephone", "friend", "bag"], "でんわ, denwa, is telephone.", { ja: "でんわ", en: true }),
      P("k6", "listening", "Listen. Which word is it?", ["かばん", "かぱん", "かはん"], "ka-ba-n: かばん, bag.", { audio: "かばん" }),
    ]),
    notes: [
      { heading: "Talking about what you like", body: [
        "すき is like and きらい is dislike. Both take が, not を: ねこ_が すき_です (I like cats).",
        "きらい is strong. To soften it, say あまり すき_じゃ ありません (I don't really like it), using the じゃ ありません you already know."] },
    ],
    vocabulary: [
      ["すき", "like"], ["だいすき", "love, really like"], ["きらい", "dislike"], ["あまり", "not very (with a negative)"], ["おんがく", "music"],
      ["えいが", "film"], ["スポーツ", "sports"], ["りょうり", "cooking; food"], ["どんな", "what kind of"], ["わたし_も", "me too"],
    ],
    grammar: [
      { title: "～が すき_です", explanation: "The thing you like takes が: おんがく_が すき_です. Ask with ～が すき_ですか.",
        examples: [["ねこ_が だいすき_です。", "I love cats."], ["スポーツ_が すき_ですか。", "Do you like sports?"], ["わたし_も すき_です。", "I like it too."]] },
      { title: "Not really: あまり ... じゃ ありません", explanation: "あまり goes with a negative ending to mean not very: あまり すき_じゃ ありません.",
        examples: [["からい りょうり_は あまり すき_じゃ ありません。", "I don't really like spicy food."], ["どんな おんがく_が すき_ですか。", "What kind of music do you like?"]] },
    ],
    dialogue: [
      ["A", "^ヤマダ_さん_は どんな えいが_が すき_ですか。", "What kind of films do you like, Ms Yamada?"],
      ["B", "アクション_が だいすき_です。", "I love action films."],
      ["A", "そう_ですか。 わたし_も すき_です。", "Really? I like them too."],
      ["B", "スポーツ_は すき_ですか。", "Do you like sports?"],
      ["A", "うーん、 あまり すき_じゃ ありません。", "Hmm, not really."],
    ],
    questions: [
      P("q1", "vocabulary", "Which word means dislike?", ["きらい", "すき", "だいすき"], "きらい is dislike; だいすき is love."),
      P("q2", "vocabulary", "What does わたし_も mean?", ["me too", "I love it", "not really"], "も means too: わたし_も, me too.", { en: true }),
      P("q3", "grammar", "Choose: I like music.", ["おんがく_が すき_です。", "おんがく_を すき_です。", "おんがく_に すき_です。"], "すき takes が."),
      P("q4", "grammar", "Choose: I don't really like sports.", ["スポーツ_は あまり すき_じゃ ありません。", "スポーツ_は あまり すき_です。", "スポーツ_は とても すき_じゃ ありません。"], "あまり goes with a negative ending."),
      P("q5", "reading", "What does this person love?", ["Cooking", "Films", "Sports"], "りょうり is cooking.", { ja: "りょうり_が だいすき_です。", en: true }),
      P("q6", "listening", "Listen. How does the speaker feel about cats?", ["Doesn't really like them", "Loves them", "Likes them a lot"], "あまり すき_じゃ ありません: not really.", { audio: "ねこ_は あまり すき_じゃ ありません。", en: true }),
    ],
    writing: [
      W("w1", "Write in Japanese: 'I love music.'", ["おんがく_が だいすき_です。"]),
      W("w2", "Write in Japanese: 'What kind of films do you like?'", ["どんな えいが_が すき_ですか。"]),
    ],
    speaking: SPEAK("Talk about what you like and don't like.", ["わたし_は おんがく_が だいすき_です。 どんな おんがく_が すき_ですか。", "I love music. What kind of music do you like?"],
      ["Say what you like with が すき_です.", "Say something you don't really like with あまり.", "Ask Haru what they like."]),
  },
  {
    kind: "kana", title: "Small ya, yu and yo · Telling the time",
    canDo: "Read the sounds made with a small ya, yu or yo. Ask the time and agree when to meet.",
    kana: kana([
      { heading: "Kana of the day: small ゃ ゅ ょ", body: [
        "A small や, ゆ or よ glues onto an i-sound kana and makes one beat: き + ゃ is kya. Size matters: きゃ is one beat, きや is two.",
        "Three combinations change their sound: しゃ is sha, ちゃ is cha and じゃ is ja."],
        table: { head: ["", "ya", "yu", "yo"], rows: [
          ["k", "きゃ", "きゅ", "きょ"], ["s", "しゃ", "しゅ", "しょ"], ["ch", "ちゃ", "ちゅ", "ちょ"], ["n", "にゃ", "にゅ", "にょ"], ["h", "ひゃ", "ひゅ", "ひょ"], ["m", "みゃ", "みゅ", "みょ"],
          ["r", "りゃ", "りゅ", "りょ"], ["g", "ぎゃ", "ぎゅ", "ぎょ"], ["j", "じゃ", "じゅ", "じょ"], ["b", "びゃ", "びゅ", "びょ"], ["p", "ぴゃ", "ぴゅ", "ぴょ"]] },
        trap: "びょういん is hospital, but びよういん, with a big よ, is a hair salon. Count the beats." },
    ], [
      ["きゃ", "kya"], ["しゃ", "sha"], ["ちゃ", "cha"], ["しゅ", "shu"], ["きょ", "kyo"], ["りょ", "ryo"],
      ["きょう", "kyou: today"], ["おちゃ", "ocha: green tea"], ["でんしゃ", "densha: train"], ["びょういん", "byouin: hospital"],
    ], [
      P("k1", "vocabulary", "Which is 'sha'?", ["しゃ", "しや", "ちゃ"], "しゃ: a small ゃ after し. しや, with a big や, is two beats."),
      P("k2", "vocabulary", "Which is 'kyo'?", ["きょ", "きよ", "きゅ"], "きょ: a small ょ after き."),
      P("k3", "vocabulary", "How do you read this?", ["cha", "chiya", "sha"], "ちゃ is cha: one beat.", { ja: "ちゃ", en: true }),
      P("k4", "vocabulary", "How do you read this?", ["ryu", "riyu", "ryo"], "りゅ is ryu.", { ja: "りゅ", en: true }),
      P("k5", "reading", "How do you read this word?", ["kyou", "kiyou", "kyuu"], "き + ょ + う: kyou, today.", { ja: "きょう", en: true }),
      P("k6", "listening", "Listen. Which word is it?", ["びょういん", "びよういん", "びょうき"], "byo-u-i-n: びょういん, hospital.", { audio: "びょういん" }),
    ]),
    notes: [
      { heading: "What time is it?", body: [
        "Hours are a number + じ: いちじ, にじ, さんじ. Three are irregular: よじ (four), しちじ (seven) and くじ (nine).",
        "Half past is はん: さんじ はん is 3:30. ごぜん (a.m.) and ごご (p.m.) go before the time."],
        trap: "Four o'clock is よじ, never よんじ. It's the most common learner mistake." },
    ],
    vocabulary: [
      ["いま", "now"], ["なんじ", "what time"], ["いちじ", "one o'clock"], ["よじ", "four o'clock"], ["しちじ", "seven o'clock"], ["くじ", "nine o'clock"],
      ["はん", "half past"], ["ごぜん", "a.m."], ["ごご", "p.m."], ["ちょうど", "exactly"], ["あいましょう", "let's meet"],
    ],
    grammar: [
      { title: "いま なんじ_ですか", explanation: "Ask the time with いま なんじ_ですか. Answer with the hour + です.",
        examples: [["いま なんじ_ですか。", "What time is it now?"], ["ごご にじ はん_です。", "It's 2:30 p.m."], ["ちょうど くじ_です。", "It's nine o'clock exactly."]] },
      { title: "At a time: ～に", explanation: "A clock time with に says when something happens: しちじ_に. Make plans with ～に あいましょう, let's meet at.",
        examples: [["ろくじ_に あいましょう。", "Let's meet at six."], ["なんじ_に あいましょう_か。", "What time shall we meet?"]] },
    ],
    dialogue: [
      ["A", "いま なんじ_ですか。", "What time is it now?"],
      ["B", "さんじ はん_です。", "It's half past three."],
      ["A", "あした、 なんじ_に あいましょう_か。", "What time shall we meet tomorrow?"],
      ["B", "ごご しちじ_は どう_ですか。", "How about 7 p.m.?"],
      ["A", "しちじ_です_ね。 わかりました。", "Seven, then. Got it."],
      ["B", "じゃあ、 しちじ_に えき_で。", "So, seven o'clock at the station."],
    ],
    questions: [
      P("q1", "vocabulary", "How do you say four o'clock?", ["よじ", "よんじ", "しじ"], "Four o'clock is irregular: よじ."),
      P("q2", "vocabulary", "How do you say nine o'clock?", ["くじ", "きゅうじ", "ここのじ"], "Nine o'clock is くじ."),
      P("q3", "vocabulary", "What does はん mean in さんじ はん?", ["half past", "exactly", "p.m."], "はん is half past: 3:30.", { en: true }),
      P("q4", "grammar", "Choose: Let's meet at six.", ["ろくじ_に あいましょう。", "ろくじ_で あいましょう。", "ろくじ_を あいましょう。"], "A clock time takes に."),
      P("q5", "reading", "What time is it?", ["7:30 a.m.", "7:30 p.m.", "4:30 a.m."], "ごぜん is a.m., しちじ is seven, はん is half past.", { ja: "ごぜん しちじ はん_です。", en: true }),
      P("q6", "listening", "Listen. What time is it?", ["9 p.m.", "9 a.m.", "5 p.m."], "ごご くじ: 9 p.m.", { audio: "ごご くじ_です。", en: true }),
    ],
    writing: [
      W("w1", "Write in Japanese: 'What time is it now?'", ["いま なんじ_ですか。"]),
      W("w2", "Write in Japanese: 'It's 4:30.'", ["よじ はん_です。"]),
    ],
    speaking: SPEAK("Ask the time and agree a time to meet.", ["あした あいましょう！ なんじ_が いいですか。", "Let's meet tomorrow! What time is good?"],
      ["Suggest a time with に.", "Check the time with ～です_ね.", "Agree, and say see you tomorrow."]),
  },
  {
    kind: "kana", title: "The small pause and long vowels · Making plans",
    canDo: "Read small つ, long vowels and the particles. Invite someone out and accept or decline politely.",
    kana: kana([
      { heading: "Kana of the day: small つ and long vowels", body: [
        "A small つ is a one-beat pause before the next consonant: きって is ki-t-te, three beats. In romaji the next consonant doubles.",
        "A long vowel is written with an extra vowel: おかあさん, おにいさん. A long o is usually written with う, and a long e with い: がっこう, せんせい."],
        table: { head: ["short", "long"], rows: [["おばさん, aunt", "おばあさん, grandmother"], ["きて, come", "きって, stamp"], ["ここ, here", "こうこう, high school"]] },
        trap: "Length changes the word: おばさん is aunt, おばあさん is grandmother." },
      { heading: "Particles in hiragana", body: ["As particles, は is said wa, へ is said e and を is said o. With these rules you can read whole sentences. Read each example, then play it to check."],
        examples: [["わたし_は がくせい_です。", "I'm a student."], ["がっこう_へ いきます。", "I go to school."], ["みず_を ください。", "Water, please."]] },
    ], [
      ["きって", "kitte: stamp"], ["がっこう", "gakkou: school"], ["ちょっと", "chotto: a little"], ["おかあさん", "okaasan: mother"], ["せんせい", "sensei: teacher"], ["おおきい", "ookii: big"],
    ], [
      P("k1", "vocabulary", "Which is 'kitte' (stamp)?", ["きって", "きて", "きつて"], "The small tsu is the pause: きって. A big つ would be another beat."),
      P("k2", "vocabulary", "Which is 'okaasan' (mother)?", ["おかあさん", "おかさん", "おがあさん"], "The long a is written with an extra あ."),
      P("k3", "reading", "How do you read this word?", ["gakkou", "gakou", "kakkou"], "が, a small tsu, then こう: gakkou, school.", { ja: "がっこう", en: true }),
      P("k4", "reading", "How is は read in this sentence?", ["wa", "ha", "ba"], "As a particle, は is said wa.", { ja: "わたし_は がくせい_です。", en: true }),
      P("k5", "reading", "How do you read this word?", ["sensei", "sense", "senshi"], "せ + ん + せ + い: sensei, teacher.", { ja: "せんせい", en: true }),
      P("k6", "listening", "Listen. Which word is it?", ["ちょっと", "ちょうど", "きっと"], "cho-t-to: ちょっと, a little.", { audio: "ちょっと" }),
    ]),
    notes: [
      { heading: "Inviting someone", body: [
        "To invite someone, take a ～ます verb and change the ending to ませんか: いきます becomes いきませんか, won't you go? It's softer than a direct question.",
        "Say yes with いいですね (sounds good). Say no gently with ちょっと and a pause: Japanese rarely says a flat no. ざんねん_です means that's a shame."] },
    ],
    vocabulary: [
      ["いっしょ_に", "together"], ["いきませんか", "shall we go?"], ["みませんか", "shall we watch?"], ["いいですね", "sounds good"], ["ざんねん_です", "that's a shame"],
      ["こんど", "next time"], ["しゅうまつ", "the weekend"], ["ひま", "free (time)"], ["えいが", "film"], ["こうえん", "park"], ["たのしみ_です", "I'm looking forward to it"],
    ],
    grammar: [
      { title: "Inviting: ～ませんか", explanation: "いっしょ_に ... ませんか invites someone to do something together.",
        examples: [["いっしょ_に えいが_を みませんか。", "Would you like to see a film together?"], ["しゅうまつ、 こうえん_に いきませんか。", "Shall we go to the park this weekend?"], ["いいですね！", "Sounds good!"]] },
      { title: "Saying no politely", explanation: "Start with すみません or ざんねん_です, add ちょっと, and stop. Offer また こんど (next time) to keep it friendly.",
        examples: [["すみません、 しゅうまつ_は ちょっと。", "Sorry, this weekend is a bit difficult."], ["ざんねん_です。 また こんど。", "That's a shame. Next time, then."]] },
    ],
    dialogue: [
      ["A", "^タナカ_さん、 しゅうまつ_は ひま_ですか。", "Mr Tanaka, are you free this weekend?"],
      ["B", "どようび_は ひま_です_よ。", "I'm free on Saturday."],
      ["A", "いっしょ_に えいが_を みませんか。", "Would you like to see a film together?"],
      ["B", "いいですね！ なんじ_に あいましょう_か。", "Sounds good! What time shall we meet?"],
      ["A", "じゃあ、 にじ_に えき_で。", "Then two o'clock at the station."],
      ["B", "わかりました。 たのしみ_です！", "Got it. I'm looking forward to it!"],
    ],
    questions: [
      P("q1", "vocabulary", "What does いいですね mean when someone invites you?", ["Sounds good.", "That's a shame.", "Next time."], "いいですね: sounds good.", { en: true }),
      P("q2", "vocabulary", "Which word means together?", ["いっしょ_に", "こんど", "しゅうまつ"], "いっしょ_に is together. こんど is next time and しゅうまつ the weekend."),
      P("q3", "grammar", "Choose: Shall we go to the park?", ["こうえん_に いきませんか。", "こうえん_に いきません。", "こうえん_を いきませんか。"], "～ませんか invites; without か it means I won't go."),
      P("q4", "grammar", "A friend invites you out, but you're busy. What's the gentle answer?", ["すみません、 ちょっと。", "いいですね！", "いきません。"], "ちょっと and a pause is a polite no. いきません is blunt."),
      P("q5", "reading", "What is the speaker suggesting?", ["Seeing a film this weekend", "Going to the park today", "Meeting at the station tomorrow"], "しゅうまつ is the weekend, and えいが_を みませんか invites you to a film.", { ja: "しゅうまつ、 いっしょ_に えいが_を みませんか。", en: true }),
      P("q6", "listening", "Listen. Does the speaker accept?", ["No, maybe next time", "Yes, gladly", "Yes, at two o'clock"], "ざんねん_です: that's a shame. また こんど: next time.", { audio: "ざんねん_です。 また こんど。", en: true }),
    ],
    writing: [
      W("w1", "Write in Japanese: 'Would you like to see a film together?'", ["いっしょ_に えいが_を みませんか。"]),
      W("w2", "Write in Japanese: 'Sounds good!'", ["いいですね！"]),
    ],
    speaking: SPEAK("Invite Haru somewhere and agree a time.", ["しゅうまつ_は ひま_ですか。", "Are you free this weekend?"],
      ["Invite Haru with ～ませんか.", "Agree on a time with ～に.", "Say you're looking forward to it."]),
  },
  {
    kind: "kana", title: "Katakana a to ko · Weather small talk",
    canDo: "Read the first ten katakana. Make small talk about the weather.",
    kana: kana([
      { heading: "Kana of the day: ア イ ウ エ オ, カ キ ク ケ コ", body: [
        "Katakana spell the same sounds as hiragana with sharper strokes. They are used for words from other languages, for names and for emphasis.",
        "You already know every sound, so the katakana days add shapes only. Many look like a piece of their hiragana twin: カ and か, キ and き.",
        "A long dash in a katakana word, as in ケーキ, makes the vowel before it long: ke-e-ki, cake."],
        table: chart([["", "ア", "イ", "ウ", "エ", "オ"], ["k", "カ", "キ", "ク", "ケ", "コ"]]),
        trap: "ク and ケ look alike: ケ has an extra stroke going right. And キ, like き, has two crossbars." },
    ], [
      ["ア", "a"], ["イ", "i"], ["ウ", "u"], ["エ", "e"], ["オ", "o"], ["カ", "ka"], ["キ", "ki"], ["ク", "ku"], ["ケ", "ke"], ["コ", "ko"],
      ["ケーキ", "keeki: cake"], ["ココア", "kokoa: cocoa"],
    ], [
      P("k1", "vocabulary", "Which katakana is 'ka'?", ["カ", "ク", "ケ"], "カ looks like its hiragana twin か."),
      P("k2", "vocabulary", "Which katakana is 'a'?", ["ア", "オ", "イ"], "ア is a."),
      P("k3", "vocabulary", "How do you read this?", ["u", "ku", "o"], "ウ is u: like う, with a roof.", { ja: "ウ", en: true }),
      P("k4", "vocabulary", "How do you read this?", ["ko", "ka", "ku"], "コ is ko: like こ, joined at the side.", { ja: "コ", en: true }),
      P("k5", "reading", "What does this word mean?", ["cake", "cocoa", "kiwi"], "ケーキ, keeki, is cake.", { ja: "ケーキ", en: true }),
      P("k6", "listening", "Listen. Which katakana is it?", ["キ", "ケ", "カ"], "The sound was ki.", { audio: "キ" }),
    ]),
    notes: [
      { heading: "The weather opens every conversation", body: [
        "Japanese small talk often starts with the weather, with ね at the end to invite agreement: あつい_です_ね (hot, isn't it?). The answer is just そう_です_ね (it is, isn't it).",
        "あつい is hot and さむい cold; あたたかい is warm and すずしい cool."] },
    ],
    vocabulary: [
      ["てんき", "weather"], ["いい てんき", "nice weather"], ["あつい", "hot"], ["さむい", "cold"], ["あたたかい", "warm"], ["すずしい", "cool"],
      ["あめ", "rain"], ["ゆき", "snow"], ["そう_です_ね", "it is, isn't it; I agree"], ["きょう", "today"], ["あした", "tomorrow"],
    ],
    grammar: [
      { title: "Inviting agreement with ね", explanation: "End with ね when you expect the other person to agree: さむい_です_ね. Agree with そう_です_ね.",
        examples: [["きょう_は あつい_です_ね。", "It's hot today, isn't it?"], ["そう_です_ね。", "It is, isn't it."], ["いい てんき_です_ね。", "Nice weather, isn't it?"]] },
      { title: "Rain and snow: ～です", explanation: "For rain and snow, use the noun with です: あめ_です, it's raining. Talk about tomorrow the same way: あした_は あめ_です.",
        examples: [["あした_は あめ_です。", "It'll rain tomorrow."], ["きょう_は ゆき_です_ね。", "It's snowing today, isn't it?"]] },
    ],
    dialogue: [
      ["A", "おはよう_ございます。 きょう_は さむい_です_ね。", "Good morning. It's cold today, isn't it?"],
      ["B", "そう_です_ね。 あした_は ゆき_です_よ。", "It is. It'll snow tomorrow, you know."],
      ["A", "え、 ほんとう_ですか。", "Oh, really?"],
      ["B", "はい。 あたたかい ココア_を のみましょう。", "Yes. Let's have a warm cocoa."],
    ],
    questions: [
      P("q1", "vocabulary", "Which word means hot (weather)?", ["あつい", "さむい", "すずしい"], "あつい is hot, さむい cold, すずしい cool."),
      P("q2", "vocabulary", "What does すずしい mean?", ["cool", "warm", "cold"], "すずしい is pleasantly cool.", { en: true }),
      P("q3", "grammar", "Someone says いい てんき_です_ね. How do you agree?", ["そう_です_ね。", "ざんねん_です。", "どういたしまして。"], "そう_です_ね: it is, isn't it."),
      P("q4", "grammar", "Choose: It's raining today, isn't it?", ["きょう_は あめ_です_ね。", "きょう_は あめ_ですか。", "きょう_を あめ_です_ね。"], "ね invites agreement; か would make it a plain question."),
      P("q5", "reading", "What's the weather tomorrow?", ["Snow", "Rain", "Sunny"], "ゆき is snow.", { ja: "あした_は ゆき_です。", en: true }),
      P("q6", "listening", "Listen. What is the speaker saying about today?", ["It's warm.", "It's cold.", "It's raining."], "あたたかい is warm.", { audio: "きょう_は あたたかい_です_ね。", en: true }),
    ],
    writing: [
      W("w1", "Write in Japanese: 'It's cold today, isn't it?'", ["きょう_は さむい_です_ね。", "さむい_です_ね。"]),
      W("w2", "Write in Japanese: 'It is, isn't it.' (agreeing)", ["そう_です_ね。"]),
    ],
    speaking: SPEAK("Make small talk about the weather.", ["おはよう_ございます！ きょう_は あつい_です_ね。", "Good morning! It's hot today, isn't it?"],
      ["Agree with そう_です_ね.", "Say what the weather is like tomorrow.", "Say whether you like hot weather, with すき or きらい."]),
  },
  {
    kind: "kana", title: "Katakana sa to to · Shopping for clothes",
    canDo: "Read ten more katakana. Ask for a size or colour, try something on and buy it.",
    kana: kana([
      { heading: "Kana of the day: サ シ ス セ ソ, タ チ ツ テ ト", body: ["Ten more shapes for sounds you know. One pair causes most of the mistakes: シ and ツ."],
        table: chart([["s", "サ", "シ", "ス", "セ", "ソ"], ["t", "タ", "チ", "ツ", "テ", "ト"]]),
        trap: "シ is shi and ツ is tsu. In シ the short strokes sit on the left and the long one rises from the bottom; in ツ the short strokes sit on top and the long one falls from the top right." },
    ], [
      ["サ", "sa"], ["シ", "shi"], ["ス", "su"], ["セ", "se"], ["ソ", "so"], ["タ", "ta"], ["チ", "chi"], ["ツ", "tsu"], ["テ", "te"], ["ト", "to"],
      ["テスト", "tesuto: test"], ["アイス", "aisu: ice cream"], ["タクシー", "takushii: taxi"], ["セーター", "seetaa: sweater"],
    ], [
      P("k1", "vocabulary", "Which katakana is 'shi'?", ["シ", "ツ", "ソ"], "シ: short strokes on the left, the long one rising."),
      P("k2", "vocabulary", "Which katakana is 'tsu'?", ["ツ", "シ", "ソ"], "ツ: short strokes on top, the long one falling."),
      P("k3", "vocabulary", "How do you read this?", ["se", "sa", "ta"], "セ is se, like せ.", { ja: "セ", en: true }),
      P("k4", "vocabulary", "How do you read this?", ["chi", "te", "sa"], "チ is chi.", { ja: "チ", en: true }),
      P("k5", "reading", "What does this word mean?", ["taxi", "test", "sweater"], "タクシー, takushii, is taxi.", { ja: "タクシー", en: true }),
      P("k6", "listening", "Listen. Which word is it?", ["テスト", "テキスト", "タスク"], "te-su-to: テスト, test.", { audio: "テスト" }),
    ]),
    notes: [
      { heading: "In a clothes shop", body: [
        "Shop staff say いらっしゃいませ and usually leave you alone after that. To ask for help, start with すみません.",
        "Ask if they have something with ～は ありますか, using the あります you already know. When you've decided, say これ_に します."] },
    ],
    vocabulary: [
      ["シャツ", "shirt"], ["セーター", "sweater"], ["おおきい", "big"], ["ちいさい", "small"], ["サイズ", "size"], ["いろ", "colour"],
      ["くろ", "black"], ["しろ", "white"], ["あか", "red"], ["もっと", "more"], ["しちゃく_しても いいですか", "may I try it on?"], ["ございます", "we have (polite)"],
    ],
    grammar: [
      { title: "～は ありますか: do you have ...?", explanation: "Name what you want with は, then ありますか. Add a colour or size before it.",
        examples: [["もっと おおきい サイズ_は ありますか。", "Do you have a bigger size?"], ["くろ_は ありますか。", "Do you have it in black?"], ["しちゃく_しても いいですか。", "May I try it on?"]] },
      { title: "Deciding: ちょっと ... and これ_に します", explanation: "ちょっと おおきい_です (it's a bit big) explains why it's not right. これ_に します means I'll take this one.",
        examples: [["ちょっと ちいさい_です。", "It's a bit small."], ["じゃあ、 これ_に します。", "Then I'll take this one."]] },
    ],
    dialogue: [
      ["A", "すみません、 この セーター_の くろ_は ありますか。", "Excuse me, do you have this sweater in black?"],
      ["B", "はい、 ございます。 どうぞ。", "Yes, we do. Here you are."],
      ["A", "しちゃく_しても いいですか。", "May I try it on?"],
      ["B", "はい、 こちら_へ どうぞ。", "Yes, this way, please."],
      ["A", "ちょっと おおきい_です。 もっと ちいさい サイズ_は ありますか。", "It's a bit big. Do you have a smaller size?"],
      ["B", "はい、 こちら_です。", "Yes, here it is."],
    ],
    questions: [
      P("q1", "vocabulary", "Which word means colour?", ["いろ", "サイズ", "しろ"], "いろ is colour. しろ is white."),
      P("q2", "vocabulary", "How do you ask 'May I try it on?'", ["しちゃく_しても いいですか。", "これ_に します。", "サイズ_は ありますか。"], "しちゃく is trying on."),
      P("q3", "grammar", "Choose: Do you have a bigger size?", ["もっと おおきい サイズ_は ありますか。", "もっと おおきい サイズ_を ありますか。", "もっと ちいさい サイズ_は ありますか。"], "おおきい is big, and ありますか takes は here."),
      P("q4", "grammar", "You've decided to buy the shirt. What do you say?", ["これ_に します。", "これ_は ありますか。", "ちょっと おおきい_です。"], "これ_に します: I'll take this one."),
      P("q5", "reading", "What's the problem?", ["It's a bit small.", "It's a bit big.", "It's the wrong colour."], "ちいさい is small.", { ja: "ちょっと ちいさい_です。", en: true }),
      P("q6", "listening", "Listen. What colour does the customer want?", ["White", "Black", "Red"], "しろ is white.", { audio: "しろ_は ありますか。", en: true }),
    ],
    writing: [
      W("w1", "Write in Japanese: 'Do you have it in black?'", ["くろ_は ありますか。"]),
      W("w2", "Write in Japanese: 'I'll take this one.'", ["これ_に します。", "これ_を ください。"]),
    ],
    speaking: SPEAK("Find the right size and colour, then buy it.", ["いらっしゃいませ。 なに_か おさがし_ですか。", "Welcome. Are you looking for something?"],
      ["Ask if they have a colour with ありますか.", "Say it's a bit big or small.", "Decide with これ_に します."]),
  },
  {
    kind: "kana", title: "Katakana na to ho · At the convenience store",
    canDo: "Read ten more katakana. Answer the questions a convenience store clerk asks.",
    kana: kana([
      { heading: "Kana of the day: ナ ニ ヌ ネ ノ, ハ ヒ フ ヘ ホ", body: ["Ten more. ニ and ヘ look almost exactly like the hiragana に (its right half) and へ."],
        table: chart([["n", "ナ", "ニ", "ヌ", "ネ", "ノ"], ["h", "ハ", "ヒ", "フ", "ヘ", "ホ"]]),
        trap: "ヌ and ス look alike: ヌ has an extra short stroke across its tail. ノ is a single slanted stroke: no." },
    ], [
      ["ナ", "na"], ["ニ", "ni"], ["ヌ", "nu"], ["ネ", "ne"], ["ノ", "no"], ["ハ", "ha"], ["ヒ", "hi"], ["フ", "fu"], ["ヘ", "he"], ["ホ", "ho"],
      ["コーヒー", "koohii: coffee"], ["ノート", "nooto: notebook"], ["ネクタイ", "nekutai: tie"], ["ナイフ", "naifu: knife"],
    ], [
      P("k1", "vocabulary", "Which katakana is 'ne'?", ["ネ", "ヌ", "ホ"], "ネ is ne."),
      P("k2", "vocabulary", "Which katakana is 'fu'?", ["フ", "ヒ", "ヘ"], "フ is one stroke across and down: fu."),
      P("k3", "vocabulary", "How do you read this?", ["no", "nu", "ha"], "ノ is no: a single slanted stroke.", { ja: "ノ", en: true }),
      P("k4", "vocabulary", "How do you read this?", ["ho", "ne", "ha"], "ホ is ho.", { ja: "ホ", en: true }),
      P("k5", "reading", "What does this word mean?", ["tie", "knife", "notebook"], "ネクタイ, nekutai, is a tie.", { ja: "ネクタイ", en: true }),
      P("k6", "listening", "Listen. Which word is it?", ["コーヒー", "コーナー", "ココア"], "ko-o-hi-i: コーヒー, coffee.", { audio: "コーヒー" }),
    ]),
    notes: [
      { heading: "The convenience store script", body: [
        "Convenience stores ask the same few questions every time. Learn them once and you can shop at any of them.",
        "The answers are short: はい、 おねがいします (yes, please) or いいえ、 けっこう_です (no, thank you)."] },
    ],
    vocabulary: [
      ["コンビニ", "convenience store"], ["ふくろ", "bag (from a shop)"], ["いりますか", "do you need ...?"], ["あたためますか", "shall I heat it up?"],
      ["けっこう_です", "no, thank you"], ["レシート", "receipt"], ["おはし", "chopsticks"], ["ポイントカード", "points card"], ["おべんとう", "boxed lunch"],
      ["ありません", "I don't have one"],
    ],
    grammar: [
      { title: "～は いりますか: do you need ...?", explanation: "Staff ask ふくろ_は いりますか (do you need a bag?). Answer はい、 おねがいします, or いいえ、 けっこう_です.",
        examples: [["ふくろ_は いりますか。", "Do you need a bag?"], ["はい、 おねがいします。", "Yes, please."], ["いいえ、 けっこう_です。", "No, thank you."]] },
      { title: "あたためますか: shall I heat it up?", explanation: "When you buy a boxed lunch, staff offer to warm it with あたためますか.",
        examples: [["おべんとう_は あたためますか。", "Shall I heat up your boxed lunch?"], ["おはし_も おねがいします。", "Chopsticks too, please."]] },
    ],
    dialogue: [
      ["A", "いらっしゃいませ。 ポイントカード_は ありますか。", "Hello. Do you have a points card?"],
      ["B", "いいえ、 ありません。", "No, I don't."],
      ["A", "おべんとう_は あたためますか。", "Shall I heat up the lunch?"],
      ["B", "はい、 おねがいします。", "Yes, please."],
      ["A", "ふくろ_は いりますか。", "Do you need a bag?"],
      ["B", "いいえ、 けっこう_です。", "No, thank you."],
    ],
    questions: [
      P("q1", "vocabulary", "What does けっこう_です mean at a shop counter?", ["No, thank you.", "Yes, please.", "Heat it up, please."], "けっこう_です politely turns something down.", { en: true }),
      P("q2", "vocabulary", "Which word is a shop bag?", ["ふくろ", "おはし", "レシート"], "ふくろ is a bag. おはし are chopsticks."),
      P("q3", "vocabulary", "The clerk says あたためますか. What are they offering?", ["To heat up your food", "To give you a bag", "To give you a receipt"], "あたためます is heat up.", { en: true }),
      P("q4", "grammar", "The clerk asks if you need a bag, and you do. What do you answer?", ["はい、 おねがいします。", "いいえ、 けっこう_です。", "どういたしまして。"], "はい、 おねがいします: yes, please."),
      P("q5", "reading", "What is the clerk asking?", ["Do you need a receipt?", "Do you have a points card?", "Do you need chopsticks?"], "レシート is a receipt.", { ja: "レシート_は いりますか。", en: true }),
      P("q6", "listening", "Listen. What does the clerk ask about?", ["Chopsticks", "A bag", "A receipt"], "おはし are chopsticks.", { audio: "おはし_は いりますか。", en: true }),
    ],
    writing: [
      W("w1", "Write in Japanese: 'No, thank you.' (turning down a bag)", ["いいえ、 けっこう_です。", "けっこう_です。", "だいじょうぶ_です。", "いいえ、 だいじょうぶ_です。"]),
      W("w2", "Write in Japanese: 'Chopsticks too, please.'", ["おはし_も おねがいします。", "おはし_も ください。"]),
    ],
    speaking: SPEAK("Pay at a convenience store and answer the clerk's questions.", ["いらっしゃいませ。 ふくろ_は いりますか。", "Hello. Do you need a bag?"],
      ["Answer about the bag.", "Ask for chopsticks.", "Ask how much it is altogether."]),
  },
  {
    kind: "kana", title: "Katakana ma to yo · Feeling ill",
    canDo: "Read eight more katakana. Say you feel ill and what hurts.",
    kana: kana([
      { heading: "Kana of the day: マ ミ ム メ モ, ヤ ユ ヨ", body: ["Eight more shapes. ミ is three short strokes, and ヨ is a box missing its left side."],
        table: chart([["m", "マ", "ミ", "ム", "メ", "モ"], ["y", "ヤ", "", "ユ", "", "ヨ"]]),
        trap: "マ and ア are close: ア has a short stroke hanging down through the middle, マ ends in a little hook. ユ and コ: ユ's bottom stroke runs past the side." },
    ], [
      ["マ", "ma"], ["ミ", "mi"], ["ム", "mu"], ["メ", "me"], ["モ", "mo"], ["ヤ", "ya"], ["ユ", "yu"], ["ヨ", "yo"],
      ["メモ", "memo: a note"], ["ハム", "hamu: ham"], ["マスク", "masuku: face mask"], ["ミニ", "mini: small"],
    ], [
      P("k1", "vocabulary", "Which katakana is 'mi'?", ["ミ", "シ", "ツ"], "ミ is three short strokes, one under another."),
      P("k2", "vocabulary", "Which katakana is 'yo'?", ["ヨ", "ユ", "コ"], "ヨ is a box missing its left side."),
      P("k3", "vocabulary", "How do you read this?", ["me", "nu", "mu"], "メ is me.", { ja: "メ", en: true }),
      P("k4", "vocabulary", "How do you read this?", ["mo", "me", "ma"], "モ is mo, like も.", { ja: "モ", en: true }),
      P("k5", "reading", "How do you read this word?", ["masuku", "masuko", "mesuku"], "マ + ス + ク: masuku, a face mask.", { ja: "マスク", en: true }),
      P("k6", "listening", "Listen. Which word is it?", ["ハム", "ハモ", "ホム"], "ha-mu: ハム, ham.", { audio: "ハム" }),
    ]),
    notes: [
      { heading: "Saying what hurts", body: [
        "Name the place and add が いたい_です: あたま_が いたい_です, I have a headache. おなか is stomach and のど throat.",
        "かぜ_を ひきました means I've caught a cold. ねつ_が あります means I have a fever, with the あります you know."],
        trap: "Use いたい for pain. わるい means bad: ぐあい_が わるい_です is I feel unwell." },
    ],
    vocabulary: [
      ["あたま", "head"], ["おなか", "stomach"], ["のど", "throat"], ["いたい", "painful; it hurts"], ["かぜ", "a cold"], ["ねつ", "fever"], ["くすり", "medicine"],
      ["ぐあい_が わるい_です", "I feel unwell"], ["だいじょうぶ_ですか", "are you okay?"], ["おだいじ_に", "get well soon"], ["やすみます", "I'll rest; I'll take the day off"],
    ],
    grammar: [
      { title: "～が いたい_です: ... hurts", explanation: "The body part takes が, then いたい_です.",
        examples: [["あたま_が いたい_です。", "I have a headache."], ["のど_が いたい_です。", "I have a sore throat."], ["おなか_が いたい_です。", "I have a stomach ache."]] },
      { title: "Colds, fevers and get well soon", explanation: "かぜ_を ひきました is I've caught a cold. When someone is ill, say おだいじ_に.",
        examples: [["かぜ_を ひきました。", "I've caught a cold."], ["ねつ_が あります。", "I have a fever."], ["おだいじ_に。", "Get well soon."]] },
    ],
    dialogue: [
      ["A", "^ヤマダ_さん、 だいじょうぶ_ですか。", "Ms Yamada, are you okay?"],
      ["B", "ちょっと ぐあい_が わるい_です。 あたま_が いたい_です。", "I feel a bit unwell. I have a headache."],
      ["A", "ねつ_は ありますか。", "Do you have a fever?"],
      ["B", "すこし あります。 きょう_は やすみます。", "A little. I'll take today off."],
      ["A", "そう_ですか。 おだいじ_に。", "I see. Get well soon."],
    ],
    questions: [
      P("q1", "vocabulary", "Which word is throat?", ["のど", "おなか", "あたま"], "のど is throat, おなか stomach, あたま head."),
      P("q2", "vocabulary", "A colleague is going home ill. What do you say?", ["おだいじ_に。", "いってらっしゃい。", "いただきます。"], "おだいじ_に: get well soon."),
      P("q3", "grammar", "Choose: I have a stomach ache.", ["おなか_が いたい_です。", "おなか_を いたい_です。", "おなか_は いたい_ですか。"], "The part that hurts takes が."),
      P("q4", "grammar", "Choose: I've caught a cold.", ["かぜ_を ひきました。", "かぜ_が いたい_です。", "かぜ_を あります。"], "Catching a cold is かぜ_を ひきました."),
      P("q5", "reading", "What's wrong with this person?", ["They have a fever.", "They have a headache.", "They're hungry."], "ねつ is a fever.", { ja: "ねつ_が あります。", en: true }),
      P("q6", "listening", "Listen. What hurts?", ["Throat", "Head", "Stomach"], "のど is the throat.", { audio: "のど_が いたい_です。", en: true }),
    ],
    writing: [
      W("w1", "Write in Japanese: 'I have a headache.'", ["あたま_が いたい_です。"]),
      W("w2", "Write in Japanese: 'Get well soon.'", ["おだいじ_に。"]),
    ],
    speaking: SPEAK("Tell Haru you feel ill and say what hurts.", ["おはよう_ございます。 あれ、 だいじょうぶ_ですか。", "Good morning. Oh, are you okay?"],
      ["Say you feel unwell.", "Say what hurts with が いたい_です.", "Say you'll rest today."]),
  },
  {
    kind: "kana", title: "Katakana ra to n · Asking for help",
    canDo: "Read the last basic katakana. Ask for help when you've lost something or lost your way.",
    kana: kana([
      { heading: "Kana of the day: ラ リ ル レ ロ, ワ ヲ ン", body: ["The last basic katakana. ヲ exists, but you'll almost never see it: the particle is always written in hiragana."],
        table: chart([["r", "ラ", "リ", "ル", "レ", "ロ"], ["w", "ワ", "", "", "", "ヲ"], ["n", "ン", "", "", "", ""]]),
        trap: "ソ and ン are the pair everyone mixes up. ン's long stroke rises from the bottom left, like シ; ソ's falls from the top, like ツ. ン is n, ソ is so." },
    ], [
      ["ラ", "ra"], ["リ", "ri"], ["ル", "ru"], ["レ", "re"], ["ロ", "ro"], ["ワ", "wa"], ["ン", "n"],
      ["ホテル", "hoteru: hotel"], ["トイレ", "toire: toilet"], ["カレー", "karee: curry"], ["ワイン", "wain: wine"], ["レストラン", "resutoran: restaurant"],
    ], [
      P("k1", "vocabulary", "Which katakana is 'n'?", ["ン", "ソ", "シ"], "ン's long stroke rises from the bottom left."),
      P("k2", "vocabulary", "Which katakana is 'ru'?", ["ル", "レ", "ロ"], "ル is two strokes, the right one kicking up."),
      P("k3", "vocabulary", "How do you read this?", ["wa", "u", "ku"], "ワ is wa.", { ja: "ワ", en: true }),
      P("k4", "vocabulary", "How do you read this?", ["ri", "ra", "re"], "リ is ri, like り.", { ja: "リ", en: true }),
      P("k5", "reading", "What does this word mean?", ["restaurant", "hotel", "toilet"], "レストラン, resutoran, is restaurant.", { ja: "レストラン", en: true }),
      P("k6", "listening", "Listen. Which word is it?", ["ワイン", "ライン", "ワイフ"], "wa-i-n: ワイン, wine.", { audio: "ワイン" }),
    ]),
    notes: [
      { heading: "When you need help", body: [
        "Start with すみません、 ちょっと いいですか (excuse me, have you got a moment?). Then say what's wrong.",
        "こまって います means I'm in trouble, or I'm stuck. ～を なくしました is I've lost something. In an emergency, shout たすけて！"] },
    ],
    vocabulary: [
      ["ちょっと いいですか", "have you got a moment?"], ["こまって います", "I'm in trouble; I'm stuck"], ["なくしました", "I lost (it)"], ["さいふ", "wallet"],
      ["けいたい", "mobile phone"], ["こうばん", "police box"], ["たすけて", "help!"], ["てつだって ください", "please help me"], ["みち_に まよいました", "I'm lost"],
      ["たすかりました", "that's a big help, thanks"], ["どう しましたか", "what's wrong?"],
    ],
    grammar: [
      { title: "Getting someone's attention", explanation: "すみません、 ちょっと いいですか opens any request politely. Then explain: ～を なくしました, or みち_に まよいました.",
        examples: [["すみません、 ちょっと いいですか。", "Excuse me, have you got a moment?"], ["さいふ_を なくしました。", "I've lost my wallet."], ["みち_に まよいました。", "I'm lost."]] },
      { title: "Asking for help", explanation: "てつだって ください is please help me. A こうばん is a small neighbourhood police box: ask こうばん_は どこ_ですか.",
        examples: [["てつだって ください。", "Please help me."], ["こうばん_は どこ_ですか。", "Where's the police box?"]] },
    ],
    dialogue: [
      ["A", "すみません、 ちょっと いいですか。", "Excuse me, have you got a moment?"],
      ["B", "はい、 どう しましたか。", "Sure, what's wrong?"],
      ["A", "けいたい_を なくしました。 こまって います。", "I've lost my phone. I'm stuck."],
      ["B", "そう_ですか。 こうばん_は あそこ_です_よ。", "I see. The police box is over there."],
      ["A", "ありがとう_ございます。 たすかりました。", "Thank you. That's a big help."],
    ],
    questions: [
      P("q1", "vocabulary", "What does なくしました mean?", ["I lost it.", "I found it.", "I'm lost."], "なくしました: I lost it. I'm lost is みち_に まよいました.", { en: true }),
      P("q2", "vocabulary", "Which word is wallet?", ["さいふ", "けいたい", "こうばん"], "さいふ is a wallet. けいたい is a phone and こうばん a police box."),
      P("q3", "vocabulary", "In an emergency, what do you shout?", ["たすけて！", "すみません。", "おだいじ_に。"], "たすけて: help!"),
      P("q4", "grammar", "Choose: I've lost my wallet.", ["さいふ_を なくしました。", "さいふ_が なくしました。", "さいふ_を なくします。"], "The thing you lost takes を, and ました is the past."),
      P("q5", "reading", "What is the speaker looking for?", ["A police box", "A station", "A hospital"], "こうばん is a police box.", { ja: "こうばん_は どこ_ですか。", en: true }),
      P("q6", "listening", "Listen. What's the problem?", ["They're lost.", "They lost their phone.", "They feel ill."], "みち_に まよいました: I'm lost.", { audio: "みち_に まよいました。", en: true }),
    ],
    writing: [
      W("w1", "Write in Japanese: 'Excuse me, have you got a moment?'", ["すみません、 ちょっと いいですか。"]),
      W("w2", "Write in Japanese: 'I've lost my phone.'", ["けいたい_を なくしました。"]),
    ],
    speaking: SPEAK("Ask Haru for help after losing something.", ["どう しましたか。 だいじょうぶ_ですか。", "What's wrong? Are you okay?"],
      ["Say what you lost with なくしました.", "Ask where the police box is.", "Thank Haru with たすかりました."]),
  },
  {
    kind: "kana", title: "Katakana marks and small kana · On the phone",
    canDo: "Read katakana with marks and small kana. Make a simple phone call.",
    kana: kana([
      { heading: "Kana of the day: ガ, パ and the other marked katakana", body: ["Katakana take the same marks as hiragana: カ becomes ガ, ハ becomes バ, and with a circle パ."],
        table: chart([["g", "ガ", "ギ", "グ", "ゲ", "ゴ"], ["z", "ザ", "ジ", "ズ", "ゼ", "ゾ"], ["d", "ダ", "", "", "デ", "ド"], ["b", "バ", "ビ", "ブ", "ベ", "ボ"], ["p", "パ", "ピ", "プ", "ペ", "ポ"]]) },
      { heading: "Small katakana", body: ["Small ャ ュ ョ and the small tsu work exactly as in hiragana. A few small vowels make sounds Japanese borrowed: ティ is ti, as in party."],
        table: { head: ["word", "meaning", "small kana"], rows: [["シャツ", "shirt", "small ャ"], ["ジュース", "juice", "small ュ"], ["ベッド", "bed", "small tsu"], ["パーティー", "party", "small ィ"]] } },
    ], [
      ["ガ", "ga"], ["ジ", "ji"], ["ド", "do"], ["ビ", "bi"], ["パ", "pa"],
      ["テレビ", "terebi: TV"], ["パン", "pan: bread"], ["ゲーム", "geemu: game"], ["ジュース", "juusu: juice"], ["シャツ", "shatsu: shirt"], ["ベッド", "beddo: bed"], ["パーティー", "paatii: party"],
    ], [
      P("k1", "vocabulary", "Which katakana is 'pa'?", ["パ", "バ", "ハ"], "The circle makes p: パ."),
      P("k2", "vocabulary", "Which is 'sha'?", ["シャ", "シヤ", "チャ"], "A small ャ after シ: シャ."),
      P("k3", "vocabulary", "How do you read this?", ["do", "to", "ro"], "ド is ト with the two small strokes: do.", { ja: "ド", en: true }),
      P("k4", "vocabulary", "How do you read this?", ["ge", "ke", "ze"], "ゲ is ケ with the two small strokes: ge.", { ja: "ゲ", en: true }),
      P("k5", "reading", "What does this word mean?", ["TV", "bread", "bed"], "テレビ, terebi, is TV.", { ja: "テレビ", en: true }),
      P("k6", "listening", "Listen. Which word is it?", ["ジュース", "チーズ", "ジャズ"], "ju-u-su: ジュース, juice.", { audio: "ジュース" }),
    ]),
    notes: [
      { heading: "Phone calls", body: [
        "Every call starts with もしもし (hello). Then say who you are with ～です.",
        "To ask for someone, say their name + さん_は いますか (is ... there?). If they're out, you'll hear いま でかけて います (they're out right now)."] },
    ],
    vocabulary: [
      ["もしもし", "hello (on the phone)"], ["でんわ", "telephone"], ["いますか", "is ... there?"], ["でかけて います", "is out"], ["あとで", "later"],
      ["また でんわ します", "I'll call again"], ["ばんごう", "number"], ["しつれいします", "goodbye (ending a call)"], ["ちょっと まって ください", "just a moment, please"], ["いま", "now"],
    ],
    grammar: [
      { title: "Starting a call", explanation: "もしもし, your name + です, then the person's name + さん_は いますか.",
        examples: [["もしもし、 ^ヤマダ_です。", "Hello, this is Yamada."], ["^タナカ_さん_は いますか。", "Is Mr Tanaka there?"], ["ちょっと まって ください。", "Just a moment, please."]] },
      { title: "Ending a call", explanation: "Say when you'll call again with あとで (later), and end with しつれいします, which also means goodbye on the phone.",
        examples: [["じゃあ、 あとで また でんわ します。", "Then I'll call again later."], ["しつれいします。", "Goodbye."]] },
    ],
    dialogue: [
      ["A", "もしもし、 ^ヤマダ_です。 ^タナカ_さん_は いますか。", "Hello, this is Yamada. Is Mr Tanaka there?"],
      ["B", "すみません、 いま でかけて います。", "Sorry, he's out right now."],
      ["A", "そう_ですか。 じゃあ、 あとで また でんわ します。", "I see. Then I'll call again later."],
      ["B", "はい、 わかりました。", "Okay."],
      ["A", "しつれいします。", "Goodbye."],
    ],
    questions: [
      P("q1", "vocabulary", "How do you start a phone call?", ["もしもし。", "ただいま。", "いらっしゃいませ。"], "もしもし is hello on the phone."),
      P("q2", "vocabulary", "What does あとで mean?", ["later", "now", "again"], "あとで is later.", { en: true }),
      P("q3", "grammar", "Choose: Is Ms Yamada there?", ["^ヤマダ_さん_は いますか。", "^ヤマダ_さん_は ありますか。", "^ヤマダ_さん_を いますか。"], "People take います, not あります."),
      P("q4", "vocabulary", "How do you end a phone call politely?", ["しつれいします。", "もしもし。", "どういたしまして。"], "しつれいします also means goodbye on the phone."),
      P("q5", "reading", "Where is the person?", ["They're out.", "They're at home.", "They're on the phone."], "でかけて います: is out.", { ja: "いま でかけて います。", en: true }),
      P("q6", "listening", "Listen. What will the caller do?", ["Call again later", "Wait on the line", "Visit tomorrow"], "あとで また でんわ します: I'll call again later.", { audio: "あとで また でんわ します。", en: true }),
    ],
    writing: [
      W("w1", "Write in Japanese: 'Hello, is Mr Tanaka there?' (on the phone)", ["もしもし、 ^タナカ_さん_は いますか。"]),
      W("w2", "Write in Japanese: 'I'll call again later.'", ["あとで また でんわ します。", "また あとで でんわ します。"]),
    ],
    speaking: SPEAK("Call and ask for someone, then say you'll call later.", ["もしもし、 ^ハル_です。", "Hello, this is Haru."],
      ["Say who you are.", "Ask if someone is there with いますか.", "Say you'll call again later and end the call."]),
  },
  {
    kind: "kana", title: "Kana review · Getting to know someone",
    canDo: "Read any word in hiragana or katakana. Talk about work, hobbies and where you live.",
    kana: kana([
      { heading: "Kana review: everything so far", body: [
        "You can now read all of hiragana and katakana. Read each card before you tap it, then check yourself.",
        "From tomorrow, switch the Japanese display to Kana. It will feel slow for a week, then it won't. Typed answers then need a Japanese keyboard: on a Mac, add the Japanese Romaji input and type ka to get か."] },
    ], [
      ["ひらがな", "hiragana"], ["カタカナ", "katakana"], ["にほんご", "nihongo: Japanese"], ["しゅみ", "shumi: hobby"], ["しごと", "shigoto: work"],
      ["スーパー", "suupaa: supermarket"], ["ゆうびんきょく", "yuubinkyoku: post office"], ["コンピューター", "konpyuutaa: computer"],
    ], [
      P("k1", "reading", "How do you read this word?", ["hiragana", "hiraganu", "hirakana"], "ひ + ら + が + な: hiragana.", { ja: "ひらがな", en: true }),
      P("k2", "reading", "How do you read this word?", ["katakana", "kakatana", "katagana"], "カ + タ + カ + ナ: katakana.", { ja: "カタカナ", en: true }),
      P("k3", "reading", "What does this word mean?", ["supermarket", "soup", "sports"], "スーパー, suupaa, is a supermarket.", { ja: "スーパー", en: true }),
      P("k4", "reading", "What does this word mean?", ["post office", "hospital", "bank"], "ゆうびんきょく, yuubinkyoku, is the post office.", { ja: "ゆうびんきょく", en: true }),
      P("k5", "vocabulary", "Which is 'shigoto' (work)?", ["しごと", "しこと", "じごと"], "し + ご + と: shigoto."),
      P("k6", "listening", "Listen. Which word is it?", ["コンピューター", "カレンダー", "コンサート"], "ko-n-pyu-u-ta-a: コンピューター, computer.", { audio: "コンピューター" }),
    ]),
    notes: [
      { heading: "Small talk about life", body: [
        "After names, people ask what you do and what you like doing. おしごと_は なん_ですか asks about work; しゅみ_は なん_ですか asks about hobbies.",
        "Answer with the noun + です: かいしゃいん_です (I work for a company), しゅみ_は りょうり_です (my hobby is cooking)."] },
    ],
    vocabulary: [
      ["しごと", "work, job"], ["しゅみ", "hobby"], ["かいしゃいん", "office worker"], ["エンジニア", "engineer"], ["すんで います", "live (in)"],
      ["どくしょ", "reading (books)"], ["りょこう", "travel"], ["しゃしん", "photos, photography"], ["りょうり", "cooking"], ["ゲーム", "games"],
    ],
    grammar: [
      { title: "Asking about someone: ～は なん_ですか", explanation: "おしごと_は なん_ですか and しゅみ_は なん_ですか use only what you know: は, なん and です. The お makes it polite.",
        examples: [["おしごと_は なん_ですか。", "What do you do?"], ["エンジニア_です。", "I'm an engineer."], ["しゅみ_は りょこう_です。", "My hobby is travel."]] },
      { title: "Where you live: ～に すんで います", explanation: "A place + に すんで います says where you live.",
        examples: [["どこ_に すんで いますか。", "Where do you live?"], ["^オオサカ_に すんで います。", "I live in Osaka."]] },
    ],
    dialogue: [
      ["A", "^タナカ_さん、 おしごと_は なん_ですか。", "Mr Tanaka, what do you do?"],
      ["B", "エンジニア_です。 ^ヤマダ_さん_は？", "I'm an engineer. And you, Ms Yamada?"],
      ["A", "がくせい_です。 しゅみ_は しゃしん_です。", "I'm a student. My hobby is photography."],
      ["B", "いいですね！ わたし_の しゅみ_は りょこう_です。", "Nice! My hobby is travel."],
      ["A", "どこ_に すんで いますか。", "Where do you live?"],
      ["B", "^オオサカ_に すんで います。", "I live in Osaka."],
    ],
    questions: [
      P("q1", "vocabulary", "What does しゅみ mean?", ["hobby", "work", "travel"], "しゅみ is hobby.", { en: true }),
      P("q2", "vocabulary", "How do you ask 'What do you do?' (for work)", ["おしごと_は なん_ですか。", "しゅみ_は なん_ですか。", "どこ_に すんで いますか。"], "しごと is work."),
      P("q3", "grammar", "Choose: My hobby is travel.", ["しゅみ_は りょこう_です。", "しゅみ_を りょこう_です。", "りょこう_の しゅみ_です。"], "Topic は, then the answer + です."),
      P("q4", "grammar", "Choose: I live in Osaka.", ["^オオサカ_に すんで います。", "^オオサカ_で すんで います。", "^オオサカ_を すんで います。"], "Where you live takes に."),
      P("q5", "reading", "What does this person do?", ["Works for a company", "Is a student", "Is an engineer"], "かいしゃいん is an office worker.", { ja: "かいしゃいん_です。", en: true }),
      P("q6", "listening", "Listen. What is the speaker's hobby?", ["Reading", "Travel", "Cooking"], "どくしょ is reading.", { audio: "しゅみ_は どくしょ_です。", en: true }),
    ],
    writing: [
      W("w1", "Write in Japanese: 'What is your hobby?'", ["しゅみ_は なん_ですか。", "ごしゅみ_は なん_ですか。"]),
      W("w2", "Write in Japanese: 'My hobby is cooking.'", ["しゅみ_は りょうり_です。", "わたし_の しゅみ_は りょうり_です。"]),
    ],
    speaking: SPEAK("Get to know Haru: work, hobbies and where you live.", ["はじめまして、 ^ハル_です。 おしごと_は なん_ですか。", "Nice to meet you, I'm Haru. What do you do?"],
      ["Say what you do.", "Say your hobby with しゅみ_は.", "Ask Haru where they live."]),
  },
];
