import { useState, useEffect, useMemo } from 'react';
import Papa from 'papaparse';
import type { TransactionRecord, FilterState, KPIData } from '../types';

const BASE_URL = import.meta.env.BASE_URL;

export function useTransaction() {
  const [allData, setAllData] = useState<TransactionRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [filters, setFilters] = useState<FilterState>({
    years: [],
    months: [],
    districts: [],
  });

  useEffect(() => {
    fetch(`${BASE_URL}assets/資料來源.csv`)
      .then(res => {
        if (!res.ok) throw new Error('CSV 載入失敗');
        return res.text();
      })
      .then(csvText => {
        const result = Papa.parse<Record<string, unknown>>(csvText, {
          header: true,
          dynamicTyping: true,
          skipEmptyLines: true,
        });
        const records: TransactionRecord[] = result.data
          .map(row => ({
            year: Number(row['年']),
            month: Number(row['月']),
            district: String(row['行政區']),
            volume: Number(row['買賣棟數']),
          }))
          .filter(r => !isNaN(r.year) && !isNaN(r.month) && !isNaN(r.volume));
        setAllData(records);
      })
      .catch(e => setError(String(e)))
      .finally(() => setLoading(false));
  }, []);

  // Derived metadata
  const allYears = useMemo(
    () => [...new Set(allData.map(r => r.year))].sort((a, b) => a - b),
    [allData]
  );
  const allMonths = useMemo(() => [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], []);
  const allDistricts = useMemo(
    () => [...new Set(allData.map(r => r.district))].sort(),
    [allData]
  );

  // Filtered data
  const filteredData = useMemo(() => {
    return allData.filter(r => {
      const yearOk = filters.years.length === 0 || filters.years.includes(r.year);
      const monthOk = filters.months.length === 0 || filters.months.includes(r.month);
      const districtOk = filters.districts.length === 0 || filters.districts.includes(r.district);
      return yearOk && monthOk && districtOk;
    });
  }, [allData, filters]);

  // KPI calculations
  const kpiData = useMemo<KPIData | null>(() => {
    if (allData.length === 0) return null;

    // Find latest time point in full dataset
    let maxYear = -Infinity, maxMonth = -Infinity;
    for (const r of allData) {
      if (r.year > maxYear || (r.year === maxYear && r.month > maxMonth)) {
        maxYear = r.year;
        maxMonth = r.month;
      }
    }

    // Latest month volume (from filtered data or full if no filter matches)
    const latestRecords = filteredData.filter(r => r.year === maxYear && r.month === maxMonth);
    const latestMonthVolume = latestRecords.reduce((s, r) => s + r.volume, 0);

    // Previous month for MoM
    let prevYear = maxMonth === 1 ? maxYear - 1 : maxYear;
    let prevMonth = maxMonth === 1 ? 12 : maxMonth - 1;
    const prevRecords = filteredData.filter(r => r.year === prevYear && r.month === prevMonth);
    const prevVolume = prevRecords.reduce((s, r) => s + r.volume, 0);
    const momPercent = prevVolume > 0
      ? ((latestMonthVolume - prevVolume) / prevVolume) * 100
      : null;

    // YTD: sum of selected years (or latest year if none selected)
    const ytdYears = filters.years.length > 0 ? filters.years : [maxYear];
    const ytdRecords = filteredData.filter(r => ytdYears.includes(r.year));
    const ytdVolume = ytdRecords.reduce((s, r) => s + r.volume, 0);
    const ytdLabel = ytdYears.length === 1
      ? `統計至${ytdYears[0]}年${filters.months.length === 1 ? filters.months[0] + '月' : '全年'}`
      : '統計至所選年度';

    // Champion district from filtered data
    const districtMap = new Map<string, number>();
    for (const r of filteredData) {
      districtMap.set(r.district, (districtMap.get(r.district) ?? 0) + r.volume);
    }
    const totalFiltered = [...districtMap.values()].reduce((s, v) => s + v, 0);
    let championDistrict = '-';
    let championVolume = 0;
    for (const [d, v] of districtMap) {
      if (v > championVolume) { championVolume = v; championDistrict = d; }
    }
    const championPercent = totalFiltered > 0 ? (championVolume / totalFiltered) * 100 : 0;

    return {
      latestMonthVolume,
      latestMonthLabel: `${maxYear}年${maxMonth}月`,
      momPercent,
      ytdVolume,
      ytdLabel,
      championDistrict,
      championVolume,
      championPercent,
    };
  }, [allData, filteredData, filters]);

  return {
    loading,
    error,
    allData,
    filteredData,
    filters,
    setFilters,
    allYears,
    allMonths,
    allDistricts,
    kpiData,
  };
}
