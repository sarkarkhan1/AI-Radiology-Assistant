import { Compass, ShieldCheck, Users, Layers } from 'lucide-react';
import { PLATFORM_PRINCIPLE, SAFETY_PRINCIPLES } from '../data/platformData';
import { SectionHeader } from '../components/ui/SectionHeader';
import { MedicalDisclaimerBanner } from '../components/ui/MedicalDisclaimerBanner';
import { ButtonLink } from '../components/ui/ButtonLink';

const PHASES = [
  {
    phase: 'Phase 1 • Current',
    title: 'Quality Screening, Gemini Vision Observation & Research Dashboard',
    description:
      'Establishing clinical-safety requirements, deterministic quality assessment/enhancement, and transparent research collaboration channels.',
  },
  {
    phase: 'Phase 2 • Next',
    title: 'Narrow Research Prototype (X-ray Fracture Detection)',
    description:
      'Selecting a defined anatomical region, securing legally permitted labeled datasets, and evaluating a baseline research prototype on held-out data.',
  },
  {
    phase: 'Phase 3 • Future',
    title: 'External Validation & Regulated Clinical Workspace',
    description:
      'Multi-site external validation, regulatory review, and separate institutional deployment with full PACS audit trails.',
  },
];

export function AboutPage() {
  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6 lg:px-8">
      <section className="rounded-2xl border border-white/[0.08] bg-[#1A1D23] p-6">
        <p className="font-mono text-xs font-medium uppercase tracking-wider text-[#4FD1C5]">
          Mission &amp; Principles
        </p>
        <h1 className="mt-2 max-w-3xl text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
          Responsible medical imaging AI designed around clinical judgment.
        </h1>
        <p className="mt-3 max-w-3xl text-sm leading-relaxed text-slate-400 sm:text-base">
          Our mission is to make carefully validated AI-assisted medical-image analysis accessible and useful to radiology professionals, while keeping clinical interpretation firmly with qualified healthcare experts.
        </p>
        <p className="mt-4 inline-block rounded-xl border border-white/10 bg-[#14171C] px-4 py-2 font-display text-xs font-bold text-[#4FD1C5] sm:text-sm">
          Guiding Principle: {PLATFORM_PRINCIPLE}
        </p>
      </section>

      <section className="rounded-2xl border border-white/[0.08] bg-[#1A1D23] p-6">
        <div className="grid gap-8 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <SectionHeader
              eyebrow="Project Vision"
              title="Measuring success by safety and clinical usefulness, not claim breadth."
              description="Radiology demands precision, context, and accountability. Rather than claiming a single system can diagnose every condition, AI Radiology Assistant advances only as each narrow task earns empirical evidence."
            />
            <p className="mt-4 text-sm leading-relaxed text-slate-400">
              Intended collaborators include radiologists, radiology departments, hospitals, diagnostic imaging centers, and academic medical-imaging researchers.
            </p>
          </div>

          <div className="space-y-4 lg:col-span-6">
            {PHASES.map((item) => (
              <div
                key={item.phase}
                className="rounded-xl border border-white/[0.07] bg-[#14171C] p-5"
              >
                <span className="font-mono text-xs font-semibold text-[#4FD1C5]">
                  {item.phase}
                </span>
                <h2 className="mt-1 text-base font-bold text-white">{item.title}</h2>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-400">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="rounded-2xl border border-white/[0.08] bg-[#1A1D23] p-6">
        <SectionHeader
          eyebrow="Ethics & Safety"
          title="Core governance commitments."
          className="mb-6"
        />

        <div className="grid gap-4 sm:grid-cols-2">
          {SAFETY_PRINCIPLES.map((item) => (
            <div key={item.title} className="rounded-xl border border-white/[0.07] bg-[#14171C] p-5">
              <div className="flex items-center gap-2.5">
                <ShieldCheck className="h-5 w-5 text-[#2EAD6B]" aria-hidden="true" />
                <h3 className="text-base font-bold text-white">{item.title}</h3>
              </div>
              <p className="mt-2.5 text-sm leading-relaxed text-slate-400">
                {item.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="rounded-2xl border border-white/[0.08] bg-[#1A1D23] p-6">
          <Users className="h-5 w-5 text-[#4FD1C5]" aria-hidden="true" />
          <h2 className="mt-3 text-base font-bold text-white">Multidisciplinary Structure</h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-400">
            Development brings together healthcare AI strategy, radiology domain research, machine-learning engineering, software architecture, and safety governance.
          </p>
        </div>

        <div className="rounded-2xl border border-white/[0.08] bg-[#1A1D23] p-6">
          <Compass className="h-5 w-5 text-[#2EAD6B]" aria-hidden="true" />
          <h2 className="mt-3 text-base font-bold text-white">Clinical &amp; Academic Advisors</h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-400">
            <span className="font-mono text-xs text-slate-200">
              [Placeholder — Advisory Roster Pending]
            </span>{' '}
            Confirmed clinical advisors and institutional affiliations will be published once formal partnerships are established.
          </p>
        </div>

        <div className="rounded-2xl border border-white/[0.08] bg-[#1A1D23] p-6">
          <Layers className="h-5 w-5 text-[#4FD1C5]" aria-hidden="true" />
          <h2 className="mt-3 text-base font-bold text-white">Open to Collaboration</h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-400">
            We invite qualified radiologists, academic departments, and regulatory specialists to help shape early validation protocols.
          </p>
          <div className="mt-4">
            <ButtonLink to="/contact" variant="secondary">
              <span>Connect With Us</span>
            </ButtonLink>
          </div>
        </div>
      </div>

      <MedicalDisclaimerBanner compact />
    </div>
  );
}
