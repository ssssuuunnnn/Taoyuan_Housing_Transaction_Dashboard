export interface TransactionRecord {
  year: number;     // 民國年 (100 ~ 115)
  month: number;    // 月份 (1 ~ 12)
  district: string; // 行政區名稱
  volume: number;   // 買賣建物棟數
}

export interface FilterState {
  years: number[];
  months: number[];
  districts: string[];
}

export interface KPIData {
  latestMonthVolume: number;
  latestMonthLabel: string;
  momPercent: number | null;
  ytdVolume: number;
  ytdLabel: string;
  championDistrict: string;
  championVolume: number;
  championPercent: number;
}

export type SortKey = 'year' | 'month' | 'district' | 'volume';
export type SortDir = 'asc' | 'desc';
