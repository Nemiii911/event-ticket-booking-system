import { ReactNode } from 'react';

export function Badge({
  variant = 'neutral',
  children,
}: {
  variant?: 'neutral' | 'success' | 'danger' | 'indigo' | 'warning';
  children: ReactNode;
}) {
  const styles = {
    neutral: 'bg-slate-100 text-slate-700',
    success: 'bg-emerald-100 text-emerald-800',
    danger: 'bg-red-100 text-red-800',
    indigo: 'bg-indigo-100 text-indigo-800',
    warning: 'bg-amber-100 text-amber-800',
  }[variant];

  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${styles}`}
    >
      {children}
    </span>
  );
}
