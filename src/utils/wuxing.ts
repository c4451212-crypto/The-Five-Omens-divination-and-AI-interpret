import type { DiZhi, JiXiong, LiuQin, LiuShen, TianGan, WuXiang, WuXing, XiangZhiRelation } from '../types/wuzhao';

/**
 * 五行生克关系表（用于六亲/支乡关系判断）。
 */
export const WUXING_RELATIONS = {
  sheng: {
    木: '火',
    火: '土',
    土: '金',
    金: '水',
    水: '木'
  } as const satisfies Record<WuXing, WuXing>,
  ke: {
    木: '土',
    土: '水',
    水: '火',
    火: '金',
    金: '木'
  } as const satisfies Record<WuXing, WuXing>
} as const;

/**
 * 余数定五行（核心不可改）：
 * - 余1→水、余2→火、余3→木、余4→金、余0→土
 * 边界：
 * - 负数取绝对值
 */
export function numToWuXing(num: number): WuXing {
  // 必须处理所有情况：0,1,2,3,4（并确保余数非负）
  const remainder = ((num % 5) + 5) % 5;
  const map: Record<number, WuXing> = {
    0: '土',
    1: '水',
    2: '火',
    3: '木',
    4: '金'
  };
  return map[remainder] ?? '土';
}

/**
 * 六亲：以兆为「我」，用支与兆的生克关系定六亲。
 * - 生我者父母
 * - 我生者子孙
 * - 克我者官鬼
 * - 我克者妻财
 * - 同我者兄弟
 */
export function getLiuQin(zhao: WuXing, zhi: WuXing): LiuQin {
  if (zhao === zhi) return '兄弟';
  if (WUXING_RELATIONS.sheng[zhi] === zhao) return '父母';
  if (WUXING_RELATIONS.sheng[zhao] === zhi) return '子孙';
  if (WUXING_RELATIONS.ke[zhi] === zhao) return '官鬼';
  if (WUXING_RELATIONS.ke[zhao] === zhi) return '妻财';
  return '兄弟';
}

/**
 * 支乡七类关系（简化版严格按生克/同气判定）：
 * - 同气：兄弟→相刑；非兄弟→在家
 * - 乡生支：扶（吉）
 * - 支生乡：抑（凶）
 * - 乡克支：化官（吉）
 * - 支克乡：进鬼（凶）
 *
 * 说明：PRD/AGENTS 里「自刑」有更细条件，需在完整规则表接入后补全；此处先以兜底标记。
 */
export function getXiangZhiRelation(xiang: WuXiang, zhi: WuXing, zhao: WuXing): XiangZhiRelation {
  const liuQin = getLiuQin(zhao, zhi);

  if (xiang === zhi) {
    if (liuQin === '兄弟') return { type: '相刑', jiXiong: '凶', description: '支与乡同气且六亲为兄弟，相刑' };
    return { type: '在家', jiXiong: '平', description: '支与乡同五行，在家' };
  }

  if (WUXING_RELATIONS.sheng[xiang] === zhi) return { type: '扶', jiXiong: '吉', description: '乡生支，扶' };
  if (WUXING_RELATIONS.sheng[zhi] === xiang) return { type: '抑', jiXiong: '凶', description: '支生乡，抑' };
  if (WUXING_RELATIONS.ke[xiang] === zhi) return { type: '化官', jiXiong: '吉', description: '乡克支，化官' };
  if (WUXING_RELATIONS.ke[zhi] === xiang) return { type: '进鬼', jiXiong: '凶', description: '支克乡，进鬼' };

  return { type: '在家', jiXiong: '平', description: '支乡关系' };
}

/**
 * 伏六神：日干定（简化映射，符合 AGENTS 示例）。
 */
export function getFuLiuShen(dayGan: TianGan): { zhaoShen: LiuShen; xiangShen: Record<WuXiang, LiuShen> } {
  let base: LiuShen = '玄武';
  if (dayGan === '甲' || dayGan === '乙') base = '青龙';
  else if (dayGan === '丙' || dayGan === '丁') base = '朱雀';
  else if (dayGan === '戊') base = '勾陈';
  else if (dayGan === '己') base = '腾蛇';
  else if (dayGan === '庚' || dayGan === '辛') base = '白虎';
  else base = '玄武';

  return {
    zhaoShen: base,
    xiangShen: { 木: base, 火: base, 土: base, 金: base, 水: base }
  };
}

/**
 * 中宫用神：由日干定（与伏神映射不同：壬癸→玄武，戊己等余者→勾陈）。
 */
export function getYongShenByDayGan(dayGan: TianGan | undefined): LiuShen {
  if (!dayGan) return '勾陈';
  if (dayGan === '壬' || dayGan === '癸') return '玄武';
  if (dayGan === '丙' || dayGan === '丁') return '朱雀';
  if (dayGan === '甲' || dayGan === '乙') return '青龙';
  if (dayGan === '庚' || dayGan === '辛') return '白虎';
  return '勾陈';
}

/**
 * 行六神：月支定（缺少完整“正月起青龙”的表时，先给出稳定可用的默认飞布）。
 * 后续接入 TECH_DESIGN 对应规则表后可替换为严格算法。
 */
export function getXingLiuShen(_monthZhi: DiZhi): Record<WuXiang, LiuShen> {
  return { 木: '青龙', 火: '朱雀', 土: '勾陈', 金: '白虎', 水: '玄武' };
}

export function jixiongOfRelation(type: XiangZhiRelation['type']): JiXiong {
  if (type === '扶') return '吉';
  if (type === '抑' || type === '进鬼' || type === '相刑' || type === '自刑') return '凶';
  return '平';
}

/**
 * 五神吉位：仅当月干旺气五行与兆一致时为「五神各伏 吉」，其余（含无月干、错配）均为「无，平」。
 */
export function getWuShenJiWeiRule(monthGan: TianGan | undefined, zhao: WuXing): string {
  if (!monthGan) return '无，平';

  if ((monthGan === '甲' || monthGan === '乙') && zhao === '木') return '五神各伏 吉';
  if ((monthGan === '丙' || monthGan === '丁') && zhao === '火') return '五神各伏 吉';
  if ((monthGan === '戊' || monthGan === '己') && zhao === '土') return '五神各伏 吉';
  if ((monthGan === '庚' || monthGan === '辛') && zhao === '金') return '五神各伏 吉';
  if ((monthGan === '壬' || monthGan === '癸') && zhao === '水') return '五神各伏 吉';

  return '无，平';
}

/**
 * 兆与并：兆上伏神与兆五行同乡之行神相同为「并」，此时以该神为用神。
 * 用神青龙→吉；白虎→病，凶；其余神→无，平。未并或缺神→无，平。
 */
export function getZhaoYuBingRule(fuOnZhao: LiuShen | undefined, xingOnZhao: LiuShen | undefined): string {
  if (!fuOnZhao || !xingOnZhao || fuOnZhao !== xingOnZhao) return '无，平';
  if (fuOnZhao === '青龙') return '吉';
  if (fuOnZhao === '白虎') return '病，凶';
  return '无，平';
}

