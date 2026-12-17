import { ShieldCheck } from 'lucide-react';

interface MedicalDisclaimerBannerProps {
  title?: string;
  message?: string;
  compact?: boolean;
}

export function MedicalDisclaimerBanner({
  title = 'Clinical Boundary & Research Status',
  message = 'AI Radiology Assistant is a medical imaging research and quality-assessment platform. Gemini Vision observations and future validated models provide preliminary decision-support insights only—never confirmed diagnoses or a substitute for qualified radiologist judgment.',
  compact = false,
}: MedicalDisclaimerBannerProps) {
  return (
    <aside
      aria-label="Clinical safety notice"
      className={`rounded-2xl border border-white/[0.08] bg-[#181B21] ${
        compact ? 'px-4 py-3' : 'p-5'
      }`}
    >
      <div className="flex items-start gap-3">
        <div className="mt-0.5 rounded-lg border border-[#269A91]/30 bg-[#269A91]/15 p-1.5 text-[#4FD1C5]">
          <ShieldCheck className="h-4 w-4" aria-hidden="true" />
        </div>
        <div>
          <p className="text-sm font-semibold text-white">{title}</p>
          <p className="mt-1 text-xs leading-relaxed text-slate-400 sm:text-sm">
            {message}
          </p>
        </div>
      </div>
    </aside>
  );
}
