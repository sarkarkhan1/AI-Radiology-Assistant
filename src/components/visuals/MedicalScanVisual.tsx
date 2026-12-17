import { ExternalLink, Maximize2 } from 'lucide-react';
import type { ModalityImageAsset } from '../../types/radiology';

interface ModalityScanFrameProps {
  asset: ModalityImageAsset;
  onInspect?: (asset: ModalityImageAsset) => void;
}

export function ModalityScanFrame({ asset, onInspect }: ModalityScanFrameProps) {
  return (
    <figure className="min-w-0 overflow-hidden rounded-2xl border border-white/[0.08] bg-[#1A1D23]">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.07] bg-[#14171C] px-3.5 py-2.5">
        <div className="min-w-0 flex-1">
          <p className="truncate font-mono text-[10px] font-semibold uppercase tracking-wider text-[#4FD1C5]">
            {asset.modalityName} • {asset.viewLabel}
          </p>
        </div>
        {onInspect && (
          <button
            type="button"
            onClick={() => onInspect(asset)}
            className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-white/10 bg-[#22262E] px-2.5 py-1 font-mono text-[10px] font-medium text-slate-200 transition-colors hover:border-[#269A91] hover:text-[#4FD1C5]"
            aria-label={`Inspect ${asset.title} in larger view`}
          >
            <Maximize2 className="h-3 w-3" aria-hidden="true" />
            <span>Inspect</span>
          </button>
        )}
      </div>

      <div className="flex h-56 items-center justify-center bg-black p-2">
        <img
          src={asset.src}
          alt={asset.alt}
          loading="lazy"
          className="max-h-full max-w-full object-contain"
        />
      </div>

      <figcaption className="border-t border-white/[0.07] bg-[#14171C] px-3.5 py-2.5 text-[11px] leading-relaxed text-slate-400">
        <p className="font-semibold text-white">{asset.title}</p>
        <p className="mt-0.5">
          Attribution: {asset.attribution} (
          <a
            href={asset.sourceUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-0.5 text-[#4FD1C5] hover:underline"
          >
            <span>{asset.sourceId}</span>
            <ExternalLink className="h-2.5 w-2.5" aria-hidden="true" />
          </a>
          )
        </p>
      </figcaption>
    </figure>
  );
}
