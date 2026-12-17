import { useEffect, useState, type ChangeEvent } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  Calendar,
  Clock,
  ExternalLink,
  FolderKanban,
  Microscope,
  ShieldAlert,
  SlidersHorizontal,
  Sparkles,
  Upload,
  Users,
  X,
} from 'lucide-react';
import { MODALITIES, PLATFORM_PRINCIPLE } from '../data/platformData';
import type { ModalityId } from '../types/radiology';
import type { DemoStudyRecord, DemoWorklistStats } from '../types/studies';
import { fetchDemoStudies, LOCAL_FALLBACK_STUDIES } from '../services/studiesApi';
import { assessAndEnhanceMedicalImage } from '../services/qualityApi';
import {
  analyzeScanWithGemini,
  fetchGeminiStatus,
  type GeminiStatusResponse,
} from '../services/analyzeApi';
import { StatCard } from '../components/dashboard/StatCard';
import { MedicalImageViewerCard } from '../components/dashboard/MedicalImageViewerCard';
import { RecentScansCard } from '../components/dashboard/RecentScansCard';
import { MedicalDisclaimerBanner } from '../components/ui/MedicalDisclaimerBanner';

const MODALITY_FILTERS: { id: 'all' | ModalityId; label: string }[] = [
  { id: 'all', label: 'All Modalities' },
  { id: 'xray', label: 'X-ray' },
  { id: 'ct', label: 'CT' },
  { id: 'mri', label: 'MRI' },
  { id: 'mammography', label: 'Mammography' },
  { id: 'ultrasound', label: 'Ultrasound' },
];

type TimeFilter = 'This Week' | 'Today' | 'All Demo';

interface ActivityEntry {
  id: string;
  time: string;
  text: string;
  tone: 'teal' | 'green' | 'neutral';
}

