import type { LiuQin, PiYu, WuXiang, WuZhaoPan, XiangZhiRelationType } from '../types/wuzhao';

const MAX_LEN = 50;

function levelPhrase(level: PiYu['daShi']['level']): string {
  switch (level) {
    case '吉':
      return '偏吉';
    case '凶':
      return '偏凶';
    default:
      return '偏平';
  }
}

function liuQinLabel(q: LiuQin): string {
  switch (q) {
    case '父母':
      return '根基';
    case '兄弟':
      return '团队';
    case '子孙':
      return '子女';
    case '妻财':
      return '财';
    case '官鬼':
      return '官事';
  }
}

function relationPhrase(rel: XiangZhiRelationType, label: string): string {
  switch (rel) {
    case '进鬼':
      return `${label}受克`;
    case '扶':
      return `${label}有扶助`;
    case '化官':
      return `${label}有转机`;
    case '相刑':
      return `${label}有摩擦`;
    case '自刑':
      return `${label}自困`;
    case '抑':
      return `${label}偏耗`;
    case '在家':
      return `${label}偏稳`;
    default:
      return `${label}待看`;
  }
}

function rowScore(rel: XiangZhiRelationType, ji: PiYu['xiangDetail'][number]['jiXiong']): number {
  let s = 0;
  if (ji === '凶') s += 2;
  if (ji === '吉') s += 1;
  if (rel === '进鬼' || rel === '相刑' || rel === '自刑') s += 3;
  if (rel === '抑') s += 2;
  if (rel === '扶' || rel === '化官') s += 2;
  if (rel === '在家') s += 0;
  return s;
}

type ScoredXiangRow = {
  xiang: WuXiang;
  rel: XiangZhiRelationType;
  ji: PiYu['xiangDetail'][number]['jiXiong'];
  label: string;
  score: number;
};

function scoredXiangRows(pan: WuZhaoPan, piYu: PiYu): ScoredXiangRow[] {
  return piYu.xiangDetail.map((d) => {
    const liu = pan.xiangData?.find((x) => x.xiang === d.xiang)?.liuQin;
    const label = liu ? liuQinLabel(liu) : `${d.xiang}位`;
    return {
      xiang: d.xiang,
      rel: d.relation,
      ji: d.jiXiong,
      label,
      score: rowScore(d.relation, d.jiXiong)
    };
  });
}

/**
 * 将五兆盘 + 规则批语压成短句，供模型快速把握局势（非面向最终用户展示）。
 * 约 50 字内：大势、兆、至多两个关键乡（六亲视角）与关系白话。
 */
export function buildPanSummary(pan: WuZhaoPan, piYu: PiYu): string {
  const zhao = pan.zhao;
  const head = `整体${levelPhrase(piYu.daShi.level)}，${zhao}兆为主`;

  const rows = scoredXiangRows(pan, piYu);
  const sorted = [...rows].sort((a, b) => b.score - a.score);
  const picked: ScoredXiangRow[] = [];
  const seen = new Set<string>();
  for (const r of sorted) {
    if (r.score === 0) continue;
    if (seen.has(r.xiang)) continue;
    seen.add(r.xiang);
    picked.push(r);
    if (picked.length >= 2) break;
  }

  if (picked.length === 0) {
    for (const r of sorted) {
      if (seen.has(r.xiang)) continue;
      seen.add(r.xiang);
      picked.push(r);
      if (picked.length >= 2) break;
    }
  }

  let body = `${head}。`;
  for (let i = 0; i < picked.length; i++) {
    const f = relationPhrase(picked[i].rel, picked[i].label);
    const candidate = i === 0 ? body + f : body + '，' + f;
    if (candidate.length <= MAX_LEN) body = candidate;
    else break;
  }
  if (!body.endsWith('。')) body += '。';
  if (body.length <= MAX_LEN) return body;

  const soft = body.slice(0, MAX_LEN);
  const comma = soft.lastIndexOf('，');
  const stop = soft.lastIndexOf('。');
  const idx = Math.max(comma, stop);
  if (idx > head.length) return soft.slice(0, idx + 1);
  return `${head}…`;
}
