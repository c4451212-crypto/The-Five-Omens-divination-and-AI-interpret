export type WuXing = '木' | '火' | '土' | '金' | '水';
export type TianGan = '甲' | '乙' | '丙' | '丁' | '戊' | '己' | '庚' | '辛' | '壬' | '癸';
export type DiZhi = '子' | '丑' | '寅' | '卯' | '辰' | '巳' | '午' | '未' | '申' | '酉' | '戌' | '亥';

export type LiuQin = '父母' | '兄弟' | '子孙' | '妻财' | '官鬼';
export type LiuShen = '青龙' | '朱雀' | '腾蛇' | '勾陈' | '白虎' | '玄武';
export type WuXiang = '木' | '火' | '土' | '金' | '水';
export type JiXiong = '吉' | '凶' | '平';

export type XiangZhiRelationType = '扶' | '抑' | '相刑' | '在家' | '自刑' | '化官' | '进鬼';

export interface SiZhi {
  year: string;
  month: string;
  day: string;
  hour: string;
  xunKong?: DiZhi[];
  yearGan?: TianGan;
  yearZhi?: DiZhi;
  monthGan?: TianGan;
  monthZhi?: DiZhi;
  dayGan?: TianGan;
  dayZhi?: DiZhi;
  hourGan?: TianGan;
  hourZhi?: DiZhi;
}

export interface PiYu {
  daShi: {
    text: string;
    level: JiXiong;
  };
  /** 五神（规则输出，非长文） */
  wuShen: string;
  /** 兆与并（规则输出，非长文） */
  zhaoYuBing: string;
  /** 各乡结构化断语（不拼长文本） */
  xiangDetail: Array<{
    /** 木/火/土/金/水乡 */
    xiang: WuXiang;
    /** 支乡关系类型（扶/抑/化官/进鬼/相刑/在家/自刑） */
    relation: XiangZhiRelationType;
    /** 吉凶（由关系计算） */
    jiXiong: JiXiong;
    /** 关系断语（得助/被耗/争夺/合/自断/转吉/失财） */
    desc: string;
    /** 原批语（用于 UI 的【原批】区） */
    originalPi: string;
  }>;
}

export interface XiangZhiRelation {
  type: XiangZhiRelationType;
  jiXiong: JiXiong;
  description?: string;
}

export interface XiangData {
  /** 乡五行（木火土金水） */
  xiang: WuXiang;
  /** 落入的支五行 */
  zhi: WuXing;
  liuQin: LiuQin;
  fuShen?: LiuShen;
  xingShen?: LiuShen;
  relation?: XiangZhiRelation;
}

export interface WuZhaoPan {
  id: string;
  name: string;
  question: string;
  /** 起卦时间戳（秒或毫秒） */
  timestamp: number;
  /** 兆五行 */
  zhao: WuXing;
  piYu: PiYu;

  /** 六个起卦数：第 1 个定兆，后 5 个依次为木火土金水乡之支 */
  numbers?: [number, number, number, number, number, number];

  /** 五支列表：按木火土金水乡顺序 */
  zhiList?: WuXing[];
  /** 伏六神：包含兆神与各乡六神（可选） */
  fuLiuShen?: {
    zhaoShen: LiuShen;
    xiangShen: Partial<Record<WuXiang, LiuShen>>;
  };
  /** 行六神：各乡行神（可选） */
  xingLiuShen?: Partial<Record<WuXiang, LiuShen>>;
  /** 五乡详情数据 */
  xiangData?: XiangData[];

  /** 四值干支等信息（结果页展示用，可选） */
  siZhi?: SiZhi;
  jieqiHint?: string;
}

