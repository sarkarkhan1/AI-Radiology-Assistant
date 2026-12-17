import { useEffect, useState } from 'react';
import { ExternalLink, Maximize2, X } from 'lucide-react';
import { GALLERY_IMAGES } from '../../data/platformData';
import type { ModalityId, ModalityImageAsset } from '../../types/radiology';

const FILTER_OPTIONS: { id: 'all' | ModalityId; label: string }[] = [
  { id: 'all', label: 'All Modalities' },
  { id: 'xray', label: 'X-ray' },
  { id: 'ct', label: 'CT' },
  { id: 'mri', label: 'MRI' },
  { id: 'mammography', label: 'Mammography' },
  { id: 'ultrasound', label: 'Ultrasound' },
];

export function MedicalImagingGallery() {
  const [selectedFilter, setSelectedFilter] = useState<'all' | ModalityId>('all');
  const [activeAsset, setActiveAsset] = useState<ModalityImageAsset | null>(null);

  const visibleImages =
    selectedFilter === 'all'
      ? GALLERY_IMAGES
      : GALLERY_IMAGES.filter((img) => img.modalityId === selectedFilter);

  useEffect(() => {
    if (!activeAsset) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') setActiveAsset(null);
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeAsset]);

  return (
    <div>
      <div
        className="flex flex-wrap items-center gap-2"
        role="tablist"
        aria-label="Filter medical imaging reference gallery by modality"
      >
        {FILTER_OPTIONS.map((opt) => {
          const active = selectedFilter === opt.id;
          return (
            <button
              key={opt.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setSelectedFilter(opt.id)}
              className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                active
                  ? 'border-white bg-white text-[#111317]'
                  : 'border-white/10 bg-[#22262E] text-slate-300 hover:border-[#269A91] hover:text-white'
              }`}
            >
              {opt.label}
            </button>
          );
        })}
      </div>

      <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {visibleImages.map((asset) => (
          <figure
            key={asset.id}
            className="flex flex-col overflow-hidden rounded-2xl border border-white/[0.08] bg-[#1A1D23]"
          >
            <div className="flex items-center justify-between border-b border-white/[0.07] bg-[#14171C] px-4 py-2">
              <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#4FD1C5]">
                {asset.modalityName}
              </span>
              <button
                type="button"
                onClick={() => setActiveAsset(asset)}
                className="inline-flex items-center gap-1 rounded border border-white/10 bg-[#22262E] px-2 py-0.5 font-mono text-[10px] font-medium text-slate-200 hover:border-[#269A91]"
                aria-label={`Enlarge ${asset.title}`}
              >
                <Maximize2 className="h-3 w-3" aria-hidden="true" />
                <span>Inspect</span>
              </button>
            </div>

            <div className="flex h-56 items-center justify-center bg-black p-2">
              <img
                src={asset.src}
                alt={asset.alt}
                loading="lazy"
                className="max-h-full max-w-full object-contain"
              />
            </div>

            <figcaption className="flex flex-1 flex-col justify-between border-t border-white/[0.07] p-4">
              <div>
                <h3 className="text-sm font-bold text-white">{asset.title}</h3>
                <p className="mt-1 text-xs leading-relaxed text-slate-400">
                  {asset.clinicalContext}
                </p>
              </div>
              <div className="mt-3 border-t border-white/[0.07] pt-2.5 text-[11px] text-slate-400">
                <p>
                  <strong className="font-medium text-slate-200">Attribution:</strong>{' '}
                  {asset.attribution}
                </p>
                <a
                  href={asset.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-1 inline-flex items-center gap-1 font-mono text-[10px] text-[#4FD1C5] hover:underline"
                >
                  <span>Source: {asset.sourceId} (NIH Open-i)</span>
                  <ExternalLink className="h-2.5 w-2.5" aria-hidden="true" />
                </a>
              </div>
            </figcaption>
          </figure>
        ))}
      </div>

      {activeAsset && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="lightbox-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-xs"
          onClick={() => setActiveAsset(null)}
        >
          <div
            className="w-full max-w-3xl overflow-hidden rounded-2xl border border-white/10 bg-[#1A1D23] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-white/[0.08] bg-[#14171C] px-5 py-3">
              <div>
                <p className="font-mono text-[11px] uppercase tracking-wider text-[#4FD1C5]">
                  {activeAsset.modalityName} • {activeAsset.viewLabel}
                </p>
                <h3 id="lightbox-title" className="text-base font-bold text-white">
                  {activeAsset.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveAsset(null)}
                className="rounded-lg border border-white/10 bg-[#22262E] p-1.5 text-slate-200 hover:bg-white/10"
                aria-label="Close image inspection dialog"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="flex max-h-[65vh] items-center justify-center bg-black p-4">
              <img
                src={activeAsset.src}
                alt={activeAsset.alt}
                className="max-h-[58vh] w-auto object-contain"
              />
            </div>

            <div className="border-t border-white/[0.08] bg-[#14171C] px-5 py-3.5 text-xs leading-relaxed text-slate-400">
              <p className="text-slate-200">{activeAsset.clinicalContext}</p>
              <p className="mt-1.5">
                <strong>Attribution:</strong> {activeAsset.attribution} — {activeAsset.licenseNote}.{' '}
                <a
                  href={activeAsset.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-medium text-[#4FD1C5] hover:underline"
                >
                  <span>View NIH Open-i entry ({activeAsset.sourceId})</span>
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
