import { useRef, useState, type PointerEvent } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertOctagon,
  AlertTriangle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Maximize2,
  Move,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  SunMedium,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import type { DemoStudyRecord } from '../../types/studies';

interface MedicalImageViewerCardProps {
  studies: DemoStudyRecord[];
  activeStudy: DemoStudyRecord | null;
  onSelectStudy: (study: DemoStudyRecord) => void;
  onOpenFullscreen: (study: DemoStudyRecord) => void;
  onAnalyzeWithGemini: (study: DemoStudyRecord, question?: string) => void;
  analyzingStudyId: string | null;
  analysisError: string | null;
}

export function MedicalImageViewerCard({
  studies,
  activeStudy,
  onSelectStudy,
  onOpenFullscreen,
  onAnalyzeWithGemini,
  analyzingStudyId,
  analysisError,
}: MedicalImageViewerCardProps) {
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [panMode, setPanMode] = useState(false);
  const [brightness, setBrightness] = useState(100);
  const [contrast, setContrast] = useState(100);
  const [question, setQuestion] = useState('');
  const dragOrigin = useRef<{ x: number; y: number; panX: number; panY: number } | null>(null);

  if (!activeStudy) {
    return (
      <div className="rounded-2xl border border-white/[0.08] bg-[#1A1D23] p-6 text-sm text-slate-400">
        No studies match the selected modality filter.
      </div>
    );
  }

  const activeIndex = studies.findIndex((s) => s.study_id === activeStudy.study_id);

  function resetViewerAdjustments() {
    setZoom(1);
    setPan({ x: 0, y: 0 });
    setBrightness(100);
    setContrast(100);
    setPanMode(false);
  }

  function handleSelectIndex(nextIdx: number) {
    if (!studies.length) return;
    const wrapped = (nextIdx + studies.length) % studies.length;
    resetViewerAdjustments();
    onSelectStudy(studies[wrapped]);
  }

  function handlePointerDown(e: PointerEvent<HTMLDivElement>) {
    if (!panMode && zoom <= 1) return;
    dragOrigin.current = {
      x: e.clientX,
      y: e.clientY,
      panX: pan.x,
      panY: pan.y,
    };
    e.currentTarget.setPointerCapture(e.pointerId);
  }

  function handlePointerMove(e: PointerEvent<HTMLDivElement>) {
    if (!dragOrigin.current) return;
    const dx = e.clientX - dragOrigin.current.x;
    const dy = e.clientY - dragOrigin.current.y;
    setPan({
      x: Math.max(-220, Math.min(220, dragOrigin.current.panX + dx)),
      y: Math.max(-220, Math.min(220, dragOrigin.current.panY + dy)),
    });
  }

  function handlePointerUp(e: PointerEvent<HTMLDivElement>) {
    if (!dragOrigin.current) return;
    dragOrigin.current = null;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // Ignore if pointer capture already released
    }
  }

  const statusBadgeClass =
    activeStudy.review_status === 'Reviewed'
      ? 'border-[#2EAD6B]/30 bg-[#2EAD6B]/12 text-[#6EE7B7]'
      : activeStudy.review_status === 'Priority Review'
      ? 'border-[#C94A38]/35 bg-[#C94A38]/15 text-[#F08A7B]'
      : 'border-[#269A91]/35 bg-[#269A91]/15 text-[#4FD1C5]';

  const quality = activeStudy.uploaded_quality;
  const gemini = activeStudy.gemini_analysis;
  const isAnalyzing = analyzingStudyId === activeStudy.study_id;

  return (
    <section
      aria-label="Latest Scan Medical Image Viewer"
      className="flex flex-col overflow-hidden rounded-2xl border border-white/[0.08] bg-[#1A1D23]"
    >
      {/* Viewer Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.07] px-5 py-4">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#4FD1C5]">
              Latest Scan • {activeStudy.modality_label}
            </span>
            <span className="rounded border border-white/10 bg-[#22262E] px-2 py-0.5 font-mono text-[10px] text-slate-300">
              {activeStudy.study_id}
            </span>
            <span className="inline-flex items-center gap-1 rounded border border-[#2EAD6B]/30 bg-[#2EAD6B]/10 px-2 py-0.5 font-mono text-[10px] text-[#6EE7B7]">
              <ShieldCheck className="h-3 w-3" aria-hidden="true" />
              <span>Original Preserved</span>
            </span>
          </div>
          <h3 className="mt-1 truncate text-base font-bold text-white sm:text-lg">
            {activeStudy.title}
          </h3>
        </div>

        <span
          className={`inline-flex items-center rounded-full border px-3 py-1 font-mono text-[11px] font-semibold ${statusBadgeClass}`}
        >
          {activeStudy.review_status}
        </span>
      </div>

      {/* Main Dark Diagnostic Canvas + Left Thumbnails */}
      <div className="bg-[#0F1115] p-4 sm:p-5">
        {/* Toolbar */}
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1 rounded-full border border-white/10 bg-[#1A1D23] p-1">
            <button
              type="button"
              onClick={() => setZoom((z) => Math.min(2.5, Number((z + 0.25).toFixed(2))))}
              className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-white text-[#111317] transition-transform hover:scale-105"
              aria-label="Zoom in scan"
              title="Zoom In"
            >
              <ZoomIn className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => setZoom((z) => Math.max(1.0, Number((z - 0.25).toFixed(2))))}
              className="inline-flex h-8 w-8 items-center justify-center rounded-full text-slate-300 transition-colors hover:bg-white/10 hover:text-white"
              aria-label="Zoom out scan"
              title="Zoom Out"
            >
              <ZoomOut className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => setPanMode((p) => !p)}
              aria-pressed={panMode}
              className={`inline-flex h-8 items-center gap-1 rounded-full px-2.5 font-mono text-[11px] transition-colors ${
                panMode
                  ? 'bg-[#1E8C84] text-white'
                  : 'text-slate-300 hover:bg-white/10 hover:text-white'
              }`}
              title="Toggle drag-to-pan"
            >
              <Move className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Pan</span>
            </button>
            <button
              type="button"
              onClick={resetViewerAdjustments}
              className="inline-flex h-8 w-8 items-center justify-center rounded-full text-slate-300 transition-colors hover:bg-white/10 hover:text-white"
              aria-label="Reset zoom, pan, brightness, and contrast"
              title="Reset Viewer"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
            <span className="mx-1 h-4 w-px bg-white/10" aria-hidden="true" />
            <button
              type="button"
              onClick={() => handleSelectIndex(activeIndex - 1)}
              className="inline-flex h-8 w-8 items-center justify-center rounded-full text-slate-300 transition-colors hover:bg-white/10 hover:text-white"
              aria-label="Previous study"
              title="Previous Study"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => handleSelectIndex(activeIndex + 1)}
              className="inline-flex h-8 w-8 items-center justify-center rounded-full text-slate-300 transition-colors hover:bg-white/10 hover:text-white"
              aria-label="Next study"
              title="Next Study"
            >
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => onOpenFullscreen(activeStudy)}
              className="inline-flex h-8 w-8 items-center justify-center rounded-full text-slate-300 transition-colors hover:bg-white/10 hover:text-white"
              aria-label="Open fullscreen viewer"
              title="Fullscreen"
            >
              <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>

          <span className="font-mono text-[11px] text-slate-400">
            {zoom.toFixed(2)}× • {activeIndex + 1}/{studies.length}
          </span>
        </div>

        {/* Left Thumbnails + Diagnostic Canvas */}
        <div className="grid gap-3 sm:grid-cols-[72px_1fr]">
          <div
            className="flex gap-2 overflow-x-auto pb-1 sm:flex-col sm:overflow-x-visible sm:pb-0"
            aria-label="Study thumbnails"
          >
            {studies.slice(0, 6).map((item) => {
              const selected = item.study_id === activeStudy.study_id;
              return (
                <button
                  key={item.study_id}
                  type="button"
                  onClick={() => {
                    resetViewerAdjustments();
                    onSelectStudy(item);
                  }}
                  className={`relative h-14 w-14 shrink-0 overflow-hidden rounded-xl border bg-black transition-all sm:h-16 sm:w-full ${
                    selected
                      ? 'border-[#4FD1C5] ring-2 ring-[#269A91]/40'
                      : 'border-white/10 opacity-65 hover:opacity-100'
                  }`}
                  aria-label={`Select ${item.title}`}
                  aria-pressed={selected}
                >
                  <img
                    src={item.image_path}
                    alt={item.title}
                    className="h-full w-full object-cover"
                  />
                  <span className="absolute inset-x-0 bottom-0 bg-black/80 py-0.5 font-mono text-[9px] text-slate-200">
                    {item.modality_label}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Interactive Pan & Zoom Viewport (Zero fake bounding boxes) */}
          <div
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            className={`relative flex h-72 items-center justify-center overflow-hidden rounded-xl border border-white/10 bg-black p-2 sm:h-84 ${
              panMode || zoom > 1 ? 'cursor-grab active:cursor-grabbing' : ''
            }`}
          >
            <img
              src={activeStudy.image_path}
              alt={activeStudy.title}
              draggable={false}
              className="max-h-full max-w-full rounded-xs object-contain select-none transition-transform duration-100"
              style={{
                transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
                filter: `brightness(${brightness}%) contrast(${contrast}%)`,
              }}
            />
          </div>
        </div>

        {/* Display Brightness & Contrast Adjustments (CSS preview only — never mutates original) */}
        <div className="mt-3 grid gap-3 rounded-xl border border-white/[0.07] bg-[#181B21] px-4 py-3 sm:grid-cols-2">
          <div>
            <div className="flex items-center justify-between font-mono text-[11px] text-slate-300">
              <span className="inline-flex items-center gap-1.5">
                <SunMedium className="h-3.5 w-3.5 text-[#4FD1C5]" aria-hidden="true" />
                Display Brightness
              </span>
              <span>{brightness}%</span>
            </div>
            <input
              type="range"
              min={60}
              max={150}
              step={5}
              value={brightness}
              onChange={(e) => setBrightness(Number(e.target.value))}
              aria-label="Viewer display brightness"
              className="mt-1.5 w-full accent-[#269A91]"
            />
          </div>

          <div>
            <div className="flex items-center justify-between font-mono text-[11px] text-slate-300">
              <span>Display Contrast</span>
              <span>{contrast}%</span>
            </div>
            <input
              type="range"
              min={60}
              max={160}
              step={5}
              value={contrast}
              onChange={(e) => setContrast(Number(e.target.value))}
              aria-label="Viewer display contrast"
              className="mt-1.5 w-full accent-[#269A91]"
            />
          </div>
        </div>
      </div>

      {/* Gemini Vision AI Analysis Action & Output */}
      <div className="space-y-3 border-t border-white/[0.07] bg-[#181B21] p-4 sm:p-5">
        <div className="rounded-xl border border-[#269A91]/30 bg-[#14171C] p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-[#4FD1C5]" aria-hidden="true" />
              <h4 className="text-sm font-bold text-white">
                Gemini Vision AI Image Observation
              </h4>
            </div>
            <button
              type="button"
              disabled={isAnalyzing}
              onClick={() => onAnalyzeWithGemini(activeStudy, question)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#1E8C84] px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#269A91] disabled:opacity-50"
            >
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{isAnalyzing ? 'Analyzing Scan...' : 'Analyze with Gemini AI'}</span>
            </button>
          </div>

          <div className="mt-3 flex flex-col gap-2 sm:flex-row">
            <input
              type="text"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="Optional question (e.g., What bones are shown? Is any alignment issue visible?)"
              aria-label="Optional question for Gemini Vision analysis"
              className="flex-1 rounded-lg border border-white/10 bg-[#1C2027] px-3 py-1.5 text-xs text-slate-100 placeholder:text-slate-500 focus:border-[#269A91] focus:outline-none"
            />
          </div>

          {analysisError && (
            <div
              role="alert"
              className="mt-3 flex items-start gap-2 rounded-lg border border-[#C94A38]/40 bg-[#C94A38]/12 p-3 text-xs text-[#F08A7B]"
            >
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{analysisError}</span>
            </div>
          )}

          {gemini ? (
            <div className="mt-4 space-y-3 border-t border-white/[0.07] pt-3.5 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-[11px] font-semibold text-[#4FD1C5]">
                  {gemini.modality_and_region}
                </span>
                <span className="rounded-full border border-[#2EAD6B]/30 bg-[#2EAD6B]/10 px-2.5 py-0.5 font-mono text-[10px] text-[#6EE7B7]">
                  {gemini.model}
                </span>
              </div>

              <div className="grid gap-2.5 sm:grid-cols-2">
                <div className="rounded-lg border border-white/[0.07] bg-[#1C2027] p-3">
                  <p className="font-mono text-[10px] uppercase text-[#4FD1C5]">
                    What Is Shown in the Image
                  </p>
                  <p className="mt-1 leading-relaxed text-slate-200">{gemini.what_is_shown}</p>
                </div>

                <div className="rounded-lg border border-white/[0.07] bg-[#1C2027] p-3">
                  <p className="font-mono text-[10px] uppercase text-[#4FD1C5]">
                    Key Visual Observations
                  </p>
                  <p className="mt-1 leading-relaxed text-slate-200">{gemini.key_observations}</p>
                </div>
              </div>

              <div className="rounded-lg border border-white/[0.07] bg-[#1C2027] p-3">
                <p className="font-mono text-[10px] uppercase text-[#6EE7B7]">
                  What It Means &amp; Next Steps
                </p>
                <p className="mt-1 leading-relaxed text-slate-200">{gemini.what_it_means}</p>
                <p className="mt-2 border-t border-white/[0.06] pt-2 text-slate-300">
                  <strong className="text-white">Next Steps:</strong> {gemini.recommended_next_steps}
                </p>
              </div>

              <p className="rounded-lg border border-amber-400/25 bg-amber-500/10 px-3 py-2 text-[11px] leading-relaxed text-amber-200">
                {gemini.disclaimer}
              </p>
            </div>
          ) : (
            <p className="mt-2.5 text-[11px] leading-relaxed text-slate-400">
              Click <strong className="text-slate-200">Analyze with Gemini AI</strong> to inspect the active image and generate a preliminary description of visible structures, notable areas, and plain-language meaning (for research/educational support only — not a confirmed diagnosis).
            </p>
          )}
        </div>

        {/* Deterministic Quality Pre-Screen Summary (when uploaded) */}
        {quality ? (
          <div
            className={`rounded-xl border p-3.5 text-xs ${
              quality.suitability === 'unsuitable_for_analysis'
                ? 'border-[#C94A38]/40 bg-[#C94A38]/12 text-[#F08A7B]'
                : quality.suitability === 'borderline_review_recommended'
                ? 'border-amber-400/35 bg-amber-500/10 text-amber-200'
                : 'border-[#2EAD6B]/35 bg-[#2EAD6B]/10 text-[#6EE7B7]'
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 font-semibold">
                {quality.suitability === 'unsuitable_for_analysis' ? (
                  <AlertOctagon className="h-4 w-4" aria-hidden="true" />
                ) : quality.suitability === 'borderline_review_recommended' ? (
                  <AlertTriangle className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                )}
                <span>Quality Assessment: {quality.suitability_label}</span>
              </div>
              <Link
                to="/image-quality"
                className="font-mono text-[11px] font-semibold text-[#4FD1C5] hover:underline"
              >
                Open CLAHE &amp; Quality Lab →
              </Link>
            </div>
            <p className="mt-1 leading-relaxed text-slate-300">{quality.suitability_summary}</p>
            <div className="mt-2 flex flex-wrap gap-3 font-mono text-[11px] text-slate-300">
              <span>
                {quality.metrics.width}×{quality.metrics.height}px
              </span>
              <span>Blur: {quality.metrics.blur_laplacian_variance}</span>
              <span>Noise σ: {quality.metrics.noise_sigma_estimate}</span>
              <span>RMS Contrast: {quality.metrics.rms_contrast}</span>
            </div>
          </div>
        ) : (
          <div className="rounded-xl border border-white/[0.07] bg-[#14171C] p-3.5 text-xs leading-relaxed text-slate-400">
            <p className="font-semibold text-slate-200">
              Reference Image Attribution
            </p>
            <p className="mt-1">{activeStudy.reference_note}</p>
            <p className="mt-1.5 text-[11px]">
              <strong>Source:</strong> {activeStudy.attribution}{' '}
              {activeStudy.source_url && (
                <a
                  href={activeStudy.source_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-0.5 font-medium text-[#4FD1C5] hover:underline"
                >
                  <span>({activeStudy.source_id})</span>
                  <ExternalLink className="h-2.5 w-2.5" aria-hidden="true" />
                </a>
              )}
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
