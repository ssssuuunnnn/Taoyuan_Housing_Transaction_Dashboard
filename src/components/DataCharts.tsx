import { useMemo } from 'react';
import {
  ResponsiveContainer, AreaChart, Area, LineChart, Line,
  BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend,
} from 'recharts';
import type { TransactionRecord } from '../types';

interface Props {
  filteredData: TransactionRecord[];
  loading: boolean;
}

// Teal-to-blue-to-gray palette matching reference image
const BAR_COLORS = [
  '#0d9488', '#14b8a6', '#2dd4bf', '#5eead4',
  '#99f6e4', '#6ee7b7', '#a7f3d0', '#94a3b8',
  '#cbd5e1', '#e2e8f0', '#f1f5f9', '#64748b', '#475569',
];
const PIE_COLORS = ['#0d9488', '#14b8a6', '#2dd4bf', '#5eead4', '#22c55e', '#94a3b8'];

function EmptyState() {
  return (
    <div className="flex items-center justify-center h-full text-slate-400 text-sm">
      查無相符數據，請重新調整篩選條件
    </div>
  );
}
function SkeletonChart({ height = 200 }: { height?: number }) {
  return <div className="animate-pulse bg-slate-100 rounded-lg" style={{ height }} />;
}

interface TrendResult {
  points: Record<string, unknown>[];
  districts: string[];
}

