/**
 * 収益化・アクセス解析の設定ファイル
 * 取得したIDやアフィリエイトURLをここに入力してビルドするだけでサイト全体に反映されます。
 */
export const MONETIZE_CONFIG = {
  // Google アナリティクス4（GA4）測定ID（例: "G-XXXXXXXXXX"）
  ga4Id: 'G-3636ZKMPM7',

  // Google アドセンス パブリッシャーID（例: "ca-pub-0000000000000000"）
  adsenseClient: 'ca-pub-2408759559870561',

  // 各ジャンルのアフィリエイト・誘導先設定（URLを入れると自動でPR表記とリンクが有効になります）
  ctaLinks: {
    hotel: {
      url: 'https://px.a8.net/svt/ejp?a8mat=4BIYD1+ZQ12Q+14CS+64JTE', // じゃらんnet（A8.net）
      label: 'じゃらんnetで周辺エリアの宿泊プランを比較する',
      isPr: true,
    },
    moving: {
      url: 'https://px.a8.net/svt/ejp?a8mat=4BIYD1+59BV5E+4HN6+TS3OI', // ハコブ引っ越しサービス（A8.net）
      label: 'ハコブ引っ越しサービスで無料見積もりを見る',
      isPr: true,
    },
    education: {
      url: 'https://px.a8.net/svt/ejp?a8mat=4BJ3UF+G5OISY+36T2+TWTFM', // スタディサプリ（A8.net）
      pixelUrl: 'https://www16.a8.net/0.gif?a8mat=4BJ3UF+G5OISY+36T2+TWTFM',
      label: 'スタディサプリ（スタサプ）をチェックする',
      isPr: true,
    },
    audible: {
      url: 'https://px.a8.net/svt/ejp?a8mat=4BJ32F+95U5WY+5TB0+5YRHE', // Amazon Audible（A8.net）
      pixelUrl: 'https://www13.a8.net/0.gif?a8mat=4BJ32F+95U5WY+5TB0+5YRHE',
      label: 'AmazonのオーディオブックAudibleを試してみる',
      isPr: true,
    },
    internet: {
      url: 'https://px.a8.net/svt/ejp?a8mat=4BJ3UC+F9J44Y+1MWA+2Z7YC2', // NTTフレッツ光・ひかり電話（A8.net）
      pixelUrl: 'https://www13.a8.net/0.gif?a8mat=4BJ3UC+F9J44Y+1MWA+2Z7YC2',
      label: 'NTTフレッツ光・ひかり電話の詳細・エリア確認をする',
      isPr: true,
    },
    auHikari: {
      url: 'https://px.a8.net/svt/ejp?a8mat=4BJ3UC+FGOBEA+42Y0+5YJRM', // auひかり（A8.net）
      pixelUrl: 'https://www18.a8.net/0.gif?a8mat=4BJ3UC+FGOBEA+42Y0+5YJRM',
      label: '【auひかり】の詳細・キャンペーンを確認する',
      isPr: true,
    },
    softbankHikari: {
      url: 'https://px.a8.net/svt/ejp?a8mat=4BJ3UC+G2PCS2+3IB8+5YRHE', // SoftBank光（A8.net）
      pixelUrl: 'https://www11.a8.net/0.gif?a8mat=4BJ3UC+G2PCS2+3IB8+5YRHE',
      label: '最大36,000円キャッシュバック【SoftBank光】',
      isPr: true,
    },
    textbook: {
      url: 'https://px.a8.net/svt/ejp?a8mat=4BJ3UD+LGDU+33C2+BX3J6', // 専門書アカデミー（A8.net）
      pixelUrl: 'https://www10.a8.net/0.gif?a8mat=4BJ3UD+LGDU+33C2+BX3J6',
      label: '大学教科書・専門書・医学書 専門買取「専門書アカデミー」を見る',
      isPr: true,
    },
    medicalBook: {
      url: 'https://px.a8.net/svt/ejp?a8mat=4BJ3UD+1SBLE+33C2+IEALE', // メディカルマイスター（A8.net）
      pixelUrl: 'https://www11.a8.net/0.gif?a8mat=4BJ3UD+1SBLE+33C2+IEALE',
      label: '医学書・医学専門書の専門買取サイト「メディカルマイスター」',
      isPr: true,
    },
    // 日帰りおでかけ・体験チケット（アソビュー！ / じゃらん遊び・体験等のURLを設定すると有効化）
    activity: {
      url: '',
      pixelUrl: '',
      label: '横浜周辺のお得な前売りチケット・体験プランを探す',
      isPr: true,
    },
    // 事前予約駐車場（akippa / 特P / タイムズのB等のURLを設定すると有効化）
    parking: {
      url: '',
      pixelUrl: '',
      label: '目的地周辺の事前予約できる格安駐車場を探す',
      isPr: true,
    },
  },
} as const;
