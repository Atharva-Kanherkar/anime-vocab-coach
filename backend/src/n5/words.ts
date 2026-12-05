/** Word units: the rest of the N5 core vocabulary, grouped by where you'd meet it. Notation as in ./study-a.ts. */
import { P, W, type UnitSource } from "./curriculum";

export const FOOD: UnitSource = {
  kind: "study", title: "Words: food and drink",
  canDo: "Name everyday food and drink, order it, and say what you eat.",
  notes: [
    { heading: "Meals are ごはん", body: ["ごはん is cooked rice, and also a meal. Add the time of day: あさごはん (breakfast), ひるごはん (lunch), ばんごはん (dinner).", "Some food words start with お: おちゃ, おさけ, おかし, おべんとう. The お is part of the everyday word, so keep it."],
      trap: "はし means chopsticks and also bridge. Context decides, and the two are said with a different pitch." },
  ],
  vocabulary: [
    ["ごはん", "rice; a meal"], ["あさごはん", "breakfast"], ["ひるごはん", "lunch"], ["ばんごはん", "dinner"], ["にく", "meat"], ["さかな", "fish"],
    ["やさい", "vegetables"], ["たまご", "egg"], ["おかし", "sweets, snacks"], ["おちゃ", "green tea"], ["こうちゃ", "black tea"], ["ぎゅうにゅう", "milk"],
    ["おさけ", "sake; alcohol"], ["しお", "salt"], ["さとう", "sugar"], ["しょうゆ", "soy sauce"], ["りょうり", "cooking; a dish"], ["たべもの", "food"],
    ["のみもの", "a drink"], ["はし", "chopsticks"], ["さら", "plate"], ["ちゃわん", "rice bowl"], ["コップ", "glass, cup"], ["おべんとう", "boxed lunch"],
    ["あまい", "sweet"], ["からい", "spicy, hot"],
  ],
  grammar: [
    { title: "Ordering: ～を ください and ～に します", explanation: "～を ください asks for something. ～_に します says what you choose.",
      examples: [["おちゃ_を ください。", "Green tea, please."], ["わたし_は さかな_に します。", "I'll have the fish."], ["ぎゅうにゅう_を ふたつ ください。", "Two milks, please."]] },
    { title: "Saying what you eat and drink", explanation: "Use を with たべます and のみます, and とても, あまり or ぜんぜん for how much.",
      examples: [["まいあさ パン_と たまご_を たべます。", "I have bread and eggs every morning."], ["にく_は あまり たべません。", "I don't eat much meat."], ["この カレー_は からい_です。", "This curry is spicy."]] },
  ],
  dialogue: [
    ["A", "いらっしゃいませ。 なに_に しますか。", "Welcome. What will you have?"],
    ["B", "さかな_の おべんとう_を ください。", "The fish boxed lunch, please."],
    ["A", "のみもの_は？", "And to drink?"],
    ["B", "おちゃ_を おねがい_します。", "Green tea, please."],
  ],
  questions: [
    P("q1", "vocabulary", "Choose the word for 'breakfast'.", ["あさごはん", "ばんごはん", "ひるごはん"], "あさ is morning: あさごはん. ばんごはん is dinner."),
    P("q2", "vocabulary", "What does this word mean?", ["milk", "beef", "sugar"], "ぎゅうにゅう is milk.", { ja: "ぎゅうにゅう", en: true }),
    P("q3", "vocabulary", "Choose the word for 'vegetables'.", ["やさい", "くだもの", "さかな"], "やさい is vegetables; くだもの is fruit."),
    P("q4", "vocabulary", "What does this word mean?", ["soy sauce", "salt", "sugar"], "しょうゆ is soy sauce.", { ja: "しょうゆ", en: true }),
    P("q5", "vocabulary", "Which one is sweet?", ["さとう", "しお", "しょうゆ"], "さとう is sugar. しお is salt."),
    P("q6", "grammar", "Choose: Green tea, please.", ["おちゃ_を ください。", "おちゃ_が ください。", "おちゃ_に ください。"], "The thing you ask for takes を before ください."),
    P("q7", "grammar", "You are ordering. Choose: I'll have the fish.", ["さかな_に します。", "さかな_を します。", "さかな_で します。"], "Choosing is ～_に します."),
    P("q8", "grammar", "Choose: I don't eat much meat.", ["にく_は あまり たべません。", "にく_は あまり たべます。", "にく_は とても たべません。"], "あまり needs a negative."),
    P("q9", "reading", "Read: what did the writer have for lunch?", ["A boxed lunch", "Bread", "Nothing"], "ひるごはん_は おべんとう_を たべました.", { ja: "あさごはん_は パン_でした。 ひるごはん_は おべんとう_を たべました。", en: true }),
    P("q10", "reading", "Read: what does the writer drink?", ["Black tea", "Coffee", "Milk"], "コーヒー_は のみません。 こうちゃ_を のみます.", { ja: "コーヒー_は のみません。 こうちゃ_を のみます。", en: true }),
    P("q11", "listening", "Listen. What does the customer order?", ["Two teas and a cake", "One tea and two cakes", "Two coffees and a cake"], "おちゃ_を ふたつ, ケーキ_を ひとつ.", { audio: "おちゃ_を ふたつ_と ケーキ_を ひとつ ください。", en: true }),
    P("q12", "listening", "Listen. How is the curry?", ["A little spicy", "Very sweet", "Not spicy at all"], "ちょっと からい: a little spicy.", { audio: "この カレー_は ちょっと からい_です。", en: true }),
  ],
  writing: [
    W("w1", "Write in Japanese: 'Water, please.'", ["みず_を ください。", "おみず_を ください。"]),
    W("w2", "Write in Japanese: 'I eat fish every day.'", ["まいにち さかな_を たべます。"]),
  ],
  speaking: { goal: "Order food and talk about what you eat.", opener: ["いらっしゃいませ。 なに_に しますか。", "Welcome. What will you have?"],
    prompts: ["Order a food and a drink with ～_を ください.", "Say what you usually eat for breakfast.", "Say one food you don't eat much."] },
};

