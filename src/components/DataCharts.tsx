import { useMemo } from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import type { TransactionRecord } from '../types';

interface Props {
  filteredData: TransactionRecord[];
  loading: boolean;
}

const COLORS = [
  '#22d3ee', '#818cf8', '#34d399', '#fb923c', '#f472b6',
  '#a78bfa', '#4ade80', '#facc15', '#60a5fa', '#e879f9',
  '#f87171', '#2dd4bf', '#fbbf24',
];

function EmptyState() {
  return (
    <div className="flex items-center justify-center h-full text-slate-400 text-sm">
      查無相符數據，請重新調整篩選條件
    </div>
  );
}

function SkeletonChart({ height = 200 }: { height?: number }) {
  return <div className="animate-pulse bg-slate-700 rounded-lg" style={{ height }} />;
}

interface TrendResult {
  points: Record<string, unknown>[];
  districts: string[];
}

export default function DataCharts({ filteredData, loading }: Props) {
  // Chart A: time-series trend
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

    const points = [...timeMap.entries()]
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([, v]) => v);

    return { points, districts: districtSet };
  }, [filteredData]);

  // Chart B: district ranking
  const rankData = useMemo(() => {
    const map = new Map<string, number>();
    for (const r of filteredData) map.set(r.district, (map.get(r.district) ?? 0) + r.volume);
    return [...map.entries()]
      .sort((a, b) => b[1] - a[1])
      .map(([district, volume]) => ({ district, volume }));
  }, [filteredData]);

  // Chart C: donut pie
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

  const tooltipStyle = {
    contentStyle: { backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: 8 },
    labelStyle: { color: '#94a3b8' },
    itemStyle: { color: '#22d3ee' },
    wrapperStyle: { zIndex: 50 },
  };

  return (
    <div className="space-y-4">
      {/* Chart A: Trend */}
      <div className="bg-slate-800 border border-slate-700 rounded-xl p-5 overflow-visible">
        <h3 className="text-slate-300 font-semibold mb-4">歷月買賣棟數走勢圖</h3>
        {loading ? (
          <SkeletonChart height={220} />
        ) : trendPoints.length === 0 ? (
          <div className="h-[220px]"><EmptyState /></div>
        ) : isSingleDistrict ? (
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={trendPoints} style={{ overflow: 'visible' }}>
              <defs>
                <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#22d3ee" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#22d3ee" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
              <XAxis dataKey="time" tick={{ fill: '#94a3b8', fontSize: 11 }} interval="preserveStartEnd" />
              <YAxis tick={{ fill: '#94a3b8', fontSize: 11 }} />
              <Tooltip {...tooltipStyle} />
              <Area
                type="monotone"
                dataKey={districts[0] ?? 'volume'}
                stroke="#22d3ee"
                strokeWidth={2}
                fill="url(#areaGrad)"
              />
            </AreaChart>
          </ResponsiveContainer>
        ) : (
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={trendPoints} style={{ overflow: 'visible' }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
              <XAxis dataKey="time" tick={{ fill: '#94a3b8', fontSize: 11 }} interval="preserveStartEnd" />
              <YAxis tick={{ fill: '#94a3b8', fontSize: 11 }} />
              <Tooltip contentStyle={tooltipStyle.contentStyle} labelStyle={tooltipStyle.labelStyle} wrapperStyle={tooltipStyle.wrapperStyle} />
              <Legend wrapperStyle={{ fontSize: 12, color: '#94a3b8' }} />
              {districts.map((d, i) => (
                <Line
                  key={d}
                  type="monotone"
                  dataKey={d}
                  stroke={COLORS[i % COLORS.length]}
                  strokeWidth={2}
                  dot={false}
                />
              ))}
            </LineChart>
          </ResponsiveContainer>
        )}
      </div>

      {/* Charts B + C */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Chart B: Bar ranking */}
        <div className="bg-slate-800 border border-slate-700 rounded-xl p-5">
          <h3 className="text-slate-300 font-semibold mb-4">各行政區交易量排行</h3>
          {loading ? (
            <SkeletonChart height={300} />
          ) : rankData.length === 0 ? (
            <div className="h-[300px]"><EmptyState /></div>
          ) : (
            <ResponsiveContainer width="100%" height={Math.max(300, rankData.length * 36)}>
              <BarChart data={rankData} layout="vertical" margin={{ left: 16, right: 24 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" horizontal={false} />
                <XAxis type="number" tick={{ fill: '#94a3b8', fontSize: 11 }} />
                <YAxis type="category" dataKey="district" tick={{ fill: '#94a3b8', fontSize: 11 }} width={72} />
                <Tooltip {...tooltipStyle} />
                <Bar dataKey="volume" name="買賣棟數" radius={[0, 4, 4, 0]}>
                  {rankData.map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Chart C: Donut */}
        <div className="bg-slate-800 border border-slate-700 rounded-xl p-5">
          <h3 className="text-slate-300 font-semibold mb-4">行政區交易佔比</h3>
          {loading ? (
            <SkeletonChart height={300} />
          ) : pieData.length === 0 ? (
            <div className="h-[300px]"><EmptyState /></div>
          ) : (
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={70}
                  outerRadius={110}
                  dataKey="value"
                  nameKey="name"
                  label={({ name, percent }: { name?: string; percent?: number }) =>
                    `${name ?? ''} ${((percent ?? 0) * 100).toFixed(1)}%`
                  }
                  labelLine={true}
                >
                  {pieData.map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={tooltipStyle.contentStyle}
                  labelStyle={tooltipStyle.labelStyle}
                  // eslint-disable-next-line @typescript-eslint/no-explicit-any
                  formatter={(value: any) => [
                    typeof value === 'number' ? value.toLocaleString() + ' 棟' : String(value),
                    '交易量',
                  ]}
                />
                <Legend wrapperStyle={{ fontSize: 12, color: '#94a3b8' }} />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>
    </div>
  );
}
