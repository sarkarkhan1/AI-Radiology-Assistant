import { Cpu, Database, FileCheck2, Lock, Layers, ShieldAlert } from 'lucide-react';
import { RADIOLOGY_IMAGES } from '../data/platformData';
import { SectionHeader } from '../components/ui/SectionHeader';
import { StatusBadge } from '../components/ui/StatusBadge';
import { MedicalDisclaimerBanner } from '../components/ui/MedicalDisclaimerBanner';
import { ButtonLink } from '../components/ui/ButtonLink';
import { WorkflowDiagram } from '../components/visuals/WorkflowDiagram';
import { ModalityScanFrame } from '../components/visuals/MedicalScanVisual';

const PROPOSED_CAPABILITIES = [
  {
    icon: FileCheck2,
    title: 'Format & Quality Gatekeeping',
    description:
      'Automated pre-screening validates supported file structures, resolution thresholds, blur variance, noise sigma, and contrast before downstream analysis.',
  },
  {
    icon: Cpu,
    title: 'Task-Specific Model Routing',
    description:
      'Each imaging modality and clinical question routes strictly to an isolated, purpose-built model rather than a single unspecialized generalist model.',
  },
  {
    icon: Layers,
    title: 'Non-Destructive Visual Overlays',
    description:
      'Original pixels remain unmodified while optional enhancement previews (CLAHE, denoising) and validated localization layers remain separate.',
  },
  {
    icon: Database,
    title: 'Structured Preliminary Reports',
    description:
      'Organizes candidate observations, measurements, uncertainty indicators, and scope limitations for radiologist inspection.',
  },
  {
    icon: ShieldAlert,
    title: 'Explicit Uncertainty & Limitations',
    description:
      'Models are designed to display calibrated confidence bounds and known exclusions rather than presenting outputs as confirmed clinical truth.',
  },
  {
    icon: Lock,
    title: 'Role-Based Access & Audit Trails',
    description:
      'Future clinical workflows will enforce encrypted storage, authorization roles, retention controls, and immutable model-version logs.',
  },
];

export function TechnologyPage() {
  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6 lg:px-8">
      <section className="rounded-2xl border border-white/[0.08] bg-[#1A1D23] p-6">
        <div className="flex flex-wrap items-center gap-3">
          <StatusBadge status="Planned Architecture" />
          <span className="font-mono text-xs text-slate-400">Public Technical Overview</span>
        </div>
        <h1 className="mt-4 max-w-3xl text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
          Modular, task-specific architecture built around human review.
        </h1>
        <p className="mt-3 max-w-3xl text-sm leading-relaxed text-slate-400 sm:text-base">
          AI Radiology Assistant separates pre-analysis quality verification, deterministic pixel enhancement, AI observation, and qualified radiologist sign-off into auditable stages.
        </p>
      </section>

      <WorkflowDiagram />

      <section className="rounded-2xl border border-white/[0.08] bg-[#1A1D23] p-6">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-7">
            <SectionHeader
              eyebrow="Architectural Principle"
              title="Why one model never interprets every medical scan."
              description="Radiology spans distinct imaging physics—from 2D X-ray attenuation to 3D CT Hounsfield units, multi-sequence MRI contrast, and screening mammography."
            />
            <div className="mt-5 space-y-4 text-sm leading-relaxed text-slate-300">
              <p>
                Because acquisition physics, anatomical views, disease prevalence, and clinical risks vary dramatically across modalities, a single generalized model cannot reliably diagnose all studies.
              </p>
              <p>
                AI Radiology Assistant pairs deterministic quality gatekeeping with <strong className="font-semibold text-white">narrow, task-specific model pipelines</strong>—each benchmarked, externally validated, and version-controlled independently.
              </p>
            </div>

            <div className="mt-6 rounded-xl border border-white/[0.07] bg-[#14171C] p-5">
              <p className="font-mono text-xs font-semibold uppercase tracking-wider text-[#4FD1C5]">
                Initial Prototype Focus
              </p>
              <h3 className="mt-2 text-lg font-bold text-white">
                Narrow Scope First: X-ray Fracture Detection
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-400">
                Dedicated local classification prototyping targets a single anatomical domain in X-ray fracture detection using legally permitted, properly annotated datasets.
              </p>
              <div className="mt-4 rounded-lg border border-white/[0.06] bg-[#1A1D23] p-3.5 text-xs leading-relaxed text-slate-400">
                <strong className="text-white">Research Boundary:</strong> Preliminary outputs are intended strictly for research and educational review—not autonomous diagnosis.
              </div>
            </div>
          </div>

          <div className="lg:col-span-5">
            <ModalityScanFrame asset={RADIOLOGY_IMAGES.wristXray} />
          </div>
        </div>
      </section>

      <section className="rounded-2xl border border-white/[0.08] bg-[#1A1D23] p-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <SectionHeader
            eyebrow="Proposed Capabilities"
            title="Core system components for the imaging platform."
            description="Quality assessment and Gemini Vision observation are live for research preview; hospital PACS and regulated diagnostic routing remain planned phases."
          />
          <StatusBadge status="Planned Architecture" />
        </div>

        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {PROPOSED_CAPABILITIES.map(({ icon: Icon, title, description }) => (
            <div key={title} className="rounded-xl border border-white/[0.07] bg-[#14171C] p-5">
              <div className="flex items-center justify-between">
                <div className="rounded-lg border border-white/10 bg-[#1A1D23] p-2.5 text-[#4FD1C5]">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </div>
                <span className="font-mono text-[11px] text-slate-400">Architecture</span>
              </div>
              <h3 className="mt-4 text-base font-bold text-white">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-400">{description}</p>
            </div>
          ))}
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap gap-3">
            <ButtonLink to="/image-quality" variant="primary">
              <span>Open Image Quality Lab</span>
            </ButtonLink>
            <ButtonLink to="/imaging-areas" variant="secondary">
              <span>Explore Study Library</span>
            </ButtonLink>
          </div>
          <ButtonLink to="/research-validation" variant="secondary">
            <span>Review Validation Standards</span>
          </ButtonLink>
        </div>
      </section>

      <MedicalDisclaimerBanner compact />
    </div>
  );
}