export const HOME: UnitSource = {
  kind: "study", title: "Words: home and everyday things",
  canDo: "Name the rooms and things at home, and say where they are.",
  notes: [
    { heading: "Inside a Japanese home", body: ["You take your shoes off in the げんかん, the entrance hall. おふろ is the bath, usually a separate room from the トイレ."],
      trap: "でんき means electricity and also the light: でんき_を つけて ください is turn on the light." },
  ],
  vocabulary: [
    ["いえ", "house"], ["へや", "room"], ["だいどころ", "kitchen"], ["おふろ", "bath"], ["げんかん", "entrance hall"], ["まど", "window"],
    ["ドア", "door"], ["テーブル", "table"], ["ベッド", "bed"], ["れいぞうこ", "fridge"], ["でんき", "light; electricity"], ["かぎ", "key"],
    ["しんぶん", "newspaper"], ["ざっし", "magazine"], ["じしょ", "dictionary"], ["さいふ", "wallet"], ["めがね", "glasses"], ["しゃしん", "photo"],
    ["カメラ", "camera"], ["かみ", "paper"], ["はこ", "box"], ["にもつ", "luggage"], ["でんわ", "telephone"], ["てがみ", "letter"],
    ["きって", "stamp"], ["ふうとう", "envelope"],
  ],
  grammar: [
    { title: "Where things are at home", explanation: "Things take あります, and the place takes に.",
      examples: [["かぎ_は テーブル_の うえ_に あります。", "The key is on the table."], ["れいぞうこ_は だいどころ_に あります。", "The fridge is in the kitchen."], ["わたし_の へや_に ベッド_と つくえ_が あります。", "There's a bed and a desk in my room."]] },
    { title: "Things you lose and look for", explanation: "が ありません says something isn't there.",
      examples: [["さいふ_が ありません。", "My wallet isn't here."], ["めがね_は どこ_ですか。", "Where are my glasses?"]] },
  ],
  dialogue: [
    ["A", "かぎ_が ありません。 しりませんか。", "I can't find the key. Do you know where it is?"],
    ["B", "げんかん_の テーブル_の うえ_に ありました_よ。", "It was on the table in the entrance."],
    ["A", "あ、 ありました。 ありがとう。", "Oh, there it is. Thanks."],
    ["B", "さいふ_と めがね_も わすれないで ください_ね。", "Don't forget your wallet and glasses either."],
  ],
  questions: [
    P("q1", "vocabulary", "Choose the word for 'window'.", ["まど", "ドア", "かぎ"], "まど is a window; ドア is a door."),
    P("q2", "vocabulary", "What does this word mean?", ["kitchen", "bath", "entrance hall"], "だいどころ is the kitchen.", { ja: "だいどころ", en: true }),
    P("q3", "vocabulary", "Choose the word for 'wallet'.", ["さいふ", "かばん", "はこ"], "さいふ is a wallet."),
    P("q4", "vocabulary", "What does this word mean?", ["fridge", "television", "light"], "れいぞうこ is a fridge.", { ja: "れいぞうこ", en: true }),
    P("q5", "vocabulary", "Where do you take off your shoes when you come in?", ["げんかん", "だいどころ", "おふろ"], "The げんかん is the entrance hall."),
    P("q6", "vocabulary", "You want to read the news. What do you pick up?", ["しんぶん", "じしょ", "てがみ"], "しんぶん is a newspaper."),
    P("q7", "grammar", "Choose: The key is on the table.", ["かぎ_は テーブル_の うえ_に あります。", "かぎ_は テーブル_の うえ_に います。", "かぎ_は テーブル_の うえ_で あります。"], "A key is a thing: あります, with に for the place."),
    P("q8", "grammar", "Choose: There's a bed in my room.", ["わたし_の へや_に ベッド_が あります。", "わたし_の へや_で ベッド_が あります。", "わたし_の へや_に ベッド_を あります。"], "Existence: place に, thing が, あります."),
    P("q9", "reading", "Read: where are the glasses?", ["On the desk by the window", "By the door", "In the kitchen"], "まど_の ちかく_の つくえ_の うえ.", { ja: "めがね_は まど_の ちかく_の つくえ_の うえ_に あります。", en: true }),
    P("q10", "reading", "Read: what does the writer want?", ["A new camera", "A new phone", "An old camera"], "あたらしい カメラ_が ほしい.", { ja: "あたらしい カメラ_が ほしい_です。 いま_の カメラ_は ふるい_です。", en: true }),
    P("q11", "listening", "Listen. What can't the speaker find?", ["Their wallet", "Their key", "Their glasses"], "さいふ_が ありません.", { audio: "さいふ_が ありません。 どこ_に ありますか。", en: true }),
    P("q12", "listening", "Listen. What should you turn on?", ["The light", "The TV", "The heater"], "でんき_を つけて: turn on the light.", { audio: "へや_が くらい_です_から、 でんき_を つけて ください。", en: true }),
  ],
  writing: [
    W("w1", "Write in Japanese: 'Where is the key?'", ["かぎ_は どこ_ですか。", "かぎ_は どこ_に ありますか。"]),
    W("w2", "Write in Japanese: 'There is a fridge in the kitchen.'", ["だいどころ_に れいぞうこ_が あります。"]),
  ],
  speaking: { goal: "Describe your home and find lost things.", opener: ["こんにちは！ あなた_の へや_に なに_が ありますか。", "Hi! What's in your room?"],
    prompts: ["Name three things in your room.", "Say where your keys or wallet are.", "Ask Haru where something is."] },
};

