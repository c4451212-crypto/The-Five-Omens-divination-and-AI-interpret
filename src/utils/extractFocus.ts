import type { LiuShen, WuXing, WuZhaoPan, XiangZhiRelationType } from '../types/wuzhao';

type WangShuai = '旺' | '相' | '休' | '囚' | '死';

function wangShuaiByMonthZhi(wuxing: WuXing, monthZhi?: string): WangShuai | '—' {
  if (!monthZhi) return '—';
  const z = monthZhi as string;
  const inSet = (chars: string) => chars.includes(z);

  const groups = {
    木: { 旺: '寅卯', 相: '巳午', 休: '辰戌丑未', 囚: '申酉', 死: '亥子' },
    火: { 旺: '巳午', 相: '辰戌丑未', 休: '申酉', 囚: '亥子', 死: '寅卯' },
    土: { 旺: '辰戌丑未', 相: '申酉', 休: '亥子', 囚: '寅卯', 死: '巳午' },
    金: { 旺: '申酉', 相: '亥子', 休: '寅卯', 囚: '巳午', 死: '辰戌丑未' },
    水: { 旺: '亥子', 相: '寅卯', 休: '巳午', 囚: '辰戌丑未', 死: '申酉' }
  } as const;

  const g = groups[wuxing];
  if (inSet(g.旺)) return '旺';
  if (inSet(g.相)) return '相';
  if (inSet(g.休)) return '休';
  if (inSet(g.囚)) return '囚';
  if (inSet(g.死)) return '死';
  return '—';
}

function collectRiskRelationSentence(types: Set<XiangZhiRelationType>): string | null {
  if (!types.size) return null;
  const parts: string[] = [];
  if (types.has('进鬼')) parts.push('耗损与阻滞');
  if (types.has('相刑')) parts.push('争执内耗');
  if (types.has('自刑')) parts.push('反复或自我牵绊');
  if (!parts.length) return null;
  return `局面在${parts.join('、')}方面需多留意，整体偏吃紧`;
}

function collectFavorableSentence(types: Set<XiangZhiRelationType>): string | null {
  const hasFu = types.has('扶');
  const hasHuaGuan = types.has('化官');
  if (hasFu && hasHuaGuan) return '既有外缘助力，也有承压转机的空间，宜借力推进';
  if (hasFu) return '外缘助力较明显，推进相对容易获得支持';
  if (hasHuaGuan) return '压力之下反而容易转出机会，宜主动应对';
  return null;
}

const SHEN_HINT: Partial<Record<LiuShen, string>> = {
  朱雀: '沟通、表达与信息往来会是重点，也要注意口舌是非',
  青龙: '顺遂与机会面相对更亮一些',
  白虎: '冲突或健康、伤损类风险需要多防',
  玄武: '暗藏变数或隐情，不宜想当然'
};

/**
 * 从五兆排盘中提取「明显特征」提示（白话、无术数术语），供 AI 详批引导。
 * 一般 3～5 条；无盘面细节时可能更少。
 */
export function extractFocus(pan: WuZhaoPan): string[] {
  const out: string[] = [];
  const rows = pan.xiangData ?? [];
  const monthZhi = pan.siZhi?.monthZhi;

  const riskRel = new Set<XiangZhiRelationType>();
  const goodRel = new Set<XiangZhiRelationType>();
  const shenSeen = new Set<LiuShen>();

  let parentsWeak = false;
  let qicaiWeak = false;
  let guanguiStrong = false;

  for (const row of rows) {
    const t = row.relation?.type;
    if (t === '进鬼' || t === '相刑' || t === '自刑') riskRel.add(t);
    if (t === '扶' || t === '化官') goodRel.add(t);

    for (const s of [row.fuShen, row.xingShen]) {
      if (s) shenSeen.add(s);
    }

    const ws = wangShuaiByMonthZhi(row.zhi, monthZhi);
    if (ws === '囚' || ws === '死') {
      if (row.liuQin === '父母') parentsWeak = true;
      if (row.liuQin === '妻财') qicaiWeak = true;
    }
    if (ws === '旺' || ws === '相') {
      if (row.liuQin === '官鬼') guanguiStrong = true;
    }
  }

  const riskLine = collectRiskRelationSentence(riskRel);
  if (riskLine) out.push(riskLine);

  const goodLine = collectFavorableSentence(goodRel);
  if (goodLine) out.push(goodLine);

  if (guanguiStrong) out.push('压力或规则约束感偏强，宜先理清边界再动');
  if (parentsWeak) out.push('基础或准备面略显不足，宜补牢再冲');
  if (qicaiWeak) out.push('收益或资源面偏不稳，不宜过度押注');

  const shenOrder: LiuShen[] = ['白虎', '玄武', '朱雀', '青龙'];
  for (const s of shenOrder) {
    if (shenSeen.has(s) && SHEN_HINT[s]) {
      out.push(SHEN_HINT[s]!);
      if (out.length >= 5) break;
    }
  }

  if (out.length < 5 && shenSeen.has('腾蛇')) {
    out.push('心绪或变数偏多，宜放慢确认再定');
  }
  if (out.length < 5 && shenSeen.has('勾陈')) {
    out.push('旧事拖延或进展偏慢，宜守成与耐心');
  }

  const zhaoWs = wangShuaiByMonthZhi(pan.zhao, monthZhi);
  if (out.length < 5 && (zhaoWs === '旺' || zhaoWs === '相')) {
    out.push('问事主线气势偏足，宜顺势但不冒进');
  } else if (out.length < 5 && (zhaoWs === '囚' || zhaoWs === '死')) {
    out.push('问事主线气势偏弱，宜小步验证再放大');
  }

  const dedup = [...new Set(out.map((s) => s.trim()).filter(Boolean))];
  const capped = dedup.slice(0, 5);

  if (capped.length >= 3) return capped;
  if (capped.length === 2) return capped;
  if (capped.length === 1) return capped;
  return capped.length ? capped : ['盘面信息较简，建议结合大势与各乡原批综合看'];
}
