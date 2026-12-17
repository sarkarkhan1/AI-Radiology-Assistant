import { FlaskConical, Compass, Layers, ShieldAlert, Clock } from 'lucide-react';
import type { CapabilityStatus } from '../../types/radiology';

interface StatusBadgeProps {
  status: CapabilityStatus | 'Pending Empirical Data';
  className?: string;
}

const STATUS_STYLES: Record<
  CapabilityStatus | 'Pending Empirical Data',
  { wrapper: string; Icon: typeof FlaskConical }
> = {
  'Initial Prototype Target': {
    wrapper: 'bg-[#269A91]/15 text-[#4FD1C5] border-[#269A91]/35',
    Icon: FlaskConical,
  },
  'Proposed Research': {
    wrapper: 'bg-[#3B82F6]/15 text-[#93C5FD] border-[#3B82F6]/35',
    Icon: Compass,
  },
  'Future Exploration': {
    wrapper: 'bg-white/[0.05] text-slate-300 border-white/10',
    Icon: Clock,
  },
  'Planned Architecture': {
    wrapper: 'bg-[#2EAD6B]/12 text-[#6EE7B7] border-[#2EAD6B]/30',
    Icon: Layers,
  },
  'Pending Empirical Data': {
    wrapper: 'bg-amber-500/12 text-amber-300 border-amber-400/30',
    Icon: ShieldAlert,
  },
};

export function StatusBadge({ status, className = '' }: StatusBadgeProps) {
  const { wrapper, Icon } = STATUS_STYLES[status];

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono text-[11px] font-medium tracking-tight ${wrapper} ${className}`}
    >
      <Icon className="h-3 w-3 shrink-0" aria-hidden="true" />
      <span>{status}</span>
    </span>
  );
}
