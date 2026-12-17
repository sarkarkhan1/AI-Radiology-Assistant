import type { ComponentType } from 'react';

interface StatCardProps {
  label: string;
  sublabel: string;
  value: number;
  totalTicks?: number;
  filledTicks: number;
  accent: 'green' | 'teal' | 'coral';
  icon: ComponentType<{ className?: string; 'aria-hidden'?: boolean }>;
}

const ACCENT_MAP = {
  green: {
    badge: 'bg-[#2EAD6B]/15 text-[#4ADE80] border-[#2EAD6B]/30',
    tick: 'bg-[#2EAD6B]',
    pill: 'bg-[#2EAD6B]/12 text-[#6EE7B7] border-[#2EAD6B]/25',
  },
  teal: {
    badge: 'bg-[#269A91]/15 text-[#4FD1C5] border-[#269A91]/30',
    tick: 'bg-[#269A91]',
    pill: 'bg-[#269A91]/12 text-[#4FD1C5] border-[#269A91]/25',
  },
  coral: {
    badge: 'bg-[#C94A38]/15 text-[#F08A7B] border-[#C94A38]/30',
    tick: 'bg-[#C94A38]',
    pill: 'bg-[#C94A38]/12 text-[#F08A7B] border-[#C94A38]/25',
  },
};

export function StatCard({
  label,
  sublabel,
  value,
  totalTicks = 22,
  filledTicks,
  accent,
  icon: Icon,
}: StatCardProps) {
  const styles = ACCENT_MAP[accent];
  const clampedFilled = Math.max(0, Math.min(totalTicks, filledTicks));

  return (
    <div className="rounded-2xl border border-white/[0.08] bg-[#1A1D23] p-4 transition-colors hover:border-white/[0.14] sm:p-5">
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <span
            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border ${styles.badge}`}
          >
            <Icon className="h-4 w-4" aria-hidden={true} />
          </span>
          <div>
            <p className="text-xs font-semibold text-white">{label}</p>
            <p className="font-mono text-[10px] text-slate-400">{sublabel}</p>
          </div>
        </div>
        <span
          className={`rounded-full border px-2 py-0.5 font-mono text-[10px] font-medium ${styles.pill}`}
        >
          Sample
        </span>
      </div>

      <div className="mt-4 flex items-baseline justify-between">
        <p className="font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
          {value}
        </p>
        <span className="font-mono text-[10px] text-slate-400">
          Demo Worklist
        </span>
      </div>

      {/* Segmented bar meter */}
      <div className="mt-3 flex items-center gap-1" aria-hidden="true">
        {Array.from({ length: totalTicks }).map((_, idx) => (
          <span
            key={idx}
            className={`h-3 flex-1 rounded-[2px] ${
              idx < clampedFilled ? styles.tick : 'bg-white/[0.08]'
            }`}
          />
        ))}
      </div>
    </div>
  );
}