export const PEOPLE: UnitSource = {
  kind: "study", title: "Words: people, body and clothes",
  canDo: "Describe what people look like, what they wear, and where it hurts.",
  notes: [
    { heading: "Body words in everyday phrases", body: ["Body words are mostly used in set phrases. Learn the phrase, not just the word."],
      table: { head: ["phrase", "meaning"], rows: [
        ["あたま_が いたい_です", "I have a headache"], ["おなか_が いたい_です", "I have a stomach ache"], ["せ_が たかい_です", "is tall"], ["て_を あらいます", "wash your hands"], ["め_が おおきい_です", "has big eyes"]] },
      trap: "はな is nose and also flower. Context decides, and the pitch differs." },
  ],
  vocabulary: [
    ["あたま", "head"], ["かお", "face"], ["め", "eye"], ["みみ", "ear"], ["はな", "nose; flower"], ["くち", "mouth"], ["て", "hand"],
    ["あし", "foot, leg"], ["おなか", "stomach"], ["からだ", "body"], ["せ", "height (of a person)"], ["こえ", "voice"], ["ふく", "clothes"],
    ["うわぎ", "jacket"], ["コート", "coat"], ["セーター", "sweater"], ["ズボン", "trousers"], ["スカート", "skirt"], ["くつした", "socks"],
    ["ぼうし", "hat"], ["ネクタイ", "tie"], ["ポケット", "pocket"], ["おとな", "adult"], ["こども", "child"], ["おとこ", "man"], ["おんな", "woman"],
    ["かた", "person (polite)"], ["みなさん", "everyone (polite)"],
  ],
  grammar: [
    { title: "Describing people: X_は Y_が ～", explanation: "Name the person with は, then the feature with が: せ_が たかい means tall.",
      examples: [["^タナカ_さん_は せ_が たかい_です。", "Tanaka is tall."], ["ねこ_は め_が おおきい_です。", "The cat has big eyes."], ["あたま_が いたい_です。", "I have a headache."]] },
    { title: "What someone is wearing", explanation: "Use ～て います for what someone has on now: きて for tops and coats, はいて for trousers and shoes, かぶって for hats.",
      examples: [["あかい セーター_を きて います。", "I'm wearing a red sweater."], ["くろい ズボン_を はいて います。", "I'm wearing black trousers."], ["ぼうし_を かぶって います。", "I'm wearing a hat."]] },
  ],
  dialogue: [
    ["A", "^ケン_さん_は どの ひと_ですか。", "Which one is Ken?"],
    ["B", "あの せ_が たかい ひと_です。", "That tall person."],
    ["A", "あおい コート_を きて いる ひと_ですか。", "The one wearing a blue coat?"],
    ["B", "はい。 くろい ぼうし_も かぶって います。", "Yes. He's wearing a black hat too."],
  ],
  questions: [
    P("q1", "vocabulary", "Choose the word for 'ear'.", ["みみ", "め", "はな"], "みみ is ear; め is eye; はな is nose."),
    P("q2", "vocabulary", "What does this word mean?", ["stomach", "back", "head"], "おなか is stomach.", { ja: "おなか", en: true }),
    P("q3", "vocabulary", "Choose the word for 'mouth'.", ["くち", "て", "あし"], "くち is mouth."),
    P("q4", "vocabulary", "What does this word mean?", ["socks", "shoes", "trousers"], "くつした is socks: くつ (shoes) + した (under).", { ja: "くつした", en: true }),
    P("q5", "vocabulary", "Choose the word for 'child'.", ["こども", "おとな", "おとこ"], "こども is child; おとな is adult."),
    P("q6", "grammar", "Choose: Tanaka is tall.", ["^タナカ_さん_は せ_が たかい_です。", "^タナカ_さん_は せ_を たかい_です。", "^タナカ_さん_は せ_に たかい_です。"], "The feature takes が."),
    P("q7", "grammar", "Choose: I have a headache.", ["あたま_が いたい_です。", "あたま_を いたい_です。", "あたま_に いたい_です。"], "What hurts takes が."),
    P("q8", "grammar", "Choose: She is wearing a skirt.", ["スカート_を はいて います。", "スカート_を きて います。", "スカート_を かぶって います。"], "Skirts, trousers and shoes: はく."),
    P("q9", "reading", "Read: what is the teacher wearing?", ["Glasses and a white shirt", "A hat", "A black coat"], "めがね_を かけて、 しろい シャツ_を きて います.", { ja: "せんせい_は めがね_を かけて、 しろい シャツ_を きて います。", en: true }),
    P("q10", "reading", "Read: what's wrong with the writer?", ["A stomach ache, no fever", "A fever", "A headache"], "おなか_が いたい, ねつ_は ありません.", { ja: "きのう_から おなか_が いたい_です。 ねつ_は ありません。", en: true }),
    P("q11", "listening", "Listen. What is the man wearing?", ["A blue tie", "A blue hat", "A blue coat"], "あおい ネクタイ: a blue tie.", { audio: "あの おとこ_の ひと_は あおい ネクタイ_を して います。", en: true }),
    P("q12", "listening", "Listen. Where does it hurt?", ["Leg", "Head", "Hand"], "あし is foot or leg.", { audio: "あし_が いたい_です。", en: true }),
  ],
  writing: [
    W("w1", "Write in Japanese: 'I have a headache.'", ["あたま_が いたい_です。"]),
    W("w2", "Write in Japanese: 'I'm wearing a coat.'", ["コート_を きて います。"]),
  ],
  speaking: { goal: "Describe people: how they look and what they wear.", opener: ["こんにちは！ あなた_の ともだち_は どんな ひと_ですか。", "Hi! What is your friend like?"],
    prompts: ["Describe a friend with ～_は ～_が.", "Say what you're wearing today.", "Ask Haru what they're wearing."] },
};

