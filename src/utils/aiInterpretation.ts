import type { JiXiong, LiuShen, TianGan, WuXiang, WuXing, WuZhaoPan, XiangData } from '../types/wuzhao';
import { getYongShenByDayGan } from './wuxing';

export type QuestionCategory =
  | 'children'
  | 'business'
  | 'career'
  | 'marriage'
  | 'health'
  | 'travel'
  | 'lost'
  | 'lawsuit'
  | 'general';

export function classifyQuestion(question: string): QuestionCategory {
  const q = question.trim();
  if (!q) return 'general';
  if (/(孩子|性别|怀孕|生育|子女)/.test(q)) return 'children';
  if (/(项目|投资|生意|创业|合作)/.test(q)) return 'business';
  if (/(工作|升职|跳槽|考试|官职)/.test(q)) return 'career';
  if (/(婚姻|感情|对象|桃花|离婚)/.test(q)) return 'marriage';
  if (/(病|健康|身体|医院|手术)/.test(q)) return 'health';
  if (/(出行|搬家|旅行|安全|车祸)/.test(q)) return 'travel';
  if (/(丢失|找回|寻找|盗窃)/.test(q)) return 'lost';
  if (/(官司|诉讼|纠纷|律师)/.test(q)) return 'lawsuit';
  return 'general';
}

function focusXiangByCategory(cat: QuestionCategory): WuXiang[] {
  switch (cat) {
    case 'children':
      return ['火', '金'];
    case 'business':
      return ['土', '木'];
    case 'career':
      return ['金', '水'];
    case 'marriage':
      return ['土', '金'];
    case 'health':
      return ['金', '火'];
    case 'travel':
      return ['水', '金'];
    case 'lost':
      return ['土'];
    case 'lawsuit':
      return ['金', '木'];
    case 'general':
    default:
      return ['木', '火', '土', '金', '水'];
  }
}

function jiXiongTone(level: JiXiong): string {
  if (level === '吉') return '偏吉';
  if (level === '凶') return '偏凶';
  return '平';
}

function relationMeaning(type?: XiangData['relation'] extends infer R ? (R extends { type: infer T } ? T : never) : never): {
  core: string;
  hint: string;
} {
  switch (type) {
    case '扶':
      return { core: '得助', hint: '外缘相扶，事有助力，推进更顺。' };
    case '抑':
      return { core: '消耗', hint: '多劳多耗，宜控投入、缓节奏。' };
    case '在家':
      return { core: '稳定', hint: '守成有利，贵在不折腾。' };
    case '相刑':
      return { core: '争斗', hint: '口舌内耗起，宜先定规则再谈推进。' };
    case '自刑':
      return { core: '自误', hint: '多因自己选择而受限，宜回头修正路径。' };
    case '化官':
      return { core: '转机', hint: '以克制解危，凶中见转，越压越能成。' };
    case '进鬼':
      return { core: '受克', hint: '下克上，易见破耗与阻碍，宜先避险。' };
    default:
      return { core: '未明', hint: '信息不足，先以盘面为准。' };
  }
}

type WangShuai = '旺' | '相' | '休' | '囚' | '死';

function wangShuaiByMonthZhi(wuxing: WuXing, monthZhi?: string): WangShuai | '—' {
  if (!monthZhi) return '—';
  // 只需要一个够用的“旺衰”提示：按用户给表格（以月支为主）
  const z = monthZhi as string;
  const inSet = (s: string, chars: string) => chars.includes(s);

  const groups = {
    木: { 旺: '寅卯', 相: '巳午', 休: '辰戌丑未', 囚: '申酉', 死: '亥子' },
    火: { 旺: '巳午', 相: '辰戌丑未', 休: '申酉', 囚: '亥子', 死: '寅卯' },
    土: { 旺: '辰戌丑未', 相: '申酉', 休: '亥子', 囚: '寅卯', 死: '巳午' },
    金: { 旺: '申酉', 相: '亥子', 休: '寅卯', 囚: '巳午', 死: '辰戌丑未' },
    水: { 旺: '亥子', 相: '寅卯', 休: '巳午', 囚: '辰戌丑未', 死: '申酉' }
  } as const;

  const g = groups[wuxing];
  if (inSet(z, g.旺)) return '旺';
  if (inSet(z, g.相)) return '相';
  if (inSet(z, g.休)) return '休';
  if (inSet(z, g.囚)) return '囚';
  if (inSet(z, g.死)) return '死';
  return '—';
}

function liuShenMeaning(shen?: LiuShen): string {
  switch (shen) {
    case '青龙':
      return '主喜庆、财喜、正缘与顺遂。';
    case '朱雀':
      return '主口舌、文书、信息往来与是非。';
    case '勾陈':
      return '主田土、旧事、迟滞与守成。';
    case '腾蛇':
      return '主虚惊、缠绕、多变与疑虑。';
    case '白虎':
      return '主病灾、凶险、冲突与伤损。';
    case '玄武':
      return '主暗昧、谋略、隐情与防盗。';
    default:
      return '—';
  }
}

