import { useEffect, useState, type ChangeEvent } from 'react';
import {
  AlertOctagon,
  AlertTriangle,
  CheckCircle2,
  Download,
  FileCheck,
  Image as ImageIcon,
  Layers,
  Lock,
  RefreshCw,
  ShieldAlert,
  SlidersHorizontal,
  Sparkles,
  Upload,
} from 'lucide-react';
import { RADIOLOGY_IMAGES } from '../data/platformData';
import type { ModalityId } from '../types/radiology';
import type {
  DenoiseLevel,
  EnhancementOptions,
  QualityAssessmentResult,
} from '../types/imageQuality';
import {
  buildUnsuitableDegradedSampleFile,
  IMPLEMENTATION_STATUS_MATRIX,
} from '../services/imageQualityEngine';
import { assessAndEnhanceMedicalImage } from '../services/qualityApi';
import {
  analyzeScanWithGemini,
  type GeminiAnalysisResponse,
} from '../services/analyzeApi';
import { SectionHeader } from '../components/ui/SectionHeader';
import { StatusBadge } from '../components/ui/StatusBadge';
import { MedicalDisclaimerBanner } from '../components/ui/MedicalDisclaimerBanner';

const MODALITY_OPTIONS: { id: ModalityId; label: string; note: string }[] = [
  { id: 'xray', label: 'X-ray', note: 'Min guidance: 480px • Skeletal & thoracic projections' },
  { id: 'ct', label: 'CT', note: 'Min guidance: 256px • Axial slice preview (windowed raster)' },
  { id: 'mri', label: 'MRI', note: 'Min guidance: 256px • T1/T2/FLAIR soft-tissue preview' },
  { id: 'mammography', label: 'Mammography', note: 'Min guidance: 512px • High-detail screening projection' },
  { id: 'ultrasound', label: 'Ultrasound', note: 'Min guidance: 300px • Future sonography workflow' },
];

const REFERENCE_PRESETS: { label: string; modality: ModalityId; url: string; filename: string }[] = [
  { label: 'Wrist X-ray', modality: 'xray', url: RADIOLOGY_IMAGES.wristXray.src, filename: 'wrist-xray-MPX2663.png' },
  { label: 'Chest X-ray', modality: 'xray', url: RADIOLOGY_IMAGES.chestXray.src, filename: 'chest-xray-MPX1271.png' },
  { label: 'Thorax CT', modality: 'ct', url: RADIOLOGY_IMAGES.thoraxCt.src, filename: 'thorax-ct-MPX1957.png' },
  { label: 'Brain MRI', modality: 'mri', url: RADIOLOGY_IMAGES.brainMri.src, filename: 'brain-mri-MPX1595.png' },
  { label: 'Mammography', modality: 'mammography', url: RADIOLOGY_IMAGES.mammogramMlo.src, filename: 'mammogram-MPX2172.png' },
  { label: 'Ultrasound', modality: 'ultrasound', url: RADIOLOGY_IMAGES.ultrasoundNeck.src, filename: 'ultrasound-MPX2044.png' },
];

const DEFAULT_OPTIONS: EnhancementOptions = {
  denoise_level: 'light',
  apply_clahe: true,
  clahe_clip_limit: 2.0,
  brightness_offset: 0,
  target_max_dimension: null,
};

