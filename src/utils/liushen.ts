import type { LiuShen, TianGan, WuXiang } from '../types/wuzhao';

export function getFuLiuShenByDayGan(dayGan: TianGan): LiuShen {
  if (dayGan === '甲' || dayGan === '乙') return '青龙';
  if (dayGan === '丙' || dayGan === '丁') return '朱雀';
  if (dayGan === '戊') return '勾陈';
  if (dayGan === '己') return '腾蛇';
  if (dayGan === '庚' || dayGan === '辛') return '白虎';
  return '玄武';
}

export function getDefaultXingLiuShen(): Record<WuXiang, LiuShen> {
  return { 木: '青龙', 火: '朱雀', 土: '勾陈', 金: '白虎', 水: '玄武' };
}