function joinLines(lines: Array<string | null | undefined>): string {
  return lines
    .map((s) => (s ?? '').trim())
    .filter((s) => s.length > 0)
    .join('\n');
}

export function generateXiangAIInterpretation(args: {
  pan: WuZhaoPan;
  xiang: WuXiang;
  xiangData?: XiangData;
  originalPi?: string;
}): string {
  const { pan, xiang, xiangData, originalPi } = args;
  const cat = classifyQuestion(pan.question);
  const focus = focusXiangByCategory(cat);
  const isFocus = focus.includes(xiang);

  const monthZhi = pan.siZhi?.monthZhi;
  const wsXiang = wangShuaiByMonthZhi(xiang, monthZhi);
  const wsZhao = wangShuaiByMonthZhi(pan.zhao, monthZhi);
  const yong = getYongShenByDayGan(pan.siZhi?.dayGan as TianGan | undefined);

  const relType = xiangData?.relation?.type;
  const rel = relationMeaning(relType as any);

  const liuQin = xiangData?.liuQin ?? '—';
  const fu = xiangData?.fuShen;
  const xing = xiangData?.xingShen;

  const head = `本乡为${xiang}乡，六亲落${liuQin}。${isFocus ? '此为本问重点之乡，需着重取象。' : '此乡为辅看，用以佐证主线。'}`;
  const relLine = relType
    ? `支乡关系为「${relType}」（${rel.core}）：${rel.hint}`
    : '支乡关系未取到，先以盘面为准。';
  const shenLine =
    fu || xing
      ? `六神方面：${fu ? `伏${fu}（${liuShenMeaning(fu)}）` : ''}${fu && xing ? '；' : ''}${
          xing ? `行${xing}（${liuShenMeaning(xing)}）` : ''
        }`
      : '六神信息暂缺。';
  const wsLine =
    monthZhi && wsXiang !== '—'
      ? `旺衰参考：月支${monthZhi}，本乡五行为「${wsXiang}」，兆为「${wsZhao}」。旺相则事有力，休囚则宜守。`
      : monthZhi
        ? `旺衰参考：月支${monthZhi}，本乡/兆旺衰未能判定。`
        : '旺衰参考：月支缺失。';

  const relateToQuestion = (() => {
    switch (cat) {
      case 'children':
        return '问子女多看火乡（子孙）与金乡（官鬼），以“子孙制鬼/鬼旺克子”取象。';
      case 'business':
        return '问项目投资多看土乡（妻财）与木乡（兄弟），以“财来财去/团队合合”取象。';
      case 'career':
        return '问工作仕途多看金乡（官鬼）与水乡（父母），以“官得位/文书助力”取象。';
      case 'marriage':
        return '问婚姻感情多看土乡（妻财）与金乡（官鬼），以“财官相济/刑克阻隔”取象。';
      case 'health':
        return '问健康多看金乡（官鬼）与火乡（子孙），以“鬼主病、子孙主解”取象。';
      case 'travel':
        return '问出行安全多看水乡（父母）与金乡（官鬼），以“文书路途/凶险冲克”取象。';
      case 'lost':
        return '问失物多看土乡（妻财），以“财物去留”取象。';
      case 'lawsuit':
        return '问诉讼纠纷多看金乡（官鬼）与木乡（兄弟），以“官司是非/争斗内耗”取象。';
      case 'general':
      default:
        return '此问为泛类，宜以大势与重点乡的吉凶为主线。';
    }
  })();

  const suggestion = joinLines([
    `用神为${yong}：${liuShenMeaning(yong)}`,
    relType === '进鬼' ? '建议：先止损避险，少做“加码”动作；以稳为先。' : null,
    relType === '相刑' ? '建议：先化口舌与规则不明，再谈推进；避免硬碰硬。' : null,
    relType === '扶' ? '建议：趁势借力，抓住资源窗口，把关键节点推进落地。' : null,
    relType === '抑' ? '建议：控制投入，分阶段验证，避免“只付出不收获”。' : null,
    relType === '在家' ? '建议：守成稳步，按部就班更利成事。' : null,
    relType === '化官' ? '建议：以压力为动力，先啃硬骨头，反能转危为机。' : null,
    relType === '自刑' ? '建议：复盘既有决策，及时调整路径，避免自缚。' : null
  ]);

  const quote = originalPi && originalPi.trim().length && originalPi !== '空' ? `（原批要点：${originalPi.trim()}）` : '';

  return joinLines([
    head,
    quote,
    relLine,
    shenLine,
    wsLine,
    relateToQuestion,
    `综合判断（本乡）：${relType ? `偏向「${rel.core}」` : '待定'}，以${jiXiongTone(xiangData?.relation?.jiXiong ?? '平')}为主。`,
    suggestion
  ]);
}

