import { useState } from 'react';
import { CheckCircle2, Eye, ExternalLink, Lock, UserCheck } from 'lucide-react';
import {
  END_TO_END_WORKFLOW,
  PLATFORM_PRINCIPLE,
  RADIOLOGY_IMAGES,
} from '../data/platformData';
import { SectionHeader } from '../components/ui/SectionHeader';
import { StatusBadge } from '../components/ui/StatusBadge';
import { MedicalDisclaimerBanner } from '../components/ui/MedicalDisclaimerBanner';
import { ButtonLink } from '../components/ui/ButtonLink';

type ReviewMode = 'original' | 'observation' | 'approved';

export function HowItWorksPage() {
  const [reviewMode, setReviewMode] = useState<ReviewMode>('observation');
  const wrist = RADIOLOGY_IMAGES.wristXray;

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6 lg:px-8">
      <section className="rounded-2xl border border-white/[0.08] bg-[#1A1D23] p-6">
        <div className="flex flex-wrap items-center gap-3">
          <StatusBadge status="Planned Architecture" />
          <span className="font-mono text-xs text-slate-400">
            End-to-End Human-in-the-Loop Process
          </span>
        </div>
        <h1 className="mt-4 max-w-3xl text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
          How the proposed radiology support workflow operates.
        </h1>
        <p className="mt-3 max-w-3xl text-sm leading-relaxed text-slate-400 sm:text-base">
          From authorized image submission to final report sign-off, every step preserves unmodified original scans and keeps qualified radiologists in complete control.
        </p>
      </section>

      <section className="rounded-2xl border border-white/[0.08] bg-[#1A1D23] p-6">
        <SectionHeader
          eyebrow="8-Step Workflow"
          title="From study upload to auditable clinical approval."
          description="This workflow describes the planned clinical-support pipeline alongside current deterministic pre-screening and Gemini Vision observation."
        />

        <ol className="mt-8 grid gap-4 md:grid-cols-2">
          {END_TO_END_WORKFLOW.map((step) => (
            <li
              key={step.id}
              className="flex gap-4 rounded-xl border border-white/[0.07] bg-[#14171C] p-5"
            >
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#1E8C84] font-mono text-xs font-bold text-white">
                0{step.stepNumber}
              </div>
              <div>
                <h2 className="text-base font-bold text-white">{step.title}</h2>
                <p className="mt-2 text-sm leading-relaxed text-slate-400">{step.summary}</p>
                <div className="mt-3 rounded-lg border border-white/[0.06] bg-[#1A1D23] px-3 py-2 text-xs text-slate-300">
                  <span className="font-mono font-semibold text-[#4FD1C5]">CONTROL: </span>
                  {step.clinicalResponsibility}
                </div>
              </div>
            </li>
          ))}
        </ol>
      </section>

      {/* Interactive Review Walkthrough (Zero fake bounding boxes) */}
      <section className="rounded-2xl border border-white/[0.08] bg-[#1A1D23] p-6">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-white/[0.07] pb-5">
          <div>
            <p className="font-mono text-xs font-medium uppercase tracking-wider text-[#4FD1C5]">
              Interactive Review Walkthrough
            </p>
            <h2 className="mt-1 text-xl font-bold text-white">
              Inspecting Radiologist Control During Review
            </h2>
            <p className="mt-1.5 max-w-2xl text-sm text-slate-400">
              Toggle the review states below to see how original scans remain unobstructed and require human sign-off.
            </p>
          </div>
          <span className="rounded-md border border-amber-400/30 bg-amber-500/10 px-3 py-1 font-mono text-[11px] font-medium text-amber-300">
            Concept Walkthrough • Not Live Inference
          </span>
        </div>

        <div className="mt-5 flex flex-wrap gap-2" role="group" aria-label="Review demonstration state">
          <button
            type="button"
            onClick={() => setReviewMode('original')}
            className={`inline-flex items-center gap-2 rounded-lg border px-4 py-2 text-xs font-semibold transition-colors ${
              reviewMode === 'original'
                ? 'border-white bg-white text-[#111317]'
                : 'border-white/10 bg-[#22262E] text-slate-300 hover:text-white'
            }`}
          >
            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
            <span>1. Unmodified Original Scan</span>
          </button>
          <button
            type="button"
            onClick={() => setReviewMode('observation')}
            className={`inline-flex items-center gap-2 rounded-lg border px-4 py-2 text-xs font-semibold transition-colors ${
              reviewMode === 'observation'
                ? 'border-white bg-white text-[#111317]'
                : 'border-white/10 bg-[#22262E] text-slate-300 hover:text-white'
            }`}
          >
            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>2. Preliminary AI Observation + Limitations</span>
          </button>
          <button
            type="button"
            onClick={() => setReviewMode('approved')}
            className={`inline-flex items-center gap-2 rounded-lg border px-4 py-2 text-xs font-semibold transition-colors ${
              reviewMode === 'approved'
                ? 'border-[#269A91] bg-[#1E8C84] text-white'
                : 'border-white/10 bg-[#22262E] text-slate-300 hover:text-white'
            }`}
          >
            <UserCheck className="h-3.5 w-3.5" aria-hidden="true" />
            <span>3. Radiologist Final Decision</span>
          </button>
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-12">
          <figure className="rounded-xl border border-white/[0.08] bg-[#0F1115] p-4 lg:col-span-5">
            <div className="flex items-center justify-between font-mono text-[11px] text-slate-400">
              <span>REFERENCE VIEWPORT • PA WRIST</span>
              <span className="text-[#4FD1C5]">
                {reviewMode === 'original'
                  ? 'RAW IMAGE'
                  : reviewMode === 'observation'
                  ? 'AI NOTE ATTACHED'
                  : 'CLINICIAN SIGNED'}
              </span>
            </div>

            <div className="mt-3 flex h-64 items-center justify-center overflow-hidden rounded-lg border border-white/10 bg-black p-2">
              <img src={wrist.src} alt={wrist.alt} className="max-h-full w-auto object-contain" />
            </div>

            <figcaption className="mt-2.5 text-[10px] leading-relaxed text-slate-400">
              Reference scan: {wrist.attribution} (
              <a
                href={wrist.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-0.5 text-[#4FD1C5] hover:underline"
              >
                <span>{wrist.sourceId}</span>
                <ExternalLink className="h-2.5 w-2.5" aria-hidden="true" />
              </a>
              ).
            </figcaption>
          </figure>

          <div className="flex flex-col justify-between rounded-xl border border-white/[0.07] bg-[#14171C] p-5 lg:col-span-7">
            {reviewMode === 'original' && (
              <div>
                <p className="font-mono text-xs font-semibold text-[#4FD1C5]">
                  MODE 1: UNOBSTRUCTED PRIMARY READING
                </p>
                <h3 className="mt-2 text-lg font-bold text-white">
                  Original study remains clean and unaltered
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-400">
                  Radiologists inspect the unmodified study at full fidelity. Quality enhancement previews and AI notes never overwrite source pixel data.
                </p>
              </div>
            )}

            {reviewMode === 'observation' && (
              <div>
                <p className="font-mono text-xs font-semibold text-[#4FD1C5]">
                  MODE 2: PRELIMINARY AI OBSERVATION
                </p>
                <h3 className="mt-2 text-lg font-bold text-white">
                  Preliminary observations presented with explicit limitations
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-400">
                  Visual localization boxes are only displayed when produced by a dedicated, validated localization model. General observations clearly state uncertainty and non-diagnostic scope.
                </p>
              </div>
            )}

            {reviewMode === 'approved' && (
              <div>
                <p className="font-mono text-xs font-semibold text-[#6EE7B7]">
                  MODE 3: RADIOLOGIST SIGN-OFF
                </p>
                <h3 className="mt-2 text-lg font-bold text-white">
                  Qualified clinician confirms, edits, or rejects findings
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-400">
                  Only an authorized radiologist can finalize the clinical interpretation. Their decision and model metadata are preserved in the institutional audit trail.
                </p>
              </div>
            )}

            <div className="mt-5 border-t border-white/[0.07] pt-4">
              <p className="font-display text-sm font-bold text-white">{PLATFORM_PRINCIPLE}</p>
            </div>
          </div>
        </div>
      </section>

      <div className="rounded-2xl border border-white/[0.08] bg-[#1A1D23] p-6">
        <div className="flex items-start gap-3">
          <Lock className="mt-1 h-5 w-5 shrink-0 text-[#4FD1C5]" aria-hidden="true" />
          <div>
            <h2 className="text-lg font-bold text-white">
              Research Interface vs. Future Regulated Clinical Portal
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-400">
              This platform does not store patient records or act as an autonomous diagnostic device. Institutional PACS integration and clinical sign-off workflows belong to a separate validated deployment phase.
            </p>
            <div className="mt-4">
              <ButtonLink to="/sign-in" variant="secondary">
                <span>View Clinician Portal Status</span>
              </ButtonLink>
            </div>
          </div>
        </div>
      </div>

      <MedicalDisclaimerBanner compact />
    </div>
  );
}
