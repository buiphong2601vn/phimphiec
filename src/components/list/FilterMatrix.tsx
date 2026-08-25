'use client';

import { SlidersHorizontal, X } from 'lucide-react';
import { AUDIO_OPTIONS, COUNTRIES, GENRES, SORT_OPTIONS, YEARS } from '@/lib/kkphim';
import type { AudioFilter, SortField } from '@/lib/types';
import { cn } from '@/lib/utils';

export interface FilterValues {
  category: string;
  country: string;
  year: string;
  audio: AudioFilter;
  sort: SortField;
}

export const DEFAULT_FILTERS: FilterValues = {
  category: '',
  country: '',
  year: '',
  audio: 'all',
  sort: 'modified.time',
};

interface FilterMatrixProps {
  values: FilterValues;
  onChange: (patch: Partial<FilterValues>) => void;
  enable: { category?: boolean; country?: boolean; year?: boolean; audio?: boolean };
  audioNote?: boolean;
}

/** Advanced multi-filter matrix — genre × country × year × audio × sort. */
export function FilterMatrix({ values, onChange, enable, audioNote }: FilterMatrixProps) {
  const activeCount =
    (values.category ? 1 : 0) +
    (values.country ? 1 : 0) +
    (values.year ? 1 : 0) +
    (values.audio !== 'all' ? 1 : 0) +
    (values.sort !== 'modified.time' ? 1 : 0);

  return (
    <div className="glass specular rounded-3xl p-4 md:p-5">
      <div className="mb-4 flex items-center gap-2.5">
        <span
          className="flex h-8 w-8 items-center justify-center rounded-xl border border-white/15"
          style={{ background: 'linear-gradient(135deg, rgb(var(--accent-rgb) / 0.35), rgba(2,132,199,0.35))' }}
        >
          <SlidersHorizontal className="h-4 w-4 text-white" />
        </span>
        <h2 className="text-sm font-extrabold uppercase tracking-wider text-white">Bộ lọc</h2>
        {activeCount > 0 && (
          <span
            className="rounded-full px-2 py-0.5 text-[10px] font-extrabold text-white"
            style={{ background: 'linear-gradient(135deg, rgb(var(--accent-rgb)), #0284c7)' }}
          >
            {activeCount} đang bật
          </span>
        )}
        {activeCount > 0 && (
          <button
            onClick={() => onChange({ ...DEFAULT_FILTERS, sort: values.sort })}
            className="ml-auto inline-flex items-center gap-1 text-xs font-bold text-slate-400 transition hover:text-red-300"
          >
            <X className="h-3.5 w-3.5" /> Xóa lọc
          </button>
        )}
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <FilterRow label="Thể loại" hidden={!enable.category}>
          <Pill active={!values.category} onClick={() => onChange({ category: '' })}>Tất cả</Pill>
          {GENRES.map((g) => (
            <Pill
              key={g.slug}
              active={values.category === g.slug}
              onClick={() => onChange({ category: values.category === g.slug ? '' : g.slug })}
            >
              {g.name}
            </Pill>
          ))}
        </FilterRow>

        <FilterRow label="Quốc gia" hidden={!enable.country}>
          <Pill active={!values.country} onClick={() => onChange({ country: '' })}>Tất cả</Pill>
          {COUNTRIES.map((c) => (
            <Pill
              key={c.slug}
              active={values.country === c.slug}
              onClick={() => onChange({ country: values.country === c.slug ? '' : c.slug })}
            >
              {c.name}
            </Pill>
          ))}
        </FilterRow>

        <FilterRow label="Năm phát hành">
          <Pill active={!values.year} onClick={() => onChange({ year: '' })}>Tất cả</Pill>
          {YEARS.map((y) => (
            <Pill
              key={y}
              active={values.year === String(y)}
              onClick={() => onChange({ year: values.year === String(y) ? '' : String(y) })}
            >
              {y}
            </Pill>
          ))}
        </FilterRow>

        <div className="grid gap-4 sm:grid-cols-2">
          <FilterRow label="Âm thanh">
            {AUDIO_OPTIONS.map((a) => (
              <Pill
                key={a.value}
                active={values.audio === a.value}
                onClick={() => onChange({ audio: values.audio === a.value && a.value !== 'all' ? 'all' : a.value })}
              >
                {a.label}
              </Pill>
            ))}
          </FilterRow>
          <FilterRow label="Sắp xếp">
            {SORT_OPTIONS.map((s) => (
              <Pill key={s.field} active={values.sort === s.field} onClick={() => onChange({ sort: s.field })}>
                {s.label}
              </Pill>
            ))}
          </FilterRow>
        </div>
      </div>

      {audioNote && values.audio !== 'all' && (
        <p className="mt-3 rounded-2xl border border-amber-400/25 bg-amber-500/10 px-3.5 py-2 text-xs text-amber-200/90">
          KKPhim API chưa hỗ trợ lọc âm thanh phía máy chủ — bộ lọc Thuyết Minh / Phụ Đề đang áp dụng trong từng trang hiện tại.
        </p>
      )}
    </div>
  );
}

function FilterRow({ label, children, hidden }: { label: string; children: React.ReactNode; hidden?: boolean }) {
  if (hidden) return null;
  return (
    <div>
      <p className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-400">{label}</p>
      <div className="flex flex-wrap gap-1.5">{children}</div>
    </div>
  );
}

function Pill({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      onClick={onClick}
      className={cn(
        'rounded-full border px-3 py-1.5 text-xs font-semibold transition hover:-translate-y-0.5',
        active ? 'border-transparent text-white shadow-glow-accent' : 'border-white/10 bg-white/5 text-slate-300 hover:bg-white/15',
      )}
      style={active ? { background: 'linear-gradient(135deg, rgb(var(--accent-rgb)), #0284c7)' } : undefined}
    >
      {children}
    </button>
  );
}
