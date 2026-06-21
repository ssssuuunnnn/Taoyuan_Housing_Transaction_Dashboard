import { TrendingUp, TrendingDown, BarChart2, Award } from 'lucide-react';
import type { KPIData } from '../types';

interface Props {
  kpiData: KPIData | null;
  loading: boolean;
}

function SkeletonCard() {
  return (
    <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm animate-pulse">
      <div className="h-12 bg-slate-200" />
      <div className="p-5 space-y-3">
        <div className="h-10 bg-slate-100 rounded w-3/4" />
        <div className="h-4 bg-slate-100 rounded w-1/2" />
      </div>
    </div>
  );
}

export default function KPICards({ kpiData, loading }: Props) {
  if (loading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <SkeletonCard /><SkeletonCard /><SkeletonCard />
      </div>
    );
  }
  if (!kpiData) return null;

  const { latestMonthVolume, latestMonthLabel, momPercent, ytdVolume, ytdLabel, championDistrict, championVolume, championPercent } = kpiData;
  const momPos = momPercent !== null && momPercent >= 0;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
      {/* KPI 1 */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-shadow">
        <div className="bg-teal-600 px-5 py-3 flex items-center justify-between">
          <span className="text-white text-sm font-semibold">最新月份交易總量</span>
          <span className="text-teal-200 text-xs font-medium bg-teal-700/50 px-2 py-0.5 rounded-full">
            {latestMonthLabel}
          </span>
        </div>
        <div className="px-5 py-4">
          <div className="flex items-end gap-2">
            <span className="text-4xl font-extrabold text-slate-800 tracking-tight">
              {latestMonthVolume.toLocaleString()}
            </span>
            <span className="text-slate-400 mb-1">棟</span>
          </div>
          {momPercent !== null ? (
            <div className={`flex items-center gap-1 mt-2 text-sm font-semibold ${momPos ? 'text-emerald-600' : 'text-red-500'}`}>
              {momPos ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
              {momPos ? '▲' : '▼'} {Math.abs(momPercent).toFixed(1)}%
              <span className="text-slate-400 font-normal text-xs ml-1">按月比較</span>
            </div>
          ) : (
            <div className="text-slate-400 text-sm mt-2">無前月數據</div>
          )}
        </div>
      </div>

      {/* KPI 2 */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-shadow">
        <div className="bg-teal-500 px-5 py-3 flex items-center justify-between">
          <span className="text-white text-sm font-semibold">本年度累計交易量</span>
          <BarChart2 size={16} className="text-teal-100" />
        </div>
        <div className="px-5 py-4">
          <div className="flex items-end gap-2">
            <span className="text-4xl font-extrabold text-slate-800 tracking-tight">
              {ytdVolume.toLocaleString()}
            </span>
            <span className="text-slate-400 mb-1">棟</span>
          </div>
          <div className="text-slate-400 text-sm mt-2">{ytdLabel}</div>
        </div>
      </div>

      {/* KPI 3 */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-shadow">
        <div className="bg-green-600 px-5 py-3 flex items-center justify-between">
          <span className="text-white text-sm font-semibold">當月交易量冠軍行政區</span>
          <Award size={16} className="text-green-100" />
        </div>
        <div className="px-5 py-4">
          <div className="text-3xl font-extrabold text-teal-600 tracking-tight">
            {championDistrict}
            <span className="text-lg font-semibold text-slate-500 ml-2">({championVolume.toLocaleString()} 棟)</span>
          </div>
          <div className="flex items-center gap-2 mt-2">
            <span className="text-slate-400 text-sm">佔比：</span>
            <span className="text-green-600 font-bold text-sm">{championPercent.toFixed(1)}%</span>
          </div>
        </div>
      </div>
    </div>
  );
}
