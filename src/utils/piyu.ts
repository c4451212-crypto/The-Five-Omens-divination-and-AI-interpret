import type { DiZhi, JiXiong, PiYu, WuXiang, WuXing, WuZhaoPan, XiangZhiRelationType } from '../types/wuzhao';

/** 不含批语的排盘数据（供先算盘面再算批语，避免占位 piYu） */
export type WuZhaoPanWithoutPiYu = Omit<WuZhaoPan, 'piYu'>;
import { getWuShenJiWeiRule, getZhaoYuBingRule, WUXING_RELATIONS } from './wuxing';
import { getXiangXiangDetailText } from './xiangxiangDetailText';

const XIANG_ORDER: WuXiang[] = ['木', '火', '土', '金', '水'];

/** 日柱地支 → 五行（与表内 IF 规则一致） */
function dayZhiToWuXing(zhi: DiZhi | undefined): WuXing | null {
  if (!zhi) return null;
  if (zhi === '子' || zhi === '亥') return '水';
  if (zhi === '丑' || zhi === '辰' || zhi === '未' || zhi === '戌') return '土';
  if (zhi === '寅' || zhi === '卯') return '木';
  if (zhi === '巳' || zhi === '午') return '火';
  if (zhi === '申' || zhi === '酉') return '金';
  return null;
}

function relationDesc(type: XiangZhiRelationType): string {
  switch (type) {
    case '扶':
      return '得助';
    case '抑':
      return '被耗';
    case '相刑':
      return '争夺';
    case '在家':
      return '合';
    case '自刑':
      return '自断';
    case '化官':
      return '转吉';
    case '进鬼':
      return '失财';
  }
}

function scoreOfLevel(level: JiXiong): number {
  if (level === '吉') return 2;
  if (level === '凶') return -2;
  return 0;
}

/**
 * 大势解读：日柱地支五行 vs 兆五行（非日干吉凶简判）。
 * 比和 → 得日辰；日生兆 → 命势所趋；日克兆 → 难行；兆克日 → 事做过头。
 */
function baseDaShiByDayZhiVsZhao(pan: WuZhaoPanWithoutPiYu): { text: string; level: JiXiong } {
  const dayWx = dayZhiToWuXing(pan.siZhi?.dayZhi);
  if (!dayWx) return { text: '平', level: '平' };

  const zhao = pan.zhao;

  if (dayWx === zhao) {
    return { text: '得日辰，吉，顺势而为', level: '吉' };
  }
  if (WUXING_RELATIONS.sheng[dayWx] === zhao) {
    return { text: '吉，命势所趋', level: '吉' };
  }
  if (WUXING_RELATIONS.ke[dayWx] === zhao) {
    return { text: '凶，难行也', level: '凶' };
  }
  if (WUXING_RELATIONS.ke[zhao] === dayWx) {
    return { text: '事做过头，行事过激', level: '凶' };
  }

  return { text: '平', level: '平' };
}

function adjustLevelByXiangRelations(
  base: { text: string; level: JiXiong },
  pan: WuZhaoPanWithoutPiYu
): { text: string; level: JiXiong } {
  const xiangData = pan.xiangData ?? [];
  const good = xiangData.filter((x) => x.relation?.jiXiong === '吉').length;
  const bad = xiangData.filter((x) => x.relation?.jiXiong === '凶').length;

  const score = scoreOfLevel(base.level) + (good - bad);
  if (score >= 2) return { text: base.text === '平' ? '吉' : base.text, level: '吉' };
  if (score <= -2) return { text: base.text === '平' ? '凶' : base.text, level: '凶' };
  return { text: base.text, level: base.level === '吉' || base.level === '凶' ? base.level : '平' };
}

/**
 * 五兆批语（纯规则，不使用 AI）：输出结构化对象。
 * 入参为不含 `piYu` 的排盘快照，避免 Hook 层先填占位批语。
 */
export function generatePiYu(pan: WuZhaoPanWithoutPiYu): PiYu {
  // 1) 大势：日柱地支五行 vs 兆五行（大势解读），再用五乡吉凶统计修正
  const baseDaShi = baseDaShiByDayZhiVsZhao(pan);
  const daShi = adjustLevelByXiangRelations(baseDaShi, pan);

  // 2) 五神：按月干旺气五行 + 兆匹配规则
  const wuShen = getWuShenJiWeiRule(pan.siZhi?.monthGan, pan.zhao);

  // 3) 兆与并：按兆上伏神与兆五行同乡之行神是否相同
  const zhaoYuBing = getZhaoYuBingRule(pan.fuLiuShen?.zhaoShen, pan.xingLiuShen?.[pan.zhao]);

  // 4) 各乡详批：逐乡输出结构化断语 + 原批文本（查表）
  const xiangDetail = XIANG_ORDER.map((xiang) => {
    const row = pan.xiangData?.find((x) => x.xiang === xiang);
    const relation: XiangZhiRelationType = row?.relation?.type ?? '在家';
    const jiXiong: JiXiong = row?.relation?.jiXiong ?? '平';
    const originalPi = row ? getXiangXiangDetailText(xiang, pan.zhao, row.zhi) : '空';
    return {
      xiang,
      relation,
      jiXiong,
      desc: relationDesc(relation),
      originalPi: originalPi.length ? originalPi : '空'
    };
  });

  return { daShi, wuShen, zhaoYuBing, xiangDetail };
}

