import { useEffect, useState } from 'react';
import { ExternalLink, X } from 'lucide-react';
import { MODALITIES } from '../data/platformData';
import type { ModalityImageAsset } from '../types/radiology';
import { StatusBadge } from '../components/ui/StatusBadge';
import { MedicalDisclaimerBanner } from '../components/ui/MedicalDisclaimerBanner';
import { ModalityScanFrame } from '../components/visuals/MedicalScanVisual';
import { ButtonLink } from '../components/ui/ButtonLink';

export function ImagingAreasPage() {
  const [inspectedAsset, setInspectedAsset] = useState<ModalityImageAsset | null>(null);

  useEffect(() => {
    if (!inspectedAsset) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') setInspectedAsset(null);
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [inspectedAsset]);

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6 lg:px-8">
      {/* Header */}
      <section className="rounded-2xl border border-white/[0.08] bg-[#1A1D23] p-6">
        <p className="font-mono text-xs font-medium uppercase tracking-wider text-[#4FD1C5]">
          Study Library &amp; Modality Roadmap
        </p>
        <h1 className="mt-2 max-w-3xl text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
          Imaging areas under research and long-term exploration.
        </h1>
        <p className="mt-3 max-w-3xl text-sm leading-relaxed text-slate-400 sm:text-base">
          The long-term platform vision spans X-ray, CT, MRI, and mammography, with ultrasound considered as a future exploratory area. Each modality is treated as an independent research and validation program—never a single universal model.
        </p>

        <div className="mt-6 flex flex-wrap gap-2">
          {MODALITIES.map((m) => (
            <a
              key={m.id}
              href={`#${m.id}`}
              className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-[#22262E] px-3.5 py-1.5 text-xs font-semibold text-slate-200 transition-colors hover:border-[#269A91] hover:text-[#4FD1C5]"
            >
              <span>{m.name}</span>
              <span className="font-mono text-[10px] font-normal text-slate-400">
                •{' '}
                {m.status === 'Initial Prototype Target'
                  ? 'Prototype Target'
                  : m.status === 'Future Exploration'
                  ? 'Future'
                  : 'Proposed'}
              </span>
            </a>
          ))}
        </div>
      </section>

      {/* Modality Sections */}
      <div className="space-y-6">
        {MODALITIES.map((modality) => (
          <article
            key={modality.id}
            id={modality.id}
            className="scroll-mt-24 rounded-2xl border border-white/[0.08] bg-[#1A1D23] p-6"
          >
            <div className="grid gap-8 lg:grid-cols-12 lg:items-start">
              <div className="min-w-0 space-y-4 lg:col-span-5">
                <ModalityScanFrame
                  asset={modality.primaryImage}
                  onInspect={setInspectedAsset}
                />
                {modality.secondaryImage && (
                  <ModalityScanFrame
                    asset={modality.secondaryImage}
                    onInspect={setInspectedAsset}
                  />
                )}
              </div>

              <div className="min-w-0 lg:col-span-7">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.07] pb-4">
                  <div>
                    <p className="font-mono text-xs text-slate-400">{modality.fullName}</p>
                    <h2 className="mt-1 text-2xl font-bold text-white">{modality.name}</h2>
                  </div>
                  <StatusBadge status={modality.status} />
                </div>

                <p className="mt-4 text-sm leading-relaxed text-slate-300 sm:text-base">
                  <strong className="font-semibold text-white">Clinical Context: </strong>
                  {modality.clinicalUse}
                </p>

                <div className="mt-5 grid gap-4 sm:grid-cols-2">
                  <div className="rounded-xl border border-white/[0.07] bg-[#14171C] p-4">
                    <h3 className="font-mono text-xs font-semibold uppercase tracking-wider text-[#4FD1C5]">
                      Potential / Proposed AI Tasks
                    </h3>
                    <ul className="mt-3 space-y-2 text-sm text-slate-300">
                      {modality.potentialTasks.map((task) => (
                        <li key={task} className="flex items-start gap-2">
                          <span
                            className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#2EAD6B]"
                            aria-hidden="true"
                          />
                          <span>{task}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="rounded-xl border border-white/[0.07] bg-[#14171C] p-4">
                    <h3 className="font-mono text-xs font-semibold uppercase tracking-wider text-white">
                      Validation Requirements
                    </h3>
                    <p className="mt-3 text-sm leading-relaxed text-slate-300">
                      {modality.validationRequirements}
                    </p>
                  </div>
                </div>

                <div className="mt-4 rounded-xl border border-white/[0.07] bg-[#14171C] px-4 py-3 text-xs leading-relaxed text-slate-400">
                  <strong className="font-semibold text-slate-200">Current Status Note: </strong>
                  {modality.scopeNote}
                </div>
              </div>
            </div>
          </article>
        ))}
      </div>

      <MedicalDisclaimerBanner />

      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/[0.08] bg-[#1A1D23] p-6">
        <div>
          <h2 className="text-base font-bold text-white">
            Interested in collaborating on modality-specific validation?
          </h2>
          <p className="mt-1 text-xs text-slate-400 sm:text-sm">
            We welcome input from clinical radiologists, medical physicists, and imaging research centers.
          </p>
        </div>
        <ButtonLink to="/contact" variant="primary">
          <span>Contact Research Team</span>
        </ButtonLink>
      </div>

      {/* Diagnostic Inspection Lightbox */}
      {inspectedAsset && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="modality-lightbox-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-xs"
          onClick={() => setInspectedAsset(null)}
        >
          <div
            className="w-full max-w-3xl overflow-hidden rounded-2xl border border-white/10 bg-[#1A1D23] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-white/[0.08] bg-[#14171C] px-5 py-3">
              <div>
                <p className="font-mono text-[11px] uppercase tracking-wider text-[#4FD1C5]">
                  {inspectedAsset.modalityName} • {inspectedAsset.viewLabel}
                </p>
                <h3 id="modality-lightbox-title" className="text-base font-bold text-white">
                  {inspectedAsset.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setInspectedAsset(null)}
                className="rounded-lg border border-white/10 bg-[#22262E] p-1.5 text-slate-200 hover:bg-white/10"
                aria-label="Close scan inspection dialog"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="flex max-h-[65vh] items-center justify-center bg-black p-4">
              <img
                src={inspectedAsset.src}
                alt={inspectedAsset.alt}
                className="max-h-[58vh] w-auto object-contain"
              />
            </div>

            <div className="border-t border-white/[0.08] bg-[#14171C] px-5 py-3.5 text-xs leading-relaxed text-slate-400">
              <p className="text-slate-200">{inspectedAsset.clinicalContext}</p>
              <p className="mt-1.5">
                <strong>Attribution:</strong> {inspectedAsset.attribution} — {inspectedAsset.licenseNote}.{' '}
                <a
                  href={inspectedAsset.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-medium text-[#4FD1C5] hover:underline"
                >
                  <span>View NIH Open-i entry ({inspectedAsset.sourceId})</span>
                  <ExternalLink className="h-3 w-3" aria-hidden="true" />
                </a>
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
