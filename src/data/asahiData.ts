import { EXPO_ARTICLES } from './expoData';

export type CategoryKey = 'gourmet' | 'spot' | 'living' | 'people' | 'news';

export interface ArticleSection {
  heading: string;
  paragraphs: string[];
}

export interface SpotInfo {
  name: string;
  address: string;
  access: string;
  hours?: string;
  closed?: string;
  officialUrl?: string;
  officialLabel?: string;
}

export interface Article {
  id: string;
  title: string;
  excerpt: string;
  category: CategoryKey;
  categoryLabel: string;
  area: string;
  date: string;
  image: string;
  tags: string[];
  isNew?: boolean;
  sections: ArticleSection[];
  spotInfo?: SpotInfo;
}

export interface HeroSlide {
  id: string;
  articleId: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  area: string;
  image: string;
  categoryLabel: string;
}

export interface LocalEvent {
  id: string;
  month: string;
  day: string;
  weekday: string;
  title: string;
  place: string;
  category: string;
}

export interface FeatureItem {
  id: string;
  articleId: string;
  label: string;
  title: string;
  description: string;
  image: string;
}

export interface NewsItem {
  id: string;
  date: string;
  tag: string;
  area: string;
  title: string;
  href: string;
  isNew?: boolean;
}

export const NAV_ITEMS = [
  { label: 'EXPO 2027', href: '/expo-2027', filter: 'all' },
  { label: 'イベント', href: '/events', filter: 'all' },
  { label: 'ニュース', href: '/news', filter: 'all' },
  { label: 'おでかけ', href: '/spot', filter: 'all' },
  { label: 'グルメ', href: '/gourmet', filter: 'all' },
  { label: '暮らし', href: '/moving', filter: 'all' },
  { label: '子育て', href: '/kids', filter: 'all' },
  { label: '教育', href: '/education', filter: 'all' },
  { label: '歴史', href: '/history', filter: 'all' },
  { label: 'エンタメ', href: '/entertainment', filter: 'all' },
  { label: 'プロスポーツ', href: '/sports', filter: 'all' },
] as const;

export const LOCAL_TAGS = [
  '#GREEN×EXPO2027',
  '#みなとみらい',
  '#中学受験',
  '#パシフィコ横浜',
  '#デート',
  '#雨の日OK',
  '#住みやすさ',
  '#二俣川',
];

export const HERO_SLIDES: HeroSlide[] = [
  {
    id: 'slide-1',
    articleId: 'expo-7',
    eyebrow: 'URGENT・1/15締切',
    title: '【1/15締切】GREEN×EXPO 2027「運営リハーサル（テストラン）」参加者募集中！',
    subtitle: '2027年3月6日・7日開催！横浜市民枠1.4万人＆旭区・瀬谷区限定の徒歩来場枠1.2万人の無料応募方法をまとめました。',
    area: '上瀬谷（旭区・瀬谷区）',
    image: '/images/photo-expo-testrun.jpg',
    categoryLabel: 'EXPO 2027',
  },
  {
    id: 'slide-2',
    articleId: 'expo-1',
    eyebrow: 'SPECIAL FEATURE',
    title: 'GREEN×EXPO 2027（2027年国際園芸博覧会）完全ガイド＆交通・跡地利用まとめ',
    subtitle: '2027年3月19日開幕！会場の見どころから4駅シャトルバス予約、跡地テーマパーク構想まで徹底案内。',
    area: '上瀬谷（旭区・瀬谷区）',
    image: '/images/photo-expo2027.jpg',
    categoryLabel: 'EXPO 2027',
  },
  {
    id: 'slide-3',
    articleId: 'art-5',
    eyebrow: 'POPULAR SPOT',
    title: 'よこはま動物園ズーラシアを1日楽しむ！アクセス・開園時間・休園日ガイド',
    subtitle: '累計入園者数3,000万人を達成した旭区の人気スポット。バスでの行き方や見どころをまとめました。',
    area: '上白根',
    image: '/images/photo-zoo.jpg',
    categoryLabel: 'おでかけ',
  },
  {
    id: 'slide-4',
    articleId: 'ppl-3',
    eyebrow: 'LOCAL PEOPLE',
    title: '【旭区ゆかりの人物】横浜市旭区出身・ゆかりのある主な有名人まとめ',
    subtitle: '映画・ドラマの俳優からアーティスト、五輪やプロ野球・サッカーのアスリートまで一挙紹介。',
    area: '旭区全域',
    image: '/images/photo-stroll.jpg',
    categoryLabel: '人物',
  },
  {
    id: 'slide-5',
    articleId: 'yokohama-36',
    eyebrow: 'YOKOHAMA EVENTS',
    title: '【パシフィコ横浜イベントガイド】2027年1〜2月注目イベント＆アクセスまとめ',
    subtitle: 'Pet博・釣りフェス・Nostalgic 2days・CP+2027から毎晩の夜景演出まで一挙整理。',
    area: 'みなとみらい',
    image: '/images/photo-hotel-minatomirai.jpg',
    categoryLabel: 'イベント',
  },
];

