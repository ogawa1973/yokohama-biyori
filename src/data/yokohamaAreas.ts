export interface YokohamaAreaDef {
  id: string;
  name: string;
  subAreas: string;
  description: string;
  keywords: string[];
}

export const YOKOHAMA_AREAS: YokohamaAreaDef[] = [
  {
    id: 'minatomirai',
    name: 'みなとみらい・桜木町',
    subAreas: '赤レンガ・新港・パシフィコ・新高島',
    description: '大型商業施設や美術館、ライブ会場、海辺の観光スポットが集まる横浜の玄関口。',
    keywords: ['みなとみらい', '桜木町', '赤レンガ', '新港', 'パシフィコ', '新高島', '臨海部', 'kアリーナ', 'ぴあ'],
  },
  {
    id: 'yokohama-station',
    name: '横浜駅・西区',
    subAreas: '横浜駅西口/東口・ベイクォーター・平沼橋・野毛',
    description: '駅直結のショッピング・グルメや高島・平沼橋、野毛の街歩きまで揃うターミナルエリア。',
    keywords: ['横浜駅', '西区', 'ベイクォーター', '北幸', '南幸', '鶴屋町', '平沼橋', '高島', '野毛'],
  },
  {
    id: 'kannai-chinatown',
    name: '中華街・関内・山手',
    subAreas: '馬車道・日本大通り・山下公園・元町・本牧',
    description: '横浜中華街のグルメや異国情緒ある山手・元町、横浜スタジアム・BUNTAIが集う歴史と文化の街。',
    keywords: ['中華街', '関内', '馬車道', '日本大通り', '山下公園', '山下町', '山手', '元町', '本牧', '根岸', '伊勢佐木', '大さん橋', '万代町'],
  },
  {
    id: 'shinyokohama',
    name: '新横浜・横浜北部',
    subAreas: '新横浜・港北・都筑・青葉・鶴見・日吉・たまプラーザ',
    description: '日産スタジアムや横浜アリーナ、ららぽーと・センター北/南、東急沿線の人気住宅エリア。',
    keywords: ['新横浜', '港北', '都筑', '青葉', '鶴見', '日吉', '綱島', '大倉山', 'たまプラーザ', 'センター北', 'センター南', '奈良町', '折本町', 'すすき野'],
  },
  {
    id: 'kanazawa-south',
    name: '金沢・八景・横浜南部',
    subAreas: '八景島・海の公園・上大岡・戸塚・磯子・港南',
    description: '八景島シーパラダイスや海の公園・野島公園などの海辺スポットと上大岡・戸塚の暮らし拠点。',
    keywords: ['金沢', '八景島', '海の公園', '野島', '長浜', '釜利谷', '泥亀', '六浦', '上大岡', '戸塚', '磯子', '洋光台', '港南', '滝頭'],
  },
  {
    id: 'hodogaya-kanagawa',
    name: '神奈川区・保土ケ谷区',
    subAreas: '三ツ沢・白楽・星川・天王町・上星川',
    description: 'ニッパツ三ツ沢球技場や六角橋・白楽の商店街、星川・天王町など都心近接の住みやすい街。',
    keywords: ['神奈川区', '保土ケ谷', '三ツ沢', '白楽', '六角橋', '星川', '天王町', '上星川', '常盤台', '和田町', '新子安', '東白楽'],
  },
  {
    id: 'kamiseya-seya',
    name: '上瀬谷・EXPO 2027',
    subAreas: '旧上瀬谷通信施設・瀬谷・三ツ境',
    description: '2027年国際園芸博覧会（GREEN×EXPO 2027）の開催地と、隣接する瀬谷・三ツ境のアクセス拠点。',
    keywords: ['上瀬谷', 'expo', '瀬谷', '三ツ境'],
  },
  {
    id: 'sotetsu-asahi',
    name: '相鉄線・旭区・西部',
    subAreas: '二俣川・鶴ヶ峰・希望が丘・緑園都市・ズーラシア',
    description: 'ズーラシアや里山ガーデン・四季の森公園など豊かな自然と、相鉄線・いずみ野線沿線の暮らし。',
    keywords: ['相鉄', '旭区', '二俣川', '鶴ヶ峰', '希望が丘', '希望ヶ丘', '南万騎が原', '上白根', 'ズーラシア', '緑園都市', 'いずみ野', '弥生台'],
  },
];

/**
 * 記事のエリア・タイトル・タグから該当する横浜エリアIDの配列を返す
 */
export function matchArticleAreaIds(article: {
  area?: string;
  title?: string;
  tags?: string[];
}): string[] {
  const haystack = `${article.area || ''} ${article.title || ''} ${(article.tags || []).join(' ')}`.toLowerCase();
  return YOKOHAMA_AREAS.filter((def) =>
    def.keywords.some((kw) => haystack.includes(kw.toLowerCase()))
  ).map((def) => def.id);
}