export const WEATHER: UnitSource = {
  kind: "study", title: "Words: weather, nature and colours",
  canDo: "Talk about the weather, the outdoors and colours.",
  notes: [
    { heading: "Weather sentences", body: ["Weather talk is mostly a few fixed sentences. Forecasts end in でしょう."],
      table: { head: ["sentence", "meaning"], rows: [
        ["いい てんき_ですね", "nice weather, isn't it"], ["あめ_が ふって います", "it's raining"], ["かぜ_が つよい_です", "it's windy"], ["あした_は はれる_でしょう", "it will probably be sunny tomorrow"]] },
      trap: "さむい is cold weather; つめたい is cold to the touch: つめたい みず, but さむい ひ." },
    { heading: "Colours: adjectives and nouns", body: ["あかい, あおい, しろい, くろい and きいろい are い-adjectives. みどり and ちゃいろ are nouns, so they take の before a noun: みどり_の くるま. あおい also covers green traffic lights."] },
  ],
  vocabulary: [
    ["てんき", "weather"], ["くもり", "cloudy"], ["かぜ", "wind; a cold"], ["あつい", "hot"], ["さむい", "cold (weather)"], ["あたたかい", "warm"],
    ["すずしい", "cool"], ["そら", "sky"], ["やま", "mountain"], ["かわ", "river"], ["うみ", "sea"], ["き", "tree"], ["さくら", "cherry blossom"],
    ["いけ", "pond"], ["どうぶつ", "animal"], ["とり", "bird"], ["いぬ", "dog"], ["いろ", "colour"], ["あかい", "red"], ["あおい", "blue"],
    ["しろい", "white"], ["くろい", "black"], ["きいろい", "yellow"], ["ちゃいろ", "brown"], ["みどり", "green"],
  ],
  grammar: [
    { title: "Talking about the weather", explanation: "Rain and snow ふる (fall); wind is つよい (strong).",
      examples: [["きょう_は いい てんき_ですね。", "Nice weather today, isn't it?"], ["あめ_が ふって います。", "It's raining."], ["かぜ_が つよい_です。", "The wind is strong."]] },
    { title: "Colours before a noun", explanation: "い-adjective colours go straight before the noun. みどり and ちゃいろ take の.",
      examples: [["あかい はな", "a red flower"], ["みどり_の くるま", "a green car"], ["そら_が あおい_です。", "The sky is blue."]] },
  ],
  dialogue: [
    ["A", "きょう_は さむい_ですね。", "It's cold today, isn't it?"],
    ["B", "そう_ですね。 あした_は ゆき_が ふる_でしょう。", "It is. It'll probably snow tomorrow."],
    ["A", "ゆき_ですか。 やま_へ いきたい_です。", "Snow? I want to go to the mountains."],
    ["B", "いい_ですね。 でも、 あたたかい ふく_を きて ください_ね。", "Nice. But wear warm clothes, OK?"],
  ],
  questions: [
    P("q1", "vocabulary", "Choose the word for 'weather'.", ["てんき", "でんき", "げんき"], "てんき is weather. でんき is electricity or the light; げんき is healthy."),
    P("q2", "vocabulary", "What does this word mean?", ["cloudy", "rainy", "windy"], "くもり is cloudy.", { ja: "くもり", en: true }),
    P("q3", "vocabulary", "Choose the word for 'sea'.", ["うみ", "やま", "かわ"], "うみ is sea; やま is mountain; かわ is river."),
    P("q4", "vocabulary", "What does this word mean?", ["cool", "warm", "cold"], "すずしい is pleasantly cool.", { ja: "すずしい", en: true }),
    P("q5", "vocabulary", "Choose the word for 'bird'.", ["とり", "いぬ", "どうぶつ"], "とり is bird."),
    P("q6", "grammar", "Choose: a green car", ["みどり_の くるま", "みどり くるま", "みどりい くるま"], "みどり is a noun, so it takes の."),
    P("q7", "grammar", "Choose: It's raining.", ["あめ_が ふって います。", "あめ_を ふって います。", "あめ_が して います。"], "Rain falls: あめ_が ふる."),
    P("q8", "grammar", "Choose: This water is cold.", ["この みず_は つめたい_です。", "この みず_は さむい_です。", "この みず_は すずしい_です。"], "Cold to the touch is つめたい."),
    P("q9", "reading", "Read: what will the weather be tomorrow?", ["Cloudy and windy", "Sunny", "Rain and snow"], "あした_は くもり_で、 かぜ_が つよい_でしょう.", { ja: "きょう_は はれ_です_が、 あした_は くもり_で、 かぜ_が つよい_でしょう。", en: true }),
    P("q10", "reading", "Read: what colour is the writer's bag?", ["Black", "Yellow", "White"], "わたし_の かばん_は くろい_です.", { ja: "わたし_の かばん_は くろい_です。 ともだち_の かばん_は きいろい_です。", en: true }),
    P("q11", "listening", "Listen. What is the weather like?", ["Sunny with a blue sky", "Cloudy", "Rainy"], "いい てんき, そら_が あおい.", { audio: "きょう_は いい てんき_ですね。 そら_が あおい_です。", en: true }),
    P("q12", "listening", "Listen. Where does the speaker want to go?", ["To the sea", "To the mountains", "To a river"], "うみ_へ いきたい.", { audio: "なつやすみ_に うみ_へ いきたい_です。", en: true }),
  ],
  writing: [
    W("w1", "Write in Japanese: 'Nice weather today, isn't it?'", ["きょう_は いい てんき_ですね。"]),
    W("w2", "Write in Japanese: 'I like blue.'", ["あおい いろ_が すき_です。", "あお_が すき_です。"]),
  ],
  speaking: { goal: "Talk about the weather and the seasons.", opener: ["こんにちは！ きょう_は どんな てんき_ですか。", "Hi! What's the weather like today?"],
    prompts: ["Describe today's weather.", "Say what the weather will probably be tomorrow with でしょう.", "Say your favourite colour."] },
};

