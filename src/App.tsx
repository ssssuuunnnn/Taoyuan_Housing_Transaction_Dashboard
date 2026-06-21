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
    <div className="min-h-screen bg-slate-100 text-slate-800">
      {/* Header */}
      <header className="bg-white shadow-sm sticky top-0 z-40">
        <div className="max-w-screen-xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-teal-600 flex-shrink-0">
              <Building2 size={20} className="text-white" />
            </div>
            <div className="border-l border-slate-200 pl-3">
              <h1 className="text-lg font-bold text-slate-800 leading-tight tracking-tight">
                Taoyuan City Monthly Property Transaction Observatory Dashboard
              </h1>
              <p className="text-[11px] text-slate-400 leading-tight">
                桃園市建物買賣交易數據觀測儀表板
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1.5 text-xs text-slate-500 bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 flex-shrink-0">
            <Clock size={12} className="text-teal-500" />
            <div className="text-right">
              <div className="text-[10px] text-slate-400">Last Updated:</div>
              <div className="font-medium text-slate-600">{lastUpdated}</div>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-screen-xl mx-auto px-4 sm:px-6 py-6 space-y-5">
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-600 rounded-xl px-5 py-4 text-sm">
            資料載入失敗：{error}。請確認 public/assets/資料來源.csv 檔案存在。
          </div>
        )}

        {/* Filter Panel */}
        <section className="bg-white border border-slate-200 rounded-xl px-5 py-4 shadow-sm">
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

      <footer className="border-t border-slate-200 bg-white mt-8 py-4 text-center text-xs text-slate-400">
        資料來源：桃園市政府開放資料庫 ｜ 網頁免責聲明與隱私政策
      </footer>
    </div>
  );
}
