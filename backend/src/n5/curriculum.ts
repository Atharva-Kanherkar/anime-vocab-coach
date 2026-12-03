/**
 * Original N5-aligned teaching content for the Your Lie in April track.
 *
 * Every Japanese string uses the source notation in ./text.ts and renders to romaji
 * or kana. Example sentences, dialogues and questions are original practice
 * material, not lines from the show. Recaps are short original summaries checked
 * against the official episode pages (yourlieinapril.com/story/NN.html). The
 * content is unreviewed: no Japanese educator has signed it off yet.
 *
 * In a choice question, the first choice is correct; the builder shuffles
 * choices deterministically.
 */
export type Skill = "vocabulary" | "grammar" | "reading" | "listening";
export interface ChoiceSource {
  id: string; skill: Skill; prompt: string; choices: string[]; explain: string;
  /** Japanese shown with the prompt (reading passages, "what does X mean?"). */
  ja?: string;
  /** Japanese played as audio; its transcript is revealed only in review. */
  audio?: string;
  /** Choices are English rather than Japanese. */
  en?: boolean;
  /** Objective override, e.g. a cumulative item reviewing an earlier unit. */
  objective?: string;
}
export interface WritingSource { id: string; prompt: string; references: string[]; objective?: string }
/** A longer teaching note: English with embedded kana, an optional table, examples and a trap. */
export interface NoteSource {
  heading: string;
  body: string[];
  table?: { head: string[]; rows: string[][] };
  examples?: [src: string, english: string][];
  /** A common wrong belief, then the correction. */
  trap?: string;
}
export interface UnitSource {
  unit: number;
  title: string;
  canDo: string;
  vocabulary: [src: string, meaning: string][];
  grammar: { title: string; explanation: string; examples: [src: string, english: string][] }[];
  dialogue: [speaker: "A" | "B", src: string, english: string][];
  questions: ChoiceSource[];
  writing: WritingSource[];
  speaking: { goal: string; opener: [src: string, english: string]; prompts: string[]; casual?: boolean };
  episode: { number: number; title: string; hook: string; summary: string } | null;
  kind: "episode" | "study" | "final";
  /** Detailed teaching notes shown before the words. Used by the anime-free study track. */
  notes?: NoteSource[];
}

export const P = (id: string, skill: Skill, prompt: string, choices: string[], explain: string, extra: Partial<ChoiceSource> = {}): ChoiceSource =>
  ({ id, skill, prompt, choices, explain, ...extra });
export const W = (id: string, prompt: string, references: string[], objective?: string): WritingSource => ({ id, prompt, references, ...(objective ? { objective } : {}) });

