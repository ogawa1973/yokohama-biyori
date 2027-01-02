export interface PinMeta {
  lat: number;
  lng: number;
  place: string;
}

/**
 * 記事IDごとの正確な緯度・経度（横浜市内の主要施設・駅・スタジアム・学校）
 */
export const ARTICLE_COORDS: Record<string, PinMeta> = {
  // スポーツ観戦（8チーム）
  'sports-baseball-1': { lat: 35.4437, lng: 139.6401, place: '横浜スタジアム（関内）' },
  'sports-soccer-1': { lat: 35.5100, lng: 139.6064, place: '日産スタジアム（新横浜）' },
  'sports-soccer-2': { lat: 35.4694, lng: 139.6038, place: 'ニッパツ三ツ沢球技場' },
  'sports-basketball-1': { lat: 35.4407, lng: 139.6358, place: '横浜BUNTAI（関内）' },
  'sports-basketball-2': { lat: 35.4413, lng: 139.6347, place: '横浜武道館（関内）' },
  'sports-rugby-1': { lat: 35.5092, lng: 139.6075, place: '日産スタジアム／三ツ沢' },
  'sports-icehockey-1': { lat: 35.5094, lng: 139.6203, place: 'KOSÉ新横浜スケートセンター' },
  'sports-futsal-1': { lat: 35.4418, lng: 139.6341, place: '横浜武道館（関内）' },
  'sports-baseball-2': { lat: 35.4437, lng: 139.6401, place: '横浜スタジアム（関内）' },
  'sports-baseball-3': { lat: 35.4439, lng: 139.6378, place: 'BASEGATE横浜関内（関内駅南口）' },
  'sports-soccer-3': { lat: 35.5100, lng: 139.6064, place: '日産スタジアム（新横浜）' },
  'sports-soccer-4': { lat: 35.5100, lng: 139.6064, place: '日産スタジアム（新横浜）' },
  'sports-soccer-5': { lat: 35.4694, lng: 139.6038, place: 'ニッパツ三ツ沢球技場' },
  'sports-soccer-6': { lat: 35.4694, lng: 139.6038, place: 'ニッパツ三ツ沢球技場' },
  'sports-basketball-3': { lat: 35.4407, lng: 139.6358, place: '横浜BUNTAI（関内）' },
  'sports-basketball-4': { lat: 35.4407, lng: 139.6358, place: '横浜BUNTAI（関内）' },
  'sports-basketball-5': { lat: 35.4413, lng: 139.6347, place: '横浜武道館（関内）' },
  'sports-basketball-6': { lat: 35.4413, lng: 139.6347, place: '横浜武道館（関内）' },
  'sports-rugby-2': { lat: 35.5092, lng: 139.6075, place: '日産スタジアム／三ツ沢' },
  'sports-rugby-3': { lat: 35.5092, lng: 139.6075, place: '日産スタジアム／三ツ沢' },
  'sports-icehockey-2': { lat: 35.5094, lng: 139.6203, place: 'KOSÉ新横浜スケートセンター' },
  'sports-icehockey-3': { lat: 35.5094, lng: 139.6203, place: 'KOSÉ新横浜スケートセンター' },
  'sports-futsal-2': { lat: 35.4418, lng: 139.6341, place: '横浜武道館／平沼記念体育館' },
  'sports-futsal-3': { lat: 35.4418, lng: 139.6341, place: '横浜武道館／平沼記念体育館' },
  'news-openings-2027': { lat: 35.4498, lng: 139.6368, place: '馬車道・北仲・関内（横浜都心）' },
  'news-closings-2027': { lat: 35.5094, lng: 139.6188, place: '新横浜・横浜駅エリア' },

  // おでかけ（主要公園・遊園地・水族館・動物園・博物館・映画館・ボウリング等）
  'art-1': { lat: 35.4972, lng: 139.5276, place: '里山ガーデン（旭区）' },
  'art-3': { lat: 35.4539, lng: 139.5256, place: 'こども自然公園（大池公園）' },
  'art-5': { lat: 35.4952, lng: 139.5262, place: 'よこはま動物園ズーラシア' },
  'yokohama-01': { lat: 35.4526, lng: 139.6428, place: '横浜赤レンガ倉庫・みなとみらい' },
  'yokohama-02': { lat: 35.4458, lng: 139.6500, place: '山下公園・大さん橋' },
  'yokohama-03': { lat: 35.3371, lng: 139.6458, place: '横浜・八景島シーパラダイス' },
  'yokohama-04': { lat: 35.4556, lng: 139.6388, place: 'カップヌードルミュージアム 横浜' },
  'yokohama-05': { lat: 35.4628, lng: 139.6275, place: '横浜アンパンマンこどもミュージアム' },
  'yokohama-06': { lat: 35.4426, lng: 139.6458, place: '横浜中華街' },
  'yokohama-07': { lat: 35.4384, lng: 139.6486, place: '元町・山手西洋館' },
  'yokohama-08': { lat: 35.4465, lng: 139.6223, place: '野毛山動物園＆野毛山公園' },
  'yokohama-09': { lat: 35.3490, lng: 139.5997, place: '金沢動物園＆金沢自然公園' },
  'yokohama-10': { lat: 35.5608, lng: 139.4906, place: 'こどもの国（青葉区）' },
  'yokohama-11': { lat: 35.4552, lng: 139.6368, place: 'よこはまコスモワールド' },
  'yokohama-12': { lat: 35.4165, lng: 139.6596, place: '三溪園（中区本牧）' },
  'yokohama-13': { lat: 35.4559, lng: 139.6430, place: '横浜ハンマーヘッド' },
  'yokohama-14': { lat: 35.3774, lng: 139.5961, place: 'はまぎん こども宇宙科学館' },
  'yokohama-15': { lat: 35.4570, lng: 139.6305, place: '横浜美術館（みなとみらい）' },
  'yokohama-16': { lat: 35.5097, lng: 139.6145, place: '新横浜ラーメン博物館' },
  'yokohama-17': { lat: 35.4536, lng: 139.6309, place: '三菱みなとみらい技術館' },
  'yokohama-18': { lat: 35.4442, lng: 139.6509, place: '横浜マリンタワー' },
  'yokohama-19': { lat: 35.4659, lng: 139.6279, place: '横浜ベイクォーター・日産ギャラリー' },
  'yokohama-20': { lat: 35.4475, lng: 139.6443, place: '横浜開港資料館' },
  'yokohama-22': { lat: 35.4892, lng: 139.6271, place: '六角橋商店街（白楽）' },
  'yokohama-23': { lat: 35.4718, lng: 139.6231, place: '横浜市民防災センター' },
  'yokohama-24': { lat: 35.5059, lng: 139.5416, place: '神奈川県立四季の森公園' },
  'yokohama-25': { lat: 35.3401, lng: 139.6327, place: '海の公園（金沢区）' },
  'yokohama-26': { lat: 35.4258, lng: 139.6358, place: '根岸森林公園' },
  'yokohama-27': { lat: 35.4519, lng: 139.6477, place: '大さん橋・横浜港クルーズ' },
  'yokohama-29': { lat: 35.5122, lng: 139.6042, place: '新横浜公園' },
  'yokohama-30': { lat: 35.4565, lng: 139.6383, place: '横浜みなとみらい万葉倶楽部ほか' },
  'yokohama-31': { lat: 35.4660, lng: 139.6223, place: '横浜駅西口・鶴屋町' },
  'yokohama-33': { lat: 35.4568, lng: 139.5855, place: '県立保土ケ谷公園' },
  'yokohama-34': { lat: 35.4730, lng: 139.5998, place: '三ツ沢公園' },
  'yokohama-36': { lat: 35.4596, lng: 139.6368, place: 'パシフィコ横浜' },
  'yokohama-37': { lat: 35.4651, lng: 139.6177, place: 'ハマボール イアス（横浜駅西口）' },
  'bowling-1': { lat: 35.4651, lng: 139.6177, place: 'ハマボール（横浜駅西口）' },
  'bowling-2': { lat: 35.4646, lng: 139.6197, place: 'ラウンドワン 横浜駅西口店' },
  'bowling-3': { lat: 35.5349, lng: 139.6407, place: 'ラウンドワン 横浜綱島店（港北区）' },
  'bowling-4': { lat: 35.4087, lng: 139.5954, place: 'アカフーボウル（上大岡駅）' },
  'bowling-5': { lat: 35.4422, lng: 139.6317, place: '横浜ヤングボウル（関内・伊勢佐木町）' },
  'bowling-6': { lat: 35.3412, lng: 139.6226, place: 'スポルト八景店（金沢区泥亀）' },
  'onsen-1': { lat: 35.4890, lng: 139.5469, place: '横濱スパヒルズ 竜泉寺の湯（旭区白根）' },
  'onsen-2': { lat: 35.4754, lng: 139.5784, place: '天然温泉 満天の湯（上星川駅）' },
  'onsen-3': { lat: 35.5240, lng: 139.6793, place: 'RAKU SPA 鶴見（鶴見区元宮）' },
  'onsen-4': { lat: 35.4882, lng: 139.4694, place: 'おふろの王様 瀬谷店・港南台店' },
  'onsen-5': { lat: 35.5236, lng: 139.5880, place: '天然温泉 港北の湯・すすき野湯けむりの里' },
  'yokohama-38': { lat: 35.5608, lng: 139.5880, place: '横浜国際プールほか' },
  'yokohama-39': { lat: 35.4557, lng: 139.5861, place: 'サーティーフォー保土ケ谷球場ほか' },
  'yokohama-40': { lat: 35.4514, lng: 139.6322, place: '横浜ブルク13・T・ジョイ横浜ほか' },
  'yokohama-41': { lat: 35.4508, lng: 139.6366, place: '横浜・みなとみらい夜景エリア' },
  'yokohama-42': { lat: 35.4658, lng: 139.6223, place: '横浜駅（横浜高島屋・そごう横浜ほか）' },
  'yokohama-43': { lat: 35.4426, lng: 139.6458, place: '横浜中華街' },
  'yokohama-44': { lat: 35.4648, lng: 139.6238, place: 'IMMERSIVE JOURNEY 横浜（アソビル3F）' },
  'yokohama-45': { lat: 35.4546, lng: 139.6313, place: 'null²ⁿ（ヌルヌルネクサス）／ランドマークプラザ5F' },
  'yokohama-46': { lat: 35.4622, lng: 139.6258, place: 'コニカミノルタプラネタリアYOKOHAMA（横濱ゲートタワー2F）' },
  'yokohama-47': { lat: 35.3677, lng: 139.5535, place: 'あーすぷらざ（神奈川県立地球市民かながわプラザ／本郷台）' },
  'yokohama-48': { lat: 35.4925, lng: 139.6710, place: 'キリンビール横浜工場（鶴見区生麦・横浜の工場見学）' },
  'yokohama-49': { lat: 35.4952, lng: 139.5262, place: 'よこはま動物園ズーラシアほか横浜の動物園比較' },
  'yokohama-50': { lat: 35.4530, lng: 139.5240, place: '万騎が原ちびっこ動物園（こども自然公園内・旭区）' },
  'living-yokohama-songs': { lat: 35.4437, lng: 139.6339, place: '伊勢佐木町・山下公園周辺（横浜ご当地ソングの舞台）' },
  'living-abunai-deka': { lat: 35.4526, lng: 139.6428, place: '横浜赤レンガ倉庫・日本大通り周辺（あぶない刑事ロケ地）' },
  'living-yako-kanransha': { lat: 35.4552, lng: 139.6366, place: 'みなとみらい・コスモクロック21周辺（夜行観覧車・横浜夜景ガイド）' },

  // 暮らし・人気ハブ駅
  'move-01': { lat: 35.4638, lng: 139.5324, place: '二俣川駅（旭区）' },
  'move-02': { lat: 35.4751, lng: 139.5520, place: '鶴ヶ峰駅（旭区）' },
  'move-03': { lat: 35.4646, lng: 139.5144, place: '希望ヶ丘駅（旭区）' },
  'move-04': { lat: 35.4515, lng: 139.5284, place: '南万騎が原駅（旭区）' },
  'move-05': { lat: 35.4647, lng: 139.4998, place: '三ツ境駅（瀬谷区）' },
  'move-06': { lat: 35.4663, lng: 139.4778, place: '瀬谷駅（瀬谷区）' },
  'move-19': { lat: 35.4658, lng: 139.6223, place: '横浜駅・みなとみらい' },
  'move-20': { lat: 35.5774, lng: 139.5582, place: 'たまプラーザ駅（青葉区）' },
  'move-21': { lat: 35.5531, lng: 139.5790, place: 'センター北・南（都筑区）' },
  'move-22': { lat: 35.5533, lng: 139.6469, place: '日吉・綱島（港北区）' },
  'move-23': { lat: 35.4083, lng: 139.5964, place: '上大岡駅（港南区）' },
  'move-24': { lat: 35.4004, lng: 139.5342, place: '戸塚駅（戸塚区）' },

  // 教育（主要中高一貫校・高校）
  'edu-16': { lat: 35.4292, lng: 139.6502, place: '聖光学院（中区滝之上）' },
  'edu-17': { lat: 35.3446, lng: 139.5320, place: '栄光学園（大船）' },
  'edu-18': { lat: 35.4893, lng: 139.6584, place: '浅野中学校・高校（神奈川区）' },
  'edu-19': { lat: 35.4357, lng: 139.6497, place: 'フェリス女学院（中区山手）' },
  'edu-20': { lat: 35.4342, lng: 139.6512, place: '横浜雙葉（中区山手）' },
  'edu-21': { lat: 35.4370, lng: 139.6458, place: '横浜共立学園（中区山手）' },
  'edu-27': { lat: 35.4728, lng: 139.6138, place: '横浜翠嵐高校（神奈川区）' },
  'edu-28': { lat: 35.4673, lng: 139.5240, place: '希望ケ丘高校（旭区）' },
  'edu-29': { lat: 35.4979, lng: 139.6873, place: '横浜サイエンスフロンティア（鶴見区）' },
  'edu-30': { lat: 35.3983, lng: 139.5754, place: '横浜市立南高附属中（港南区）' },
  'univ-0': { lat: 35.4658, lng: 139.6223, place: '横浜市内の主要大学エリア' },
  'univ-1': { lat: 35.4737, lng: 139.5912, place: '横浜国立大学（保土ケ谷区常盤台）' },
  'univ-2': { lat: 35.3312, lng: 139.6194, place: '横浜市立大学（金沢八景キャンパス）' },
  'univ-3': { lat: 35.5533, lng: 139.6494, place: '慶應義塾大学 日吉・矢上キャンパス' },
  'univ-4': { lat: 35.4589, lng: 139.6317, place: '神奈川大学 みなとみらい・横浜キャンパス' },
  'univ-5': { lat: 35.4322, lng: 139.5240, place: 'フェリス女学院大学（緑園キャンパス）' },
  'univ-6': { lat: 35.4426, lng: 139.6371, place: '関東学院大学 横浜・関内キャンパス' },
  'univ-7': { lat: 35.3892, lng: 139.5522, place: '明治学院大学 横浜キャンパス（戸塚区）' },
  'edu-vocational-1': { lat: 35.4660, lng: 139.6227, place: '横浜駅周辺（専門学校集積エリア）' },
  'edu-vocational-2': { lat: 35.4682, lng: 139.6224, place: '情報科学専門学校（横浜駅きた西口・鶴屋町）' },
  'edu-vocational-3': { lat: 35.5117, lng: 139.6194, place: '横浜デジタルアーツ専門学校（新横浜）' },
  'edu-vocational-4': { lat: 35.4737, lng: 139.6251, place: '資格の大原 横浜校（反町・横浜駅きた東口）' },

  // 歴史・エンタメ鑑賞
  'ent-live-1': { lat: 35.4646, lng: 139.6305, place: 'Kアリーナ横浜（みなとみらい）' },
  'ent-live-2': { lat: 35.4646, lng: 139.6305, place: 'Kアリーナ横浜（西区みなとみらい）' },
  'ent-live-3': { lat: 35.4536, lng: 139.6300, place: 'ぴあアリーナMM（西区みなとみらい）' },
  'ent-live-4': { lat: 35.5122, lng: 139.6203, place: '横浜アリーナ（港北区新横浜）' },
  'ent-theater-1': { lat: 35.4488, lng: 139.6285, place: '横浜にぎわい座・KAAT神奈川芸術劇場' },
  'ent-theater-2': { lat: 35.4452, lng: 139.6468, place: 'KAAT神奈川芸術劇場（日本大通り）' },
  'ent-theater-3': { lat: 35.4488, lng: 139.6285, place: '横浜にぎわい座（桜木町・野毛）' },
  'ent-classic-1': { lat: 35.4564, lng: 139.6341, place: '横浜みなとみらいホール・KT Zepp' },
  'ent-classic-2': { lat: 35.4564, lng: 139.6341, place: '横浜みなとみらいホール（みなとみらい）' },
  'ent-classic-3': { lat: 35.4616, lng: 139.6263, place: 'KT Zepp Yokohama（新高島）' },
  'cinema-1': { lat: 35.4666, lng: 139.6223, place: 'T・ジョイ横浜（JR横浜タワー8F）' },
  'cinema-2': { lat: 35.4514, lng: 139.6317, place: '横浜ブルク13（コレットマーレ6F）' },
  'cinema-3': { lat: 35.4087, lng: 139.4892, place: '109シネマズゆめが丘（ゆめが丘ソラトス）' },
  'cinema-4': { lat: 35.4573, lng: 139.6317, place: 'STYLE-S みなとみらい（MARK IS 5F）' },
  'cinema-5': { lat: 35.4542, lng: 139.6391, place: 'イオンシネマみなとみらい（ワールドポーターズ5F）' },
  'cinema-6': { lat: 35.5152, lng: 139.5670, place: 'TOHOシネマズ ららぽーと横浜（3F）' },
  'cinema-7': { lat: 35.4589, lng: 139.6335, place: 'kino cinéma横浜みなとみらい（ミッドスクエア2F）' },
  'cinema-8': { lat: 35.5542, lng: 139.5784, place: 'イオンシネマ港北ニュータウン（ノースポート7F）' },
  'cinema-9': { lat: 35.5450, lng: 139.5736, place: '109シネマズ港北（港北TOKYU S.C. 6F）' },
  'cinema-10': { lat: 35.4079, lng: 139.5961, place: 'TOHOシネマズ 上大岡（ミオカ3F）' },
  'cinema-11': { lat: 35.4426, lng: 139.6272, place: 'シネマ・ジャック＆ベティ（中区若葉町）' },
  'cinema-12': { lat: 35.4420, lng: 139.6317, place: '横浜シネマリン（中区長者町）' },
  'hist-1': { lat: 35.4754, lng: 139.5522, place: '鶴ヶ峰・畠山重忠公史跡' },
  'hist-2': { lat: 35.4550, lng: 139.6330, place: 'みなとみらい（YES89会場）' },
  'hist-3': { lat: 35.4475, lng: 139.6443, place: '関内・横浜開港エリア' },
  'hist-4': { lat: 35.4452, lng: 139.5960, place: '旧東海道（神奈川・保土ケ谷・戸塚宿）' },
  'hist-5': { lat: 35.3772, lng: 139.5030, place: '横浜ドリームランド跡（戸塚区俣野）' },
  'hist-6': { lat: 35.5023, lng: 139.6845, place: 'ワイルドブルーヨコハマ跡（鶴見区平安町）' },
  'hist-7': { lat: 35.4508, lng: 139.6311, place: '桜木町駅（初代横浜駅）・東横フラワー緑道' },
  'hist-8': { lat: 35.4194, lng: 139.6191, place: '横浜市電保存館（磯子区滝頭）' },
  'hist-9': { lat: 35.4488, lng: 139.6445, place: '横浜三塔・日本大通り（関内居留地）' },
  'hist-10': { lat: 35.4258, lng: 139.6358, place: '根岸森林公園（旧根岸競馬場一等馬見所）' },
  'hist-11': { lat: 35.3446, lng: 139.6295, place: '称名寺・県立金沢文庫（金沢区）' },
  'hist-12': { lat: 35.4541, lng: 139.6744, place: '横浜ベイブリッジ・みなとみらい21' },
  'hist-13': { lat: 35.4478, lng: 139.6442, place: '開港広場公園・横浜開港資料館（幕末横浜）' },
  'hist-14': { lat: 35.4433, lng: 139.6401, place: '横浜スタジアム・横浜公園（1998年ベイスターズ日本一）' },
  'hist-15': { lat: 35.4158, lng: 139.6562, place: 'イオン本牧店・ベイタウン本牧5番街（旧マイカル本牧）' },
  'hist-16': { lat: 35.4446, lng: 139.6331, place: 'カトレヤプラザ伊勢佐木（旧・横浜松坂屋跡地）' },
  'hist-17': { lat: 35.4658, lng: 139.6215, place: '横浜駅西口（旧ザ・ダイヤモンド／旧相鉄ムービル周辺）' },
  'hist-18': { lat: 35.4795, lng: 139.6258, place: '東横フラワー緑道・旧高島町〜桜木町廃線跡' },
  'ent-1': { lat: 35.4508, lng: 139.6353, place: 'みなとみらい・横浜聖地エリア' },
  'ppl-3': { lat: 35.4437, lng: 139.6401, place: '横浜公園・関内（横浜出身有名人ゆかり）' },

  // EXPO 2027
  'expo-1': { lat: 35.4832, lng: 139.4867, place: '旧上瀬谷通信施設（EXPO会場）' },
  'expo-2': { lat: 35.4663, lng: 139.4778, place: '瀬谷駅ほか4駅シャトル拠点' },
  'expo-3': { lat: 35.4810, lng: 139.4895, place: 'GREEN×EXPO 2027 会場ゲート予定地' },
  'expo-4': { lat: 35.4647, lng: 139.4998, place: '三ツ境駅（相鉄線シャトル拠点）' },
  'expo-5': { lat: 35.4855, lng: 139.4855, place: 'KAMISEYA PARK予定地' },
  'expo-6': { lat: 35.4960, lng: 139.5270, place: '里山ガーデン＆ズーラシア' },
  'expo-7': { lat: 35.4838, lng: 139.4820, place: '旧上瀬谷通信施設（テストラン会場）' },
  'expo-8': { lat: 35.4820, lng: 139.4840, place: '旧上瀬谷通信施設（出展パビリオン）' },
  'expo-9': { lat: 35.5150, lng: 139.5668, place: '神奈川運輸支局（横浜ナンバー交換窓口）' },
  'stay-01': { lat: 35.5075, lng: 139.6176, place: '新横浜駅周辺ホテルエリア' },
  'stay-02': { lat: 35.4658, lng: 139.6223, place: '横浜駅周辺ホテルエリア' },
  'stay-03': { lat: 35.5422, lng: 139.4468, place: '町田・南町田・十日市場エリア' },
  'stay-04': { lat: 35.4533, lng: 139.3908, place: '海老名・大和・旭区周辺エリア' },
  'stay-06': { lat: 35.4510, lng: 139.6315, place: 'みなとみらい・桜木町エリア' },
  'stay-09': { lat: 35.4638, lng: 139.5324, place: '相鉄沿線・横浜全域宿泊ガイド' },

  // ニュース
  'news-latest-1': { lat: 35.4505, lng: 139.6342, place: '横浜市役所（中区本町）' },
  'news-20261229-hatsumode': { lat: 35.4519, lng: 139.6267, place: '伊勢山皇大神宮（横浜総鎮守・桜木町）' },
  'news-20261229-medical': { lat: 35.4514, lng: 139.6295, place: '横浜市夜間急病センター（桜木町）' },
  'news-20261229-transit': { lat: 35.4658, lng: 139.6223, place: '横浜駅（相鉄線・市営地下鉄）' },
  'move-life-1': { lat: 35.4514, lng: 139.6295, place: '横浜市健康福祉総合センター（夜間急病センター）' },
  'move-life-2': { lat: 35.4701, lng: 139.6188, place: '横浜市民防災センター（神奈川区沢渡）' },
  'move-life-3': { lat: 35.4505, lng: 139.6342, place: '横浜市役所（中区本町・全18区手続き案内）' },
  'move-life-4': { lat: 35.4694, lng: 139.6194, place: 'DVMsどうぶつ医療センター横浜（神奈川区沢渡）' },
  'move-life-5': { lat: 35.4472, lng: 139.6225, place: '横浜市中央図書館（西区老松町）' },
  'move-lib-1': { lat: 35.4472, lng: 139.6225, place: '横浜市中央図書館（西区老松町）' },
  'move-lib-2': { lat: 35.4501, lng: 139.6258, place: '神奈川県立図書館（西区紅葉ケ丘）' },
  'move-lib-3': { lat: 35.5688, lng: 139.5518, place: '横浜市山内図書館（青葉区あざみ野）' },
  'move-lib-4': { lat: 35.4792, lng: 139.5467, place: '横浜市旭図書館（旭区白根）' },
  'move-25': { lat: 35.4083, lng: 139.4847, place: 'ゆめが丘駅・ゆめが丘ソラトス（泉区）' },
  'move-26': { lat: 35.5075, lng: 139.6176, place: '新横浜駅（港北区）' },
  'move-27': { lat: 35.3965, lng: 139.4664, place: '湘南台駅（相鉄いずみ野線・小田急・ブルーライン）' },
  'move-28': { lat: 35.4776, lng: 139.5861, place: '羽沢横浜国大駅・HAZAAR（神奈川区）' },
  'news-20261229-hatsuuri': { lat: 35.4654, lng: 139.6251, place: '横浜駅東口・西口商業施設エリア' },
  'local-20261226-1': { lat: 35.4748, lng: 139.5447, place: '旭区役所（鶴ヶ峰）' },
  'news-20261231-population': { lat: 35.4508, lng: 139.6342, place: '横浜市役所（中区本町）' },
  'news-20261231-top10': { lat: 35.4508, lng: 139.6342, place: '横浜市役所・横浜全域（2026年横浜10大ニュース）' },
  'expo-10': { lat: 35.4832, lng: 139.4867, place: 'GREEN×EXPO 2027 会場（旧上瀬谷通信施設）' },
  'yokohama-51': { lat: 35.5244, lng: 139.6272, place: '大倉山公園梅林ほか横浜の梅・早咲き桜スポット' },
  'yokohama-52': { lat: 35.3775, lng: 139.6458, place: '三井アウトレットパーク 横浜ベイサイド（金沢区白帆）' },
  'yokohama-53': { lat: 35.4539, lng: 139.6766, place: '横浜ベイブリッジ スカイウォーク（鶴見区大黒ふ頭）' },
  'stat-stations-top10': { lat: 35.4658, lng: 139.6223, place: '横浜駅（市内主要鉄道駅 乗降人員ランキング）' },
  'stat-parks-top10': { lat: 35.4258, lng: 139.6358, place: '根岸森林公園（横浜市18区 緑の多さランキング）' },
  'stat-landprice-top10': { lat: 35.4570, lng: 139.6330, place: 'みなとみらい・横浜駅周辺（18区 地価ランキング）' },
  'stat-visitors-top10': { lat: 35.4458, lng: 139.6500, place: '山下公園・中華街周辺（観光スポット来場者数）' },
  'stat-safety-top10': { lat: 35.5531, lng: 139.5790, place: 'センター北駅周辺（横浜市18区 治安ランキング）' },
  'stat-growth-top10': { lat: 35.5450, lng: 139.5707, place: '都筑区・西区周辺（18区 人口増加率ランキング）' },
  'stat-gourmet-top10': { lat: 35.4368, lng: 139.6263, place: '横浜橋通商店街（18区 商店街・飲食店ランキング）' },
  'move-29': { lat: 35.4638, lng: 139.5324, place: '二俣川・旭区ほか相鉄線沿線エリア' },
};