export const ARTICLES: Article[] = [
  {
    id: 'news-latest-1',
    title: '【2026年末〜2027年始】旭区役所・ごみ収集の休み＆1月の最新トピックまとめ',
    excerpt: '年末年始の区役所窓口・ごみ収集日程や、1月19日施行の屋外公共空間原則禁煙化、GREEN×EXPO 2027運営リハーサル募集など最新情報を整理しました。',
    category: 'news',
    categoryLabel: '最新ニュース',
    area: '旭区全域',
    date: '2026.12.24',
    image: '/images/photo-hall.jpg',
    tags: ['#二俣川', '#GREEN×EXPO2027'],
    isNew: true,
    sections: [
      {
        heading: '年末年始の旭区役所窓口・ごみ収集スケジュール（2026〜2027）',
        paragraphs: [
          '旭区役所の窓口は2026年12月29日（火）から2027年1月3日（日）まで休業となり、年内は12月28日（月）まで、年始は1月4日（月）から通常開庁（8:45〜17:00）となります。休業期間中もマイナンバーカードを使ったコンビニ交付サービス（6:30〜23:00、一部除く）が利用可能です。',
          '横浜市のごみ・資源物収集は、12月31日（木）から1月3日（日）まで休止されます（12月30日まで通常収集、1月4日から再開）。収集日が木・金曜日の地域は間隔が空くためご注意ください。',
        ],
      },
      {
        heading: 'GREEN×EXPO 2027 直前の動き＆1月の主なトピック',
        paragraphs: [
          '12月13日には二俣川駅で「開催100日前記念イベント」が行われ、12月23日発表の「2026年 横浜10大ニュース」でも2年連続1位に選出されるなど開幕への期待が高まっています。2027年3月5日〜7日に実施される運営リハーサル（テストラン）の参加者募集（1月15日締切）も行われています。',
          'また、2027年1月19日からは横浜市の「屋外公共空間の原則禁煙化」条例が施行されるほか、12月20日〜1月4日は年末年始消防特別警戒が実施されています。',
        ],
      },
    ],
    spotInfo: {
      name: '横浜市旭区 暮らしの最新お知らせ',
      address: '神奈川県横浜市旭区鶴ヶ峰1-4-12（旭区役所）',
      access: '相鉄線「鶴ヶ峰駅」下車 徒歩約7分',
      officialUrl: 'https://www.city.yokohama.lg.jp/asahi/',
      officialLabel: '横浜市旭区 公式ホームページ',
    },
  },
  {
    id: 'art-5',
    title: 'よこはま動物園ズーラシアを1日楽しむ！アクセスと園内さんぽのポイント',
    excerpt: '2026年9月に累計入園者数3,000万人を達成！世界の気候帯ごとに動物たちに出会える広大な動物園のアクセス・休園日ガイド。',
    category: 'spot',
    categoryLabel: 'おでかけ',
    area: '上白根',
    date: '2026.12.22',
    image: '/images/photo-zoo.jpg',
    tags: ['#ズーラシア', '#里山ガーデン', '#鶴ヶ峰'],
    isNew: true,
    sections: [
      {
        heading: '世界の自然環境を旅するように巡る動物園',
        paragraphs: [
          '「生命の共生・自然との調和」をテーマに、アジアの熱帯林からアフリカのサバンナまで8つのゾーンに分けて展示が行われている「よこはま動物園ズーラシア」。開園27年を迎えた2026年9月には累計入園者数3,000万人を達成しました。',
          '敷地が非常に広大で緑道が整備されているため、動物たちの観察だけでなく、森林浴気分でゆったり一日かけて歩くことができます。',
        ],
      },
      {
        heading: 'お出かけ前に知っておきたい開園時間・休園日メモ',
        paragraphs: [
          '開園時間は9:30〜16:30（入園は16:00まで）、毎週火曜日（祝日の場合は開園し翌日休園）と年末年始（12月29日〜1月1日）が休園日となっています。',
          'バス利用時は相鉄線「鶴ヶ峰駅」「三ツ境駅」またはJR「中山駅」から「よこはま動物園」行きに乗車するのが定番ルートです。',
        ],
      },
    ],
    spotInfo: {
      name: 'よこはま動物園ズーラシア',
      address: '〒241-0001 神奈川県横浜市旭区上白根町1175-1',
      access: '相鉄線「鶴ヶ峰駅」「三ツ境駅」北口、またはJR・市営地下鉄「中山駅」南口からバスで約15〜18分',
      hours: '9:30〜16:30（入園は16:00まで）',
      closed: '毎週火曜日（祝日の場合は翌日休園）、12月29日〜1月1日',
      officialUrl: 'https://www.hama-midorinokyokai.or.jp/zoo/zoorasia/',
      officialLabel: 'よこはま動物園ズーラシア公式サイト',
    },
  },
  {
    id: 'art-1',
    title: '里山ガーデン＆ズーラシア周辺、季節の花と自然を楽しむ週末おさんぽ',
    excerpt: '横浜市内最大級・約10,000㎡の大花壇が広がる「里山ガーデン」。春・秋の公開シーズンに合わせた楽しみ方とアクセス案内。',
    category: 'spot',
    categoryLabel: 'おでかけ',
    area: '上白根',
    date: '2026.12.20',
    image: '/images/photo-satoyama.jpg',
    tags: ['#里山ガーデン', '#ズーラシア'],
    sections: [
      {
        heading: '約10,000平方メートルの大花壇が彩る旭区の春と秋',
        paragraphs: [
          '横浜市旭区の上白根エリア、よこはま動物園ズーラシアに隣接する「里山ガーデン」は、横浜の里山風景を活かした自然豊かなスポットです。なかでも見どころは、市内最大級となる約10,000平方メートルの大花壇。',
          '大花壇は、毎年春（3月下旬〜5月頃）と秋（9月頃）の年2回開催される「里山ガーデンフェスタ」の期間中のみ一般公開されます。春にはビオラやネモフィラ、チューリップ、秋にはコスモスやジニア、サルビアなど、季節ごとの花々が丘一面に広がります。',
        ],
      },
      {
        heading: '公開期間外も楽しめる森のアクティビティとアクセス',
        paragraphs: [
          '大花壇の公開期間外でも、敷地内の森では「フォレストアドベンチャー・よこはま」や「トレイルアドベンチャー・よこはま」といった屋外アクティビティが通年で営業しています。休日は公共交通機関（鶴ヶ峰駅・三ツ境駅・中山駅からバス）の利用が便利です。',
        ],
      },
    ],
    spotInfo: {
      name: '里山ガーデン',
      address: '神奈川県横浜市旭区上白根町1425-4（よこはま動物園ズーラシア隣接）',
      access: '相鉄線「鶴ヶ峰駅」「三ツ境駅」、JR「中山駅」から「よこはま動物園」行きバス約20分',
      hours: '9:30〜16:00（里山ガーデンフェスタ開催期間中のみ大花壇を公開）',
      closed: 'フェスタ開催期間外は大花壇エリア立入不可',
      officialUrl: 'https://www.satoyama-garden.jp/',
      officialLabel: '里山ガーデンフェスタ公式サイト',
    },
  },
  {
    id: 'art-3',
    title: 'こども自然公園（大池公園）で過ごす、四季のファミリーピクニック',
    excerpt: '南万騎が原駅から徒歩約7分。広大な芝生広場や無料のちびっこ動物園、大型アスレチックがそろう旭区の人気公園ガイド。',
    category: 'spot',
    categoryLabel: 'おでかけ',
    area: '南万騎が原',
    date: '2026.12.18',
    image: '/images/photo-park.jpg',
    tags: ['#こども自然公園', '#二俣川'],
    sections: [
      {
        heading: '横浜市内でも最大級の面積を誇る緑の公園',
        paragraphs: [
          '地元で「大池公園」の愛称で親しまれている「こども自然公園」は、旭区大池町に広がる緑豊かな都市公園です。相鉄いずみ野線「南万騎が原駅」から徒歩約7分、相鉄本線「二俣川駅」からも徒歩約15分と、電車でのアクセスも良好です。',
          '園内の中央には大きな池があり、その周囲を囲むように芝生広場やピクニック広場、木製アスレチックが楽しめる「とりでの森」が配置されています。',
        ],
      },
      {
        heading: '小動物とふれあえる「万騎が原ちびっこ動物園」や桜の名所も',
        paragraphs: [
          '公園の一角にある「万騎が原ちびっこ動物園」は入園無料で、モルモットなどの小動物を間近に見ることができます。また、園内の「桜山」には春になると約1,300本の桜が咲き誇り、初夏にはホタルも見られるなど、一年を通して楽しめます。',
        ],
      },
    ],
    spotInfo: {
      name: 'こども自然公園（大池公園）',
      address: '神奈川県横浜市旭区大池町65-1',
      access: '相鉄いずみ野線「南万騎が原駅」徒歩約7分 / 相鉄線「二俣川駅」南口徒歩約15分',
      hours: '公園は終日開放（駐車場・売店・ちびっこ動物園等は施設ごとに異なります）',
      officialUrl: 'https://www.city.yokohama.lg.jp/kurashi/machizukuri-kankyo/midori-koen/koen/koen/daihyoteki/ko-sizen.html',
      officialLabel: '横浜市 こども自然公園ページ',
    },
  },
  {
    id: 'ppl-3',
    title: '【旭区ゆかりの人物】横浜市旭区出身・ゆかりのある主な有名人まとめ',
    excerpt: '俳優、アーティスト、五輪やプロ野球・サッカーのアスリートまで。横浜市旭区や区内の学校にゆかりのある主な著名人を一挙紹介。',
    category: 'people',
    categoryLabel: '人物',
    area: '旭区全域',
    date: '2026.12.24',
    image: '/images/photo-stroll.jpg',
    tags: ['#旭区出身有名人', '#二俣川'],
    isNew: true,
    sections: [
      {
        heading: '映画・ドラマ・舞台で活躍する俳優・タレント',
        paragraphs: [
          '横浜市旭区は、映画やドラマの第一線で活躍する多くの俳優やタレントゆかりの街でもあります。区内の中学校や神奈川県立旭高校の出身者として知られる米倉涼子さんや須藤理彩さんをはじめ、実力派俳優の加瀬亮さんらが旭区出身として知られています。',
        ],
      },
      {
        heading: '音楽・お笑い・クリエイティブ分野の著名人',
        paragraphs: [
          '音楽やエンターテインメントの分野でも、SixTONESのメンバーとして活躍し一日旭警察署長も務めた髙地優吾さん、「香水」のヒットで知られるシンガーソングライターの瑛人さん、劇作家・パフォーマーの小林賢太郎さん（県立旭高校出身）などが旭区にゆかりを持っています。',
        ],
      },
      {
        heading: 'プロ野球・サッカー・ウィンタースポーツのアスリート',
        paragraphs: [
          'スポーツ界では、元プロ野球投手の阿波野秀幸さんや木田勇さん、スノーボード男子ハーフパイプで五輪金メダルに輝いた戸塚優斗選手（市沢小学校出身）、さらにサッカー界でも水内猛さん、高丘陽平さん、汰木康也さん、石井圭太さん（いずれも県立旭高校出身）など、多彩なアスリートが名を連ねています。',
          '※本記事は公表されているプロフィールや公開情報をもとに、横浜市旭区出身・ゆかりのある主な方々を紹介しています。',
        ],
      },
    ],
  },
  {
    id: 'hist-1',
    title: '【旭区の歴史】鎌倉・畠山重忠公の古戦場から1969年の分区誕生まで',
    excerpt: '鶴ヶ峰・帷子川親水緑道に残る畠山重忠公ゆかりの史跡めぐりと、1969年10月1日に保土ケ谷区から分区した旭区の歩みをまとめました。',
    category: 'people',
    categoryLabel: '歴史・史跡',
    area: '鶴ヶ峰・旭区全域',
    date: '2026.12.16',
    image: '/images/photo-river.jpg',
    tags: ['#鶴ヶ峰', '#歴史・史跡'],
    sections: [
      {
        heading: '鶴ヶ峰に残る「畠山重忠公」ゆかりの史跡と帷子川親水緑道',
        paragraphs: [
          '相鉄線「鶴ヶ峰駅」周辺は、鎌倉時代初期に「坂東武士の鏡」と称えられた武将・畠山重忠公終焉の地として知られています。旧帷子川の流路跡を整備した「帷子川親水緑道」や「鎧の渡し緑道」沿いには、古戦場跡の「鎧の渡し」「首洗い井戸」「首塚」「畠山重忠公碑・さかさ矢竹」「薬王寺・六ツ塚」など、1〜2時間で歩いて巡れる史跡が点在しています。',
        ],
      },
      {
        heading: '1939年の横浜市編入から、1969年10月1日の「旭区」誕生へ',
        paragraphs: [
          '近代には都筑郡（旧都岡村・旧二俣川村など）に属していたこの地域は、昭和14年（1939年）4月1日に横浜市保土ケ谷区へ編入されました。その後、相鉄線沿線の開発や万騎が原・希望が丘・左近山・若葉台などの住宅地造成に伴う人口急増を受け、昭和44年（1969年）10月1日に保土ケ谷区から分区して「旭区」が誕生（当時の人口139,812人・37,082世帯）しました。',
        ],
      },
    ],
    spotInfo: {
      name: '鶴ヶ峰・畠山重忠公史跡エリア＆旭区歴史情報',
      address: '神奈川県横浜市旭区鶴ヶ峰本町周辺',
      access: '相鉄線「鶴ヶ峰駅」下車すぐ（史跡めぐりの起点に便利）',
      officialUrl: 'https://www.city.yokohama.lg.jp/asahi/',
      officialLabel: '横浜市旭区 公式サイト',
    },
  },
];

