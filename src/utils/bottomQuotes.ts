/**
 * 首页底部弱提示文案：五兆认知 / 古风哲思 / 现代劝学，混合随机。
 */

export const quotes: string[] = [
  // 五兆 / 术数认知（偏理性）
  '五兆以数起象，以象观势',
  '卜非定数，重在取象',
  '数为骨，象为用，断在其间',
  '五行流转，所见不过一端',
  '结构先于断语，断语归于人事',
  '兆象是路标，不是判决书',
  '推演求的是理路，不是宿命',
  '同数异时，象随境迁',
  '术在规矩，用在分寸',
  '知止而后有得，过执则失其真',
  '五兆承唐制之余绪，今以数式再现其骨',
  '干支为时，五行为架，问心为用',
  // 易圈风格（偏古风 / 哲思）
  '算得名利，不如一闲',
  '吉凶未定，人心先动',
  '一念起处，已在局中',
  '天机不言，人自多解',
  '事未至而忧先至，忧亦是象',
  '静处观动，动中见静',
  '物来顺应，未来不迎',
  '所见非全，所言须留余地',
  '易简而天下之理得矣',
  '君子问疑，小人问利，问即是心',
  // 劝学 / 认知（偏现代）
  '看见结构，比得到答案更重要',
  '不确定，本就是信息的一部分',
  '所有判断，都是在有限信息下完成的',
  '你不是在求答案，而是在做选择',
  '工具给出参照，决定仍在己身',
  '解释是桥，不是岸',
  '慢一点确认，快一点行动',
  '把问题说清楚，答案已有一半',
  '恐惧与期待，都会染色于读象',
  '复盘比单次结果更能教会你',
  '留白处，往往藏着下一步',
  '今日所问，是明日自己的注脚'
];

export function getRandomQuote(): string {
  if (quotes.length === 0) return '';
  return quotes[Math.floor(Math.random() * quotes.length)]!;
}

const STORAGE_KEY = 'daily_quote';

function localDateKey(d = new Date()): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

/** 自然日固定一句（localStorage），跨天自动换新 */
export function getDailyQuote(): string {
  if (quotes.length === 0) return '';
  const today = localDateKey();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const p = JSON.parse(raw) as { date?: string; i?: number };
      if (p.date === today && typeof p.i === 'number' && p.i >= 0 && p.i < quotes.length) {
        return quotes[p.i]!;
      }
    }
  } catch {
    /* ignore */
  }
  const i = Math.floor(Math.random() * quotes.length);
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ date: today, i }));
  } catch {
    /* ignore */
  }
  return quotes[i]!;
}