/**
 * 記事IDに個別座標がない場合、エリア文字列から代表座標を補完
 */
export function resolveArticleCoord(id: string, area: string): PinMeta | null {
  if (ARTICLE_COORDS[id]) return ARTICLE_COORDS[id];
  const a = area || '';
  if (a.includes('赤レンガ')) return { lat: 35.4526, lng: 139.6428, place: area };
  if (a.includes('みなとみらい') || a.includes('パシフィコ')) return { lat: 35.4570, lng: 139.6330, place: area };
  if (a.includes('関内') || a.includes('中華街') || a.includes('山下')) return { lat: 35.4437, lng: 139.6401, place: area };
  if (a.includes('横浜駅')) return { lat: 35.4658, lng: 139.6223, place: area };
  if (a.includes('新横浜')) return { lat: 35.5075, lng: 139.6176, place: area };
  if (a.includes('二俣川')) return { lat: 35.4638, lng: 139.5324, place: area };
  if (a.includes('鶴ヶ峰')) return { lat: 35.4751, lng: 139.5520, place: area };
  if (a.includes('希望が丘') || a.includes('希望ヶ丘')) return { lat: 35.4646, lng: 139.5144, place: area };
  if (a.includes('南万騎が原')) return { lat: 35.4515, lng: 139.5284, place: area };
  if (a.includes('上白根') || a.includes('ズーラシア')) return { lat: 35.4952, lng: 139.5262, place: area };
  if (a.includes('上瀬谷') || a.includes('瀬谷')) return { lat: 35.4832, lng: 139.4867, place: area };
  if (a.includes('八景') || a.includes('金沢')) return { lat: 35.3371, lng: 139.6458, place: area };
  if (a.includes('たまプラーザ') || a.includes('青葉')) return { lat: 35.5774, lng: 139.5582, place: area };
  if (a.includes('センター北') || a.includes('都筑')) return { lat: 35.5531, lng: 139.5790, place: area };
  if (a.includes('日吉') || a.includes('綱島') || a.includes('港北')) return { lat: 35.5533, lng: 139.6469, place: area };
  if (a.includes('上大岡') || a.includes('港南')) return { lat: 35.4083, lng: 139.5964, place: area };
  if (a.includes('戸塚')) return { lat: 35.4004, lng: 139.5342, place: area };
  if (a.includes('鶴見')) return { lat: 35.5086, lng: 139.6762, place: area };
  if (a.includes('保土ケ谷')) return { lat: 35.4568, lng: 139.5855, place: area };
  if (a.includes('旭区')) return { lat: 35.4748, lng: 139.5447, place: area };
  return null;
}
