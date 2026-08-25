'use client';

import { Check, ChevronDown } from 'lucide-react';
import type { ButtonHTMLAttributes, InputHTMLAttributes, ReactNode, SelectHTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

/* ---------------- Button ---------------- */

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'accent' | 'glass' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  children?: ReactNode;
}

export function Button({ variant = 'accent', size = 'md', className, children, ...rest }: ButtonProps) {
  const sizes = {
    sm: 'px-3.5 py-1.5 text-xs',
    md: 'px-5 py-2.5 text-sm',
    lg: 'px-7 py-3.5 text-base',
  };
  const variants = {
    accent: 'btn-accent',
    glass: 'btn-glass',
    ghost: 'inline-flex items-center justify-center gap-2 rounded-full px-4 py-2 text-sm font-semibold text-slate-300 transition hover:bg-white/10 hover:text-white',
  };
  return (
    <button className={cn(variants[variant], sizes[size], 'disabled:cursor-not-allowed disabled:opacity-50', className)} {...rest}>
      {children}
    </button>
  );
}

/* ---------------- IconButton ---------------- */

export function IconButton({ className, children, ...rest }: ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      className={cn(
        'inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-white/10 text-slate-200 backdrop-blur-xl',
        'transition hover:bg-white/20 hover:text-white active:scale-95',
        className,
      )}
      {...rest}
    >
      {children}
    </button>
  );
}

/* ---------------- Toggle ---------------- */

interface ToggleProps {
  checked: boolean;
  onChange: (v: boolean) => void;
  label?: string;
  disabled?: boolean;
}

export function Toggle({ checked, onChange, label, disabled }: ToggleProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={cn(
        'relative h-7 w-12 shrink-0 rounded-full border transition-colors duration-300',
        checked ? 'border-transparent' : 'border-white/20 bg-white/10',
        disabled && 'cursor-not-allowed opacity-50',
      )}
      style={checked ? { background: 'linear-gradient(135deg, rgb(var(--accent-rgb)), #0284c7)' } : undefined}
    >
      {/* Núm dùng transition CSS thuần — tránh xung đột transform giữa
          Framer Motion layout và Tailwind translate khiến núm lệch trục */}
      <span
        className="absolute left-1 top-1/2 h-5 w-5 rounded-full bg-white shadow-md"
        style={{
          transform: `translateY(-50%) translateX(${checked ? 20 : 0}px)`,
          transition: 'transform 0.25s cubic-bezier(0.34, 1.56, 0.64, 1)',
        }}
      />
    </button>
  );
}

/* ---------------- Select ---------------- */

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  children: ReactNode;
}

export function Select({ className, children, ...rest }: SelectProps) {
  return (
    <div className="relative">
      <select
        className={cn(
          'w-full appearance-none rounded-full border border-white/15 bg-white/10 px-4 py-2 pr-9 text-sm font-medium text-slate-100',
          'outline-none backdrop-blur-xl transition focus:border-accent/60',
          className,
        )}
        {...rest}
      >
        {children}
      </select>
      <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
    </div>
  );
}

/* ---------------- TextField ---------------- */

interface TextFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
}

export function TextField({ label, className, ...rest }: TextFieldProps) {
  return (
    <label className="block">
      {label && <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-400">{label}</span>}
      <input className={cn('input-glass', className)} {...rest} />
    </label>
  );
}

/* ---------------- SettingRow ---------------- */

export function SettingRow({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children: ReactNode;
}) {
  return (
    <div className="flex items-center justify-between gap-4 rounded-2xl border border-white/10 bg-white/[0.06] px-4 py-3.5 backdrop-blur-xl">
      <div className="min-w-0">
        <p className="text-sm font-semibold text-slate-100">{title}</p>
        {description && <p className="mt-0.5 text-xs text-slate-400">{description}</p>}
      </div>
      {children}
    </div>
  );
}

/* ---------------- Multi-choice segmented ---------------- */

export function Segmented<T extends string | number>({
  options,
  value,
  onChange,
}: {
  options: { label: string; value: T }[];
  value: T;
  onChange: (v: T) => void;
}) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {options.map((opt) => {
        const active = opt.value === value;
        return (
          <button
            key={String(opt.value)}
            type="button"
            onClick={() => onChange(opt.value)}
            className={cn(
              'rounded-full px-3.5 py-1.5 text-xs font-semibold transition',
              active ? 'text-white' : 'text-slate-300 hover:bg-white/10',
            )}
            style={active ? { background: 'linear-gradient(135deg, rgb(var(--accent-rgb)), #0284c7)' } : { background: 'rgba(255,255,255,0.08)' }}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}

/* ---------------- Accent swatch ---------------- */

export function Swatch({ hex, active, onClick }: { hex: string; active: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'relative h-9 w-9 rounded-full border-2 transition hover:scale-110',
        active ? 'border-white' : 'border-white/20',
      )}
      style={{ background: hex, boxShadow: active ? `0 0 16px ${hex}` : undefined }}
    >
      {active && <Check className="absolute inset-0 m-auto h-4 w-4 text-white drop-shadow" />}
    </button>
  );
}
