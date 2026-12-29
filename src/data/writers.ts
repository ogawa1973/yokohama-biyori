export interface WriterProfile {
  id: 'sakura' | 'kenta' | 'miwa' | 'takumi';
  name: string;
  age: number;
  role: string;
  area: string;
  personality: string;
  styleNote: string;
  badgeColor: string;
  initials: string;
}

export const WRITERS: Record<WriterProfile['id'], WriterProfile> = {
  sakura: {
    id: 'sakura',
    name: '咲良',
    age: 34,
    role: '主婦ライター',
    area: '二俣川・横浜駅エリア担当',
    personality: '明るく親しみやすい。家族・子ども目線で、休憩場所や予約のしやすさ・お得情報に敏感。',
    styleNote: 'やわらかく丁寧な口調で、週末のお出かけ準備に寄り添います。',
    badgeColor: '#d97742',
    initials: '咲',
  },
  kenta: {
    id: 'kenta',
    name: '健太',
    age: 28,
    role: '会社員ライター',
    area: '鶴ヶ峰・新横浜エリア担当',
    personality: '論理的でフットワークが軽い。アクセス・所要時間・料金・手順を簡潔に整理するのが得意。',
    styleNote: '要点がひと目でわかる明快な解説調で、効率よく行動したい読者をサポートします。',
    badgeColor: '#345a8a',
    initials: '健',
  },
  miwa: {
    id: 'miwa',
    name: '美和',
    age: 46,
    role: 'フリーランスライター',
    area: '希望が丘・みなとみらいエリア担当',
    personality: '好奇心旺盛で穏やか。地域の風景・花と緑・文化や人物のストーリーを味わうのが好き。',
    styleNote: '季節感や街の空気感が伝わる、落ち着いたガイド調で綴ります。',
    badgeColor: '#3b7a57',
    initials: '美',
  },
  takumi: {
    id: 'takumi',
    name: '拓海',
    age: 62,
    role: '地域ウォッチャー・元エンジニア',
    area: '南万騎が原・横浜全域担当',
    personality: '地元愛が強く誠実。横浜・旭区の歴史・行政の動き・将来のまちづくりを温かく見守る視点を持つ。',
    styleNote: '背景や経緯を丁寧にひもとく、信頼感のある落ち着いた語り口です。',
    badgeColor: '#7a5c3b',
    initials: '拓',
  },
};