export function ImageQualityPage() {
  const [modality, setModality] = useState<ModalityId>('xray');
  const [options, setOptions] = useState<EnhancementOptions>(DEFAULT_OPTIONS);
  const [activeFile, setActiveFile] = useState<File | null>(null);
  const [result, setResult] = useState<QualityAssessmentResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [geminiLoading, setGeminiLoading] = useState(false);
  const [geminiResult, setGeminiResult] = useState<GeminiAnalysisResponse | null>(null);
  const [geminiError, setGeminiError] = useState<string | null>(null);

  async function processFile(
    file: File,
    targetModality: ModalityId,
    targetOptions: EnhancementOptions,
  ) {
    setLoading(true);
    setErrorMsg(null);
    try {
      const res = await assessAndEnhanceMedicalImage(file, targetModality, targetOptions);
      setResult(res);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to assess uploaded image.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let cancelled = false;
    async function loadInitial() {
      try {
        const resp = await fetch(RADIOLOGY_IMAGES.wristXray.src);
        const blob = await resp.blob();
        if (cancelled) return;
        const file = new File([blob], 'wrist-xray-MPX2663.png', { type: 'image/png' });
        setActiveFile(file);
        await processFile(file, 'xray', DEFAULT_OPTIONS);
      } catch {
        // Ignore initial preload failure
      }
    }
    loadInitial();
    return () => {
      cancelled = true;
    };
  }, []);

  async function handleFileUpload(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setActiveFile(file);
    setGeminiResult(null);
    setGeminiError(null);
    await processFile(file, modality, options);
  }

  async function handlePresetLoad(preset: (typeof REFERENCE_PRESETS)[number]) {
    setLoading(true);
    setErrorMsg(null);
    setGeminiResult(null);
    setGeminiError(null);
    try {
      const resp = await fetch(preset.url);
      const blob = await resp.blob();
      const file = new File([blob], preset.filename, { type: 'image/png' });
      setModality(preset.modality);
      setActiveFile(file);
      await processFile(file, preset.modality, options);
    } catch {
      setErrorMsg('Failed to load reference image.');
      setLoading(false);
    }
  }

  async function handleDegradedTestSample() {
    setLoading(true);
    setErrorMsg(null);
    setGeminiResult(null);
    setGeminiError(null);
    try {
      const degradedFile = await buildUnsuitableDegradedSampleFile(RADIOLOGY_IMAGES.wristXray.src);
      setActiveFile(degradedFile);
      await processFile(degradedFile, modality, options);
    } catch {
      setErrorMsg('Could not generate degraded test sample.');
      setLoading(false);
    }
  }

  async function handleReprocess(nextModality = modality, nextOptions = options) {
    if (!activeFile) return;
    await processFile(activeFile, nextModality, nextOptions);
  }

  async function handleRunGemini() {
    if (!activeFile) return;
    setGeminiLoading(true);
    setGeminiError(null);
    try {
      const res = await analyzeScanWithGemini({
        file: activeFile,
        modality,
      });
      setGeminiResult(res);
    } catch (err) {
      setGeminiError(
        err instanceof Error ? err.message : 'Unable to analyze scan with Gemini AI.',
      );
    } finally {
      setGeminiLoading(false);
    }
  }

  const activeModalityMeta = MODALITY_OPTIONS.find((m) => m.id === modality)!;

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6 lg:px-8">
      {/* Header */}
      <section className="rounded-2xl border border-white/[0.08] bg-[#1A1D23] p-6">
        <div className="flex flex-wrap items-center gap-3">
          <StatusBadge status="Planned Architecture" />
          <span className="rounded-full border border-white/10 bg-[#14171C] px-3 py-0.5 font-mono text-[11px] text-slate-300">
            Deterministic Quality Screening + Non-Generative CLAHE
          </span>
        </div>
        <h1 className="mt-4 max-w-3xl text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
          Medical Image Upload, Quality Assessment &amp; Enhancement
        </h1>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-slate-400 sm:text-base">
          Assess uploaded scans for resolution, blur, noise, and contrast; generate safe deterministic CLAHE/denoising previews without overwriting originals; and run optional Gemini Vision image observation.
        </p>

        <div className="mt-5 grid gap-3 md:grid-cols-3">
          <div className="flex items-start gap-2.5 rounded-xl border border-white/[0.07] bg-[#14171C] p-3.5 text-xs text-slate-400">
            <Lock className="mt-0.5 h-4 w-4 shrink-0 text-[#4FD1C5]" aria-hidden="true" />
            <div>
              <p className="font-semibold text-white">Original Preserved</p>
              <p className="mt-0.5">Source pixels and SHA-256 checksum remain read-only.</p>
            </div>
          </div>
          <div className="flex items-start gap-2.5 rounded-xl border border-white/[0.07] bg-[#14171C] p-3.5 text-xs text-slate-400">
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-[#2EAD6B]" aria-hidden="true" />
            <div>
              <p className="font-semibold text-white">Zero Generative Super-Resolution</p>
              <p className="mt-0.5">No synthetic structure hallucination anywhere in the pipeline.</p>
            </div>
          </div>
          <div className="flex items-start gap-2.5 rounded-xl border border-white/[0.07] bg-[#14171C] p-3.5 text-xs text-slate-400">
            <Layers className="mt-0.5 h-4 w-4 shrink-0 text-[#4FD1C5]" aria-hidden="true" />
            <div>
              <p className="font-semibold text-white">Heuristic Screening Only</p>
              <p className="mt-0.5">Engineering quality checks—not clinically validated diagnosis.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Controls Row */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left: Input & Presets */}
        <div className="space-y-5 rounded-2xl border border-white/[0.08] bg-[#1A1D23] p-5 lg:col-span-5">
          <div>
            <p className="font-mono text-xs font-semibold uppercase tracking-wider text-[#4FD1C5]">
              1. Target Workflow &amp; Image Input
            </p>
            <div className="mt-3 flex flex-wrap gap-1.5" role="group" aria-label="Select imaging modality">
              {MODALITY_OPTIONS.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => {
                    setModality(m.id);
                    handleReprocess(m.id, options);
                  }}
                  className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                    modality === m.id
                      ? 'border-white bg-white text-[#111317]'
                      : 'border-white/10 bg-[#22262E] text-slate-300 hover:border-[#269A91] hover:text-white'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
            <p className="mt-2 font-mono text-[11px] text-slate-400">{activeModalityMeta.note}</p>
          </div>

          <div className="border-t border-white/[0.07] pt-4">
            <label
              htmlFor="medical-image-upload"
              className="flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-white/15 bg-[#14171C] px-4 py-5 text-center transition-colors hover:border-[#269A91]"
            >
              <Upload className="h-5 w-5 text-[#4FD1C5]" aria-hidden="true" />
              <span className="mt-2 text-sm font-semibold text-white">
                Upload De-Identified Scan (PNG, JPEG, WebP)
              </span>
              <span className="mt-1 text-xs text-slate-400">
                Do not upload patient-identifiable data (.dcm triggers DICOM placeholder)
              </span>
              <input
                id="medical-image-upload"
                type="file"
                accept="image/png,image/jpeg,image/webp,.dcm"
                onChange={handleFileUpload}
                className="sr-only"
              />
            </label>
          </div>

          <div className="border-t border-white/[0.07] pt-4">
            <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Or Load Reference Scan (NIH MedPix)
            </p>
            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {REFERENCE_PRESETS.map((preset) => (
                <button
                  key={preset.filename}
                  type="button"
                  onClick={() => handlePresetLoad(preset)}
                  className="rounded-lg border border-white/10 bg-[#22262E] px-2.5 py-1 text-xs font-medium text-slate-200 hover:border-[#269A91] hover:text-white"
                >
                  {preset.label}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={handleDegradedTestSample}
              className="mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-amber-400/30 bg-amber-500/10 px-3 py-2 text-xs font-semibold text-amber-200 transition-colors hover:bg-amber-500/20"
            >
              <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Load Low-Res / Blurred Test Sample (Verify Warning Gate)</span>
            </button>
          </div>
        </div>

        {/* Right: Enhancement Controls */}
        <div className="flex flex-col justify-between rounded-2xl border border-white/[0.08] bg-[#1A1D23] p-5 lg:col-span-7">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <SlidersHorizontal className="h-4 w-4 text-[#4FD1C5]" aria-hidden="true" />
                <p className="font-mono text-xs font-semibold uppercase tracking-wider text-[#4FD1C5]">
                  2. Deterministic Enhancement Controls (Preview Copy Only)
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setOptions(DEFAULT_OPTIONS);
                  handleReprocess(modality, DEFAULT_OPTIONS);
                }}
                className="font-mono text-xs text-[#4FD1C5] hover:underline"
              >
                Reset Defaults
              </button>
            </div>

            <div className="mt-5 grid gap-5 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-white">
                  Spatial Denoising (Gaussian)
                </label>
                <div className="mt-2 grid grid-cols-3 gap-1.5">
                  {(['off', 'light', 'moderate'] as DenoiseLevel[]).map((lvl) => (
                    <button
                      key={lvl}
                      type="button"
                      onClick={() => {
                        const next = { ...options, denoise_level: lvl };
                        setOptions(next);
                        handleReprocess(modality, next);
                      }}
                      className={`rounded-lg border px-2.5 py-1.5 font-mono text-xs capitalize transition-colors ${
                        options.denoise_level === lvl
                          ? 'border-[#269A91] bg-[#1E8C84] text-white'
                          : 'border-white/10 bg-[#22262E] text-slate-300 hover:text-white'
                      }`}
                    >
                      {lvl}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label htmlFor="resize-select" className="block text-xs font-semibold text-white">
                  Non-Destructive Preview Resize
                </label>
                <select
                  id="resize-select"
                  value={options.target_max_dimension ?? ''}
                  onChange={(e) => {
                    const val = e.target.value ? Number(e.target.value) : null;
                    const next = { ...options, target_max_dimension: val };
                    setOptions(next);
                    handleReprocess(modality, next);
                  }}
                  className="mt-2 w-full rounded-lg border border-white/10 bg-[#14171C] px-3 py-1.5 text-xs text-slate-200 focus:border-[#269A91] focus:outline-none"
                >
                  <option value="">Keep Native Dimensions</option>
                  <option value="1024">Fit within 1024px max side</option>
                  <option value="768">Fit within 768px max side</option>
                  <option value="512">Fit within 512px max side</option>
                </select>
              </div>

              <div className="rounded-xl border border-white/[0.07] bg-[#14171C] p-3.5">
                <div className="flex items-center justify-between">
                  <label htmlFor="clahe-toggle" className="text-xs font-semibold text-white">
                    CLAHE Contrast Enhancement
                  </label>
                  <input
                    id="clahe-toggle"
                    type="checkbox"
                    checked={options.apply_clahe}
                    onChange={(e) => {
                      const next = { ...options, apply_clahe: e.target.checked };
                      setOptions(next);
                      handleReprocess(modality, next);
                    }}
                    className="h-4 w-4 accent-[#269A91]"
                  />
                </div>
                <div className="mt-3">
                  <div className="flex justify-between font-mono text-[11px] text-slate-400">
                    <span>Clip Limit</span>
                    <span>{options.clahe_clip_limit.toFixed(1)}</span>
                  </div>
                  <input
                    type="range"
                    min={1.2}
                    max={3.5}
                    step={0.1}
                    disabled={!options.apply_clahe}
                    value={options.clahe_clip_limit}
                    onChange={(e) =>
                      setOptions({ ...options, clahe_clip_limit: Number(e.target.value) })
                    }
                    aria-label="CLAHE clip limit"
                    className="mt-1.5 w-full accent-[#269A91]"
                  />
                </div>
              </div>

              <div className="rounded-xl border border-white/[0.07] bg-[#14171C] p-3.5">
                <div className="flex items-center justify-between">
                  <label htmlFor="brightness-range" className="text-xs font-semibold text-white">
                    Brightness Offset
                  </label>
                  <span className="font-mono text-xs text-slate-300">
                    {options.brightness_offset > 0
                      ? `+${options.brightness_offset}`
                      : options.brightness_offset}
                  </span>
                </div>
                <input
                  id="brightness-range"
                  type="range"
                  min={-30}
                  max={30}
                  step={5}
                  value={options.brightness_offset}
                  onChange={(e) =>
                    setOptions({ ...options, brightness_offset: Number(e.target.value) })
                  }
                  className="mt-4 w-full accent-[#269A91]"
                />
                <div className="mt-1 flex justify-between font-mono text-[10px] text-slate-500">
                  <span>-30</span>
                  <span>0</span>
                  <span>+30</span>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.07] pt-4">
            <p className="font-mono text-[11px] text-slate-400">
              {result ? `Engine: ${result.engine}` : 'Ready for deterministic assessment'}
            </p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                disabled={!activeFile || geminiLoading}
                onClick={handleRunGemini}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#269A91]/40 bg-[#269A91]/15 px-3.5 py-2 text-xs font-semibold text-[#4FD1C5] transition-colors hover:bg-[#269A91]/25 disabled:opacity-50"
              >
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{geminiLoading ? 'Analyzing...' : 'Analyze with Gemini AI'}</span>
              </button>
              <button
                type="button"
                disabled={!activeFile || loading}
                onClick={() => handleReprocess(modality, options)}
                className="inline-flex items-center gap-2 rounded-lg bg-[#1E8C84] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#269A91] disabled:opacity-50"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} aria-hidden="true" />
                <span>{loading ? 'Processing...' : 'Apply & Re-Assess'}</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Notices & Gemini Output */}
      {errorMsg && (
        <div role="alert" className="flex items-start gap-3 rounded-xl border border-amber-400/35 bg-amber-500/10 p-4 text-sm text-amber-200">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
          <div>
            <p className="font-bold">Notice</p>
            <p className="mt-0.5">{errorMsg}</p>
          </div>
        </div>
      )}

      {geminiError && (
        <div role="alert" className="flex items-start gap-3 rounded-xl border border-[#C94A38]/40 bg-[#C94A38]/12 p-4 text-sm text-[#F08A7B]">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
          <span>{geminiError}</span>
        </div>
      )}

      {geminiResult && (
        <section className="rounded-2xl border border-[#269A91]/35 bg-[#1A1D23] p-5">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.07] pb-3">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-[#4FD1C5]" aria-hidden="true" />
              <h2 className="text-base font-bold text-white">
                Gemini Vision Observation — {geminiResult.modality_and_region}
              </h2>
            </div>
            <span className="font-mono text-[11px] text-[#6EE7B7]">{geminiResult.model}</span>
          </div>
          <div className="mt-4 grid gap-4 md:grid-cols-3 text-xs">
            <div className="rounded-xl border border-white/[0.07] bg-[#14171C] p-3.5">
              <p className="font-mono text-[10px] uppercase text-[#4FD1C5]">What Is Shown</p>
              <p className="mt-1.5 leading-relaxed text-slate-200">{geminiResult.what_is_shown}</p>
            </div>
            <div className="rounded-xl border border-white/[0.07] bg-[#14171C] p-3.5">
              <p className="font-mono text-[10px] uppercase text-[#4FD1C5]">Key Observations</p>
              <p className="mt-1.5 leading-relaxed text-slate-200">{geminiResult.key_observations}</p>
            </div>
            <div className="rounded-xl border border-white/[0.07] bg-[#14171C] p-3.5">
              <p className="font-mono text-[10px] uppercase text-[#6EE7B7]">Meaning &amp; Next Steps</p>
              <p className="mt-1.5 leading-relaxed text-slate-200">{geminiResult.what_it_means}</p>
              <p className="mt-2 border-t border-white/[0.06] pt-2 text-slate-300">
                <strong className="text-white">Next:</strong> {geminiResult.recommended_next_steps}
              </p>
            </div>
          </div>
          <p className="mt-3 text-[11px] text-amber-200">{geminiResult.disclaimer}</p>
        </section>
      )}

      {/* Suitability Banner */}
      {result && (
        <div
          role="status"
          className={`rounded-2xl border p-5 ${
            result.suitability === 'unsuitable_for_analysis'
              ? 'border-[#C94A38]/40 bg-[#C94A38]/12 text-[#F08A7B]'
              : result.suitability === 'borderline_review_recommended'
              ? 'border-amber-400/35 bg-amber-500/10 text-amber-200'
              : 'border-[#2EAD6B]/35 bg-[#2EAD6B]/10 text-[#6EE7B7]'
          }`}
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="flex items-start gap-3">
              {result.suitability === 'unsuitable_for_analysis' ? (
                <AlertOctagon className="mt-0.5 h-6 w-6 shrink-0" aria-hidden="true" />
              ) : result.suitability === 'borderline_review_recommended' ? (
                <AlertTriangle className="mt-0.5 h-6 w-6 shrink-0" aria-hidden="true" />
              ) : (
                <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0" aria-hidden="true" />
              )}
              <div>
                <p className="font-mono text-xs font-semibold uppercase tracking-wider">
                  Quality Assessment Status
                </p>
                <h2 className="mt-0.5 text-lg font-bold text-white">{result.suitability_label}</h2>
                <p className="mt-1 text-sm leading-relaxed text-slate-200">
                  {result.suitability_summary}
                </p>
              </div>
            </div>
            <span className="rounded-md border border-white/15 bg-[#14171C] px-2.5 py-1 font-mono text-[11px] font-semibold text-white">
              {result.modality.toUpperCase()} • Heuristic Check
            </span>
          </div>
        </div>
      )}

      {/* Side-by-Side Previews */}
      {result && (
        <div className="grid gap-6 lg:grid-cols-2">
          <figure className="overflow-hidden rounded-2xl border border-white/[0.08] bg-[#1A1D23]">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.07] bg-[#14171C] px-4 py-2.5">
              <div className="flex items-center gap-2">
                <ImageIcon className="h-4 w-4 text-white" aria-hidden="true" />
                <span className="font-mono text-xs font-semibold text-white">
                  ORIGINAL IMAGE (PRESERVED READ-ONLY)
                </span>
              </div>
              <span className="font-mono text-[11px] text-[#4FD1C5]">
                {result.original_metadata.width} × {result.original_metadata.height} px
              </span>
            </div>

            <div className="flex h-80 items-center justify-center bg-black p-3">
              <img
                src={result.original_preview_data_url}
                alt={`Original uploaded scan ${result.original_metadata.filename}`}
                className="max-h-full max-w-full object-contain"
              />
            </div>

            <figcaption className="space-y-1.5 border-t border-white/[0.07] bg-[#14171C] px-4 py-3 text-xs text-slate-400">
              <div className="flex flex-wrap justify-between gap-2">
                <span>
                  <strong className="text-white">File:</strong> {result.original_metadata.filename}
                </span>
                <span className="font-mono">
                  {(result.original_metadata.file_size_bytes / 1024).toFixed(1)} KB
                </span>
              </div>
              <p className="truncate font-mono text-[11px]">
                SHA-256: {result.original_metadata.sha256}
              </p>
              <p className="text-[11px]">{result.original_metadata.dicom_status}</p>
            </figcaption>
          </figure>

          <figure className="overflow-hidden rounded-2xl border border-white/[0.08] bg-[#1A1D23]">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.07] bg-[#14171C] px-4 py-2.5">
              <div className="flex items-center gap-2">
                <FileCheck className="h-4 w-4 text-[#4FD1C5]" aria-hidden="true" />
                <span className="font-mono text-xs font-semibold text-white">
                  ENHANCED PREVIEW (NON-DIAGNOSTIC COPY)
                </span>
              </div>
              <span className="font-mono text-[11px] text-[#4FD1C5]">
                {result.enhanced_width} × {result.enhanced_height} px
              </span>
            </div>

            <div className="flex h-80 items-center justify-center bg-black p-3">
              <img
                src={result.enhanced_preview_data_url}
                alt="Non-diagnostic deterministic enhanced preview copy"
                className="max-h-full max-w-full object-contain"
              />
            </div>

            <figcaption className="flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.07] bg-[#14171C] px-4 py-3 text-xs text-slate-400">
              <p className="max-w-md text-[11px] leading-relaxed">{result.enhancement_status}</p>
              <a
                href={result.enhanced_preview_data_url}
                download={`enhanced-preview-${result.original_metadata.filename}.png`}
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-[#22262E] px-3 py-1.5 font-mono text-[11px] font-semibold text-white hover:border-[#269A91]"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Save Preview</span>
              </a>
            </figcaption>
          </figure>
        </div>
      )}

      {/* Pixel Metrics & Issues */}
      {result && (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            <div className="rounded-xl border border-white/[0.08] bg-[#1A1D23] p-4">
              <p className="font-mono text-[11px] uppercase text-slate-400">Resolution</p>
              <p className="mt-1.5 font-mono text-lg font-bold text-white">
                {result.metrics.width}×{result.metrics.height}
              </p>
              <p className="mt-1 text-xs text-slate-400">
                Guidance min: {result.metrics.min_recommended_dimension}px
              </p>
            </div>
            <div className="rounded-xl border border-white/[0.08] bg-[#1A1D23] p-4">
              <p className="font-mono text-[11px] uppercase text-slate-400">Blur (Laplacian)</p>
              <p className="mt-1.5 font-mono text-lg font-bold text-white">
                {result.metrics.blur_laplacian_variance}
              </p>
              <p className="mt-1 text-xs text-slate-400">Higher = sharper edges</p>
            </div>
            <div className="rounded-xl border border-white/[0.08] bg-[#1A1D23] p-4">
              <p className="font-mono text-[11px] uppercase text-slate-400">Noise Estimate (σ)</p>
              <p className="mt-1.5 font-mono text-lg font-bold text-white">
                {result.metrics.noise_sigma_estimate}
              </p>
              <p className="mt-1 text-xs text-slate-400">Immerkær MAD residual</p>
            </div>
            <div className="rounded-xl border border-white/[0.08] bg-[#1A1D23] p-4">
              <p className="font-mono text-[11px] uppercase text-slate-400">Range / RMS</p>
              <p className="mt-1.5 font-mono text-lg font-bold text-white">
                {result.metrics.dynamic_range_p99_p01} / {result.metrics.rms_contrast}
              </p>
              <p className="mt-1 text-xs text-slate-400">p99–p01 &amp; std/255</p>
            </div>
            <div className="rounded-xl border border-white/[0.08] bg-[#1A1D23] p-4">
              <p className="font-mono text-[11px] uppercase text-slate-400">Clipping (Low/High)</p>
              <p className="mt-1.5 font-mono text-lg font-bold text-white">
                {result.metrics.clipped_low_percent}% / {result.metrics.clipped_high_percent}%
              </p>
              <p className="mt-1 text-xs text-slate-400">
                Mean lum: {result.metrics.mean_luminance}
              </p>
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <div className="rounded-2xl border border-white/[0.08] bg-[#1A1D23] p-5">
              <h3 className="text-base font-bold text-white">
                Detected Image Quality Issues ({result.issues.length})
              </h3>
              {result.issues.length === 0 ? (
                <p className="mt-3 rounded-xl border border-white/[0.07] bg-[#14171C] p-3.5 text-sm text-slate-300">
                  No heuristic resolution, blur, noise, or contrast warnings flagged for this preview.
                </p>
              ) : (
                <ul className="mt-3 space-y-2.5">
                  {result.issues.map((issue) => (
                    <li
                      key={issue.code}
                      className={`rounded-xl border p-3.5 text-sm ${
                        issue.severity === 'critical'
                          ? 'border-[#C94A38]/40 bg-[#C94A38]/12 text-[#F08A7B]'
                          : 'border-amber-400/30 bg-amber-500/10 text-amber-200'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-white">{issue.title}</span>
                        <span className="font-mono text-[10px] uppercase">{issue.severity}</span>
                      </div>
                      <p className="mt-1 text-xs leading-relaxed opacity-90">{issue.detail}</p>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="rounded-2xl border border-white/[0.08] bg-[#1A1D23] p-5">
              <h3 className="text-base font-bold text-white">
                Enhancement Status &amp; Applied Operations
              </h3>
              <ul className="mt-3 space-y-2.5">
                {result.enhancement_steps.map((step) => (
                  <li
                    key={step.step}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/[0.07] bg-[#14171C] px-3.5 py-2.5 text-xs"
                  >
                    <div>
                      <p className="font-semibold text-white">{step.step}</p>
                      <p className="text-slate-400">{step.status}</p>
                    </div>
                    <span
                      className={`rounded border px-2 py-0.5 font-mono text-[10px] ${
                        step.applied
                          ? 'border-[#2EAD6B]/35 bg-[#2EAD6B]/12 text-[#6EE7B7]'
                          : 'border-white/10 bg-[#1A1D23] text-slate-400'
                      }`}
                    >
                      {step.parameters}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* Implementation Transparency Matrix */}
      <section className="rounded-2xl border border-white/[0.08] bg-[#1A1D23] p-6">
        <SectionHeader
          eyebrow="Implementation Transparency"
          title="Implemented functions vs. planned placeholders."
          description="Every quality check and pixel operation runs deterministically. Hospital DICOM ingestion, clinically validated thresholds, and PACS storage remain explicit placeholders."
        />

        <div className="mt-6 overflow-x-auto rounded-xl border border-white/[0.08]">
          <table className="w-full min-w-[640px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-white/[0.08] bg-[#14171C] font-mono text-xs uppercase tracking-wider text-slate-300">
                <th className="px-5 py-3.5 font-semibold">Module Component</th>
                <th className="px-5 py-3.5 font-semibold">Current Status</th>
                <th className="px-5 py-3.5 font-semibold">Technical Scope</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.07] bg-[#1A1D23] text-slate-300">
              {(result?.placeholders ?? IMPLEMENTATION_STATUS_MATRIX).map((item) => (
                <tr key={item.name}>
                  <td className="px-5 py-3.5 font-semibold text-white">{item.name}</td>
                  <td className="px-5 py-3.5">
                    <span
                      className={`inline-flex rounded-full border px-2.5 py-0.5 font-mono text-[11px] font-medium ${
                        item.status === 'implemented'
                          ? 'border-[#2EAD6B]/35 bg-[#2EAD6B]/12 text-[#6EE7B7]'
                          : 'border-amber-400/30 bg-amber-500/10 text-amber-300'
                      }`}
                    >
                      {item.status === 'implemented' ? 'Implemented' : 'Placeholder'}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 text-xs leading-relaxed text-slate-400">{item.detail}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <MedicalDisclaimerBanner
        title="Quality Pre-Screening Boundary"
        message="This quality assessment and deterministic enhancement module does not render medical diagnoses or replace radiologist inspection of original clinical studies."
      />
    </div>
  );
}
