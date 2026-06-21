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
    return filteredData.filter(
      r =>
        String(r.year).includes(q) ||
        String(r.month).includes(q) ||
        r.district.toLowerCase().includes(q) ||
        String(r.volume).includes(q)
    );
  }, [filteredData, search]);

  const sorted = useMemo(() => {
    return [...searched].sort((a, b) => {
      const av = a[sortKey];
      const bv = b[sortKey];
      if (typeof av === 'string' && typeof bv === 'string') {
        return sortDir === 'asc' ? av.localeCompare(bv) : bv.localeCompare(av);
      }
      return sortDir === 'asc' ? (av as number) - (bv as number) : (bv as number) - (av as number);
    });
  }, [searched, sortKey, sortDir]);

  const totalPages = Math.max(1, Math.ceil(sorted.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paged = sorted.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const handleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortDir(d => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortKey(key);
      setSortDir('desc');
    }
    setPage(1);
  };

  const handleSearch = (v: string) => {
    setSearch(v);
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
    if (sortKey !== k) return <ArrowUpDown size={13} className="text-slate-500" />;
    return sortDir === 'asc'
      ? <ArrowUp size={13} className="text-cyan-400" />
      : <ArrowDown size={13} className="text-cyan-400" />;
  };

  const cols: { key: SortKey; label: string }[] = [
    { key: 'year', label: '年度' },
    { key: 'month', label: '月份' },
    { key: 'district', label: '行政區' },
    { key: 'volume', label: '買賣棟數' },
  ];

  const pageNums = () => {
    const pages: (number | '...')[] = [];
    if (totalPages <= 7) {
      for (let i = 1; i <= totalPages; i++) pages.push(i);
    } else {
      pages.push(1);
      if (safePage > 3) pages.push('...');
      for (let i = Math.max(2, safePage - 1); i <= Math.min(totalPages - 1, safePage + 1); i++) pages.push(i);
      if (safePage < totalPages - 2) pages.push('...');
      pages.push(totalPages);
    }
    return pages;
  };

  return (
    <div className="bg-slate-800 border border-slate-700 rounded-xl p-5">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <h3 className="text-slate-300 font-semibold">詳細數據清單</h3>
        <div className="flex items-center gap-2">
          <div className="relative">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
            <input
              type="text"
              placeholder="搜尋行政區..."
              value={search}
              onChange={e => handleSearch(e.target.value)}
              className="bg-slate-700 border border-slate-600 text-slate-200 rounded-lg pl-8 pr-3 py-2 text-sm focus:outline-none focus:border-cyan-500 w-44"
            />
          </div>
          <button
            onClick={handleExport}
            className="flex items-center gap-1.5 px-3 py-2 bg-slate-700 hover:bg-cyan-600 border border-slate-600 hover:border-cyan-500 text-slate-300 hover:text-white rounded-lg text-sm transition-colors"
          >
            <Download size={14} />
            匯出
          </button>
        </div>
      </div>

      {loading ? (
        <div className="animate-pulse space-y-2">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="h-10 bg-slate-700 rounded" />
          ))}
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
                <tr className="border-b border-slate-700">
                  {cols.map(c => (
                    <th
                      key={c.key}
                      className="text-left py-3 px-4 text-slate-400 font-medium cursor-pointer hover:text-cyan-400 transition-colors select-none"
                      onClick={() => handleSort(c.key)}
                    >
                      <div className="flex items-center gap-1.5">
                        {c.label}
                        <SortIcon k={c.key} />
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {paged.map((r, i) => (
                  <tr
                    key={i}
                    className="border-b border-slate-700/50 hover:bg-slate-700/40 transition-colors"
                  >
                    <td className="py-3 px-4 text-slate-300">{r.year}</td>
                    <td className="py-3 px-4 text-slate-300">{r.month}</td>
                    <td className="py-3 px-4 text-slate-200 font-medium">{r.district}</td>
                    <td className="py-3 px-4 text-cyan-400 font-semibold">{r.volume.toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className="flex items-center justify-center gap-1 mt-4">
            <button
              onClick={() => setPage(p => Math.max(1, p - 1))}
              disabled={safePage === 1}
              className="p-1.5 rounded hover:bg-slate-700 disabled:opacity-30 transition-colors text-slate-400"
            >
              <ChevronLeft size={16} />
            </button>
            {pageNums().map((p, i) =>
              p === '...' ? (
                <span key={`e${i}`} className="px-2 text-slate-500 text-sm">...</span>
              ) : (
                <button
                  key={p}
                  onClick={() => setPage(p as number)}
                  className={`px-3 py-1 rounded text-sm transition-colors ${
                    safePage === p
                      ? 'bg-cyan-600 text-white'
                      : 'text-slate-400 hover:bg-slate-700'
                  }`}
                >
                  {p}
                </button>
              )
            )}
            <button
              onClick={() => setPage(p => Math.min(totalPages, p + 1))}
              disabled={safePage === totalPages}
              className="p-1.5 rounded hover:bg-slate-700 disabled:opacity-30 transition-colors text-slate-400"
            >
              <ChevronRight size={16} />
            </button>
          </div>
          <div className="text-center text-slate-500 text-xs mt-2">
            共 {sorted.length.toLocaleString()} 筆，第 {safePage} / {totalPages} 頁
          </div>
        </>
      )}
    </div>
  );
}