export const ALL_ARTICLES: Article[] = [...ARTICLES, ...EXPO_ARTICLES];

export const FEATURES: FeatureItem[] = [
  {
    id: 'feat-1',
    articleId: 'expo-2',
    label: 'ACCESS GUIDE',
    title: 'GREEN×EXPO 2027 交通案内（4駅シャトルバス＆予約手順）',
    description: '瀬谷・三ツ境・南町田・十日市場からのシャトルバス所要時間・片道200円・予約制の仕組みを解説。',
    image: '/images/photo-living.jpg',
  },
  {
    id: 'feat-2',
    articleId: 'expo-5',
    label: 'FUTURE PLAN',
    title: '旧上瀬谷通信施設 跡地利用＆「KAMISEYA PARK」構想',
    description: '博覧会後の2030年代前半に開業を目指す次世代テーマパークや防災公園など4つのゾーンを紹介。',
    image: '/images/photo-park.jpg',
  },
];

export const EVENTS: LocalEvent[] = [
  {
    id: 'ev-1',
    month: '12-1',
    day: '29-3',
    weekday: 'YEAR-END',
    title: '旭区役所窓口休業（12/29〜1/3）・ごみ収集休止（12/31〜1/3）',
    place: '旭区全域',
    category: '暮らし・行政',
  },
  {
    id: 'ev-2',
    month: '2027',
    day: '1/15',
    weekday: 'DEADLINE',
    title: 'GREEN×EXPO 2027 運営リハーサル（3/5〜7実施）参加者募集締切',
    place: '旧上瀬谷通信施設会場',
    category: 'EXPO 2027',
  },
  {
    id: 'ev-3',
    month: '2027',
    day: '1/19',
    weekday: 'NEW RULE',
    title: '横浜市「屋外公共空間の原則禁煙化」条例 施行開始',
    place: '横浜市内全域（駅前・道路等）',
    category: '暮らし・行政',
  },
  {
    id: 'ev-4',
    month: '2027',
    day: '3/19',
    weekday: 'OPENING',
    title: 'GREEN×EXPO 2027（2027年国際園芸博覧会）開幕（〜9/26）',
    place: '旧上瀬谷通信施設（旭区・瀬谷区）',
    category: 'EXPO 2027',
  },
];