export const UNITS: UnitSource[] = [
  {
    unit: 1, kind: "episode", title: "Greet and introduce yourself",
    canDo: "Greet someone new and introduce yourself politely.",
    vocabulary: [
      ["はじめまして", "Nice to meet you"], ["よろしく_おねがいします", "Pleased to meet you / please treat me well"],
      ["おはよう_ございます", "Good morning (polite)"], ["こんにちは", "Hello / good afternoon"],
      ["わたし", "I / me"], ["なまえ", "name"], ["がくせい", "student"],
      ["ちゅうがくせい", "junior high school student"], ["ともだち", "friend"], ["ピアノ", "piano"],
    ],
    grammar: [
      { title: "X は Y です — X is Y", explanation: "は[k: (as a particle it sounds like わ)] marks the topic. です ends a polite sentence, a bit like 'is' or 'am'.",
        examples: [["わたし_は ^コウセイ_です。", "I am Kousei."], ["^カオリ_は ちゅうがくせい_です。", "Kaori is a junior high school student."]] },
      { title: "さん — polite name suffix", explanation: "Add さん after someone else's name to be polite. Never use it for your own name.",
        examples: [["^ワタリ_さん_は ともだち_です。", "Watari is a friend."], ["^ツバキ_さん、 おはよう_ございます。", "Good morning, Tsubaki."]] },
    ],
    dialogue: [
      ["A", "はじめまして。 ^カオリ_です。", "Nice to meet you. I'm Kaori."],
      ["B", "はじめまして。 わたし_は ^コウセイ_です。", "Nice to meet you. I'm Kousei."],
      ["A", "^コウセイ_さん_は がくせい_ですか。", "Are you a student, Kousei?"],
      ["B", "はい、 ちゅうがくせい_です。 よろしく_おねがいします。", "Yes, I'm a junior high student. Pleased to meet you."],
    ],
    questions: [
      P("q1", "vocabulary", "Choose the greeting for a first meeting.", ["はじめまして", "おやすみなさい", "いただきます"], "はじめまして is said only when you meet someone for the first time."),
      P("q2", "vocabulary", "What does this word mean?", ["student", "teacher", "friend"], "がくせい means student.", { ja: "がくせい", en: true }),
      P("q3", "vocabulary", "Choose the word for 'friend'.", ["ともだち", "なまえ", "ピアノ"], "ともだち means friend."),
      P("q4", "grammar", "Choose: I am Kousei.", ["わたし_は ^コウセイ_です。", "わたし_の ^コウセイ_です。", "^コウセイ_さん_ですか。"], "The topic particle は plus です gives 'I am ...'."),
      P("q5", "grammar", "Which word goes after another person's name to be polite?", ["さん", "です", "は"], "さん is the polite name suffix. Don't use it for yourself."),
      P("q6", "reading", "Read: what does Tsubaki say she is?", ["A junior high school student", "A teacher", "A pianist"], "ちゅうがくせい means junior high school student.", { ja: "はじめまして。 ^ツバキ_です。 ちゅうがくせい_です。", en: true }),
      P("q7", "listening", "Listen. When would you say this?", ["In the morning", "Before eating", "At night"], "おはよう_ございます is a polite 'good morning'.", { audio: "おはよう_ございます。", en: true }),
      P("q8", "listening", "Listen. What did the speaker say?", ["I am a student.", "I am a teacher.", "I am a friend."], "がくせい means student.", { audio: "わたし_は がくせい_です。", en: true }),
    ],
    writing: [
      W("w1", "Write in Japanese: 'Nice to meet you. I am Kousei.'", ["はじめまして。 わたし_は ^コウセイ_です。", "はじめまして。 ^コウセイ_です。"]),
      W("w2", "Write in Japanese: 'I am a student. Pleased to meet you.'", ["わたし_は がくせい_です。 よろしく_おねがいします。", "がくせい_です。 よろしく_おねがいします。"]),
    ],
    speaking: { goal: "Introduce yourself to a new classmate.", opener: ["はじめまして。 わたし_は ^ハル_です。 おなまえ_は？", "Nice to meet you. I'm Haru. What's your name?"],
      prompts: ["Tell Haru your name.", "Say whether you are a student.", "Finish politely with よろしく_おねがいします."] },
    episode: { number: 1, title: "Monotone/Colorful", hook: "Notice how the friends greet each other and how people introduce themselves on a first meeting.",
      summary: "Kousei, a former piano prodigy who stopped playing after his mother died, lives in a world without colour. His childhood friend Tsubaki brings him along to meet a girl who likes their friend Watari. The girl is Kaori, a free-spirited violinist." },
  },
  {
    unit: 2, kind: "episode", title: "Ask who someone is",
    canDo: "Ask who someone is and answer yes or no about people.",
    vocabulary: [
      ["だれ", "who"], ["ひと", "person"], ["あの", "that ... (over there)"], ["せんせい", "teacher"],
      ["おとこのこ", "boy"], ["おんなのこ", "girl"], ["バイオリン", "violin"], ["はい", "yes"], ["いいえ", "no"], ["そう_です", "that's right"],
    ],
    grammar: [
      { title: "～ですか — polite questions", explanation: "Add か to the end of a polite sentence to make a question. No question mark is needed, though you will see one in casual writing.",
        examples: [["あの ひと_は だれ_ですか。", "Who is that person?"], ["^ワタリ_さん_ですか。", "Are you Watari?"]] },
      { title: "～じゃ ありません — is not", explanation: "Replace です with じゃ ありません to say something is not the case.",
        examples: [["いいえ、 せんせい_じゃ ありません。", "No, (she) is not a teacher."], ["^カオリ_さん_は ピアニスト_じゃ ありません。", "Kaori is not a pianist."]] },
    ],
    dialogue: [
      ["A", "あの ひと_は だれ_ですか。", "Who is that person?"],
      ["B", "^カオリ_さん_です。", "That's Kaori."],
      ["A", "せんせい_ですか。", "Is she a teacher?"],
      ["B", "いいえ、 せんせい_じゃ ありません。 がくせい_です。", "No, she's not a teacher. She's a student."],
    ],
    questions: [
      P("q1", "vocabulary", "Choose the word for 'who'.", ["だれ", "なに", "どこ"], "だれ means who. なに is what, どこ is where."),
      P("q2", "vocabulary", "What does this word mean?", ["girl", "boy", "teacher"], "おんなのこ means girl.", { ja: "おんなのこ", en: true }),
      P("q3", "vocabulary", "Choose the word for 'violin'.", ["バイオリン", "ピアノ", "ギター"], "Loanwords like バイオリン are written in katakana."),
      P("q4", "grammar", "Choose: Who is that person?", ["あの ひと_は だれ_ですか。", "あの ひと_は せんせい_ですか。", "あの ひと_は がくせい_です。"], "だれ + ですか asks 'who is ...?'."),
      P("q5", "grammar", "Choose: No, I am not a teacher.", ["いいえ、 せんせい_じゃ ありません。", "はい、 せんせい_です。", "いいえ、 せんせい_です。"], "じゃ ありません is the polite negative of です."),
      P("q6", "reading", "Read: what is Emi?", ["A student", "A teacher", "It doesn't say"], "The passage says she is not a teacher but a student.", { ja: "^エミ_さん_は せんせい_じゃ ありません。 がくせい_です。", en: true }),
      P("q7", "listening", "Listen. What is the speaker asking?", ["Who is that person?", "Where is that person?", "Is that person a teacher?"], "だれ means who.", { audio: "あの ひと_は だれ_ですか。", en: true }),
      P("q8", "listening", "Listen. Is the person a student?", ["No", "Yes", "It doesn't say"], "がくせい じゃ ありません means 'not a student'.", { audio: "いいえ、 がくせい_じゃ ありません。", en: true }),
    ],
    writing: [
      W("w1", "Write in Japanese: 'Who is that person?'", ["あの ひと_は だれ_ですか。"]),
      W("w2", "Write in Japanese: 'No, I am not a teacher.'", ["いいえ、 せんせい_じゃ ありません。", "いいえ、 わたし_は せんせい_じゃ ありません。"]),
    ],
    speaking: { goal: "Ask who someone is and answer yes/no questions about people.", opener: ["こんにちは！ ^ハル_です。 あなた_は がくせい_ですか。", "Hello! I'm Haru. Are you a student?"],
      prompts: ["Answer yes or no about being a student.", "Ask Haru who someone is.", "Use じゃ ありません once."] },
    episode: { number: 2, title: "Friend A", hook: "Listen for how people refer to and ask about each other. Kaori gives Kousei a not-very-flattering nickname.",
      summary: "Kousei watches Kaori perform at a violin competition. Her bold, free playing ignores what the judges expect but moves the audience, and something in Kousei starts to stir again." },
  },
  {
    unit: 3, kind: "episode", title: "Family and belongings",
    canDo: "Say whose things are whose and name family members.",
    vocabulary: [
      ["かぞく", "family"], ["はは", "my mother"], ["ちち", "my father"], ["おかあさん", "mother (someone's, or calling your own)"],
      ["あね", "my older sister"], ["おとうと", "my younger brother"], ["いもうと", "my younger sister"],
      ["かばん", "bag"], ["ほん", "book"], ["かさ", "umbrella"],
    ],
    grammar: [
      { title: "A の B — A's B", explanation: "の links two nouns: the first owns or describes the second.",
        examples: [["わたし_の かばん_です。", "It's my bag."], ["^カオリ_さん_の バイオリン_です。", "It's Kaori's violin."]] },
      { title: "だれ_の ... ですか — whose?", explanation: "Put だれ_の (whose) before a noun to ask who owns it.",
        examples: [["だれ_の かさ_ですか。", "Whose umbrella is it?"], ["^ツバキ_の かさ_です。", "It's Tsubaki's umbrella."]] },
    ],
    dialogue: [
      ["A", "だれ_の かさ_ですか。", "Whose umbrella is this?"],
      ["B", "^ツバキ_の かさ_です。", "It's Tsubaki's umbrella."],
      ["A", "^コウセイ_さん_の かばん_ですか。", "Is it your bag, Kousei?"],
      ["B", "はい、 わたし_の かばん_です。", "Yes, it's my bag."],
    ],
    questions: [
      P("q1", "vocabulary", "Choose the word for 'family'.", ["かぞく", "かばん", "かさ"], "かぞく means family."),
      P("q2", "vocabulary", "What does this word mean?", ["my mother", "my father", "my younger brother"], "はは is how you say 'my mother' to others.", { ja: "はは", en: true }),
      P("q3", "vocabulary", "Choose the word for 'umbrella'.", ["かさ", "ほん", "ペン"], "かさ means umbrella."),
      P("q4", "grammar", "Choose: It's my book.", ["わたし_の ほん_です。", "わたし_は ほん_です。", "わたし_を ほん_です。"], "の shows possession: わたし_の ほん = my book. わたし_は ほん_です would mean 'I am a book'."),
      P("q5", "grammar", "Choose: Whose bag is it?", ["だれ_の かばん_ですか。", "だれ_は かばん_ですか。", "だれ_を かばん_ですか。"], "だれ_の = whose."),
      P("q6", "reading", "Read: who is Nagi?", ["Takeshi's younger sister", "Takeshi's mother", "Takeshi's teacher"], "いもうと means younger sister.", { ja: "^ナギ_さん_は ^タケシ_さん_の いもうと_です。", en: true }),
      P("q7", "listening", "Listen. Whose violin is it?", ["Kaori's", "Kousei's", "The teacher's"], "^カオリ_さん_の バイオリン = Kaori's violin.", { audio: "^カオリ_さん_の バイオリン_です。", en: true }),
      P("q8", "listening", "Listen. Who is the speaker introducing?", ["Their father", "Their mother", "Their friend"], "ちち means 'my father'.", { audio: "わたし_の ちち_です。", en: true }),
    ],
    writing: [
      W("w1", "Write in Japanese: 'It's my bag.'", ["わたし_の かばん_です。"]),
      W("w2", "Write in Japanese: 'Whose umbrella is it?'", ["だれ_の かさ_ですか。"]),
    ],
    speaking: { goal: "Talk about your family and say whose things are whose.", opener: ["こんにちは。 かぞく_の はなし_を しましょう。 おとうと_か いもうと_が いますか。", "Hello. Let's talk about family. Do you have a younger brother or sister?"],
      prompts: ["Name one family member.", "Say whose bag or book something is.", "Ask Haru だれ_の ... ですか."] },
    episode: { number: 3, title: "Inside Spring", hook: "Listen for の as people talk about whose things and whose music.",
      summary: "Kaori takes Kousei to a café where she eats waffles and children play an old piano. She pushes him to play, and when he stops because he can't hear his own playing, she names him her accompanist for the next round of her competition." },
  },
  {
    unit: 4, kind: "episode", title: "Everyday objects",
    canDo: "Point to things and ask what they are.",
    vocabulary: [
      ["これ", "this (near me)"], ["それ", "that (near you)"], ["あれ", "that (over there)"], ["この", "this ... (+ noun)"],
      ["なん", "what"], ["ノート", "notebook"], ["えんぴつ", "pencil"], ["とけい", "clock / watch"], ["くつ", "shoes"], ["みず", "water"],
    ],
    grammar: [
      { title: "これ / それ / あれ は なんですか", explanation: "これ is near the speaker, それ near the listener, あれ far from both. なんですか asks 'what is it?'.",
        examples: [["これ_は なん_ですか。", "What is this?"], ["それ_は とけい_です。", "That's a clock."]] },
      { title: "この / その / あの + noun", explanation: "この, その and あの must come directly before a noun: この ノート (this notebook).",
        examples: [["この ノート_は ^コウセイ_の_です。", "This notebook is Kousei's."], ["あの くつ_は だれ_の_ですか。", "Whose are those shoes over there?"]] },
    ],
    dialogue: [
      ["A", "これ_は なん_ですか。", "What is this?"],
      ["B", "それ_は とけい_です。", "That's a clock."],
      ["A", "あれ_は？", "And that over there?"],
      ["B", "あれ_は ^カオリ_さん_の くつ_です。", "Those are Kaori's shoes."],
    ],
    questions: [
      P("q1", "vocabulary", "Choose the word for 'this' (near the speaker).", ["これ", "それ", "あれ"], "これ is close to the speaker."),
      P("q2", "vocabulary", "What does this word mean?", ["clock / watch", "shoes", "notebook"], "とけい means clock or watch.", { ja: "とけい", en: true }),
      P("q3", "vocabulary", "Choose the word for 'water'.", ["みず", "くつ", "ノート"], "みず means water."),
      P("q4", "grammar", "Choose: What is that (near you)?", ["それ_は なん_ですか。", "これ_は なん_ですか。", "あれ_は だれ_ですか。"], "それ refers to something near the listener."),
      P("q5", "grammar", "Choose: This pencil is mine.", ["この えんぴつ_は わたし_の_です。", "これ えんぴつ_は わたし_の_です。", "この_は えんぴつ_です。"], "Use この (not これ) directly before a noun."),
      P("q6", "reading", "Read: whose shoes are near the speaker?", ["The speaker's", "Watari's", "It doesn't say"], "これ is near the speaker, and これ_は わたし_の くつ_です.", { ja: "あれ_は ^ワタリ_さん_の くつ_です。 これ_は わたし_の くつ_です。", en: true }),
      P("q7", "listening", "Listen. What is the speaker asking?", ["What is this?", "Who is this?", "Whose is this?"], "なんですか = what is it?", { audio: "これ_は なん_ですか。", en: true }),
      P("q8", "listening", "Listen. What is it?", ["Water", "A clock", "Shoes"], "みず means water.", { audio: "それ_は みず_です。", en: true }),
    ],
    writing: [
      W("w1", "Write in Japanese: 'What is this?'", ["これ_は なん_ですか。"]),
      W("w2", "Write in Japanese: 'That (over there) is a clock.'", ["あれ_は とけい_です。"]),
    ],
    speaking: { goal: "Ask and answer what things are and whose they are.", opener: ["こんにちは。 いま、 つくえ_の うえ_に なに_が ありますか。", "Hello. What's on your desk right now?"],
      prompts: ["Name one or two things near you with これ or それ.", "Ask Haru これ_は なん_ですか.", "Use この, その or あの with a noun."] },
    episode: { number: 4, title: "The Journey", hook: "Listen for これ, それ and あれ, and short questions, on competition day.",
      summary: "On the day of the second preliminary round, a nervous Kousei accompanies Kaori on stage. Mid-performance he loses the sound of the piano and stops, but Kaori stops too and asks him to play again." },
  },
  {
    unit: 5, kind: "episode", title: "Where things are",
    canDo: "Say where people and things are.",
    vocabulary: [
      ["どこ", "where"], ["ここ", "here"], ["あそこ", "over there"], ["びょういん", "hospital"], ["がっこう", "school"],
      ["うち", "home"], ["きょうしつ", "classroom"], ["つくえ", "desk"], ["あります", "there is (things)"], ["います", "there is (people, animals)"],
    ],
    grammar: [
      { title: "N は place に います / あります", explanation: "Use います for people and animals and あります for things. に marks the place where something is.",
        examples: [["^カオリ_さん_は びょういん_に います。", "Kaori is at the hospital."], ["ほん_は きょうしつ_に あります。", "The book is in the classroom."]] },
      { title: "どこですか — where is it?", explanation: "Ask where something is with どこですか, and answer with a place word plus です.",
        examples: [["びょういん_は どこ_ですか。", "Where is the hospital?"], ["がっこう_は あそこ_です。", "The school is over there."]] },
    ],
    dialogue: [
      ["A", "^カオリ_さん_は どこ_に いますか。", "Where is Kaori?"],
      ["B", "びょういん_に います。", "She's at the hospital."],
      ["A", "びょういん_は どこ_ですか。", "Where is the hospital?"],
      ["B", "あそこ_です。", "It's over there."],
    ],
    questions: [
      P("q1", "vocabulary", "Choose the word for 'hospital'.", ["びょういん", "がっこう", "うち"], "びょういん means hospital."),
      P("q2", "vocabulary", "What does this word mean?", ["where", "who", "what"], "どこ means where.", { ja: "どこ", en: true }),
      P("q3", "vocabulary", "Choose the word for 'classroom'.", ["きょうしつ", "つくえ", "うち"], "きょうしつ means classroom."),
      P("q4", "grammar", "Choose: Watari is at school.", ["^ワタリ_さん_は がっこう_に います。", "^ワタリ_さん_は がっこう_に あります。", "^ワタリ_さん_は がっこう_を います。"], "People take います, and に marks the place."),
      P("q5", "grammar", "Choose: Where is the classroom?", ["きょうしつ_は どこ_ですか。", "きょうしつ_は だれ_ですか。", "きょうしつ_は なん_ですか。"], "どこ asks where."),
      P("q6", "reading", "Read: where is Tsubaki?", ["At home", "In the classroom", "At the hospital"], "^ツバキ_さん_は うち_に います = Tsubaki is at home.", { ja: "かばん_は きょうしつ_に あります。 ^ツバキ_さん_は うち_に います。", en: true }),
      P("q7", "listening", "Listen. Where is the school?", ["Over there", "Here", "At home"], "あそこ means over there.", { audio: "がっこう_は あそこ_です。", en: true }),
      P("q8", "listening", "Listen. Where is the teacher?", ["In the classroom", "At the hospital", "At home"], "きょうしつ means classroom.", { audio: "せんせい_は きょうしつ_に います。", en: true }),
    ],
    writing: [
      W("w1", "Write in Japanese: 'Where is the hospital?'", ["びょういん_は どこ_ですか。"]),
      W("w2", "Write in Japanese: 'Kaori is at the hospital.'", ["^カオリ_さん_は びょういん_に います。", "^カオリ_は びょういん_に います。"]),
    ],
    speaking: { goal: "Say where people and things are.", opener: ["こんにちは。 いま、 どこ_に いますか。", "Hello. Where are you right now?"],
      prompts: ["Say where you are now.", "Say where something is with あります.", "Ask Haru where something is."] },
    episode: { number: 5, title: "Cloudy Skies", hook: "Listen for where people are: school, hospital, home.",
      summary: "After the performance Kaori has to go to hospital, but she doesn't blame Kousei. Back at school she keeps pushing him to enter a piano competition of his own, while he wrestles with guilt and new, confusing feelings." },
  },
  {
    unit: 6, kind: "episode", title: "Time and dates",
    canDo: "Ask and tell the time and the day.",
    vocabulary: [
      ["いま", "now"], ["なんじ", "what time"], ["ごぜん", "a.m. / morning"], ["ごご", "p.m. / afternoon"], ["はん", "half past"],
      ["きょう", "today"], ["あした", "tomorrow"], ["きのう", "yesterday"], ["なんようび", "what day of the week"], ["にちようび", "Sunday"],
    ],
    grammar: [
      { title: "いま なんじですか — telling the time", explanation: "Number + じ is the hour; add はん for half past. Watch the special readings: よじ (4:00), しちじ (7:00) and くじ (9:00).",
        examples: [["いま なんじ_ですか。", "What time is it now?"], ["ごご よじ はん_です。", "It's 4:30 p.m."]] },
      { title: "Days and when things happen", explanation: "Day words like きょう, あした and にちようび work like nouns: X は あした です = X is tomorrow.",
        examples: [["きょう_は にちようび_です。", "Today is Sunday."], ["テスト_は あした_です。", "The test is tomorrow."]] },
    ],
    dialogue: [
      ["A", "いま なんじ_ですか。", "What time is it now?"],
      ["B", "ごご よじ_です。", "It's 4 p.m."],
      ["A", "テスト_は なんじ_ですか。", "What time is the test?"],
      ["B", "ごじ はん_です。", "It's at half past five."],
    ],
    questions: [
      P("q1", "vocabulary", "Choose the word for 'tomorrow'.", ["あした", "きのう", "きょう"], "あした means tomorrow."),
      P("q2", "vocabulary", "What does this word mean?", ["p.m. / afternoon", "a.m. / morning", "now"], "ごご means p.m.", { ja: "ごご", en: true }),
      P("q3", "vocabulary", "Choose the word for 'Sunday'.", ["にちようび", "なんようび", "きょう"], "にちようび means Sunday."),
      P("q4", "grammar", "Choose: What time is it now?", ["いま なんじ_ですか。", "いま なん_ですか。", "いま だれ_ですか。"], "なんじ asks the hour."),
      P("q5", "grammar", "Choose: It's half past two.", ["にじ はん_です。", "にじ_です。", "はん にじ_です。"], "はん comes after the hour: にじ はん."),
      P("q6", "reading", "Read: when is the test?", ["Tomorrow at 9 a.m.", "Today at 9 a.m.", "Tomorrow at 9 p.m."], "あした = tomorrow, ごぜん くじ = 9 a.m.", { ja: "テスト_は あした_です。 ごぜん くじ_です。", en: true }),
      P("q7", "listening", "Listen. What time is it?", ["3 p.m.", "3 a.m.", "4 p.m."], "ごご さんじ = 3 p.m.", { audio: "ごご さんじ_です。", en: true }),
      P("q8", "listening", "Listen. What day is it today?", ["Sunday", "Monday", "Tomorrow"], "にちようび means Sunday.", { audio: "きょう_は にちようび_です。", en: true }),
    ],
    writing: [
      W("w1", "Write in Japanese: 'What time is it now?'", ["いま なんじ_ですか。"]),
      W("w2", "Write in Japanese: 'The test is tomorrow.'", ["テスト_は あした_です。"]),
    ],
    speaking: { goal: "Ask and tell the time and day.", opener: ["こんにちは。 いま なんじ_ですか。", "Hello. What time is it now?"],
      prompts: ["Tell Haru the time.", "Say what day it is today.", "Ask when something is with なんじですか."] },
    episode: { number: 6, title: "On the Way Home", hook: "Notice times and days as everyone gets ready for the competition.",
      summary: "Kaori enters Kousei in a piano competition without asking him. As he throws himself into practice, Tsubaki feels left out of his new world, and after she hurts her leg during a game, Kousei is there for her on the way home." },
  },
  {
    unit: 7, kind: "episode", title: "Daily routines",
    canDo: "Describe your daily routine with polite verbs.",
    vocabulary: [
      ["おきます", "to get up"], ["ねます", "to go to bed / sleep"], ["たべます", "to eat"], ["のみます", "to drink"],
      ["べんきょうします", "to study"], ["ひきます", "to play (piano, violin)"], ["まいにち", "every day"], ["あさ", "morning"],
      ["ばん", "evening"], ["ごはん", "meal / cooked rice"],
    ],
    grammar: [
      { title: "～ます / ～ません", explanation: "Polite verbs end in ます (do / will do). Change ます to ません for the negative. を marks the object.",
        examples: [["まいにち ピアノ_を ひきます。", "I play the piano every day."], ["あさ_は ごはん_を たべません。", "I don't eat in the morning."]] },
      { title: "time に — at a time", explanation: "Put に after a clock time to say when something happens. Words like まいにち and あした don't take に.",
        examples: [["しちじ_に おきます。", "I get up at seven."], ["じゅういちじ_に ねます。", "I go to bed at eleven."]] },
    ],
    dialogue: [
      ["A", "まいにち ピアノ_を ひきますか。", "Do you play the piano every day?"],
      ["B", "はい、 まいにち ひきます。", "Yes, I play every day."],
      ["A", "なんじ_に おきますか。", "What time do you get up?"],
      ["B", "ろくじ_に おきます。", "I get up at six."],
    ],
    questions: [
      P("q1", "vocabulary", "Choose the word for 'to go to bed'.", ["ねます", "おきます", "たべます"], "ねます means to sleep or go to bed."),
      P("q2", "vocabulary", "What does this word mean?", ["to drink", "to eat", "to study"], "のみます means to drink.", { ja: "のみます", en: true }),
      P("q3", "vocabulary", "Choose the word for 'every day'.", ["まいにち", "あした", "ばん"], "まいにち means every day."),
      P("q4", "grammar", "Choose: I study every day.", ["まいにち べんきょうします。", "まいにち べんきょうしません。", "まいにち べんきょうしました。"], "～ます is the polite present."),
      P("q5", "grammar", "Choose: I get up at seven.", ["しちじ_に おきます。", "しちじ_を おきます。", "しちじ_で おきます。"], "Clock times take に."),
      P("q6", "reading", "Read: when does Kousei go to bed?", ["At 10 in the evening", "At 10 in the morning", "Every morning"], "ばん じゅうじ_に ねます = goes to bed at 10 in the evening.", { ja: "^コウセイ_は まいにち ピアノ_を ひきます。 ばん じゅうじ_に ねます。", en: true }),
      P("q7", "listening", "Listen. When does the speaker get up?", ["6 in the morning", "6 in the evening", "7 in the morning"], "あさ ろくじ = 6 in the morning.", { audio: "あさ ろくじ_に おきます。", en: true }),
      P("q8", "listening", "Listen. What does the speaker say?", ["I don't drink coffee.", "I drink coffee.", "I drank coffee."], "のみません is the negative.", { audio: "コーヒー_は のみません。", en: true }),
    ],
    writing: [
      W("w1", "Write in Japanese: 'I play the piano every day.'", ["まいにち ピアノ_を ひきます。", "わたし_は まいにち ピアノ_を ひきます。"]),
      W("w2", "Write in Japanese: 'I get up at seven.'", ["しちじ_に おきます。", "わたし_は しちじ_に おきます。"]),
    ],
    speaking: { goal: "Describe your daily routine.", opener: ["おはよう_ございます。 まいにち なんじ_に おきますか。", "Good morning. What time do you get up every day?"],
      prompts: ["Say when you get up and go to bed.", "Say one thing you do every day.", "Say one thing you don't do (～ません)."] },
    episode: { number: 7, title: "The Shadow Whispers", hook: "Listen for routines and practice: the ～ます forms.",
      summary: "Kousei trains hard for the competition while old memories of how his mother taught him keep resurfacing. Two pianists who have chased him since childhood, Takeshi and Emi, arrive ready to compete." },
  },
  {
    unit: 8, kind: "episode", title: "Yesterday",
    canDo: "Say what you did and didn't do.",
    vocabulary: [
      ["きのう", "yesterday"], ["せんしゅう", "last week"], ["ききます", "to listen / hear"], ["みます", "to watch / see"],
      ["いきます", "to go"], ["かえります", "to go home / return"], ["おんがく", "music"], ["コンサート", "concert"],
      ["えいが", "movie"], ["じょうず", "skilful / good at"],
    ],
    grammar: [
      { title: "～ました / ～ませんでした", explanation: "Change ます to ました for the polite past, and to ませんでした for the past negative.",
        examples: [["きのう おんがく_を ききました。", "I listened to music yesterday."], ["きのう_は ピアノ_を ひきませんでした。", "I didn't play the piano yesterday."]] },
      { title: "でした — was", explanation: "でした is the past of です: きのう_は にちようび_でした (yesterday was Sunday).",
        examples: [["きのう_は にちようび_でした。", "Yesterday was Sunday."], ["^エミ_さん_は じょうず_でした。", "Emi was skilful."]] },
    ],
    dialogue: [
      ["A", "きのう コンサート_に いきましたか。", "Did you go to the concert yesterday?"],
      ["B", "はい、 いきました。", "Yes, I went."],
      ["A", "^エミ_さん_の ピアノ_を ききましたか。", "Did you hear Emi's piano?"],
      ["B", "はい、 ききました。 じょうず_でした。", "Yes, I did. She was very good."],
    ],
    questions: [
      P("q1", "vocabulary", "Choose the word for 'yesterday'.", ["きのう", "あした", "まいにち"], "きのう means yesterday."),
      P("q2", "vocabulary", "What does this word mean?", ["to listen", "to watch", "to go"], "ききます means to listen or hear.", { ja: "ききます", en: true }),
      P("q3", "vocabulary", "Choose the word for 'music'.", ["おんがく", "コンサート", "えいが"], "おんがく means music."),
      P("q4", "grammar", "Choose: I watched a movie yesterday.", ["きのう えいが_を みました。", "きのう えいが_を みます。", "きのう えいが_を みません。"], "みました is the past of みます."),
      P("q5", "grammar", "Choose: I didn't go to school.", ["がっこう_に いきませんでした。", "がっこう_に いきました。", "がっこう_に いきません。"], "ませんでした is the polite past negative."),
      P("q6", "reading", "Read: whose piano did the writer hear?", ["Takeshi's", "Emi's", "Kousei's"], "^タケシ_さん_の ピアノ_を ききました.", { ja: "せんしゅう コンサート_に いきました。 ^タケシ_さん_の ピアノ_を ききました。", en: true }),
      P("q7", "listening", "Listen. What did the speaker do yesterday?", ["They didn't study", "They studied", "They will study"], "べんきょうしませんでした = didn't study.", { audio: "きのう_は べんきょうしませんでした。", en: true }),
      P("q8", "listening", "Listen. Where did the speaker go?", ["Home", "To school", "To a concert"], "うち_に かえりました = went home.", { audio: "うち_に かえりました。", en: true }),
    ],
    writing: [
      W("w1", "Write in Japanese: 'I went to a concert yesterday.'", ["きのう コンサート_に いきました。", "わたし_は きのう コンサート_に いきました。", "きのう コンサート_へ いきました。"]),
      W("w2", "Write in Japanese: 'I didn't listen to music.'", ["おんがく_を ききませんでした。"]),
    ],
    speaking: { goal: "Talk about what you did yesterday.", opener: ["こんにちは。 きのう なに_を しましたか。", "Hello. What did you do yesterday?"],
      prompts: ["Say two things you did yesterday (～ました).", "Say one thing you didn't do (～ませんでした).", "Ask Haru what they did."] },
    episode: { number: 8, title: "Let It Ring", hook: "Listen for the past tense as people talk about what they heard and did.",
      summary: "At the competition, Takeshi, who has spent years trying to surpass Kousei, plays to thunderous applause. Emi, who lost her drive when Kousei disappeared from the music world, plays with raw emotion after seeing him again." },
  },
  {
    unit: 9, kind: "episode", title: "Destinations and transport",
    canDo: "Say where you go, how you get there and who with.",
    vocabulary: [
      ["きます", "to come"], ["でんしゃ", "train"], ["バス", "bus"], ["じてんしゃ", "bicycle"], ["あるいて", "on foot"],
      ["えき", "station"], ["としょかん", "library"], ["いっしょに", "together"], ["ひとり_で", "alone"], ["しゅうまつ", "weekend"],
    ],
    grammar: [
      { title: "place に/へ いきます, vehicle で", explanation: "に or へ[k: (as a particle it sounds like え)] marks a destination. で marks how you travel. あるいて (on foot) needs no particle.",
        examples: [["でんしゃ_で がっこう_に いきます。", "I go to school by train."], ["あるいて えき_へ いきます。", "I walk to the station."]] },
      { title: "person と — with someone", explanation: "と after a person means 'with'. Add いっしょに for 'together'.",
        examples: [["ともだち_と いっしょに いきます。", "I'll go together with a friend."], ["ひとり_で きました。", "I came alone."]] },
    ],
    dialogue: [
      ["A", "しゅうまつ、 どこ_に いきますか。", "Where are you going this weekend?"],
      ["B", "としょかん_に いきます。", "I'm going to the library."],
      ["A", "だれ_と いきますか。", "Who are you going with?"],
      ["B", "^ツバキ_と いっしょに いきます。 じてんしゃ_で いきます。", "I'm going with Tsubaki. We're going by bike."],
    ],
    questions: [
      P("q1", "vocabulary", "Choose the word for 'train'.", ["でんしゃ", "バス", "じてんしゃ"], "でんしゃ means train."),
      P("q2", "vocabulary", "What does this word mean?", ["station", "library", "school"], "えき means station.", { ja: "えき", en: true }),
      P("q3", "vocabulary", "Choose the word for 'together'.", ["いっしょに", "ひとり_で", "あるいて"], "いっしょに means together."),
      P("q4", "grammar", "Choose: I go to school by bus.", ["バス_で がっこう_に いきます。", "バス_に がっこう_で いきます。", "バス_と がっこう_に いきます。"], "で marks the vehicle; に marks the destination."),
      P("q5", "grammar", "Choose: I'll go with a friend.", ["ともだち_と いきます。", "ともだち_で いきます。", "ともだち_に いきます。"], "と after a person means 'with'."),
      P("q6", "reading", "Read: how did Emi come?", ["Alone, by train", "With a friend, by train", "Alone, by bus"], "でんしゃ_で = by train, ひとり_で = alone.", { ja: "^エミ_さん_は でんしゃ_で ホール_に きました。 ひとり_で きました。", en: true }),
      P("q7", "listening", "Listen. How is the speaker getting to the station?", ["On foot", "By bicycle", "By bus"], "あるいて means on foot.", { audio: "あるいて えき_に いきます。", en: true }),
      P("q8", "listening", "Listen. Who did the speaker come with?", ["The teacher", "A friend", "Nobody"], "せんせい_と いっしょに = together with the teacher.", { audio: "せんせい_と いっしょに きました。", en: true }),
    ],
    writing: [
      W("w1", "Write in Japanese: 'I go to school by train.'", ["でんしゃ_で がっこう_に いきます。", "でんしゃ_で がっこう_へ いきます。"]),
      W("w2", "Write in Japanese: 'I'll go with Tsubaki.'", ["^ツバキ_と いきます。", "^ツバキ_さん_と いきます。", "^ツバキ_と いっしょに いきます。", "^ツバキ_さん_と いっしょに いきます。"]),
    ],
    speaking: { goal: "Say where you go, how, and with whom.", opener: ["こんにちは。 なん_で がっこう_か しごと_に いきますか。", "Hello. How do you get to school or work?"],
      prompts: ["Say how you travel (～で).", "Say where you'll go this weekend.", "Say who you go with (～と)."] },
    episode: { number: 9, title: "Resonance", hook: "Listen for where people go and who they came with.",
      summary: "Emi pours everything she feels into her performance and is left unable to speak afterwards. Then Kousei takes the stage, where the memory of his mother seems to sit beside him at the piano." },
  },
  {
    unit: 10, kind: "episode", title: "Shopping and quantities",
    canDo: "Ask prices and buy things in a shop.",
    vocabulary: [
      ["いくら", "how much"], ["ください", "please give me"], ["ひとつ", "one (thing)"], ["ふたつ", "two (things)"], ["みっつ", "three (things)"],
      ["ひゃく", "hundred"], ["せん", "thousand"], ["えん", "yen"], ["パン", "bread"], ["ジュース", "juice"],
    ],
    grammar: [
      { title: "N を ください", explanation: "Name the thing, then を ください, to ask for it. A count word like ふたつ goes just before ください.",
        examples: [["ジュース_を ください。", "Juice, please."], ["パン_を ふたつ ください。", "Two pieces of bread, please."]] },
      { title: "いくらですか — prices", explanation: "Ask a price with いくらですか. Answer with a number plus えん. Watch the sound changes: さんびゃく (300), はっぴゃく (800), さんぜん (3,000).",
        examples: [["これ_は いくら_ですか。", "How much is this?"], ["ひゃく_ごじゅう_えん_です。", "It's 150 yen."]] },
    ],
    dialogue: [
      ["A", "いらっしゃいませ。", "Welcome!"],
      ["B", "この パン_は いくら_ですか。", "How much is this bread?"],
      ["A", "にひゃく_えん_です。", "It's 200 yen."],
      ["B", "じゃあ、 ふたつ ください。", "Then two, please."],
    ],
    questions: [
      P("q1", "vocabulary", "Choose the word for 'how much'.", ["いくら", "いくつ", "なんじ"], "いくら asks a price. いくつ asks how many."),
      P("q2", "vocabulary", "What does this word mean?", ["please give me", "thank you", "excuse me"], "ください means please give me.", { ja: "ください", en: true }),
      P("q3", "vocabulary", "Choose the word for 'three (things)'.", ["みっつ", "ふたつ", "ひとつ"], "ひとつ, ふたつ, みっつ = one, two, three."),
      P("q4", "grammar", "Choose: Two juices, please.", ["ジュース_を ふたつ ください。", "ジュース_を ふたつ です。", "ジュース_に ふたつ ください。"], "N を (count) ください."),
      P("q5", "grammar", "Choose: How much is this?", ["これ_は いくら_ですか。", "これ_は いくつ_ですか。", "これ_は なん_ですか。"], "いくら is for prices."),
      P("q6", "reading", "Read: how much is the juice?", ["200 yen", "100 yen", "300 yen"], "ジュース_は にひゃく_えん = 200 yen.", { ja: "パン_は ひゃく_えん_です。 ジュース_は にひゃく_えん_です。", en: true }),
      P("q7", "listening", "Listen. How much is it?", ["300 yen", "3,000 yen", "30 yen"], "さんびゃく = 300.", { audio: "さんびゃく_えん_です。", en: true }),
      P("q8", "listening", "Listen. What does the customer want?", ["One piece of bread", "Two pieces of bread", "One juice"], "パン_を ひとつ = one bread.", { audio: "パン_を ひとつ ください。", en: true }),
    ],
    writing: [
      W("w1", "Write in Japanese: 'Juice, please.'", ["ジュース_を ください。"]),
      W("w2", "Write in Japanese: 'How much is this?'", ["これ_は いくら_ですか。"]),
    ],
    speaking: { goal: "Buy something in a shop.", opener: ["いらっしゃいませ！ なに_に しますか。", "Welcome! What would you like?"],
      prompts: ["Ask how much something is.", "Order with ～を ください.", "Say how many you want (ひとつ, ふたつ ...)."] },
    episode: { number: 10, title: "The Scenery I Shared With You", hook: "The episode stays on stage, so focus on the music, then practise shop exchanges after watching.",
      summary: "Kousei's performance begins strongly, then falls apart as the sound fades again and the audience starts to murmur. With his friends watching from the hall, he faces his memories of his mother and keeps playing in a new way." },
  },
  {
    unit: 11, kind: "episode", title: "Describing people and things",
    canDo: "Describe people and things with adjectives.",
    vocabulary: [
      ["おおきい", "big"], ["ちいさい", "small"], ["たかい", "tall / expensive"], ["やすい", "cheap"], ["あたらしい", "new"],
      ["ふるい", "old (things)"], ["やさしい", "kind / gentle"], ["きれい", "pretty / clean"], ["しずか", "quiet"], ["げんき", "healthy / energetic"],
    ],
    grammar: [
      { title: "い-adjectives", explanation: "い-adjectives end in い. Negative: drop い and add くない (たかくない). Past: drop い and add かった (たかかった). Add です to be polite.",
        examples: [["この ピアノ_は おおきい_です。", "This piano is big."], ["きのう_は さむかった_です。", "Yesterday was cold."]] },
      { title: "な-adjectives", explanation: "な-adjectives (きれい, しずか, げんき) work like nouns: しずかです, しずかじゃ ありません. Before a noun, add な: しずか_な ホール.",
        examples: [["ホール_は しずか_です。", "The hall is quiet."], ["きれい_な おと_です_ね。", "What a beautiful sound."]] },
    ],
    dialogue: [
      ["A", "^セト_せんせい_は どんな ひと_ですか。", "What kind of person is Ms. Seto?"],
      ["B", "やさしい ひと_です。", "She's a kind person."],
      ["A", "ピアノ_は じょうず_ですか。", "Is she good at the piano?"],
      ["B", "はい、 とても じょうず_です。", "Yes, very good."],
    ],
    questions: [
      P("q1", "vocabulary", "Choose the word for 'big'.", ["おおきい", "ちいさい", "あたらしい"], "おおきい means big."),
      P("q2", "vocabulary", "What does this word mean?", ["quiet", "pretty", "energetic"], "しずか means quiet.", { ja: "しずか", en: true }),
      P("q3", "vocabulary", "Choose the word for 'kind'.", ["やさしい", "ふるい", "やすい"], "やさしい means kind or gentle."),
      P("q4", "grammar", "Choose: This piano is not big.", ["この ピアノ_は おおきくない_です。", "この ピアノ_は おおきい_じゃ ありません。", "この ピアノ_は おおきかった_です。"], "い-adjectives become ～くない in the negative."),
      P("q5", "grammar", "Choose: The hall is quiet.", ["ホール_は しずか_です。", "ホール_は しずかい_です。", "ホール_は しずか_の_です。"], "しずか is a な-adjective; it takes です directly."),
      P("q6", "reading", "Read: what is the new school like?", ["Big but not clean", "Small and clean", "Big and clean"], "おおきいです. でも、きれいじゃ ありません.", { ja: "あたらしい がっこう_は おおきい_です。 でも、 きれい_じゃ ありません。", en: true }),
      P("q7", "listening", "Listen. What does the speaker say about the bag?", ["It's cheap", "It's expensive", "It's old"], "やすい means cheap.", { audio: "この かばん_は やすい_です。", en: true }),
      P("q8", "listening", "Listen. How is the teacher?", ["Well / energetic", "Quiet", "Kind"], "げんき means healthy or energetic.", { audio: "せんせい_は げんき_です。", en: true }),
    ],
    writing: [
      W("w1", "Write in Japanese: 'This bag is new.'", ["この かばん_は あたらしい_です。"]),
      W("w2", "Write in Japanese: 'The teacher is kind.'", ["せんせい_は やさしい_です。"]),
    ],
    speaking: { goal: "Describe people, places and things.", opener: ["こんにちは。 あなた_の まち_は どんな まち_ですか。", "Hello. What kind of town is yours?"],
      prompts: ["Describe your town or school with two adjectives.", "Use one negative adjective.", "Ask Haru どんな ... ですか."] },
    episode: { number: 11, title: "Light of Life", hook: "Listen for how people describe each other: kind, strict, amazing.",
      summary: "After the competition, Kousei meets Hiroko Seto, a famous pianist and a friend of his late mother, who understands what his playing revealed. When the results come in, Takeshi and Emi notice that Kousei seems changed." },
  },
  {
    unit: 12, kind: "study", title: "Likes and hobbies · Checkpoint",
    canDo: "Say what you like and review units 1–11.",
    vocabulary: [
      ["すき", "like"], ["きらい", "dislike"], ["だいすき", "love / really like"], ["しゅみ", "hobby"], ["スポーツ", "sports"],
      ["うた", "song"], ["ねこ", "cat"], ["いぬ", "dog"], ["りょうり", "cooking"], ["あまり", "not very (with a negative)"],
    ],
    grammar: [
      { title: "N が すきです / きらいです", explanation: "Use が (not を) with すき and きらい. For 'not much', use あまり + negative.",
        examples: [["ねこ_が だいすき_です。", "I love cats."], ["スポーツ_は あまり すき_じゃ ありません。", "I don't like sports much."]] },
      { title: "しゅみ_は ... です — my hobby is ...", explanation: "Say your hobby as a noun with しゅみ_は ... です. も means 'also'.",
        examples: [["しゅみ_は ピアノ_です。", "My hobby is the piano."], ["うた_も すき_です。", "I like singing too."]] },
    ],
    dialogue: [
      ["A", "しゅみ_は なん_ですか。", "What's your hobby?"],
      ["B", "おんがく_です。 ピアノ_が だいすき_です。", "Music. I love the piano."],
      ["A", "スポーツ_も すき_ですか。", "Do you like sports too?"],
      ["B", "いいえ、 あまり すき_じゃ ありません。", "No, not very much."],
    ],
    questions: [
      P("q1", "vocabulary", "Choose the word for 'hobby'.", ["しゅみ", "すき", "うた"], "しゅみ means hobby."),
      P("q2", "vocabulary", "What does this word mean?", ["dislike", "like", "love"], "きらい means dislike.", { ja: "きらい", en: true }),
      P("q3", "grammar", "Choose: I like cats.", ["ねこ_が すき_です。", "ねこ_を すき_です。", "ねこ_に すき_です。"], "すき takes が."),
      P("q4", "grammar", "Choose: I don't like sports much.", ["スポーツ_は あまり すき_じゃ ありません。", "スポーツ_は あまり すき_です。", "スポーツ_は とても すき_じゃ ありません。"], "あまり pairs with a negative."),
      P("q5", "grammar", "Review: choose 'Is that person a teacher?'", ["あの ひと_は せんせい_ですか。", "あの ひと_は せんせい_です。", "あの ひと_の せんせい_ですか。"], "か makes a question.", { objective: "u02-grammar" }),
      P("q6", "grammar", "Review: choose 'There is a cat in the classroom.'", ["きょうしつ_に ねこ_が います。", "きょうしつ_に ねこ_が あります。", "きょうしつ_で ねこ_が います。"], "Animals take います, and に marks the place.", { objective: "u05-grammar" }),
      P("q7", "listening", "Review. Listen: what time is it?", ["10 a.m.", "10 p.m.", "2 a.m."], "ごぜん じゅうじ = 10 a.m.", { audio: "ごぜん じゅうじ_です。", en: true, objective: "u06-listening" }),
      P("q8", "grammar", "Review: choose 'I studied yesterday.'", ["きのう べんきょうしました。", "きのう べんきょうします。", "あした べんきょうしました。"], "ました is the past.", { objective: "u08-grammar" }),
      P("q9", "grammar", "Review: choose 'I go home by bicycle.'", ["じてんしゃ_で うち_に かえります。", "じてんしゃ_に うち_で かえります。", "じてんしゃ_と うち_に かえります。"], "で = by (vehicle).", { objective: "u09-grammar" }),
      P("q10", "listening", "Review. Listen: how many juices?", ["Three", "Two", "One"], "みっつ = three.", { audio: "ジュース_を みっつ ください。", en: true, objective: "u10-listening" }),
      P("q11", "reading", "Read: what does the writer do every day?", ["Cooks dinner", "Eats lunch", "Plays the piano"], "ばんごはん_を つくります = makes dinner.", { ja: "わたし_の しゅみ_は りょうり_です。 まいにち ばんごはん_を つくります。", en: true }),
      P("q12", "listening", "Review. Listen: what about that shop?", ["It isn't expensive", "It's expensive", "It's new"], "たかくない = not expensive.", { audio: "あの みせ_は たかくない_です。", en: true, objective: "u11-listening" }),
    ],
    writing: [
      W("w1", "Write in Japanese: 'My hobby is music.'", ["しゅみ_は おんがく_です。", "わたし_の しゅみ_は おんがく_です。"]),
      W("w2", "Write in Japanese: 'I like dogs.'", ["いぬ_が すき_です。", "わたし_は いぬ_が すき_です。"]),
    ],
    speaking: { goal: "Talk about what you like and your hobbies.", opener: ["こんにちは！ しゅみ_は なん_ですか。", "Hello! What's your hobby?"],
      prompts: ["Say your hobby.", "Say one thing you like and one you don't.", "Ask Haru what they like (なに_が すき_ですか)."] },
    episode: null,
  },
  {
    unit: 13, kind: "episode", title: "Invitations and plans",
    canDo: "Invite someone and agree on a plan.",
    vocabulary: [
      ["ひま", "free (not busy)"], ["いそがしい", "busy"], ["どようび", "Saturday"], ["こうえん", "park"], ["いい_です_ね", "sounds good"],
      ["ちょっと", "a little / it's a bit ... (soft refusal)"], ["だいじょうぶ", "OK / fine"], ["ぜひ", "by all means"], ["すみません", "excuse me / sorry"], ["また", "again"],
    ],
    grammar: [
      { title: "～ませんか — won't you ...?", explanation: "Turn ます into ませんか for a polite invitation. It sounds softer than asking directly.",
        examples: [["どようび_に えいが_を みませんか。", "Would you like to watch a movie on Saturday?"], ["いっしょに こうえん_に いきませんか。", "Won't you go to the park with me?"]] },
      { title: "～ましょう — let's", explanation: "Turn ます into ましょう to say 'let's'. To decline softly, say ちょっと ... and give a reason.",
        examples: [["いっしょに いきましょう。", "Let's go together."], ["どようび_は ちょっと いそがしい_です。", "Saturday is a bit busy for me."]] },
    ],
    dialogue: [
      ["A", "しゅうまつ、 いっしょに コンサート_に いきませんか。", "Would you like to go to a concert together this weekend?"],
      ["B", "いい_です_ね。 いきましょう。", "Sounds good. Let's go."],
      ["A", "どようび_は ひま_ですか。", "Are you free on Saturday?"],
      ["B", "はい、 ひま_です。", "Yes, I'm free."],
    ],
    questions: [
      P("q1", "vocabulary", "Choose the word for 'free (not busy)'.", ["ひま", "いそがしい", "しずか"], "ひま means free time."),
      P("q2", "vocabulary", "What does this word mean?", ["Saturday", "Sunday", "weekend"], "どようび means Saturday.", { ja: "どようび", en: true }),
      P("q3", "vocabulary", "Choose the word for 'park'.", ["こうえん", "えき", "びょういん"], "こうえん means park."),
      P("q4", "grammar", "Choose: Won't you go to the park with me?", ["いっしょに こうえん_に いきませんか。", "いっしょに こうえん_に いきません。", "いっしょに こうえん_に いきました。"], "～ませんか is an invitation."),
      P("q5", "grammar", "Choose: Let's eat.", ["たべましょう。", "たべませんか。", "たべません。"], "～ましょう = let's."),
      P("q6", "reading", "Read: which day does the writer suggest?", ["Sunday", "Saturday", "Today"], "にちようび_に いきましょう.", { ja: "どようび_は いそがしい_です。 にちようび_は ひま_です。 にちようび_に いきましょう。", en: true }),
      P("q7", "listening", "Listen. How does the speaker answer the invitation?", ["They accept", "They decline", "They ask a question"], "いい_です_ね。 いきましょう = sounds good, let's go.", { audio: "いい_です_ね。 いきましょう。", en: true }),
      P("q8", "listening", "Listen. Why can't the speaker go tomorrow?", ["They're busy", "They're sick", "They have no money"], "いそがしい means busy.", { audio: "すみません、 あした_は ちょっと いそがしい_です。", en: true }),
    ],
    writing: [
      W("w1", "Write in Japanese: 'Would you like to watch a movie together?'", ["いっしょに えいが_を みませんか。"]),
      W("w2", "Write in Japanese: 'Let's go on Saturday.'", ["どようび_に いきましょう。"]),
    ],
    speaking: { goal: "Invite someone and make a plan.", opener: ["こんにちは。 しゅうまつ_は ひま_ですか。", "Hello. Are you free this weekend?"],
      prompts: ["Say whether you're free.", "Invite Haru to do something (～ませんか).", "Agree on a day with ～ましょう."] },
    episode: { number: 12, title: "Twinkle Little Star", hook: "Listen for invitations and plans.",
      summary: "Kaori is chosen to play at the gala concert of the Towa competition and asks Kousei to accompany her. The piece she picks, Kreisler's Love's Sorrow, is one his mother used to play." },
  },
  {
    unit: 14, kind: "episode", title: "Polite requests",
    canDo: "Ask someone to do something and ask for repeats.",
    vocabulary: [
      ["ゆっくり", "slowly"], ["もういちど", "once more"], ["まちます", "to wait"], ["かきます", "to write"], ["よみます", "to read"],
      ["いいます", "to say"], ["はなします", "to speak / talk"], ["わかりました", "understood / got it"], ["どうぞ", "please (offering) / go ahead"], ["おと", "sound"],
    ],
    grammar: [
      { title: "～て ください — please do", explanation: "The て-form plus ください makes a polite request: まって ください (please wait).",
        examples: [["ちょっと まって_ください。", "Please wait a moment."], ["ゆっくり はなして_ください。", "Please speak slowly."]] },
      { title: "Making the て-form", explanation: "～きます → ～いて (かいて), ～みます → ～んで (よんで), ～ちます/～います → ～って (まって, いって), ～します → ～して. いきます is special: いって.",
        examples: [["なまえ_を かいて_ください。", "Please write your name."], ["この ほん_を よんで_ください。", "Please read this book."]] },
    ],
    dialogue: [
      ["A", "すみません、 もういちど いって_ください。", "Sorry, please say that once more."],
      ["B", "はい。 ピアノ_の おと_を きいて_ください。", "Sure. Please listen to the sound of the piano."],
      ["A", "ゆっくり はなして_ください。", "Please speak slowly."],
      ["B", "わかりました。", "Got it."],
    ],
    questions: [
      P("q1", "vocabulary", "Choose the word for 'slowly'.", ["ゆっくり", "もういちど", "ちょっと"], "ゆっくり means slowly."),
      P("q2", "vocabulary", "What does this word mean?", ["once more", "a little", "every day"], "もういちど means once more.", { ja: "もういちど", en: true }),
      P("q3", "vocabulary", "Choose the word for 'to write'.", ["かきます", "よみます", "ききます"], "かきます means to write."),
      P("q4", "grammar", "Choose: Please wait.", ["まって_ください。", "まちて_ください。", "まつ_ください。"], "まちます → まって."),
      P("q5", "grammar", "Choose the て-form of よみます (to read).", ["よんで", "よみて", "よって"], "～みます → ～んで."),
      P("q6", "reading", "Read: what are you asked to do?", ["Write your name here", "Read your name here", "Say your name"], "なまえ_を かいて ください = please write your name.", { ja: "すみません。 ここ_に なまえ_を かいて_ください。", en: true }),
      P("q7", "listening", "Listen. What does the speaker want?", ["Speak slowly", "Speak loudly", "Speak again"], "ゆっくり はなして = speak slowly.", { audio: "ゆっくり はなして_ください。", en: true }),
      P("q8", "listening", "Listen. What should you do?", ["Read this book", "Write in this book", "Buy this book"], "よんで ください = please read.", { audio: "この ほん_を よんで_ください。", en: true }),
    ],
    writing: [
      W("w1", "Write in Japanese: 'Please say it once more.'", ["もういちど いって_ください。", "すみません、 もういちど いって_ください。"]),
      W("w2", "Write in Japanese: 'Please speak slowly.'", ["ゆっくり はなして_ください。"]),
    ],
    speaking: { goal: "Ask someone to do something and ask for repeats.", opener: ["こんにちは。 わたし_は はやく はなします。 だいじょうぶ_ですか。", "Hello. I talk fast. Is that OK?"],
      prompts: ["Ask Haru to speak slowly.", "Ask Haru to say something again.", "Make one more request with ～て ください."] },
    episode: { number: 13, title: "Love's Sorrow", hook: "Listen for requests with ～て ください.",
      summary: "On the night of the gala, Kaori never arrives. Kousei walks on stage alone and plays Love's Sorrow, his mother's favourite piece, as a solo." },
  },
  {
    unit: 15, kind: "episode", title: "What's happening now",
    canDo: "Say what you and others are doing right now.",
    vocabulary: [
      ["びょうき", "illness / sick"], ["くすり", "medicine"], ["でんわ", "telephone"], ["てがみ", "letter"], ["そと", "outside"],
      ["あめ", "rain"], ["ふります", "to fall (rain, snow)"], ["やすみます", "to rest / take time off"], ["もしもし", "hello (on the phone)"], ["あいます", "to meet"],
    ],
    grammar: [
      { title: "～て います — is doing", explanation: "て-form + います describes an action in progress: よんで います (is reading).",
        examples: [["いま あめ_が ふって_います。", "It's raining now."], ["^カオリ_さん_は びょういん_で やすんで_います。", "Kaori is resting at the hospital."]] },
      { title: "なに_を して いますか", explanation: "して います is the progressive of します. で marks where an action happens.",
        examples: [["いま なに_を して_いますか。", "What are you doing now?"], ["へや_で てがみ_を かいて_います。", "I'm writing a letter in my room."]] },
    ],
    dialogue: [
      ["A", "もしもし、 いま なに_を して_いますか。", "Hello? What are you doing now?"],
      ["B", "びょういん_で ほん_を よんで_います。", "I'm reading a book at the hospital."],
      ["A", "そと_は あめ_が ふって_います_よ。", "It's raining outside, you know."],
      ["B", "そう_ですか。", "Oh, is it?"],
    ],
    questions: [
      P("q1", "vocabulary", "Choose the word for 'medicine'.", ["くすり", "びょうき", "でんわ"], "くすり means medicine."),
      P("q2", "vocabulary", "What does this word mean?", ["rain", "snow", "outside"], "あめ means rain.", { ja: "あめ", en: true }),
      P("q3", "vocabulary", "Choose the word for 'letter'.", ["てがみ", "でんわ", "くすり"], "てがみ means letter."),
      P("q4", "grammar", "Choose: I'm reading a book now.", ["いま ほん_を よんで_います。", "いま ほん_を よみました。", "いま ほん_を よみません。"], "～て います = is doing."),
      P("q5", "grammar", "Choose: It's raining.", ["あめ_が ふって_います。", "あめ_を ふって_います。", "あめ_が ふりませんでした。"], "あめ_が ふって います = it is raining."),
      P("q6", "reading", "Read: what is Watari doing?", ["Waiting outside", "Talking on the phone", "Reading a letter"], "^ワタリ_さん_は そと_で まって います.", { ja: "^ツバキ_さん_は いま でんわ_を して_います。 ^ワタリ_さん_は そと_で まって_います。", en: true }),
      P("q7", "listening", "Listen. What is the speaker doing?", ["Writing a letter", "Reading a letter", "Making a phone call"], "てがみ_を かいて います.", { audio: "いま てがみ_を かいて_います。", en: true }),
      P("q8", "listening", "Listen. What is the teacher doing?", ["Resting", "Working", "Waiting"], "やすんで います = is resting.", { audio: "せんせい_は いま やすんで_います。", en: true }),
    ],
    writing: [
      W("w1", "Write in Japanese: 'What are you doing now?'", ["いま なに_を して_いますか。"]),
      W("w2", "Write in Japanese: 'It is raining.'", ["あめ_が ふって_います。", "いま あめ_が ふって_います。"]),
    ],
    speaking: { goal: "Say what you and others are doing right now.", opener: ["もしもし、 ^ハル_です。 いま なに_を して_いますか。", "Hello, it's Haru. What are you doing right now?"],
      prompts: ["Say what you're doing now (～て います).", "Say what the weather is doing.", "Ask Haru what they're doing."] },
    episode: { number: 14, title: "Footsteps", hook: "Listen for what people are doing right now: ～て います.",
      summary: "Kaori is admitted to hospital after collapsing, and the friends visit while she insists she's fine. Tsubaki starts to realise that what she feels for Kousei has changed." },
  },
  {
    unit: 16, kind: "episode", title: "Permission and rules",
    canDo: "Ask for permission and understand simple rules.",
    vocabulary: [
      ["しゃしん", "photo"], ["とります", "to take (a photo)"], ["はいります", "to enter"], ["つかいます", "to use"], ["すわります", "to sit"],
      ["あけます", "to open"], ["しめます", "to close"], ["まど", "window"], ["へや", "room"], ["だめ", "no good / not allowed"],
    ],
    grammar: [
      { title: "～ても いいですか — may I?", explanation: "て-form + も いいですか asks permission. Answer はい、どうぞ (yes, go ahead).",
        examples: [["しゃしん_を とって_も いい_ですか。", "May I take a photo?"], ["はい、 いい_です_よ。", "Yes, that's fine."]] },
      { title: "～て_は いけません — must not", explanation: "て-form + は いけません states a rule: you must not. In casual speech you'll hear だめ.",
        examples: [["ここ_で しゃしん_を とって_は いけません。", "You must not take photos here."], ["へや_に はいって_は だめ_です。", "You can't go into the room."]] },
    ],
    dialogue: [
      ["A", "すみません、 ここ_に すわって_も いい_ですか。", "Excuse me, may I sit here?"],
      ["B", "はい、 どうぞ。", "Yes, go ahead."],
      ["A", "まど_を あけて_も いい_ですか。", "May I open the window?"],
      ["B", "すみません、 まど_は あけて_は いけません。", "Sorry, you can't open the window."],
    ],
    questions: [
      P("q1", "vocabulary", "Choose the word for 'to sit'.", ["すわります", "はいります", "つかいます"], "すわります means to sit."),
      P("q2", "vocabulary", "What does this word mean?", ["photo", "window", "room"], "しゃしん means photo.", { ja: "しゃしん", en: true }),
      P("q3", "vocabulary", "Choose the word for 'to open'.", ["あけます", "しめます", "とります"], "あけます means to open."),
      P("q4", "grammar", "Choose: May I use this?", ["これ_を つかって_も いい_ですか。", "これ_を つかって_は いけません。", "これ_を つかいましょう。"], "～ても いいですか asks permission."),
      P("q5", "grammar", "Choose: You must not enter here.", ["ここ_に はいって_は いけません。", "ここ_に はいって_も いい_です。", "ここ_に はいりませんか。"], "～て_は いけません = must not."),
      P("q6", "reading", "Read: where may you take photos?", ["Outside", "Inside the hall", "Nowhere"], "そと_で とって_も いい_です.", { ja: "ホール_で しゃしん_を とって_は いけません。 でも、 そと_で とって_も いい_です。", en: true }),
      P("q7", "listening", "Listen. What does the speaker mean?", ["Yes, go ahead", "No, you can't", "Please wait"], "どうぞ = please, go ahead.", { audio: "はい、 どうぞ。", en: true }),
      P("q8", "listening", "Listen. What is the speaker asking?", ["May I close the window?", "May I open the window?", "Please close the window"], "しめて_も いい_ですか = may I close?", { audio: "まど_を しめて_も いい_ですか。", en: true }),
    ],
    writing: [
      W("w1", "Write in Japanese: 'May I take a photo?'", ["しゃしん_を とって_も いい_ですか。"]),
      W("w2", "Write in Japanese: 'You must not sit here.'", ["ここ_に すわって_は いけません。"]),
    ],
    speaking: { goal: "Ask permission politely and respond to rules.", opener: ["ここ_は わたし_の へや_です。 どうぞ、 はいって_ください。", "This is my room. Please come in."],
      prompts: ["Ask if you may sit down.", "Ask if you may use or open something.", "Respond to a rule Haru tells you."] },
    episode: { number: 15, title: "Liar", hook: "Listen for what people may and may not do.",
      summary: "Kousei considers leaving home for a high school with a strong music programme. The news shakes Tsubaki, and the people around her begin to see her real feelings for him." },
  },
  {
    unit: 17, kind: "episode", title: "Wants and purpose",
    canDo: "Say what you want and what you want to do.",
    vocabulary: [
      ["ほしい", "want (a thing)"], ["かいもの", "shopping"], ["かいます", "to buy"], ["ふく", "clothes"], ["ケーキ", "cake"],
      ["なにか", "something"], ["デパート", "department store"], ["みせ", "shop"], ["おしえます", "to teach"], ["じゃあ", "well then"],
    ],
    grammar: [
      { title: "N が ほしいです / ～たいです", explanation: "N が ほしいです = I want N. For actions, change ます to たい: たべます → たべたいです (I want to eat).",
        examples: [["あたらしい くつ_が ほしい_です。", "I want new shoes."], ["ケーキ_を たべたい_です。", "I want to eat cake."]] },
      { title: "place へ ... に いきます — go to do", explanation: "A ます-stem or an activity noun + に before いきます gives the purpose: かいもの_に いきます (go shopping).",
        examples: [["デパート_へ かいもの_に いきます。", "I'm going shopping at the department store."], ["ほん_を かい_に いきます。", "I'm going to buy a book."]] },
    ],
    dialogue: [
      ["A", "なにか ほしい_ですか。", "Do you want anything?"],
      ["B", "はい、 あたらしい かばん_が ほしい_です。", "Yes, I want a new bag."],
      ["A", "じゃあ、 デパート_へ かいもの_に いきましょう。", "Then let's go shopping at the department store."],
      ["B", "いい_です_ね。 ケーキ_も たべたい_です。", "Sounds good. I want to eat cake too."],
    ],
    questions: [
      P("q1", "vocabulary", "Choose the word for 'shopping'.", ["かいもの", "かいます", "みせ"], "かいもの means shopping."),
      P("q2", "vocabulary", "What does this word mean?", ["clothes", "shoes", "bag"], "ふく means clothes.", { ja: "ふく", en: true }),
      P("q3", "vocabulary", "Choose the word for 'to buy'.", ["かいます", "かきます", "かえります"], "かいます means to buy."),
      P("q4", "grammar", "Choose: I want a new bag.", ["あたらしい かばん_が ほしい_です。", "あたらしい かばん_に ほしい_です。", "あたらしい かばん_が ほしい_ます。"], "N が ほしいです."),
      P("q5", "grammar", "Choose: I want to eat cake.", ["ケーキ_を たべたい_です。", "ケーキ_を たべて_ください。", "ケーキ_を たべました。"], "たべます → たべたい."),
      P("q6", "reading", "Read: what does the writer want to buy?", ["Clothes", "Shoes", "Cake"], "ふく_を かいたい_です.", { ja: "どようび_に デパート_へ かいもの_に いきます。 ふく_を かいたい_です。", en: true }),
      P("q7", "listening", "Listen. What does the speaker want?", ["To drink something", "To eat something", "To buy something"], "のみたい = want to drink.", { audio: "なにか のみたい_です。", en: true }),
      P("q8", "listening", "Listen. Why is the speaker going out?", ["To buy a book", "To read a book", "To return a book"], "かい_に いきます = go to buy.", { audio: "ほん_を かい_に いきます。", en: true }),
    ],
    writing: [
      W("w1", "Write in Japanese: 'I want a new watch.'", ["あたらしい とけい_が ほしい_です。"]),
      W("w2", "Write in Japanese: 'I want to eat cake.'", ["ケーキ_を たべたい_です。", "ケーキ_が たべたい_です。"]),
    ],
    speaking: { goal: "Say what you want and want to do.", opener: ["こんにちは。 いま、 なに_が ほしい_ですか。", "Hello. What do you want right now?"],
      prompts: ["Say something you want (～が ほしいです).", "Say something you want to do (～たいです).", "Say where you'll go and why (～に いきます)."] },
    episode: { number: 16, title: "Two of a Kind", hook: "Listen for what people want and want to do.",
      summary: "Kousei starts teaching Nagi, a young pianist studying with Hiroko Seto. Kaori unexpectedly shows up and drags him out, and they go shopping before heading to school together." },
  },
  {
    unit: 18, kind: "episode", title: "Abilities and activities",
    canDo: "Say what you can and can't do, and what you're good at.",
    vocabulary: [
      ["できます", "can do"], ["へた", "bad at"], ["すこし", "a little"], ["ぜんぜん", "not at all (with a negative)"], ["まだ", "still / not yet"],
      ["うたいます", "to sing"], ["およぎます", "to swim"], ["にほんご", "Japanese (language)"], ["わかります", "to understand"], ["とても", "very"],
    ],
    grammar: [
      { title: "N が できます / ～こと が できます", explanation: "N が できます = can do N. For a verb, use the dictionary form + こと が できます.",
        examples: [["にほんご_が すこし できます。", "I can speak a little Japanese."], ["ピアノ_を ひく_こと_が できます。", "I can play the piano."]] },
      { title: "N が じょうず / へた です", explanation: "Say what someone is good or bad at with が. Don't use じょうず about yourself; say まだ へたです (still bad) to be modest.",
        examples: [["^ナギ_さん_は ピアノ_が じょうず_です。", "Nagi is good at the piano."], ["わたし_は うた_が へた_です。", "I'm bad at singing."]] },
    ],
    dialogue: [
      ["A", "^ナギ_さん_は ピアノ_が じょうず_です_ね。", "You're good at the piano, Nagi."],
      ["B", "いいえ、 まだ へた_です。", "No, I'm still bad."],
      ["A", "バイオリン_も できますか。", "Can you play the violin too?"],
      ["B", "いいえ、 ぜんぜん できません。", "No, not at all."],
    ],
    questions: [
      P("q1", "vocabulary", "Choose the word for 'a little'.", ["すこし", "ぜんぜん", "とても"], "すこし means a little."),
      P("q2", "vocabulary", "What does this word mean?", ["bad at", "good at", "can do"], "へた means bad at.", { ja: "へた", en: true }),
      P("q3", "vocabulary", "Choose the word for 'to swim'.", ["およぎます", "うたいます", "あるきます"], "およぎます means to swim."),
      P("q4", "grammar", "Choose: I can speak a little Japanese.", ["にほんご_が すこし できます。", "にほんご_を すこし できます。", "にほんご_が すこし できません。"], "できます takes が."),
      P("q5", "grammar", "Choose: I can't swim at all.", ["およぐ_こと_が ぜんぜん できません。", "およぐ_こと_が すこし できます。", "およぐ_こと_が とても できます。"], "ぜんぜん + negative = not at all."),
      P("q6", "reading", "Read: what is Takeshi bad at?", ["Singing", "The piano", "Swimming"], "うた_は へた_です.", { ja: "^タケシ_さん_は ピアノ_が とても じょうず_です。 でも、 うた_は へた_です。", en: true }),
      P("q7", "listening", "Listen. What is the speaker asking?", ["Can you cook?", "Do you like cooking?", "Did you cook?"], "りょうり_が できますか = can you cook?", { audio: "りょうり_が できますか。", en: true }),
      P("q8", "listening", "Listen. What does the speaker say?", ["They understand a little Japanese", "They don't understand Japanese", "They teach Japanese"], "すこし わかります = understand a little.", { audio: "にほんご_が すこし わかります。", en: true }),
    ],
    writing: [
      W("w1", "Write in Japanese: 'I can play the piano.'", ["ピアノ_が できます。", "ピアノ_を ひく_こと_が できます。", "わたし_は ピアノ_が できます。"]),
      W("w2", "Write in Japanese: 'I'm bad at singing.'", ["うた_が へた_です。", "わたし_は うた_が へた_です。"]),
    ],
    speaking: { goal: "Talk about what you can and can't do.", opener: ["こんにちは。 なに_が できますか。 スポーツ_は できますか。", "Hello. What can you do? Can you play any sports?"],
      prompts: ["Say one thing you can do and one you can't.", "Say what you're good or bad at.", "Ask Haru what they can do."] },
    episode: { number: 17, title: "Twilight", hook: "Listen for what people can and can't do.",
      summary: "Kousei can't bring himself to visit Kaori in hospital. Meanwhile Nagi opens up to him, and he tells her that it matters to play for someone." },
  },
  {
    unit: 19, kind: "episode", title: "Casual speech in anime",
    canDo: "Understand common casual forms and switch to polite ones.",
    vocabulary: [
      ["いく", "go (casual)"], ["たべる", "eat (casual)"], ["みる", "watch (casual)"], ["する", "do (casual)"], ["くる", "come (casual)"],
      ["うん", "yeah (casual yes)"], ["ううん", "nope (casual no)"], ["ほんとう", "really / true"], ["ねえ", "hey"], ["ぶんかさい", "school festival"],
    ],
    grammar: [
      { title: "Dictionary form = casual present", explanation: "Friends drop ます: いきます → いく, たべます → たべる, します → する. Questions often just rise in tone. Use polite forms with people you don't know well.",
        examples: [["あした がっこう_に いく？", "Are you going to school tomorrow?"], ["うん、 いく_よ。", "Yeah, I'm going."]] },
      { title: "Casual past and negative", explanation: "Casual past ends in た (みた, いった). Casual negative ends in ない (たべない, いかない). いこう means 'let's go'.",
        examples: [["きのう えいが_を みた。", "I saw a movie yesterday."], ["まだ たべない。", "I'm not eating yet."]] },
    ],
    dialogue: [
      ["A", "ねえ、 きょう ぶんかさい_に いく？", "Hey, are you going to the school festival today?"],
      ["B", "うん、 いく。 ^コウセイ_が ピアノ_を ひく_よ。", "Yeah, I'm going. Kousei is playing the piano."],
      ["A", "ほんとう？ いっしょに いこう。", "Really? Let's go together."],
      ["B", "うん！", "Yeah!"],
    ],
    questions: [
      P("q1", "vocabulary", "Choose the casual form of たべます.", ["たべる", "たべた", "たべない"], "Dictionary form: たべる."),
      P("q2", "vocabulary", "What does this word mean?", ["yeah (casual yes)", "no", "really?"], "うん is a casual yes.", { ja: "うん", en: true }),
      P("q3", "vocabulary", "Choose the casual form of します.", ["する", "した", "しない"], "します → する."),
      P("q4", "grammar", "Choose the polite version of: あした いく？", ["あした いきますか。", "あした いきました。", "あした いきません。"], "いく → いきます, plus か for the question."),
      P("q5", "grammar", "Choose the casual past of みます (saw).", ["みた", "みる", "みない"], "Casual past ends in た."),
      P("q6", "reading", "Read: when did the speaker see the movie?", ["Yesterday", "Today", "Tomorrow"], "きのう = yesterday.", { ja: "きのう えいが_を みた。 おもしろかった。", en: true }),
      P("q7", "listening", "Listen. Is the speaker going?", ["Yes", "No", "Maybe"], "うん、 いく_よ = yeah, I'm going.", { audio: "うん、 いく_よ。", en: true }),
      P("q8", "listening", "Listen. What does the speaker mean?", ["I'm not eating yet", "I already ate", "I'm eating now"], "まだ たべない = not eating yet.", { audio: "まだ たべない。", en: true }),
    ],
    writing: [
      W("w1", "Write the polite form of the casual question たべる？ (Will you eat?)", ["たべますか。"]),
      W("w2", "Write casually: 'Yeah, I'll go.'", ["うん、 いく。", "うん、 いく_よ。"]),
    ],
    speaking: { goal: "Recognise casual speech and answer it politely.", opener: ["ねえ、 きょう なに_する？", "Hey, what are you doing today?"],
      prompts: ["Answer Haru's casual question politely.", "Try one casual reply with うん or ううん.", "Ask Haru a question in casual form."], casual: true },
    episode: { number: 18, title: "Hearts Come Together", hook: "Notice how casually friends talk at the festival.",
      summary: "Kousei asks Nagi to perform with him at the school culture festival, hoping his music will reach Kaori. On stage he plays fast and fiercely, and Nagi has to fight to keep up." },
  },
  {
    unit: 20, kind: "episode", title: "Comparisons",
    canDo: "Compare two things and choose the best one.",
    vocabulary: [
      ["より", "than"], ["ほう", "side / (the one that is) more"], ["いちばん", "the most / number one"], ["どちら", "which (of two)"], ["どれ", "which (of three or more)"],
      ["はやい", "fast / early"], ["おそい", "slow / late"], ["ながい", "long"], ["みじかい", "short"], ["むずかしい", "difficult"],
    ],
    grammar: [
      { title: "A は B より ... です", explanation: "より means 'than': A は B より はやいです = A is faster than B.",
        examples: [["でんしゃ_は バス_より はやい_です。", "The train is faster than the bus."], ["きょう_は きのう_より さむい_です。", "Today is colder than yesterday."]] },
      { title: "どちら_が ... ですか / ～の ほう_が", explanation: "Ask which of two with A と B と どちら_が ... ですか. Answer with A の ほう_が ... です. For three or more, use いちばん.",
        examples: [["ピアノ_と バイオリン_と どちら_が むずかしい_ですか。", "Which is more difficult, piano or violin?"], ["バイオリン_の ほう_が むずかしい_です。", "The violin is more difficult."]] },
    ],
    dialogue: [
      ["A", "ピアノ_と バイオリン_と どちら_が むずかしい_ですか。", "Which is harder, piano or violin?"],
      ["B", "バイオリン_の ほう_が むずかしい_です。", "The violin is harder."],
      ["A", "なに_が いちばん すき_ですか。", "What do you like best?"],
      ["B", "ピアノ_が いちばん すき_です。", "I like the piano best."],
    ],
    questions: [
      P("q1", "vocabulary", "Choose the word for 'which (of two)'.", ["どちら", "どれ", "どこ"], "どちら is for a choice between two."),
      P("q2", "vocabulary", "What does this word mean?", ["difficult", "easy", "long"], "むずかしい means difficult.", { ja: "むずかしい", en: true }),
      P("q3", "vocabulary", "Choose the word for 'the most'.", ["いちばん", "より", "ほう"], "いちばん means number one, the most."),
      P("q4", "grammar", "Choose: The train is faster than the bus.", ["でんしゃ_は バス_より はやい_です。", "バス_は でんしゃ_より はやい_です。", "でんしゃ_より バス_は はやい_です。"], "A は B より ...: A is more ... than B."),
      P("q5", "grammar", "Choose the best answer to the question.", ["こうちゃ_の ほう_が すき_です。", "こうちゃ_が いちばん_です。", "こうちゃ_より すき_です。"], "Answer a which-of-two question with ～の ほう_が.", { ja: "コーヒー_と こうちゃ_と どちら_が すき_ですか。" }),
      P("q6", "reading", "Read: which is cheaper?", ["The bus", "The train", "They cost the same"], "バス_の ほう_が やすい_です.", { ja: "でんしゃ_は バス_より はやい_です。 でも、 バス_の ほう_が やすい_です。", en: true }),
      P("q7", "listening", "Listen. What does the speaker say?", ["This is the most delicious", "This isn't delicious", "This is more expensive"], "いちばん おいしい = the most delicious.", { audio: "これ_が いちばん おいしい_です。", en: true }),
      P("q8", "listening", "Listen. What is the speaker comparing?", ["Today is colder than yesterday", "Yesterday was colder than today", "Today is hotter than yesterday"], "きょう_は きのう_より さむい.", { audio: "きょう_は きのう_より さむい_です。", en: true }),
    ],
    writing: [
      W("w1", "Write in Japanese: 'The violin is more difficult than the piano.'", ["バイオリン_は ピアノ_より むずかしい_です。", "ピアノ_より バイオリン_の ほう_が むずかしい_です。"]),
      W("w2", "Write in Japanese: 'I like the piano best.'", ["ピアノ_が いちばん すき_です。"]),
    ],
    speaking: { goal: "Compare things and choose.", opener: ["こんにちは。 なつ_と ふゆ_と どちら_が すき_ですか。", "Hello. Which do you like better, summer or winter?"],
      prompts: ["Choose with ～の ほう_が.", "Compare two things with より.", "Say what you like best (いちばん)."] },
    episode: { number: 19, title: "Goodbye, Hero", hook: "Listen for choices and comparisons.",
      summary: "Moved by Kousei and Nagi's performance, Kaori decides to have surgery so she can stand on stage with him again. Kousei trains for his next competition while Kaori works through her rehabilitation." },
  },
  {
    unit: 21, kind: "episode", title: "Simple reasons",
    canDo: "Give and ask for simple reasons.",
    vocabulary: [
      ["どうして", "why"], ["から", "because (after a reason)"], ["だから", "so / that's why"], ["つかれました", "got tired"], ["ねむい", "sleepy"],
      ["いたい", "painful / it hurts"], ["あたま", "head"], ["おなか", "stomach"], ["かぜ", "a cold"], ["ねつ", "fever"],
    ],
    grammar: [
      { title: "reason から, result", explanation: "Put から after the reason, then say the result: ねつ_が あります_から、 やすみます (I have a fever, so I'll rest).",
        examples: [["かぜ_です_から、 がっこう_を やすみます。", "I have a cold, so I'm staying home from school."], ["ねむい_です_から、 ねます。", "I'm sleepy, so I'll go to bed."]] },
      { title: "どうしてですか / ～からです", explanation: "Ask why with どうして. Answer with the reason + から (です). だから starts a new sentence: 'so ...'.",
        examples: [["どうして やすみましたか。", "Why were you absent?"], ["あたま_が いたい_です。 だから、 やすみます。", "My head hurts. So I'll rest."]] },
    ],
    dialogue: [
      ["A", "どうして きのう がっこう_を やすみましたか。", "Why were you absent from school yesterday?"],
      ["B", "ねつ_が ありました_から。", "Because I had a fever."],
      ["A", "だいじょうぶ_ですか。", "Are you OK?"],
      ["B", "はい、 いま_は げんき_です。", "Yes, I'm fine now."],
    ],
    questions: [
      P("q1", "vocabulary", "Choose the word for 'why'.", ["どうして", "どこ", "いつ"], "どうして means why."),
      P("q2", "vocabulary", "What does this word mean?", ["sleepy", "tired", "sick"], "ねむい means sleepy.", { ja: "ねむい", en: true }),
      P("q3", "vocabulary", "Choose the word for 'head'.", ["あたま", "おなか", "ねつ"], "あたま means head."),
      P("q4", "grammar", "Choose: I'm tired, so I'll rest.", ["つかれました_から、 やすみます。", "やすみます_から、 つかれました。", "つかれました_から、 れんしゅうします。"], "Reason + から, then the result."),
      P("q5", "grammar", "Choose the answer to どうして? (Because I have a fever.)", ["ねつ_が あります_から。", "ねつ_が あります_か。", "ねつ_が ありません_から。"], "～から gives the reason."),
      P("q6", "reading", "Read: why won't the writer eat dinner?", ["Their stomach hurts", "They aren't hungry", "They already ate"], "おなか_が いたい_です. だから ...", { ja: "きょう_は おなか_が いたい_です。 だから、 ばんごはん_を たべません。", en: true }),
      P("q7", "listening", "Listen. Why is the speaker resting?", ["They caught a cold", "They're sleepy", "They're busy"], "かぜ_を ひきました = caught a cold.", { audio: "かぜ_を ひきました_から、 やすみます。", en: true }),
      P("q8", "listening", "Listen. What is the speaker asking?", ["Why do you study Japanese?", "When do you study Japanese?", "Where do you study Japanese?"], "どうして = why.", { audio: "どうして にほんご_を べんきょうしますか。", en: true }),
    ],
    writing: [
      W("w1", "Write in Japanese: 'I'm sleepy, so I'll go to bed.'", ["ねむい_です_から、 ねます。", "ねむい_から、 ねます。"]),
      W("w2", "Write in Japanese: 'Why?'", ["どうして_ですか。", "どうして。"]),
    ],
    speaking: { goal: "Give and ask for simple reasons.", opener: ["こんにちは。 どうして にほんご_を べんきょうして_いますか。", "Hello. Why are you studying Japanese?"],
      prompts: ["Give a reason with ～から.", "Ask Haru どうして about something.", "Use だから once."] },
    episode: { number: 20, title: "Hand in Hand", hook: "Listen for reasons: why people do what they do.",
      summary: "Kousei goes to visit Kaori but turns back when he sees Watari already there. Tsubaki grows frustrated that Kousei won't face his own feelings." },
  },
  {
    unit: 22, kind: "episode", title: "Everyday messages",
    canDo: "Read short notices and messages, and exchange quick updates.",
    vocabulary: [
      ["ゆき", "snow"], ["さむい", "cold (weather)"], ["てんき", "weather"], ["やすみ", "day off / closed"], ["じゅぎょう", "class / lesson"],
      ["から", "from (a time or place)"], ["まで", "until / to"], ["ごめんなさい", "I'm sorry"], ["はやく", "early / quickly"], ["メッセージ", "message"],
    ],
    grammar: [
      { title: "... から ... まで — from ... until ...", explanation: "から marks a starting time or place and まで the end: くじ_から さんじ_まで (from 9 until 3).",
        examples: [["じゅぎょう_は くじ_から さんじ_まで_です。", "Class is from 9 until 3."], ["しゅうまつ_は やすみ_です。", "We're closed at the weekend."]] },
      { title: "ね and よ in short messages", explanation: "ね seeks agreement ('isn't it?'). よ tells the listener something new ('you know').",
        examples: [["きょう_は さむい_です_ね。", "It's cold today, isn't it?"], ["あした_は ゆき_です_よ。", "It'll snow tomorrow, you know."]] },
    ],
    dialogue: [
      ["A", "きょう_は さむい_です_ね。", "It's cold today, isn't it?"],
      ["B", "はい。 そと_は ゆき_です_よ。", "Yes. It's snowing outside."],
      ["A", "ごめんなさい、 きょう_は いきません。", "Sorry, I'm not going today."],
      ["B", "わかりました。 また あした。", "OK. See you tomorrow."],
    ],
    questions: [
      P("q1", "vocabulary", "Choose the word for 'snow'.", ["ゆき", "あめ", "てんき"], "ゆき means snow."),
      P("q2", "vocabulary", "What does this word mean?", ["day off / closed", "open", "busy"], "やすみ means a day off or closed.", { ja: "やすみ", en: true }),
      P("q3", "vocabulary", "Choose the word for 'I'm sorry'.", ["ごめんなさい", "ありがとう", "おねがいします"], "ごめんなさい is an apology."),
      P("q4", "grammar", "Choose: The shop is open from 10 until 6.", ["みせ_は じゅうじ_から ろくじ_まで_です。", "みせ_は じゅうじ_まで ろくじ_から_です。", "みせ_は じゅうじ_と ろくじ_です。"], "から = from, まで = until."),
      P("q5", "grammar", "Choose: It's cold, isn't it?", ["さむい_です_ね。", "さむい_です_か。", "さむかった_です。"], "ね seeks agreement."),
      P("q6", "reading", "Read the notice: what happens tomorrow?", ["School is closed because of snow", "School starts late", "There is a test"], "ゆき_です_から、 がっこう_は やすみ_です.", { ja: "おしらせ。 あした_は ゆき_です_から、 がっこう_は やすみ_です。", en: true }),
      P("q7", "listening", "Listen. Until when is the library open?", ["5 p.m.", "5 a.m.", "9 p.m."], "ごご ごじ_まで = until 5 p.m.", { audio: "としょかん_は ごご ごじ_まで_です。", en: true }),
      P("q8", "listening", "Listen. What is the message?", ["Go home early; it's snowing", "Come to school early", "It will snow next week"], "はやく かえって ください = please go home early.", { audio: "はやく かえって_ください。 ゆき_です_よ。", en: true }),
    ],
    writing: [
      W("w1", "Write a short message: 'Sorry, I'm not going today.'", ["ごめんなさい、 きょう_は いきません。", "すみません、 きょう_は いきません。"]),
      W("w2", "Write in Japanese: 'Class is from 9 until 3.'", ["じゅぎょう_は くじ_から さんじ_まで_です。"]),
    ],
    speaking: { goal: "Exchange a short message about plans and the weather.", opener: ["もしもし。 そと_は ゆき_です_よ。 きょう、 だいじょうぶ_ですか。", "Hello? It's snowing outside. Are you OK for today?"],
      prompts: ["Say whether you can come today, with a reason.", "Talk about the weather using ね or よ.", "Agree on a time with ～から / ～まで."] },
    episode: { number: 21, title: "Snow", hook: "Notice weather words and short messages.",
      summary: "Kaori's condition suddenly worsens, and Kousei is shaken to the core. Feeling that music takes away everyone he loves, he turns away from the piano again." },
  },
  {
    unit: 23, kind: "episode", title: "Handling something new",
    canDo: "Ask for directions, ask for clarification and confirm what you heard.",
    vocabulary: [
      ["わかりません", "I don't understand"], ["いみ", "meaning"], ["えいご", "English"], ["みち", "road / way"], ["ちかく", "nearby"],
      ["まっすぐ", "straight ahead"], ["みぎ", "right"], ["ひだり", "left"], ["まがります", "to turn"], ["そして", "and then"],
    ],
    grammar: [
      { title: "Asking for clarification", explanation: "Say すみません、よく わかりません when you're lost. Ask えいご_で なん_ですか for a translation, or ～は どういう いみ_ですか for a meaning.",
        examples: [["すみません、 よく わかりません。", "Sorry, I don't really understand."], ["えいご_で なん_ですか。", "What is it in English?"]] },
      { title: "Linking steps with the て-form", explanation: "The て-form links actions in order: まっすぐ いって、 みぎ_に まがって ください (go straight, then turn right).",
        examples: [["まっすぐ いって、 みぎ_に まがって_ください。", "Go straight, then turn right."], ["えき_の ちかく_に としょかん_が あります。", "There's a library near the station."]] },
    ],
    dialogue: [
      ["A", "すみません、 えき_は どこ_ですか。", "Excuse me, where is the station?"],
      ["B", "まっすぐ いって、 ひだり_に まがって_ください。", "Go straight, then turn left."],
      ["A", "すみません、 もういちど ゆっくり おねがいします。", "Sorry, once more slowly, please."],
      ["B", "まっすぐ、 そして ひだり_です。", "Straight, and then left."],
    ],
    questions: [
      P("q1", "vocabulary", "Choose the word for 'right' (direction).", ["みぎ", "ひだり", "まっすぐ"], "みぎ means right."),
      P("q2", "vocabulary", "What does this word mean?", ["meaning", "question", "answer"], "いみ means meaning.", { ja: "いみ", en: true }),
      P("q3", "vocabulary", "Choose the word for 'nearby'.", ["ちかく", "みち", "えき"], "ちかく means nearby."),
      P("q4", "grammar", "Choose: I don't really understand.", ["よく わかりません。", "よく わかります。", "よく ききません。"], "わかりません = don't understand."),
      P("q5", "grammar", "Choose: Go straight, then turn right.", ["まっすぐ いって、 みぎ_に まがって_ください。", "まっすぐ いきます、 みぎ_を まがりました。", "まっすぐ いって、 みぎ_が まがって_ください。"], "て-form links steps; に marks the direction."),
      P("q6", "reading", "Read: how far is the library from the station?", ["Five minutes straight ahead", "Five minutes to the left", "Next to the school"], "えき_から まっすぐ ごふん_です.", { ja: "えき_の ちかく_に としょかん_が あります。 えき_から まっすぐ ごふん_です。", en: true }),
      P("q7", "listening", "Listen. What is the speaker asking?", ["What is it in English?", "Can you speak English?", "Is this English?"], "えいご_で なん_ですか.", { audio: "えいご_で なん_ですか。", en: true }),
      P("q8", "listening", "Listen. Which way should you turn?", ["Left", "Right", "Go straight"], "ひだり means left.", { audio: "ひだり_に まがって_ください。", en: true }),
    ],
    writing: [
      W("w1", "Write in Japanese: 'Excuse me, I don't understand.'", ["すみません、 わかりません。", "すみません、 よく わかりません。"]),
      W("w2", "Write in Japanese: 'Please say it once more, slowly.'", ["もういちど ゆっくり いって_ください。", "ゆっくり もういちど いって_ください。", "もういちど ゆっくり おねがいします。"]),
    ],
    speaking: { goal: "Ask for directions and clarification in a new place.", opener: ["こんにちは。 なにか こまって_いますか。", "Hello. Do you need some help?"],
      prompts: ["Ask where a place is.", "Ask Haru to repeat or slow down.", "Repeat the directions back to check."] },
    episode: { number: 22, title: "Spring Wind", hook: "Listen for how people support each other through something new.",
      summary: "Kousei realises how many people have carried him this far, and he walks onto the competition stage carrying everything they gave him, playing in the hope that his music reaches Kaori." },
  },
  {
    unit: 24, kind: "final", title: "Season final",
    canDo: "Show what you can do across the whole season, in your chosen script.",
    vocabulary: [
      ["よろしく_おねがいします", "Pleased to meet you"], ["だれ", "who"], ["どこ", "where"], ["いくら", "how much"], ["まいにち", "every day"],
      ["いっしょに", "together"], ["できます", "can do"], ["ほしい", "want (a thing)"], ["どうして", "why"], ["わかりません", "I don't understand"],
      ["やさい", "vegetables"], ["りんご", "apple"],
    ],
    grammar: [
      { title: "Polite verb endings", explanation: "ます (do), ません (don't), ました (did), ませんでした (didn't), ましょう (let's), ませんか (won't you?), たいです (want to).",
        examples: [["きのう えいが_を みました。", "I watched a movie yesterday."], ["いっしょに かえりませんか。", "Won't you go home with me?"]] },
      { title: "Linking ideas", explanation: "て-form links steps and makes requests. から gives a reason. より compares.",
        examples: [["さむい_です_から、 かえりましょう。", "It's cold, so let's go home."], ["バス_より でんしゃ_の ほう_が はやい_です。", "The train is faster than the bus."]] },
    ],
    dialogue: [
      ["A", "しゅうまつ、 なに_を しましたか。", "What did you do at the weekend?"],
      ["B", "ともだち_と えいが_を みました。 とても よかった_です。", "I watched a movie with a friend. It was really good."],
      ["A", "いい_です_ね。 こんど、 いっしょに いきませんか。", "Nice. Would you like to go together next time?"],
      ["B", "はい、 ぜひ！", "Yes, I'd love to!"],
    ],
    questions: [
      P("q1", "vocabulary", "Choose 'Pleased to meet you'.", ["よろしく_おねがいします", "おやすみなさい", "いただきます"], "よろしく おねがいします closes an introduction.", { objective: "u01-vocabulary" }),
      P("q2", "grammar", "Choose: Is that person a student?", ["あの ひと_は がくせい_ですか。", "あの ひと_は がくせい_じゃ ありません。", "あの ひと_の がくせい_です。"], "か makes a question.", { objective: "u02-grammar" }),
      P("q3", "grammar", "Choose: It's Watari's bag.", ["^ワタリ_さん_の かばん_です。", "^ワタリ_さん_は かばん_です。", "^ワタリ_さん_が かばん_です。"], "の shows possession.", { objective: "u03-grammar" }),
      P("q4", "listening", "Listen. What is being asked?", ["Whose shoes are those over there?", "What are those shoes?", "Where are the shoes?"], "あれ_は だれ_の くつ_ですか.", { audio: "あれ_は だれ_の くつ_ですか。", en: true, objective: "u04-listening" }),
      P("q5", "grammar", "Choose: There is a dog in the park.", ["こうえん_に いぬ_が います。", "こうえん_に いぬ_が あります。", "こうえん_を いぬ_が います。"], "Animals take います.", { objective: "u05-grammar" }),
      P("q6", "listening", "Listen. What time is it?", ["8:30 a.m.", "8:30 p.m.", "4:30 a.m."], "ごぜん はちじ はん = 8:30 a.m.", { audio: "ごぜん はちじ はん_です。", en: true, objective: "u06-listening" }),
      P("q7", "grammar", "Choose: I didn't drink coffee yesterday.", ["きのう コーヒー_を のみませんでした。", "きのう コーヒー_を のみません。", "あした コーヒー_を のみませんでした。"], "ませんでした is the past negative.", { objective: "u08-grammar" }),
      P("q8", "reading", "Read: how does the writer get to school?", ["By bus, with Tsubaki", "On foot, with Tsubaki", "By bus, alone"], "バス_で, ^ツバキ_さん_と いっしょに.", { ja: "まいあさ バス_で がっこう_に いきます。 ^ツバキ_さん_と いっしょに いきます。", en: true, objective: "u09-reading" }),
      P("q9", "listening", "Listen. How many apples?", ["Four", "Three", "Eight"], "よっつ = four.", { audio: "りんご_を よっつ ください。", en: true, objective: "u10-listening" }),
      P("q10", "vocabulary", "What does this word mean?", ["old (things)", "new", "cheap"], "ふるい means old.", { ja: "ふるい", en: true, objective: "u11-vocabulary" }),
      P("q11", "grammar", "Choose: I don't like vegetables much.", ["やさい_は あまり すき_じゃ ありません。", "やさい_は とても すき_です。", "やさい_が だいすき_です。"], "あまり + negative.", { objective: "u12-grammar" }),
      P("q12", "listening", "Listen. What is the speaker doing?", ["Inviting you to go home together", "Asking you to wait", "Saying goodbye"], "～ませんか is an invitation.", { audio: "いっしょに かえりませんか。", en: true, objective: "u13-listening" }),
      P("q13", "grammar", "Choose the て-form of かきます (to write).", ["かいて", "かきて", "かって"], "～きます → ～いて.", { objective: "u14-grammar" }),
      P("q14", "reading", "Read: what is Kaori doing?", ["Listening", "Playing the piano", "Sleeping"], "^カオリ_さん_は きいて います.", { ja: "いま ^コウセイ_は ピアノ_を ひいて_います。 ^カオリ_さん_は きいて_います。", en: true, objective: "u15-reading" }),
      P("q15", "grammar", "Choose: May I go home now?", ["もう かえって_も いい_ですか。", "もう かえって_は いけません。", "もう かえりましょう。"], "～ても いいですか asks permission.", { objective: "u16-grammar" }),
      P("q16", "listening", "Listen. What does the speaker want?", ["A new piano", "To play the piano", "An old piano"], "あたらしい ピアノ_が ほしい.", { audio: "あたらしい ピアノ_が ほしい_です。", en: true, objective: "u17-listening" }),
      P("q17", "vocabulary", "Choose the word for 'can do'.", ["できます", "わかります", "あります"], "できます means can do.", { objective: "u18-vocabulary" }),
      P("q18", "grammar", "Choose the polite version of: きのう みた。", ["きのう みました。", "きのう みます。", "きのう みません。"], "みた → みました.", { objective: "u19-grammar" }),
      P("q19", "reading", "Read: why does the writer take the train?", ["The train is faster", "The train is cheaper", "The bus isn't running"], "でんしゃ_の ほう_が はやい_です_から.", { ja: "バス_より でんしゃ_の ほう_が はやい_です_から、 でんしゃ_で いきます。", en: true, objective: "u21-reading" }),
      P("q20", "listening", "Listen. What does the speaker want?", ["To hear it again", "To leave", "To buy something"], "もういちど おねがいします = once more, please.", { audio: "すみません、 もういちど おねがいします。", en: true, objective: "u23-listening" }),
    ],
    writing: [
      W("w1", "Write in Japanese: 'Nice to meet you. I'm Kousei. I'm a student.'", ["はじめまして。 ^コウセイ_です。 がくせい_です。", "はじめまして。 わたし_は ^コウセイ_です。 がくせい_です。"], "u01-writing"),
      W("w2", "Write in Japanese: 'Yesterday I went to the library by train.'", ["きのう でんしゃ_で としょかん_に いきました。", "きのう でんしゃ_で としょかん_へ いきました。"], "u09-writing"),
      W("w3", "Write in Japanese: 'It's cold, so let's go home.'", ["さむい_です_から、 かえりましょう。", "さむい_から、 かえりましょう。"], "u21-writing"),
    ],
    speaking: { goal: "Hold a short conversation: introduce yourself, describe your week and make a plan with a reason.", opener: ["こんにちは！ まず、 じこしょうかい_を して_ください。", "Hello! First, please introduce yourself."],
      prompts: ["Introduce yourself.", "Describe your routine or what you did yesterday.", "Make a plan with Haru and give a reason."] },
    episode: null,
  },
];
