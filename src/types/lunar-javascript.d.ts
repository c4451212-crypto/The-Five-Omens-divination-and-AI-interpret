declare module 'lunar-javascript' {
  export class Solar {
    static fromDate(date: Date): Solar;
    getYear(): number;
    getMonth(): number;
    getDay(): number;
    getLunar(): Lunar;
  }

  export interface JieQiRef {
    getName(): string;
    getSolar(): Solar;
  }

  export class EightChar {
    getYear(): string;
    getMonth(): string;
    getDay(): string;
    getTime(): string;
    getYearGan(): string;
    getYearZhi(): string;
    getMonthGan(): string;
    getMonthZhi(): string;
    getDayGan(): string;
    getDayZhi(): string;
    getTimeGan(): string;
    getTimeZhi(): string;
    /** e.g. "辰巳" */
    getDayXunKong(): string;
  }

  export class Lunar {
    static fromDate(date: Date): Lunar;
    getYearInChinese(): string;
    getMonthInChinese(): string;
    getDayInChinese(): string;
    getEightChar(): EightChar;
    getPrevJieQi(wholeDay?: boolean): JieQiRef | null;
    getNextJieQi(wholeDay?: boolean): JieQiRef | null;
    getCurrentJieQi(): JieQiRef | null;
  }
}

