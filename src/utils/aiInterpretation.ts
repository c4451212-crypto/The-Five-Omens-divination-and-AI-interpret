import type {
  JiXiong,
  LiuQin,
  LiuShen,
  PiYu,
  TianGan,
  WuXiang,
  WuXing,
  WuZhaoPan,
  XiangData,
  XiangZhiRelationType
} from '../types/wuzhao';
import { extractFocus } from './extractFocus';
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

function jiXiongTonePlain(level: XiangData['relation'] extends infer R ? (R extends { jiXiong: infer J } ? J : never) : never): string {
  if (level === '吉') return '语感偏顺、机会面更亮一些';
  if (level === '凶') return '语感偏紧，需要多防一手';
  return '平平常常，不宜过度解读';
}

function liuQinPlain(q: LiuQin | undefined): string {
  switch (q) {
    case '父母':
      return '长辈、文书、根基、外在条件';
    case '兄弟':
      return '同辈、伙伴、竞争与分摊';
    case '子孙':
      return '子女、创意、解忧与缓和';
    case '妻财':
      return '钱财、资源、人缘与收获';
    case '官鬼':
      return '压力、规矩、正经事与健康隐患';
    default:
      return '生活里的某一类侧面';
  }
}

/** 支乡关系 → 纯白话，不出现「进鬼」「在家」等词。 */
function relationPlain(type?: XiangZhiRelationType): string {
  switch (type) {
    case '扶':
      return '外力相助的成分多一些，推进时较容易得到支持。';
    case '抑':
      return '会费神费力一些，宜控制节奏，别一口气押太满。';
    case '在家':
      return '局面偏稳，适合先守住基本盘，不宜瞎折腾。';
    case '相刑':
      return '容易有口角或内耗，先把规则说清楚再往下走。';
    case '自刑':
      return '不少卡点来自自己的选择或习惯，适合停下来复盘调整。';
    case '化官':
      return '压力里往往能逼出新路，抗压有时反而是转机。';
    case '进鬼':
      return '容易有损耗或碰壁感，宜先避险、少加码。';
    default:
      return '这一格信息较淡，以上方「原批」为主。';
  }
}

function focusHintForQuestion(cat: QuestionCategory, isFocus: boolean): string {
  if (!isFocus) return '这一格作辅线参考即可。';
  switch (cat) {
    case 'children':
      return '和你问的子女、生育相关的事，这一格更贴题。';
    case 'business':
      return '和你问的钱财、项目、合作相关的事，这一格更贴题。';
    case 'career':
      return '和你问的工作、仕途、考试相关的事，这一格更贴题。';
    case 'marriage':
      return '和你问的感情、婚姻相关的事，这一格更贴题。';
    case 'health':
      return '和你问的健康、身体相关的事，这一格更贴题。';
    case 'travel':
      return '和你问的出行、安全相关的事，这一格更贴题。';
    case 'lost':
      return '和你问的失物、财物去向相关的事，这一格更贴题。';
    case 'lawsuit':
      return '和你问的纠纷、官司相关的事，这一格更贴题。';
    case 'general':
    default:
      return '结合你问的事，这一格可以多对照。';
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

/** 不说神名，只描述气质，方便外行理解 */
function liuShenVibe(shen?: LiuShen): string {
  switch (shen) {
    case '青龙':
      return '偏喜庆、顺遂、好事将近之感';
    case '朱雀':
      return '口舌、文书、信息往来会多一些';
    case '勾陈':
      return '旧事、拖延、进展偏慢，宜守成';
    case '腾蛇':
      return '心里不踏实、变数多，宜放慢确认';
    case '白虎':
      return '冲突、健康与伤损类风险需多防';
    case '玄武':
      return '暗处的事、隐情或防盗，别轻信表面';
    default:
      return '';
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
  const yong = getYongShenByDayGan(pan.siZhi?.dayGan as TianGan | undefined);

  const relType = xiangData?.relation?.type;

  const liuQin = xiangData?.liuQin;
  const fu = xiangData?.fuShen;
  const xing = xiangData?.xingShen;

  const posLabel =
    xiang === '木'
      ? '东位这一格'
      : xiang === '火'
        ? '南位这一格'
        : xiang === '土'
          ? '中位这一格'
          : xiang === '金'
            ? '西位这一格'
            : '北位这一格';

  const head = `${posLabel}，在生活面上更多对应「${liuQinPlain(liuQin)}」。${focusHintForQuestion(cat, isFocus)}`;

  const quote =
    originalPi && originalPi.trim().length && originalPi !== '空'
      ? `古诀原批写的是：「${originalPi.trim()}」——可以结合字面意思慢慢体会，不必硬套。`
      : null;

  const relLine = relationPlain(relType);

  const shenParts: string[] = [];
  const vf = fu ? liuShenVibe(fu) : '';
  const vx = xing ? liuShenVibe(xing) : '';
  if (vf) shenParts.push(`隐性氛围偏${vf}`);
  if (vx) shenParts.push(`外在动向偏${vx}`);
  const shenLine = shenParts.length ? `氛围上：${shenParts.join('；')}。` : null;

  const wsLine =
    monthZhi && wsXiang !== '—'
      ? `结合当前月份，这一格的气性${wsXiang === '旺' || wsXiang === '相' ? '偏足，适合顺势推一把' : wsXiang === '囚' || wsXiang === '死' ? '偏弱，宜稳不宜冲' : '平平，宜小步验证'}。`
      : monthZhi
        ? '结合当前月份，这一格强弱不易一眼说死，宜对照原批。'
        : null;

  const dayVibe = yong ? liuShenVibe(yong) : '';
  const dayLine = dayVibe ? `当日整体气质上可做小参考：${dayVibe}。` : null;

  const toneLine = `这一格整体语感：${jiXiongTonePlain(xiangData?.relation?.jiXiong ?? '平')}。`;

  const suggestion = joinLines([
    relType === '进鬼' ? '建议：先止损避险，少做加码；以稳为先。' : null,
    relType === '相刑' ? '建议：先化解误会与规则不清，再谈推进。' : null,
    relType === '扶' ? '建议：有人帮衬时，把关键节点推进落地。' : null,
    relType === '抑' ? '建议：控制投入，分阶段试，避免只付出不见响。' : null,
    relType === '在家' ? '建议：按部就班、守成为主。' : null,
    relType === '化官' ? '建议：压力当动力，啃下硬骨头反而见转机。' : null,
    relType === '自刑' ? '建议：复盘自己的选择，及时调整，别钻牛角尖。' : null
  ]);

  return joinLines([head, quote, relLine, shenLine, wsLine, dayLine, toneLine, suggestion]);
}

/**
 * 在线 AI 不可用时的整盘白话兜底（与 api 里「白话、少术语」同一取向）。
 */
export function generatePanInterpretationLayman(pan: WuZhaoPan, piYu: PiYu): string {
  const focus = extractFocus(pan);
  return joinLines([
    `整体来看：${piYu.daShi.text}`,
    focus.length ? `可以多琢磨这几点：${focus.join('；')}。` : null,
    `暂未接通在线解读，以上是据盘面整理的白话提要；细断仍以本页「大势」与各乡「原批」为准。请在 Vercel 项目 Settings → Environment Variables 配置 DEEPSEEK_API_KEY（生产），或本地 .env 配置 VITE_DEEPSEEK_API_KEY（开发）。`
  ]);
}