export default function DataCharts({ filteredData, loading }: Props) {
  const trend = useMemo<TrendResult>(() => {
    if (!filteredData.length) return { points: [], districts: [] };
    const districtSet = [...new Set(filteredData.map(r => r.district))];
    const timeMap = new Map<string, Record<string, unknown>>();
    for (const r of filteredData) {
      const key = `${r.year}-${String(r.month).padStart(2, '0')}`;
      if (!timeMap.has(key)) timeMap.set(key, { time: key });
      const entry = timeMap.get(key)!;
      entry[r.district] = ((entry[r.district] as number) ?? 0) + r.volume;
    }
    const points = [...timeMap.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([, v]) => v);
    return { points, districts: districtSet };
  }, [filteredData]);

  const rankData = useMemo(() => {
    const map = new Map<string, number>();
    for (const r of filteredData) map.set(r.district, (map.get(r.district) ?? 0) + r.volume);
    return [...map.entries()].sort((a, b) => b[1] - a[1]).map(([district, volume]) => ({ district, volume }));
  }, [filteredData]);

  const pieData = useMemo(() => {
    if (!rankData.length) return [];
    const top5 = rankData.slice(0, 5);
    const rest = rankData.slice(5);
    const otherVolume = rest.reduce((s, d) => s + d.volume, 0);
    const result = top5.map(d => ({ name: d.district, value: d.volume }));
    if (otherVolume > 0) result.push({ name: '其他', value: otherVolume });
    return result;
  }, [rankData]);

  const { points: trendPoints, districts } = trend;
  const isSingleDistrict = districts.length <= 1;

  const LINE_COLORS = ['#0d9488','#2563eb','#16a34a','#d97706','#9333ea','#e11d48','#0369a1','#15803d','#b45309','#7c3aed','#be185d','#0f766e','#1d4ed8'];

  const tooltipStyle = {
    contentStyle: { backgroundColor: '#fff', border: '1px solid #e2e8f0', borderRadius: 10, boxShadow: '0 4px 16px rgba(0,0,0,0.08)' },
    labelStyle: { color: '#64748b', fontWeight: 600 },
    wrapperStyle: { zIndex: 50 },
  };

  return (
    <div className="space-y-4">
      {/* Chart A */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm overflow-visible">
        <h3 className="text-slate-700 font-semibold mb-4 text-center">歷月買賣棟數走勢圖</h3>
        {loading ? <SkeletonChart height={240} /> : trendPoints.length === 0 ? (
          <div className="h-[240px]"><EmptyState /></div>
        ) : isSingleDistrict ? (
          <ResponsiveContainer width="100%" height={240}>
            <AreaChart data={trendPoints} style={{ overflow: 'visible' }}>
              <defs>
                <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#0d9488" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#0d9488" stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="time" tick={{ fill: '#94a3b8', fontSize: 11 }} interval="preserveStartEnd" axisLine={{ stroke: '#e2e8f0' }} tickLine={false} />
              <YAxis tick={{ fill: '#94a3b8', fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip {...tooltipStyle} itemStyle={{ color: '#0d9488' }} />
              <Area type="monotone" dataKey={districts[0] ?? 'volume'} stroke="#0d9488" strokeWidth={2.5} fill="url(#areaGrad)" dot={false} activeDot={{ r: 5, fill: '#0d9488' }} />
            </AreaChart>
          </ResponsiveContainer>
        ) : (
          <ResponsiveContainer width="100%" height={240}>
            <LineChart data={trendPoints} style={{ overflow: 'visible' }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="time" tick={{ fill: '#94a3b8', fontSize: 11 }} interval="preserveStartEnd" axisLine={{ stroke: '#e2e8f0' }} tickLine={false} />
              <YAxis tick={{ fill: '#94a3b8', fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={tooltipStyle.contentStyle} labelStyle={tooltipStyle.labelStyle} wrapperStyle={tooltipStyle.wrapperStyle} />
              <Legend wrapperStyle={{ fontSize: 12, color: '#64748b' }} />
              {districts.map((d, i) => (
                <Line key={d} type="monotone" dataKey={d} stroke={LINE_COLORS[i % LINE_COLORS.length]} strokeWidth={2} dot={false} activeDot={{ r: 4 }} />
              ))}
            </LineChart>
          </ResponsiveContainer>
        )}
      </div>

      {/* Charts B + C */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
          <h3 className="text-slate-700 font-semibold mb-4">
            <span className="inline-block bg-teal-600 text-white text-xs font-bold px-2 py-0.5 rounded mr-2">B</span>
            各行政區交易量排行
          </h3>
          {loading ? <SkeletonChart height={320} /> : rankData.length === 0 ? (
            <div className="h-[320px]"><EmptyState /></div>
          ) : (
            <ResponsiveContainer width="100%" height={Math.max(320, rankData.length * 36)}>
              <BarChart data={rankData} layout="vertical" margin={{ left: 16, right: 24 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" horizontal={false} />
                <XAxis type="number" tick={{ fill: '#94a3b8', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis type="category" dataKey="district" tick={{ fill: '#475569', fontSize: 11 }} width={68} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={tooltipStyle.contentStyle} labelStyle={tooltipStyle.labelStyle} wrapperStyle={tooltipStyle.wrapperStyle} />
                <Bar dataKey="volume" name="買賣棟數" radius={[0, 5, 5, 0]}>
                  {rankData.map((_, i) => (
                    <Cell key={i} fill={BAR_COLORS[i % BAR_COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
          <h3 className="text-slate-700 font-semibold mb-4">
            <span className="inline-block bg-teal-500 text-white text-xs font-bold px-2 py-0.5 rounded mr-2">C</span>
            行政區交易佔比
          </h3>
          {loading ? <SkeletonChart height={320} /> : pieData.length === 0 ? (
            <div className="h-[320px]"><EmptyState /></div>
          ) : (
            <ResponsiveContainer width="100%" height={320}>
              <PieChart>
                <Pie data={pieData} cx="50%" cy="45%" innerRadius={72} outerRadius={112} dataKey="value" nameKey="name"
                  label={({ name, percent }: { name?: string; percent?: number }) =>
                    `${name ?? ''} ${((percent ?? 0) * 100).toFixed(1)}%`
                  }
                  labelLine={{ stroke: '#94a3b8', strokeWidth: 1 }}
                >
                  {pieData.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
                </Pie>
                <Tooltip contentStyle={tooltipStyle.contentStyle} labelStyle={tooltipStyle.labelStyle}
                  // eslint-disable-next-line @typescript-eslint/no-explicit-any
                  formatter={(value: any) => [typeof value === 'number' ? value.toLocaleString() + ' 棟' : String(value), '交易量']}
                />
                <Legend wrapperStyle={{ fontSize: 12, color: '#64748b' }} />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>
    </div>
  );
}
