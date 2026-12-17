import { Link } from 'react-router-dom';
import type { ReactNode } from 'react';

interface ButtonLinkProps {
  to: string;
  variant?: 'primary' | 'secondary' | 'ghost';
  children: ReactNode;
  className?: string;
}

const VARIANT_CLASSES = {
  primary:
    'bg-[#1E8C84] text-white hover:bg-[#269A91] border border-[#269A91]/60',
  secondary:
    'bg-[#22262E] text-slate-100 hover:bg-[#2B303A] border border-white/10',
  ghost:
    'bg-transparent text-[#4FD1C5] hover:bg-white/[0.06] border border-transparent',
};

export function ButtonLink({
  to,
  variant = 'primary',
  children,
  className = '',
}: ButtonLinkProps) {
  return (
    <Link
      to={to}
      className={`inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition-colors ${VARIANT_CLASSES[variant]} ${className}`}
    >
      {children}
    </Link>
  );
}