export const RANKING = [
  {
    rank: 1,
    articleId: 'expo-1',
    title: '【完全ガイド】GREEN×EXPO 2027（2027年国際園芸博覧会）とは？',
    area: '上瀬谷',
    image: '/images/photo-expo2027.jpg',
  },
  {
    rank: 2,
    articleId: 'expo-2',
    title: '【交通案内①】会場直結「4駅シャトルバス」徹底ガイド',
    area: '瀬谷・三ツ境',
    image: '/images/photo-living.jpg',
  },
  {
    rank: 3,
    articleId: 'ppl-3',
    title: '【旭区ゆかりの人物】横浜市旭区出身・ゆかりの有名人まとめ',
    area: '旭区全域',
    image: '/images/photo-stroll.jpg',
  },
  {
    rank: 4,
    articleId: 'art-5',
    title: 'よこはま動物園ズーラシアを1日楽しむ！アクセス＆休園日ガイド',
    area: '上白根',
    image: '/images/photo-zoo.jpg',
  },
  {
    rank: 5,
    articleId: 'news-latest-1',
    title: '【2026年末〜2027年始】旭区役所・ごみ収集の休み＆1月トピック',
    area: '旭区全域',
    image: '/images/photo-hall.jpg',
  },
];

export const AREA_LIST = [
  { name: '上瀬谷（EXPO会場）', count: 6 },
  { name: '上白根（ズーラシア・里山）', count: 3 },
  { name: '二俣川・南万騎が原', count: 3 },
  { name: '鶴ヶ峰・旭区全域', count: 4 },
];