export function HomePage() {
  const [modalityFilter, setModalityFilter] = useState<'all' | ModalityId>('all');
  const [timeFilter, setTimeFilter] = useState<TimeFilter>('This Week');
  const [uploadModality, setUploadModality] = useState<ModalityId>('xray');
  const [studies, setStudies] = useState<DemoStudyRecord[]>(LOCAL_FALLBACK_STUDIES);
  const [stats, setStats] = useState<DemoWorklistStats>({
    is_fictional_demo_stats: true,
    ai_model_connected: false,
    total_demo_studies: LOCAL_FALLBACK_STUDIES.length,
    pending_review_count: 2,
    priority_attention_count: 2,
    reviewed_count: 2,
    modalities_covered: ['xray', 'ct', 'mri', 'mammography', 'ultrasound'],
    notice: 'Fictional demo worklist statistics.',
  });
  const [datasetSource, setDatasetSource] = useState<string>('Connecting...');
  const [geminiStatus, setGeminiStatus] = useState<GeminiStatusResponse | null>(null);
  const [activeStudy, setActiveStudy] = useState<DemoStudyRecord | null>(
    LOCAL_FALLBACK_STUDIES[0],
  );
  const [allModalOpen, setAllModalOpen] = useState(false);
  const [fullscreenStudy, setFullscreenStudy] = useState<DemoStudyRecord | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [analyzingStudyId, setAnalyzingStudyId] = useState<string | null>(null);
  const [analysisError, setAnalysisError] = useState<string | null>(null);
  const [sessionAiCount, setSessionAiCount] = useState(0);
  const [activities, setActivities] = useState<ActivityEntry[]>([
    {
      id: 'init-1',
      time: 'Session start',
      text: 'Loaded anonymized NIH MedPix reference dataset (6 demo studies).',
      tone: 'teal',
    },
    {
      id: 'init-2',
      time: 'System check',
      text: 'Deterministic quality assessment & CLAHE module initialized.',
      tone: 'green',
    },
  ]);

  function pushActivity(text: string, tone: ActivityEntry['tone']) {
    const now = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    setActivities((prev) => [{ id: `${Date.now()}`, time: now, text, tone }, ...prev.slice(0, 4)]);
  }

  useEffect(() => {
    let active = true;
    async function load() {
      const [resp, gStatus] = await Promise.all([fetchDemoStudies(), fetchGeminiStatus()]);
      if (!active) return;
      setStudies(resp.studies);
      setStats(resp.stats);
      setDatasetSource(resp.source_mode ?? 'FastAPI Backend Connected');
      setGeminiStatus(gStatus);
      setActiveStudy((prev) => prev ?? resp.studies[0] ?? null);
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  const visibleStudies = studies.filter((s) => {
    if (modalityFilter !== 'all' && s.modality !== modalityFilter) return false;
    if (timeFilter === 'Today' && s.time_label.includes('Yesterday')) return false;
    return true;
  });

  useEffect(() => {
    if (!visibleStudies.length) {
      setActiveStudy(null);
      return;
    }
    if (!activeStudy || !visibleStudies.some((s) => s.study_id === activeStudy.study_id)) {
      setActiveStudy(visibleStudies[0]);
    }
  }, [modalityFilter, timeFilter, studies]);

  useEffect(() => {
    if (!allModalOpen && !fullscreenStudy) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        setAllModalOpen(false);
        setFullscreenStudy(null);
      }
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [allModalOpen, fullscreenStudy]);

  async function runGeminiForStudy(study: DemoStudyRecord, question?: string) {
    setAnalyzingStudyId(study.study_id);
    setAnalysisError(null);
    try {
      const analysis = await analyzeScanWithGemini({
        file: study.uploaded_file,
        studyId: study.uploaded_file ? undefined : study.study_id,
        modality: study.modality,
        clinicalQuestion: question,
      });

      setStudies((prev) =>
        prev.map((item) =>
          item.study_id === study.study_id ? { ...item, gemini_analysis: analysis } : item,
        ),
      );
      setActiveStudy((prev) =>
        prev && prev.study_id === study.study_id ? { ...prev, gemini_analysis: analysis } : prev,
      );
      setSessionAiCount((c) => c + 1);
      pushActivity(
        `Gemini Vision (${analysis.model}) analyzed ${study.study_id} (${study.modality_label}).`,
        'teal',
      );
    } catch (err) {
      setAnalysisError(
        err instanceof Error ? err.message : 'Unable to analyze scan with Gemini AI.',
      );
    } finally {
      setAnalyzingStudyId(null);
    }
  }

  async function handleDashboardUpload(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setUploadError(null);
    setAnalysisError(null);

    try {
      const assessment = await assessAndEnhanceMedicalImage(file, uploadModality, {
        denoise_level: 'light',
        apply_clahe: true,
        clahe_clip_limit: 2.0,
        brightness_offset: 0,
        target_max_dimension: null,
      });

      const uploadedRecord: DemoStudyRecord = {
        study_id: `UPL-${String(studies.length + 1).padStart(3, '0')}`,
        demo_case_label: `Upload • ${file.name}`,
        modality: uploadModality,
        modality_label:
          MODALITIES.find((m) => m.id === uploadModality)?.name ?? uploadModality.toUpperCase(),
        title: `Uploaded Scan: ${file.name}`,
        view_label: `${assessment.original_metadata.width}×${assessment.original_metadata.height}px`,
        image_path: assessment.original_preview_data_url,
        review_status:
          assessment.suitability === 'unsuitable_for_analysis'
            ? 'Priority Review'
            : 'Pending',
        time_label: 'Just Uploaded',
        reference_note: assessment.suitability_summary,
        attribution: 'Session upload (original preserved read-only)',
        source_id: assessment.original_metadata.sha256.slice(0, 10),
        source_url: '',
        is_demo_record: true,
        ai_model_connected: Boolean(geminiStatus?.configured),
        roi_concept_box: null,
        uploaded_quality: assessment,
        uploaded_file: file,
      };

      setStudies((prev) => [uploadedRecord, ...prev]);
      setModalityFilter('all');
      setActiveStudy(uploadedRecord);
      setStats((prev) => ({
        ...prev,
        total_demo_studies: prev.total_demo_studies + 1,
        pending_review_count:
          uploadedRecord.review_status === 'Pending'
            ? prev.pending_review_count + 1
            : prev.pending_review_count,
        priority_attention_count:
          uploadedRecord.review_status === 'Priority Review'
            ? prev.priority_attention_count + 1
            : prev.priority_attention_count,
      }));
      pushActivity(`Uploaded ${file.name} (${uploadModality.toUpperCase()}) & ran quality check.`, 'green');

      // Automatically trigger Gemini Vision observation if backend Gemini key is configured
      if (geminiStatus?.configured) {
        await runGeminiForStudy(uploadedRecord);
      }
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'Unable to assess uploaded file.');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  }

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6 lg:px-8">
      {/* Top Hero Header & Date/Time + Modality Controls */}
      <section className="rounded-2xl border border-white/[0.08] bg-[#1A1D23] p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="max-w-2xl">
            <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-[#4FD1C5]">
              AI Powered Radiology
            </p>
            <h1 className="mt-1.5 text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
              Clearer Images, Faster Decisions
            </h1>
            <p className="mt-1.5 text-sm text-slate-400">
              AI-assisted medical imaging research across X-ray, CT, MRI, mammography, and ultrasound.{' '}
              <span className="font-semibold text-slate-200">{PLATFORM_PRINCIPLE}</span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {/* Date / Time Filter */}
            <div className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-[#22262E] px-3 py-1.5">
              <Calendar className="h-3.5 w-3.5 text-[#4FD1C5]" aria-hidden="true" />
              <select
                value={timeFilter}
                onChange={(e) => setTimeFilter(e.target.value as TimeFilter)}
                aria-label="Filter dashboard by timeframe"
                className="bg-transparent text-xs font-medium text-slate-200 focus:outline-none"
              >
                <option value="This Week" className="bg-[#1A1D23]">This Week</option>
                <option value="Today" className="bg-[#1A1D23]">Today</option>
                <option value="All Demo" className="bg-[#1A1D23]">All Demo Studies</option>
              </select>
            </div>

            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-[#22262E] px-3 py-1.5 font-mono text-[11px] text-slate-300">
              <span className="h-2 w-2 rounded-full bg-[#2EAD6B]" aria-hidden="true" />
              <span>{datasetSource}</span>
            </span>

            {geminiStatus?.configured ? (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#269A91]/40 bg-[#269A91]/15 px-3 py-1.5 font-mono text-[11px] font-medium text-[#4FD1C5]">
                <Sparkles className="h-3 w-3" aria-hidden="true" />
                <span>Gemini Vision Ready</span>
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#C94A38]/40 bg-[#C94A38]/15 px-3 py-1.5 font-mono text-[11px] text-[#F08A7B]">
                <span>AI Vision Offline</span>
              </span>
            )}
          </div>
        </div>

        {/* Modality Filter Pills */}
        <div
          className="mt-5 flex flex-wrap items-center gap-1.5 border-t border-white/[0.07] pt-4"
          role="tablist"
          aria-label="Filter studies by imaging modality"
        >
          {MODALITY_FILTERS.map((m) => {
            const active = modalityFilter === m.id;
            return (
              <button
                key={m.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setModalityFilter(m.id)}
                className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                  active
                    ? 'border-white bg-white text-[#111317]'
                    : 'border-white/10 bg-[#22262E] text-slate-300 hover:border-[#269A91] hover:text-white'
                }`}
              >
                {m.label}
              </button>
            );
          })}
        </div>
      </section>

      {/* Statistics Cards (Fictional Demo Data + Live Session AI Observations) */}
      <section aria-label="Dashboard statistics" className="grid gap-4 sm:grid-cols-3">
        <StatCard
          label="Total Scans"
          sublabel="Sample reference studies"
          value={stats.total_demo_studies}
          filledTicks={Math.min(22, stats.total_demo_studies * 3)}
          accent="green"
          icon={FolderKanban}
        />
        <StatCard
          label="Pending Review"
          sublabel="Awaiting radiologist check"
          value={stats.pending_review_count}
          filledTicks={Math.min(22, stats.pending_review_count * 4)}
          accent="teal"
          icon={Clock}
        />
        <StatCard
          label="AI Flagged / Observed"
          sublabel={sessionAiCount > 0 ? `${sessionAiCount} Gemini run(s) this session` : 'Priority demo queue'}
          value={stats.priority_attention_count + sessionAiCount}
          filledTicks={Math.min(22, (stats.priority_attention_count + sessionAiCount) * 4)}
          accent="coral"
          icon={Activity}
        />
      </section>

      {/* Main Content: Left Large Medical Image Viewer + Right Recent Scans & Upload */}
      <div className="grid gap-6 lg:grid-cols-12 lg:items-start">
        <div className="min-w-0 lg:col-span-7">
          <MedicalImageViewerCard
            studies={visibleStudies}
            activeStudy={activeStudy}
            onSelectStudy={setActiveStudy}
            onOpenFullscreen={setFullscreenStudy}
            onAnalyzeWithGemini={runGeminiForStudy}
            analyzingStudyId={analyzingStudyId}
            analysisError={analysisError}
          />
        </div>

        <div className="min-w-0 space-y-6 lg:col-span-5">
          <RecentScansCard
            studies={visibleStudies}
            activeStudyId={activeStudy?.study_id}
            onSelectStudy={setActiveStudy}
            onOpenAllModal={() => setAllModalOpen(true)}
            onOpenDetails={setFullscreenStudy}
          />

          {/* Image Upload & Auto Quality + Gemini Analysis */}
          <section
            aria-label="Upload Medical Image"
            className="rounded-2xl border border-white/[0.08] bg-[#1A1D23] p-5"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-base font-bold text-white">
                  Upload &amp; Analyze Scan
                </h3>
                <p className="font-mono text-[11px] text-slate-400">
                  Quality check + Gemini Vision observation (Original preserved)
                </p>
              </div>
              <Link
                to="/image-quality"
                className="inline-flex items-center gap-1 font-mono text-[11px] font-semibold text-[#4FD1C5] hover:underline"
              >
                <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
                <span>CLAHE Lab</span>
              </Link>
            </div>

            <div className="mt-3.5 flex flex-wrap items-center gap-1.5">
              {MODALITIES.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setUploadModality(m.id)}
                  className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors ${
                    uploadModality === m.id
                      ? 'border-[#269A91] bg-[#269A91]/20 font-semibold text-[#4FD1C5]'
                      : 'border-white/10 bg-[#22262E] text-slate-300 hover:text-white'
                  }`}
                >
                  {m.name}
                </button>
              ))}
            </div>

            <label
              htmlFor="dashboard-scan-upload"
              className="mt-4 flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-white/15 bg-[#14171C] px-4 py-5 text-center transition-colors hover:border-[#269A91] hover:bg-[#181C22]"
            >
              <Upload className="h-5 w-5 text-[#4FD1C5]" aria-hidden="true" />
              <span className="mt-2 text-sm font-semibold text-white">
                {uploading
                  ? 'Assessing Quality & Running Gemini Vision...'
                  : 'Upload X-ray, CT, MRI, Mammogram, or Ultrasound'}
              </span>
              <span className="mt-1 text-xs text-slate-400">
                De-identified PNG, JPEG, or WebP only • No patient-identifiable data
              </span>
              <input
                id="dashboard-scan-upload"
                type="file"
                accept="image/png,image/jpeg,image/webp,.dcm"
                onChange={handleDashboardUpload}
                disabled={uploading}
                className="sr-only"
              />
            </label>

            {uploadError && (
              <div
                role="alert"
                className="mt-3 flex items-start gap-2 rounded-lg border border-[#C94A38]/40 bg-[#C94A38]/12 p-3 text-xs text-[#F08A7B]"
              >
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{uploadError}</span>
              </div>
            )}
          </section>
        </div>
      </div>

      {/* Lower Section: Research Team, Recent Activity, Model Performance Summary */}
      <section className="grid gap-6 lg:grid-cols-3">
        {/* Research Team / Collaboration */}
        <div className="rounded-2xl border border-white/[0.08] bg-[#1A1D23] p-5">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-white">Research Team &amp; Roles</h3>
            <Users className="h-4 w-4 text-[#4FD1C5]" aria-hidden="true" />
          </div>
          <p className="mt-1 font-mono text-[10px] text-slate-400">
            Multidisciplinary governance • Placeholder roster
          </p>
          <ul className="mt-4 space-y-2.5 text-xs">
            <li className="flex items-center justify-between rounded-xl border border-white/[0.06] bg-[#14171C] px-3 py-2.5">
              <div>
                <p className="font-semibold text-slate-100">Radiology Domain Review</p>
                <p className="text-[11px] text-slate-400">Clinical annotation &amp; validation</p>
              </div>
              <span className="rounded-full border border-[#269A91]/30 bg-[#269A91]/12 px-2 py-0.5 font-mono text-[10px] text-[#4FD1C5]">
                Seeking Advisors
              </span>
            </li>
            <li className="flex items-center justify-between rounded-xl border border-white/[0.06] bg-[#14171C] px-3 py-2.5">
              <div>
                <p className="font-semibold text-slate-100">ML &amp; Imaging Engineering</p>
                <p className="text-[11px] text-slate-400">Quality checks &amp; API architecture</p>
              </div>
              <span className="rounded-full border border-[#2EAD6B]/30 bg-[#2EAD6B]/12 px-2 py-0.5 font-mono text-[10px] text-[#6EE7B7]">
                Active
              </span>
            </li>
          </ul>
          <Link
            to="/contact"
            className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[#4FD1C5] hover:underline"
          >
            <span>Collaborate with research team</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>

        {/* Recent Activity */}
        <div className="rounded-2xl border border-white/[0.08] bg-[#1A1D23] p-5">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-white">Recent Activity</h3>
            <Activity className="h-4 w-4 text-[#2EAD6B]" aria-hidden="true" />
          </div>
          <p className="mt-1 font-mono text-[10px] text-slate-400">
            Live session audit log
          </p>
          <ul className="mt-4 space-y-2.5 text-xs">
            {activities.map((item) => (
              <li
                key={item.id}
                className="flex items-start gap-2.5 rounded-xl border border-white/[0.06] bg-[#14171C] px-3 py-2.5"
              >
                <span
                  className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${
                    item.tone === 'green'
                      ? 'bg-[#2EAD6B]'
                      : item.tone === 'teal'
                      ? 'bg-[#4FD1C5]'
                      : 'bg-slate-400'
                  }`}
                  aria-hidden="true"
                />
                <div className="min-w-0">
                  <p className="leading-relaxed text-slate-200">{item.text}</p>
                  <p className="mt-0.5 font-mono text-[10px] text-slate-500">{item.time}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>

        {/* Model Performance Summary */}
        <div className="rounded-2xl border border-white/[0.08] bg-[#1A1D23] p-5">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-white">Model Performance Summary</h3>
            <Microscope className="h-4 w-4 text-[#4FD1C5]" aria-hidden="true" />
          </div>
          <p className="mt-1 font-mono text-[10px] text-slate-400">
            Validation status • No fabricated accuracy figures
          </p>
          <div className="mt-4 space-y-2.5 text-xs">
            <div className="rounded-xl border border-white/[0.06] bg-[#14171C] p-3">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-white">Gemini Vision Observation</span>
                <span className="font-mono text-[10px] text-[#6EE7B7]">
                  {geminiStatus?.configured ? geminiStatus.model : 'Offline'}
                </span>
              </div>
              <p className="mt-1 text-[11px] text-slate-400">
                General multimodal visual explanation for educational/research preview only.
              </p>
            </div>
            <div className="rounded-xl border border-white/[0.06] bg-[#14171C] p-3">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-white">Local Fracture Classifier</span>
                <span className="font-mono text-[10px] text-amber-300">
                  Pending Dataset
                </span>
              </div>
              <p className="mt-1 text-[11px] text-slate-400">
                Sensitivity, specificity, and external multi-site validation pending cohort training.
              </p>
            </div>
          </div>
          <Link
            to="/research-validation"
            className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[#4FD1C5] hover:underline"
          >
            <span>View validation methodology</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
      </section>

      <MedicalDisclaimerBanner />

      {/* View All Demo Studies Modal */}
      {allModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="all-studies-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-xs"
          onClick={() => setAllModalOpen(false)}
        >
          <div
            className="w-full max-w-3xl overflow-hidden rounded-2xl border border-white/10 bg-[#1A1D23] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-white/[0.08] bg-[#14171C] px-5 py-3.5">
              <div>
                <h3 id="all-studies-title" className="text-base font-bold text-white">
                  All Demo Studies ({studies.length})
                </h3>
                <p className="font-mono text-[11px] text-slate-400">
                  Anonymized sample worklist paired with de-identified NIH Open-i / MedPix scans
                </p>
              </div>
              <button
                type="button"
                onClick={() => setAllModalOpen(false)}
                className="rounded-lg border border-white/10 bg-[#22262E] p-1.5 text-slate-200 hover:bg-white/10"
                aria-label="Close all studies dialog"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="max-h-[65vh] divide-y divide-white/[0.07] overflow-y-auto p-5">
              {studies.map((study) => (
                <div
                  key={study.study_id}
                  className="flex flex-wrap items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
                >
                  <div className="flex items-center gap-3">
                    <img
                      src={study.image_path}
                      alt={study.title}
                      className="h-12 w-12 rounded-lg border border-white/10 bg-black object-cover"
                    />
                    <div>
                      <p className="text-sm font-bold text-white">
                        {study.demo_case_label} — {study.title}
                      </p>
                      <p className="font-mono text-[11px] text-slate-400">
                        {study.study_id} • {study.modality_label} • {study.review_status}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveStudy(study);
                      setAllModalOpen(false);
                    }}
                    className="rounded-lg bg-[#1E8C84] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#269A91]"
                  >
                    Load in Viewer
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Fullscreen / Study Details Modal */}
      {fullscreenStudy && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="study-detail-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-xs"
          onClick={() => setFullscreenStudy(null)}
        >
          <div
            className="w-full max-w-4xl overflow-hidden rounded-2xl border border-white/10 bg-[#1A1D23] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-white/[0.08] bg-[#14171C] px-5 py-3.5">
              <div>
                <p className="font-mono text-[11px] uppercase tracking-wider text-[#4FD1C5]">
                  {fullscreenStudy.study_id} • {fullscreenStudy.modality_label} • Anonymized Sample
                </p>
                <h3 id="study-detail-title" className="text-base font-bold text-white">
                  {fullscreenStudy.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setFullscreenStudy(null)}
                className="rounded-lg border border-white/10 bg-[#22262E] p-1.5 text-slate-200 hover:bg-white/10"
                aria-label="Close fullscreen study dialog"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="grid gap-5 p-5 sm:grid-cols-12">
              <div className="flex items-center justify-center rounded-xl bg-black p-3 sm:col-span-7">
                <img
                  src={fullscreenStudy.image_path}
                  alt={fullscreenStudy.title}
                  className="max-h-[65vh] w-auto object-contain"
                />
              </div>
              <div className="space-y-3 text-xs text-slate-300 sm:col-span-5">
                <div className="grid grid-cols-2 gap-2.5">
                  <div className="rounded-xl border border-white/[0.07] bg-[#14171C] p-3">
                    <p className="font-mono text-[10px] uppercase text-slate-400">Case ID</p>
                    <p className="mt-1 font-semibold text-white">{fullscreenStudy.study_id}</p>
                  </div>
                  <div className="rounded-xl border border-white/[0.07] bg-[#14171C] p-3">
                    <p className="font-mono text-[10px] uppercase text-slate-400">Status</p>
                    <p className="mt-1 font-semibold text-white">
                      {fullscreenStudy.review_status}
                    </p>
                  </div>
                </div>

                <div className="rounded-xl border border-white/[0.07] bg-[#14171C] p-3.5 leading-relaxed">
                  <p className="font-semibold text-white">Study Context</p>
                  <p className="mt-1 text-slate-300">{fullscreenStudy.reference_note}</p>
                </div>

                <div className="flex items-start gap-2 rounded-xl border border-amber-400/25 bg-amber-500/10 p-3 text-amber-200">
                  <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                  <p>
                    AI outputs are preliminary research/educational aids only — never a confirmed medical diagnosis.
                  </p>
                </div>

                {fullscreenStudy.source_url && (
                  <p className="text-[11px] text-slate-400">
                    <strong>Attribution:</strong> {fullscreenStudy.attribution}{' '}
                    <a
                      href={fullscreenStudy.source_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-0.5 text-[#4FD1C5] hover:underline"
                    >
                      <span>({fullscreenStudy.source_id})</span>
                      <ExternalLink className="h-2.5 w-2.5" aria-hidden="true" />
                    </a>
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