export const VERBS: UnitSource = {
  kind: "study", title: "Words: more verbs and how often",
  canDo: "Use the remaining N5 verbs, and say how often you do things.",
  notes: [
    { heading: "Verbs that come in pairs", body: ["Learn these as pairs: each one makes the other easier to remember."],
      table: { head: ["verb", "pair"], rows: [
        ["はじまる, begin", "おわる, end"], ["おす, push", "ひく, pull"], ["うる, sell", "かう, buy"], ["おぼえる, memorise", "わすれる, forget"], ["つく, arrive", "でる, leave"]] },
      trap: "ひく is pull, and also play a keyboard or string instrument: ピアノ_を ひきます. Never ピアノ_を します." },
    { heading: "How often", body: ["いつも (always), よく (often), ときどき (sometimes), たいてい (usually). あまり (not often) and ぜんぜん (never) need a negative verb."] },
  ],
  vocabulary: [
    ["あるく", "walk"], ["うたう", "sing"], ["うる", "sell"], ["おく", "put"], ["おす", "push"], ["ひく", "pull; play (piano, guitar)"], ["おぼえる", "memorise"],
    ["わすれる", "forget"], ["およぐ", "swim"], ["はしる", "run"], ["とぶ", "fly"], ["ならう", "learn (from someone)"], ["ならぶ", "line up"], ["こまる", "be in trouble"],
    ["はじまる", "begin"], ["おわる", "end"], ["とまる", "stop"], ["つく", "arrive"], ["なくす", "lose"], ["よぶ", "call"], ["ちがう", "be different; be wrong"],
    ["いつも", "always"], ["よく", "often; well"], ["ときどき", "sometimes"], ["たいてい", "usually"], ["はじめて", "for the first time"], ["たぶん", "probably"], ["ちょうど", "exactly"],
  ],
  grammar: [
    { title: "How often: いつも, よく, ときどき, たいてい", explanation: "These go before the verb, usually near the start of the sentence.",
      examples: [["いつも あるいて がっこう_に いきます。", "I always walk to school."], ["ときどき うみ_で およぎます。", "I sometimes swim in the sea."], ["よる_は たいてい うち_に います。", "I'm usually at home in the evening."]] },
    { title: "Verbs in pairs", explanation: "A starts and ends; a door is pushed or pulled.",
      examples: [["じゅぎょう_は くじ_に はじまって、 じゅうじ_に おわります。", "Class starts at nine and ends at ten."], ["この ドア_は おして ください。", "Please push this door."]] },
  ],
  dialogue: [
    ["A", "ピアノ_を ひきますか。", "Do you play the piano?"],
    ["B", "はい、 ときどき ひきます。 うた_も うたいます。", "Yes, sometimes. I sing too."],
    ["A", "いつ_から ならって いますか。", "How long have you been learning?"],
    ["B", "こども_の とき_から_です。", "Since I was a child."],
  ],
  questions: [
    P("q1", "vocabulary", "Choose the word for 'walk'.", ["あるく", "はしる", "およぐ"], "あるく is walk; はしる is run; およぐ is swim."),
    P("q2", "vocabulary", "What does this word mean?", ["forget", "memorise", "lose"], "わすれます is forget.", { ja: "わすれます", en: true }),
    P("q3", "vocabulary", "Choose the opposite of はじまる (begin).", ["おわる", "とまる", "つく"], "はじまる begin, おわる end."),
    P("q4", "vocabulary", "What does this word mean?", ["sometimes", "always", "usually"], "ときどき is sometimes.", { ja: "ときどき", en: true }),
    P("q5", "vocabulary", "Choose the word for 'sell'.", ["うる", "かう", "おく"], "うる is sell; かう is buy."),
    P("q6", "grammar", "Choose: I play the piano.", ["ピアノ_を ひきます。", "ピアノ_を します。", "ピアノ_を うたいます。"], "Keyboard and string instruments take ひく."),
    P("q7", "grammar", "Choose: I learn Japanese from Ms Yamada.", ["^ヤマダ_さん_に にほんご_を ならいます。", "^ヤマダ_さん_を にほんご_に ならいます。", "^ヤマダ_さん_に にほんご_を おしえます。"], "ならう is learn from: the teacher takes に. おしえる is teach."),
    P("q8", "grammar", "Choose: I don't swim often.", ["あまり およぎません。", "あまり およぎます。", "ときどき およぎません。"], "あまり needs a negative verb."),
    P("q9", "reading", "Read: when does the movie end?", ["At nine", "At seven", "At eight"], "しちじ_に はじまって、 くじ_に おわります.", { ja: "えいが_は しちじ_に はじまって、 くじ_に おわります。", en: true }),
    P("q10", "reading", "Read: what did the writer lose?", ["Their wallet", "Their key", "Their phone"], "さいふ_を なくしました.", { ja: "きのう でんしゃ_で さいふ_を なくしました。 とても こまりました。", en: true }),
    P("q11", "listening", "Listen. How does the speaker get to work?", ["Always on foot", "Usually by bus", "Sometimes by bicycle"], "いつも あるいて: always walking.", { audio: "いつも あるいて かいしゃ_に いきます。", en: true }),
    P("q12", "listening", "Listen. What should you do?", ["Line up here", "Sit here", "Wait outside"], "ならんで ください: please line up.", { audio: "ここ_に ならんで ください。", en: true }),
  ],
  writing: [
    W("w1", "Write in Japanese: 'I sometimes sing.'", ["ときどき うたいます。", "ときどき うた_を うたいます。"]),
    W("w2", "Write in Japanese: 'Class ends at three.'", ["じゅぎょう_は さんじ_に おわります。"]),
  ],
  speaking: { goal: "Talk about how often you do things.", opener: ["こんにちは！ しゅうまつ_は たいてい なに_を しますか。", "Hi! What do you usually do at weekends?"],
    prompts: ["Say something you always do with いつも.", "Say something you sometimes do with ときどき.", "Ask Haru how often they do something."] },
};
