import { useState, useRef, useEffect } from 'react';
import { Calendar, ChevronDown, X } from 'lucide-react';
import type { FilterState } from '../types';

interface Props {
  filters: FilterState;
  setFilters: (f: FilterState) => void;
  allYears: number[];
  allDistricts: string[];
}

// Generic multi-select dropdown
function MultiSelect({
  label,
  icon,
  options,
  selected,
  onChange,
  renderLabel,
}: {
  label: string;
  icon?: React.ReactNode;
  options: (string | number)[];
  selected: (string | number)[];
  onChange: (v: (string | number)[]) => void;
  renderLabel?: (v: string | number) => string;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const allSelected = selected.length === 0;
  const displayText = allSelected
    ? '全選'
    : selected.length === 1
    ? String(renderLabel ? renderLabel(selected[0]) : selected[0])
    : `已選 ${selected.length} 項`;

  const toggle = (v: string | number) => {
    if (selected.includes(v)) {
      onChange(selected.filter(s => s !== v));
    } else {
      onChange([...selected, v]);
    }
  };

  const selectAll = () => onChange([]);

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen(o => !o)}
        className="flex items-center gap-2 bg-slate-800 border border-slate-600 text-slate-200 rounded-lg px-3 py-2 text-sm hover:border-cyan-500 transition-colors min-w-[120px] justify-between"
      >
        <span className="flex items-center gap-1.5">
          {icon}
          <span className="font-medium text-slate-400 text-xs">{label}：</span>
          <span>{displayText}</span>
        </span>
        <ChevronDown
          size={14}
          className={`text-slate-400 transition-transform ${open ? 'rotate-180' : ''}`}
        />
      </button>

      {open && (
        <div className="absolute top-full mt-1 left-0 z-50 bg-slate-800 border border-slate-600 rounded-lg shadow-xl min-w-[160px] max-h-72 overflow-y-auto">
          <div
            className="flex items-center gap-2 px-3 py-2 hover:bg-slate-700 cursor-pointer text-sm border-b border-slate-700"
            onClick={selectAll}
          >
            <div
              className={`w-4 h-4 rounded border flex items-center justify-center flex-shrink-0 ${
                allSelected ? 'bg-cyan-500 border-cyan-500' : 'border-slate-500'
              }`}
            >
              {allSelected && <span className="text-white text-xs">✓</span>}
            </div>
            <span className="text-slate-200">全選</span>
          </div>
          {options.map(opt => {
            const checked = selected.includes(opt);
            return (
              <div
                key={String(opt)}
                className="flex items-center gap-2 px-3 py-2 hover:bg-slate-700 cursor-pointer text-sm"
                onClick={() => toggle(opt)}
              >
                <div
                  className={`w-4 h-4 rounded border flex items-center justify-center flex-shrink-0 ${
                    checked ? 'bg-cyan-500 border-cyan-500' : 'border-slate-500'
                  }`}
                >
                  {checked && <span className="text-white text-xs">✓</span>}
                </div>
                <span className="text-slate-200">
                  {renderLabel ? renderLabel(opt) : String(opt)}
                </span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default function FilterPanel({ filters, setFilters, allYears, allDistricts }: Props) {
  const allMonths = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];

  const clearFilters = () =>
    setFilters({ years: [], months: [], districts: [] });

  const hasFilters =
    filters.years.length > 0 ||
    filters.months.length > 0 ||
    filters.districts.length > 0;

  return (
    <div className="flex flex-wrap items-center gap-3">
      <span className="text-xs text-slate-500 font-medium">【篩選條件】</span>

      <MultiSelect
        label="年度"
        icon={<Calendar size={13} className="text-cyan-400" />}
        options={allYears}
        selected={filters.years}
        onChange={v => setFilters({ ...filters, years: v as number[] })}
        renderLabel={v => `民國 ${v} 年`}
      />

      <MultiSelect
        label="月份"
        options={allMonths}
        selected={filters.months}
        onChange={v => setFilters({ ...filters, months: v as number[] })}
        renderLabel={v => `${v} 月`}
      />

      <MultiSelect
        label="行政區（可複選）"
        options={allDistricts}
        selected={filters.districts}
        onChange={v => setFilters({ ...filters, districts: v as string[] })}
      />

      {hasFilters && (
        <button
          onClick={clearFilters}
          className="flex items-center gap-1 px-3 py-2 text-xs text-slate-400 hover:text-rose-400 border border-slate-600 hover:border-rose-500 rounded-lg transition-colors"
        >
          <X size={13} />
          清除條件
        </button>
      )}
    </div>
  );
}
