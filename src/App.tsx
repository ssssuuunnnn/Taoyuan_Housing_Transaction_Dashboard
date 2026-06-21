import { Building2, Clock } from 'lucide-react';
import { useTransaction } from './hooks/useTransaction';
import FilterPanel from './components/FilterPanel';
import KPICards from './components/KPICards';
import DataCharts from './components/DataCharts';
import DataTable from './components/DataTable';

export default function App() {
  const {
    loading,
    error,
    filteredData,
    filters,
    setFilters,
    allYears,
    allDistricts,
    kpiData,
  } = useTransaction();

  const lastUpdated = kpiData?.latestMonthLabel ?? '—';

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100">
      <header className="bg-slate-900 border-b border-slate-700/60 sticky top-0 z-40">
        <div className="max-w-screen-xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex items-center justify-center w-9 h-9 bg-cyan-600 rounded-lg flex-shrink-0">
              <Building2 size={18} className="text-white" />
            </div>
            <div>
              <h1 className="text-base font-bold text-white leading-tight">
                桃園市建物買賣交易數據觀測儀表板
              </h1>
              <p className="text-[11px] text-slate-500 leading-tight">
                Taoyuan City Monthly Property Transaction Observatory Dashboard
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1.5 text-xs text-slate-400 bg-slate-800 border border-slate-700 rounded-lg px-3 py-1.5 flex-shrink-0">
            <Clock size={12} className="text-cyan-400" />
            <span>Last Updated: {lastUpdated}</span>
          </div>
        </div>
      </header>

      <main className="max-w-screen-xl mx-auto px-4 sm:px-6 py-6 space-y-6">
        {error && (
          <div className="bg-rose-900/30 border border-rose-700 text-rose-300 rounded-xl px-5 py-4 text-sm">
            資料載入失敗：{error}。請確認 public/assets/資料來源.csv 檔案存在。
          </div>
        )}

        <section className="bg-slate-800/60 border border-slate-700/60 rounded-xl px-5 py-4">
          <FilterPanel
            filters={filters}
            setFilters={setFilters}
            allYears={allYears}
            allDistricts={allDistricts}
          />
        </section>

        <KPICards kpiData={kpiData} loading={loading} />
        <DataCharts filteredData={filteredData} loading={loading} />
        <DataTable filteredData={filteredData} loading={loading} />
      </main>

      <footer className="border-t border-slate-700/60 mt-8 py-4 text-center text-xs text-slate-500">
        資料來源：桃園市政府開放資料庫 ｜ 網頁免責聲明與隱私政策
      </footer>
    </div>
  );
}
