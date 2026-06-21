import { TrendingUp, TrendingDown, BarChart2, Award } from 'lucide-react';
import type { KPIData } from '../types';

interface Props {
  kpiData: KPIData | null;
  loading: boolean;
}

function SkeletonCard() {
  return (
    <div className="bg-slate-800 border border-slate-700 rounded-xl p-5 animate-pulse">
      <div className="h-3 bg-slate-700 rounded w-2/3 mb-3" />
      <div className="h-9 bg-slate-700 rounded w-1/2 mb-2" />
      <div className="h-3 bg-slate-700 rounded w-1/3" />
    </div>
  );
}

export default function KPICards({ kpiData, loading }: Props) {
  if (loading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <SkeletonCard />
        <SkeletonCard />
        <SkeletonCard />
      </div>
    );
  }

  if (!kpiData) return null;

  const { latestMonthVolume, latestMonthLabel, momPercent, ytdVolume, ytdLabel, championDistrict, championVolume, championPercent } = kpiData;

  const momPos = momPercent !== null && momPercent >= 0;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
      {/* KPI 1: Latest Month */}
      <div className="bg-slate-800 border border-slate-700 rounded-xl p-5 hover:border-cyan-600 transition-colors">
        <div className="flex items-center gap-2 text-slate-400 text-xs mb-2">
          <BarChart2 size={14} className="text-cyan-400" />
          <span>最新月份交易總量（{latestMonthLabel}）</span>
        </div>
        <div className="text-4xl font-bold text-white tracking-tight">
          {latestMonthVolume.toLocaleString()}
          <span className="text-lg font-normal text-slate-400 ml-1">棟</span>
        </div>
        {momPercent !== null ? (
          <div className={`flex items-center gap-1 mt-2 text-sm font-medium ${momPos ? 'text-emerald-400' : 'text-rose-400'}`}>
            {momPos ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
            {momPos ? '▲' : '▼'} {Math.abs(momPercent).toFixed(1)}% 按月比較
          </div>
        ) : (
          <div className="text-slate-500 text-sm mt-2">無前月數據</div>
        )}
      </div>

      {/* KPI 2: YTD */}
      <div className="bg-slate-800 border border-slate-700 rounded-xl p-5 hover:border-cyan-600 transition-colors">
        <div className="flex items-center gap-2 text-slate-400 text-xs mb-2">
          <TrendingUp size={14} className="text-violet-400" />
          <span>本年度累計交易量</span>
        </div>
        <div className="text-4xl font-bold text-white tracking-tight">
          {ytdVolume.toLocaleString()}
          <span className="text-lg font-normal text-slate-400 ml-1">棟</span>
        </div>
        <div className="text-slate-500 text-sm mt-2">{ytdLabel}</div>
      </div>

      {/* KPI 3: Champion District */}
      <div className="bg-slate-800 border border-slate-700 rounded-xl p-5 hover:border-cyan-600 transition-colors">
        <div className="flex items-center gap-2 text-slate-400 text-xs mb-2">
          <Award size={14} className="text-amber-400" />
          <span>交易量冠軍行政區</span>
        </div>
        <div className="text-4xl font-bold text-amber-400 tracking-tight">
          {championDistrict}
        </div>
        <div className="flex items-center gap-3 mt-2">
          <span className="text-white font-semibold">{championVolume.toLocaleString()} 棟</span>
          <span className="text-slate-400 text-sm">佔比：{championPercent.toFixed(1)}%</span>
        </div>
      </div>
    </div>
  );
}
