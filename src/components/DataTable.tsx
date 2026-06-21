import { useState, useMemo } from 'react';
import { Search, Download, ArrowUpDown, ArrowUp, ArrowDown, ChevronLeft, ChevronRight } from 'lucide-react';
import type { TransactionRecord, SortKey, SortDir } from '../types';

interface Props {
  filteredData: TransactionRecord[];
  loading: boolean;
}

const PAGE_SIZE = 15;

export default function DataTable({ filteredData, loading }: Props) {
  const [search, setSearch] = useState('');
  const [sortKey, setSortKey] = useState<SortKey>('year');
  const [sortDir, setSortDir] = useState<SortDir>('desc');
  const [page, setPage] = useState(1);

  const searched = useMemo(() => {
    if (!search.trim()) return filteredData;
    const q = search.trim().toLowerCase();
    return filteredData.filter(r =>
      String(r.year).includes(q) || String(r.month).includes(q) ||
      r.district.toLowerCase().includes(q) || String(r.volume).includes(q)
    );
  }, [filteredData, search]);

  const sorted = useMemo(() => {
    return [...searched].sort((a, b) => {
      const av = a[sortKey], bv = b[sortKey];
      if (typeof av === 'string' && typeof bv === 'string')
        return sortDir === 'asc' ? av.localeCompare(bv) : bv.localeCompare(av);
      return sortDir === 'asc' ? (av as number) - (bv as number) : (bv as number) - (av as number);
    });
  }, [searched, sortKey, sortDir]);

  const totalPages = Math.max(1, Math.ceil(sorted.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paged = sorted.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const handleSort = (key: SortKey) => {
    if (sortKey === key) setSortDir(d => d === 'asc' ? 'desc' : 'asc');
    else { setSortKey(key); setSortDir('desc'); }
    setPage(1);
  };

  const handleExport = () => {
    const header = '年,月,行政區,買賣棟數';
    const rows = sorted.map(r => `${r.year},${r.month},${r.district},${r.volume}`).join('\n');
    const csv = '\uFEFF' + header + '\n' + rows;
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `桃園市建物買賣交易數據_${new Date().toLocaleDateString('zh-TW')}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const SortIcon = ({ k }: { k: SortKey }) => {
    if (sortKey !== k) return <ArrowUpDown size={12} className="text-slate-400" />;
    return sortDir === 'asc' ? <ArrowUp size={12} className="text-white" /> : <ArrowDown size={12} className="text-white" />;
  };

  const cols: { key: SortKey; label: string }[] = [
    { key: 'year', label: '年度' },
    { key: 'month', label: '月份' },
    { key: 'district', label: '行政區' },
    { key: 'volume', label: '買賣棟數' },
  ];

  const pageNums = (): (number | '...')[] => {
    const pages: (number | '...')[] = [];
    if (totalPages <= 7) { for (let i = 1; i <= totalPages; i++) pages.push(i); }
    else {
      pages.push(1);
      if (safePage > 3) pages.push('...');
      for (let i = Math.max(2, safePage - 1); i <= Math.min(totalPages - 1, safePage + 1); i++) pages.push(i);
      if (safePage < totalPages - 2) pages.push('...');
      pages.push(totalPages);
    }
    return pages;
  };

  return (
    <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
      {/* Table header bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 border-b border-slate-100">
        <h3 className="text-slate-700 font-semibold">【詳細數據清單】</h3>
        <div className="flex items-center gap-2">
          <div className="relative">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="搜尋行政區..."
              value={search}
              onChange={e => { setSearch(e.target.value); setPage(1); }}
              className="bg-slate-50 border border-slate-200 text-slate-700 rounded-lg pl-8 pr-3 py-2 text-sm focus:outline-none focus:border-teal-500 focus:ring-1 focus:ring-teal-500/30 w-44 transition-all"
            />
          </div>
          <button
            onClick={handleExport}
            className="flex items-center gap-1.5 px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white rounded-lg text-sm transition-colors font-medium shadow-sm"
          >
            <Download size={14} />
            匯出
          </button>
        </div>
      </div>

      {loading ? (
        <div className="p-5 animate-pulse space-y-2">
          {Array.from({ length: 8 }).map((_, i) => <div key={i} className="h-10 bg-slate-100 rounded" />)}
        </div>
      ) : sorted.length === 0 ? (
        <div className="py-16 text-center text-slate-400 text-sm">
          查無相符數據，請重新調整篩選條件
        </div>
      ) : (
        <>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-slate-700">
                  {cols.map(c => (
                    <th
                      key={c.key}
                      className="text-left py-3 px-4 text-slate-200 font-semibold cursor-pointer hover:bg-slate-600 transition-colors select-none"
                      onClick={() => handleSort(c.key)}
                    >
                      <div className="flex items-center gap-1.5">
                        {c.label}
                        {sortKey === c.key
                          ? <span className="text-teal-300">({sortDir === 'asc' ? '▲' : '▼'})</span>
                          : <span className="text-slate-500">( )</span>
                        }
                        <SortIcon k={c.key} />
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {paged.map((r, i) => (
                  <tr key={i} className={`border-b border-slate-100 hover:bg-teal-50/60 transition-colors ${i % 2 === 0 ? 'bg-white' : 'bg-slate-50/50'}`}>
                    <td className="py-3 px-4 text-slate-600">{r.year}</td>
                    <td className="py-3 px-4 text-slate-600">{r.month}</td>
                    <td className="py-3 px-4 text-slate-700 font-medium">{r.district}</td>
                    <td className="py-3 px-4 text-teal-700 font-semibold">{r.volume.toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className="flex items-center justify-center gap-1 py-4 border-t border-slate-100">
            <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={safePage === 1}
              className="p-1.5 rounded-lg hover:bg-slate-100 disabled:opacity-30 transition-colors text-slate-500">
              <ChevronLeft size={16} />
            </button>
            {pageNums().map((p, i) =>
              p === '...' ? (
                <span key={`e${i}`} className="px-2 text-slate-400 text-sm">...</span>
              ) : (
                <button key={p} onClick={() => setPage(p as number)}
                  className={`px-3 py-1 rounded-lg text-sm font-medium transition-colors ${
                    safePage === p ? 'bg-teal-600 text-white' : 'text-slate-600 hover:bg-slate-100'
                  }`}>
                  {p}
                </button>
              )
            )}
            <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={safePage === totalPages}
              className="p-1.5 rounded-lg hover:bg-slate-100 disabled:opacity-30 transition-colors text-slate-500">
              <ChevronRight size={16} />
            </button>
          </div>
          <div className="text-center text-slate-400 text-xs pb-3">
            共 {sorted.length.toLocaleString()} 筆，第 {safePage} / {totalPages} 頁
          </div>
        </>
      )}
    </div>
  );
}