export const LATEST_NEWS: NewsItem[] = [
  {
    id: 'news-expo-testrun',
    date: '2026.12.25',
    tag: 'EXPO 2027',
    area: '旭区・瀬谷区',
    title: '【1/15締切】3/5〜7運営リハーサル（テストラン）参加者募集中！旭区・瀬谷区徒歩枠1.2万人も',
    href: '/articles/expo-7',
    isNew: true,
  },
  {
    id: 'news-yearend',
    date: '2026.12.24',
    tag: '暮らし・行政',
    area: '旭区全域',
    title: '【年末年始】旭区役所（12/29〜1/3休）＆ごみ収集（12/31〜1/3休）と1月19日施行の条例案内',
    href: '/articles/news-latest-1',
    isNew: true,
  },
  {
    id: 'news-yokohama10',
    date: '2026.12.23',
    tag: 'EXPO 2027',
    area: '旭区・瀬谷区',
    title: '「横浜10大ニュース」1位にGREEN×EXPO 2027！3月運営リハーサル参加者募集中（1/15〆切）',
    href: '/articles/expo-1',
    isNew: true,
  },
  {
    id: 'news-expo-access',
    date: '2026.12.24',
    tag: 'EXPO交通',
    area: '瀬谷・三ツ境',
    title: 'GREEN×EXPO 2027「4駅シャトルバス」運行概要（全便予約制・片道200円）',
    href: '/articles/expo-2',
    isNew: true,
  },
  {
    id: 'news-people',
    date: '2026.12.24',
    tag: '歴史・人物',
    area: '旭区全域',
    title: '横浜市旭区出身・ゆかりの有名人まとめ＆旭区の歴史（1969年分区〜現在）を公開',
    href: '/articles/ppl-3',
  },
];
