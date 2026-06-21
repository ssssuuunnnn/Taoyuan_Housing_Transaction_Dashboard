import { useState, useRef, useEffect } from 'react';
import { Calendar, ChevronDown, X } from 'lucide-react';
import type { FilterState } from '../types';

interface Props {
  filters: FilterState;
  setFilters: (f: FilterState) => void;
  allYears: number[];
  allDistricts: string[];
}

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
    if (selected.includes(v)) onChange(selected.filter(s => s !== v));
    else onChange([...selected, v]);
  };

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen(o => !o)}
        className="flex items-center gap-2 bg-white border border-slate-300 text-slate-700 rounded-lg px-3 py-2 text-sm hover:border-teal-500 hover:shadow-sm transition-all min-w-[130px] justify-between"
      >
        <span className="flex items-center gap-1.5">
          {icon}
          <span className="font-medium text-slate-400 text-xs">{label}：</span>
          <span className="font-medium text-slate-700">{displayText}</span>
        </span>
        <ChevronDown
          size={14}
          className={`text-slate-400 transition-transform flex-shrink-0 ${open ? 'rotate-180' : ''}`}
        />
      </button>

      {open && (
        <div className="absolute top-full mt-1 left-0 z-50 bg-white border border-slate-200 rounded-xl shadow-lg min-w-[170px] max-h-72 overflow-y-auto">
          <div
            className="flex items-center gap-2 px-3 py-2.5 hover:bg-teal-50 cursor-pointer text-sm border-b border-slate-100"
            onClick={() => onChange([])}
          >
            <div className={`w-4 h-4 rounded border-2 flex items-center justify-center flex-shrink-0 transition-colors ${
              allSelected ? 'bg-teal-500 border-teal-500' : 'border-slate-300'
            }`}>
              {allSelected && <span className="text-white text-[10px] font-bold">✓</span>}
            </div>
            <span className="text-slate-700 font-medium">全選</span>
          </div>
          {options.map(opt => {
            const checked = selected.includes(opt);
            return (
              <div
                key={String(opt)}
                className="flex items-center gap-2 px-3 py-2.5 hover:bg-teal-50 cursor-pointer text-sm"
                onClick={() => toggle(opt)}
              >
                <div className={`w-4 h-4 rounded border-2 flex items-center justify-center flex-shrink-0 transition-colors ${
                  checked ? 'bg-teal-500 border-teal-500' : 'border-slate-300'
                }`}>
                  {checked && <span className="text-white text-[10px] font-bold">✓</span>}
                </div>
                <span className="text-slate-700">{renderLabel ? renderLabel(opt) : String(opt)}</span>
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
  const hasFilters = filters.years.length > 0 || filters.months.length > 0 || filters.districts.length > 0;

  return (
    <div className="flex flex-wrap items-center gap-3">
      <span className="text-xs text-slate-500 font-semibold tracking-wide">【篩選條件】<br/>
        <span className="text-slate-400 font-normal">Filter Criteria</span>
      </span>
      <div className="w-px h-8 bg-slate-200" />

      <MultiSelect
        label="年度"
        icon={<Calendar size={13} className="text-teal-500" />}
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
          onClick={() => setFilters({ years: [], months: [], districts: [] })}
          className="flex items-center gap-1 px-3 py-2 text-xs text-slate-500 hover:text-red-500 border border-slate-300 hover:border-red-300 rounded-lg transition-colors bg-white"
        >
          <X size={13} />
          清除條件
        </button>
      )}
    </div>
  );
}
