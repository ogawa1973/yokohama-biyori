import type { Article } from './asahiData';

export type ExpoTopicKey = 'overview' | 'access' | 'legacy' | 'local';

export interface ExpoArticle extends Article {
  expoTopic: ExpoTopicKey;
  expoTopicLabel: string;
}

export const EXPO_ARTICLES: ExpoArticle[] = [
  {
    id: 'expo-1',
    title: '【完全ガイド】GREEN×EXPO 2027（2027年国際園芸博覧会）とは？会期・テーマ・運営リハーサル情報',
    excerpt: '2027年3月19日〜9月26日に旧上瀬谷通信施設で開催。横浜10大ニュース1位にも選ばれた注目博覧会の基本情報と3月テストラン情報。',
    category: 'news',
    categoryLabel: 'EXPO 2027',
    expoTopic: 'overview',
    expoTopicLabel: '基本・見どころ',
    area: '上瀬谷（旭区・瀬谷区）',
    date: '2026.12.24',
    image: '/images/photo-expo2027.jpg',
    tags: ['#GREEN×EXPO2027', '#国際園芸博覧会'],
    isNew: true,
    sections: [
      {
        heading: '日本で37年ぶりのA1クラス国際園芸博覧会（192日間）',
        paragraphs: [
          '2027年国際園芸博覧会（正式略称：GREEN×EXPO 2027）は、神奈川県横浜市の旧上瀬谷通信施設（旭区・瀬谷区）を会場に、2027年3月19日（金）から9月26日（日）まで192日間にわたり開催されます。1990年の「大阪花の万博」以来、日本で37年ぶりとなる最上位（A1）クラスの国際園芸博覧会です。',
          'テーマは「幸せを創る明日の風景（Scenery of the Future for Happiness）」。2026年12月23日発表の「2026年 横浜10大ニュース」でも2年連続第1位に選ばれるなど、開幕への期待が高まっています。',
        ],
      },
      {
        heading: '2027年3月5日〜7日の運営リハーサル（テストラン）情報',
        paragraphs: [
          '開幕直前の2027年3月5日〜7日には大規模な運営リハーサル（テストラン）が予定されており、横浜市民や会場周辺住民を対象とした参加者の募集（2027年1月15日締切）が行われています。最新スケジュールは必ず公式サイトをご確認ください。',
        ],
      },
    ],
    spotInfo: {
      name: '2027年国際園芸博覧会（GREEN×EXPO 2027）',
      address: '神奈川県横浜市（旧上瀬谷通信施設 / 旭区・瀬谷区）',
      access: '周辺4駅（瀬谷・三ツ境・南町田グランベリーパーク・十日市場）から予約制シャトルバス運行予定',
      hours: '開催期間：2027年3月19日（金）～ 9月26日（日）【192日間】',
      officialUrl: 'https://expo2027yokohama.or.jp/',
      officialLabel: '2027年国際園芸博覧会 公式ウェブサイト',
    },
  },
  {
    id: 'expo-2',
    title: '【交通案内①】会場直結「4駅シャトルバス」徹底ガイド｜瀬谷・三ツ境・南町田・十日市場・中山からの行き方',
    excerpt: '会場には直結の鉄道駅がないため、周辺4駅からのシャトルバスがアクセスの中核に。所要時間・片道200円・全便予約制の注意点を解説。',
    category: 'living',
    categoryLabel: 'EXPO 2027 交通',
    expoTopic: 'access',
    expoTopicLabel: '交通案内',
    area: '瀬谷・三ツ境・十日市場',
    date: '2026.12.24',
    image: '/images/photo-living.jpg',
    tags: ['#GREEN×EXPO2027', '#相鉄線', '#アクセス'],
    isNew: true,
    sections: [
      {
        heading: '4つの主要駅から会場を結ぶ「4駅シャトルバス」',
        paragraphs: [
          '会場には直結する鉄道駅がないため、周辺4駅と会場を結ぶ「4駅シャトルバス」が運行されます。発着駅は相鉄本線「瀬谷駅」（北口・約10分）、相鉄本線「三ツ境駅」（北口・約15分）、東急田園都市線「南町田グランベリーパーク駅」（北口・約20分）、JR横浜線「十日市場駅」（北口・約25分）の4駅です。',
          'なお、JR横浜線・市営地下鉄「中山駅」からは公式の4駅シャトルバスは発着しないため、隣駅の「十日市場駅」へ移動して乗り換えるルートが案内されています。相鉄線「瀬谷駅」からは徒歩（約2km・約25〜30分）でのアクセスも可能です。',
        ],
      },
      {
        heading: '片道200円・全便事前予約＆事前決済制',
        paragraphs: [
          '運賃は片道で大人200円・小児100円（障がい者割引あり）、運行時間は8:30〜22:30（予定）です。全便が事前予約・事前決済制となっているため、来場日時が決まったら早めに公式の予約サイトから手続きを済ませておきましょう。',
        ],
      },
    ],
    spotInfo: {
      name: 'GREEN×EXPO 2027 4駅シャトルバス（公式案内）',
      address: '発着駅：瀬谷駅 / 三ツ境駅 / 南町田グランベリーパーク駅 / 十日市場駅（各北口）',
      access: '所要時間：瀬谷 約10分、三ツ境 約15分、南町田 約20分、十日市場 約25分',
      hours: '運行予定：8:30〜22:30（大人200円・小児100円 / 全便事前予約・事前決済制）',
      officialUrl: 'https://expo2027yokohama.or.jp/',
      officialLabel: '公式ウェブサイト（アクセス情報）',
    },
  },
  {
    id: 'expo-3',
    title: '【交通案内②】チケット料金（早割4,900円）と来場日時予約・交通予約の3ステップ',
    excerpt: '入場チケットを買っただけでは入れない？早割・通常料金の違いと、事前に必要な「来場日時予約」「交通予約」の手順をまとめました。',
    category: 'living',
    categoryLabel: 'EXPO 2027 交通',
    expoTopic: 'access',
    expoTopicLabel: '交通案内',
    area: '上瀬谷（旭区・瀬谷区）',
    date: '2026.12.23',
    image: '/images/photo-stroll.jpg',
    tags: ['#GREEN×EXPO2027', '#チケット', '#アクセス'],
    sections: [
      {
        heading: '早割1日券は2027年3月18日まで販売',
        paragraphs: [
          '公式チケットサイト等で販売されている大人1日券の料金目安は、早割（2027年3月18日まで販売）が4,900円、通常（3月19日以降）が5,500円です。',
        ],
      },
      {
        heading: '当日スムーズに入るための3ステップ',
        paragraphs: [
          '原則として「入場チケットの購入」とは別に「来場日時の予約」が必要になります（一部のコンビニ等で販売される日時指定付きチケットを除く）。さらにシャトルバスや駐車場を利用する場合は、それぞれの交通予約も別途必要です。「チケット購入 → 来場日時予約 → 交通予約」の3点をセットで準備しましょう。',
        ],
      },
    ],
    spotInfo: {
      name: 'GREEN×EXPO 2027 チケット・来場予約',
      address: '公式チケットサイトおよび各種プレイガイド',
      access: '入場券購入後、来場日時予約・交通予約を公式サイト等で実施',
      officialUrl: 'https://expo2027yokohama.or.jp/',
      officialLabel: '公式ウェブサイト（チケット・来場予約）',
    },
  },
  {
    id: 'expo-4',
    title: '【見どころ完全ガイド】日本政府苑・テーマ館「ねっこ」・5つのビレッジ・KAJIMA TREE',
    excerpt: '約100haの会場に広がる「北エリア」「南エリア」の見どころを1本に凝縮。世界70カ国以上の庭園や注目パビリオンをチェック。',
    category: 'spot',
    categoryLabel: 'EXPO 2027 見どころ',
    expoTopic: 'overview',
    expoTopicLabel: '基本・見どころ',
    area: '上瀬谷（旭区・瀬谷区）',
    date: '2026.12.22',
    image: '/images/photo-satoyama.jpg',
    tags: ['#GREEN×EXPO2027', '#国際園芸博覧会'],
    sections: [
      {
        heading: '北・南エリアに広がる5つのビレッジと国際出展',
        paragraphs: [
          '約100ヘクタールの広大な会場は「北エリア」と「南エリア」に分かれ、GXと都市の共生を体感する「Urban GX Village」、伝統文化の「Craft Village」、食と農業の「Farm & Food Village」、子ども向けの「Kids Village」、里山を活かした「SATOYAMA Village」などのビレッジや、世界70カ国以上の庭園・全都道府県の出展が集結します。',
        ],
      },
      {
        heading: '日本政府苑・テーマ館「ねっこ」・サステナブル建築',
        paragraphs: [
          '会場最大級の「日本政府苑」や、植物と生命のつながりを伝えるテーマ館「ねっこ」、さらに2025年大阪・関西万博の木材（大屋根リング等）を再活用したシンボルタワー「KAJIMA TREE」、ナイトパレードなど、見どころが満載です。',
        ],
      },
    ],
  },
  {
    id: 'expo-5',
    title: '【跡地利用まとめ】2030年代前半「KAMISEYA PARK」開業予定＆旧上瀬谷通信施設4つのゾーン',
    excerpt: '米軍返還から未来の街へ。博覧会後に誕生する次世代テーマパーク「KAMISEYA PARK」構想や防災公園、農業・物流ゾーンの将来像を解説。',
    category: 'news',
    categoryLabel: '跡地利用予定',
    expoTopic: 'legacy',
    expoTopicLabel: '跡地利用・未来',
    area: '上瀬谷（旭区・瀬谷区）',
    date: '2026.12.20',
    image: '/images/photo-park.jpg',
    tags: ['#旧上瀬谷通信施設', '#跡地利用', '#KAMISEYAPARK'],
    sections: [
      {
        heading: '約242ヘクタールを4つの役割に分ける「土地利用基本計画」',
        paragraphs: [
          '2015年に米軍から返還された旧上瀬谷通信施設（約242ha）は、横浜市が策定した「土地利用基本計画」に基づき、①観光・賑わいゾーン（約125ha）、②公園・防災ゾーン、③農業振興ゾーン（約50ha）、④物流ゾーン（約15ha）の4つに分けてまちづくりが進められています。',
        ],
      },
      {
        heading: '次世代テーマパーク「KAMISEYA PARK」と広域防災公園へ',
        paragraphs: [
          '観光・賑わいゾーンでは、三菱地所を中心とする企業連合による次世代型大規模テーマパーク計画「KAMISEYA PARK（カミセヤパーク）」が進行中。2028年頃の着工を経て、2030年代前半（2031年頃）の開業を目指しています。',
          'また、GREEN×EXPO 2027の会場となる公園・防災ゾーンは会期後「（仮称）旧上瀬谷通信施設公園」として緑のレガシーを継承しつつ、災害時の広域防災拠点としての役割も担う予定です。農業振興ゾーン・物流ゾーンとあわせ、横浜西部の新たな拠点が形成されます。',
        ],
      },
    ],
    spotInfo: {
      name: '横浜市 旧上瀬谷通信施設地区 まちづくり',
      address: '神奈川県横浜市瀬谷区・旭区（旧上瀬谷通信施設）',
      access: '相鉄線 瀬谷駅・三ツ境駅周辺エリア',
      officialUrl: 'https://www.city.yokohama.lg.jp/kurashi/machizukuri-kankyo/toshiseibi/toshiseibi/kamiseya/',
      officialLabel: '横浜市 旧上瀬谷通信施設地区ページ',
    },
  },
  {
    id: 'expo-6',
    title: '【周辺回遊】博覧会とあわせて行く！旭区「里山ガーデン」「ズーラシア」おでかけプラン',
    excerpt: 'シャトルバス発着「三ツ境駅」や隣駅「鶴ヶ峰駅」からアクセスしやすい旭区自慢の二大スポットとの回遊方法をご紹介。',
    category: 'spot',
    categoryLabel: '周辺連携',
    expoTopic: 'local',
    expoTopicLabel: '周辺連携',
    area: '上白根・三ツ境・鶴ヶ峰',
    date: '2026.12.16',
    image: '/images/photo-zoo.jpg',
    tags: ['#GREEN×EXPO2027', '#里山ガーデン', '#ズーラシア'],
    sections: [
      {
        heading: '春・秋の里山ガーデンフェスタとあわせて花三昧の1日に',
        paragraphs: [
          '4駅シャトルバスの発着点である相鉄線「三ツ境駅」や、隣の「鶴ヶ峰駅」は、旭区上白根の「よこはま動物園ズーラシア」や隣接する「里山ガーデン」へのバス路線の発着駅でもあります。',
          '博覧会会期中の春（3月下旬〜5月頃）や秋（9月頃）は里山ガーデンフェスタの開催時期とも重なるため、横浜西部の花と緑を存分に巡るおでかけプランにもぴったりです。',
        ],
      },
    ],
  },
];
