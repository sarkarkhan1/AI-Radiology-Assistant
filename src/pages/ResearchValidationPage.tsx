import { AlertCircle, ClipboardList } from 'lucide-react';
import { RESEARCH_PILLARS } from '../data/platformData';
import { SectionHeader } from '../components/ui/SectionHeader';
import { StatusBadge } from '../components/ui/StatusBadge';
import { MedicalDisclaimerBanner } from '../components/ui/MedicalDisclaimerBanner';
import { EvaluationConceptChart } from '../components/visuals/EvaluationConceptChart';
import { ButtonLink } from '../components/ui/ButtonLink';

const PLACEHOLDER_EVIDENCE_ROWS = [
  {
    modality: 'X-ray (Initial Fracture Prototype)',
    datasetStatus: 'Placeholder — Pending Permitted Dataset Selection',
    internalMetrics: 'Pending evaluation (Sensitivity / Specificity / Calibration)',
    externalValidation: 'Not yet initiated',
    regulatoryStatus: 'Research & educational prototype only',
  },
  {
    modality: 'CT (Selected Findings)',
    datasetStatus: 'Placeholder — Future Scope',
    internalMetrics: 'Not yet developed',
    externalValidation: 'Not yet initiated',
    regulatoryStatus: 'Proposed research',
  },
  {
    modality: 'MRI (Selected Workflows)',
    datasetStatus: 'Placeholder — Future Scope',
    internalMetrics: 'Not yet developed',
    externalValidation: 'Not yet initiated',
    regulatoryStatus: 'Proposed research',
  },
  {
    modality: 'Mammography (Screening Support)',
    datasetStatus: 'Placeholder — Future Scope',
    internalMetrics: 'Not yet developed',
    externalValidation: 'Not yet initiated',
    regulatoryStatus: 'Proposed research',
  },
];

export function ResearchValidationPage() {
  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6 lg:px-8">
      <section className="rounded-2xl border border-white/[0.08] bg-[#1A1D23] p-6">
        <div className="flex flex-wrap items-center gap-3">
          <StatusBadge status="Pending Empirical Data" />
          <span className="font-mono text-xs text-slate-400">
            Model Performance &amp; Validation Framework
          </span>
        </div>
        <h1 className="mt-4 max-w-3xl text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
          Research methodology, validation standards, and transparency.
        </h1>
        <p className="mt-3 max-w-3xl text-sm leading-relaxed text-slate-400 sm:text-base">
          Clinical credibility depends on verifiable evidence rather than marketing claims. All empirical metrics remain placeholders until controlled evaluations are completed.
        </p>

        <div className="mt-5 flex items-start gap-3 rounded-xl border border-amber-400/30 bg-amber-500/10 p-4">
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-amber-300" aria-hidden="true" />
          <div>
            <h2 className="text-sm font-bold text-amber-200">
              No Fabricated Metrics, Clinical Approvals, or Partnerships
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-amber-100/90 sm:text-sm">
              No sensitivity percentages, specificity figures, AUC scores, clinical trials, regulatory clearances, or hospital endorsements are claimed or simulated on this site.
            </p>
          </div>
        </div>
      </section>

      <section className="rounded-2xl border border-white/[0.08] bg-[#1A1D23] p-6">
        <SectionHeader
          eyebrow="Scientific Lifecycle"
          title="Seven validation requirements before clinical consideration."
          description="Every future model must satisfy these seven governance and evaluation stages independently for its intended modality and anatomical scope."
        />

        <div className="mt-8 grid gap-5 lg:grid-cols-2">
          {RESEARCH_PILLARS.map((pillar) => (
            <article
              key={pillar.id}
              className="flex flex-col justify-between rounded-xl border border-white/[0.07] bg-[#14171C] p-5"
            >
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono text-xs font-semibold text-[#4FD1C5]">
                    {pillar.code}
                  </span>
                  <span className="rounded border border-white/10 bg-[#1A1D23] px-2.5 py-0.5 font-mono text-[11px] text-slate-400">
                    {pillar.evidenceStatus}
                  </span>
                </div>
                <h3 className="mt-3 text-lg font-bold text-white">{pillar.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-400">{pillar.summary}</p>
                <ul className="mt-4 space-y-2 border-t border-white/[0.07] pt-4 text-sm text-slate-300">
                  {pillar.criteria.map((criterion) => (
                    <li key={criterion} className="flex items-start gap-2">
                      <span
                        className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#2EAD6B]"
                        aria-hidden="true"
                      />
                      <span>{criterion}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </article>
          ))}
        </div>
      </section>

      <EvaluationConceptChart />

      <div className="grid gap-4 md:grid-cols-3">
        <div className="rounded-2xl border border-white/[0.08] bg-[#1A1D23] p-5">
          <h3 className="text-sm font-bold text-white">Sensitivity</h3>
          <p className="mt-1.5 text-sm leading-relaxed text-slate-400">
            Measures how reliably a model flags positive cases when the target finding is truly present according to the reference standard.
          </p>
        </div>
        <div className="rounded-2xl border border-white/[0.08] bg-[#1A1D23] p-5">
          <h3 className="text-sm font-bold text-white">Specificity</h3>
          <p className="mt-1.5 text-sm leading-relaxed text-slate-400">
            Measures how reliably a model avoids raising false flags on normal studies, helping prevent alert fatigue during clinical review.
          </p>
        </div>
        <div className="rounded-2xl border border-white/[0.08] bg-[#1A1D23] p-5">
          <h3 className="text-sm font-bold text-white">Subgroup Generalization</h3>
          <p className="mt-1.5 text-sm leading-relaxed text-slate-400">
            Assesses performance stability across demographics, anatomical variants, acquisition settings, and external hospital scanners.
          </p>
        </div>
      </div>

      {/* Registry Table */}
      <section className="rounded-2xl border border-white/[0.08] bg-[#1A1D23] p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <SectionHeader
            eyebrow="Evidence Registry (Placeholder)"
            title="Current empirical evidence status by modality."
            description="Verified benchmark metrics and external validation citations will populate this registry once peer-reviewed evaluations are completed."
          />
          <div className="inline-flex items-center gap-2 rounded-lg border border-white/10 bg-[#14171C] px-3 py-1.5 font-mono text-xs text-slate-300">
            <ClipboardList className="h-4 w-4 text-[#4FD1C5]" aria-hidden="true" />
            <span>Evidence Status: Placeholder</span>
          </div>
        </div>

        <div className="mt-6 overflow-x-auto rounded-xl border border-white/[0.08]">
          <table className="w-full min-w-[680px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-white/[0.08] bg-[#14171C] font-mono text-xs uppercase tracking-wider text-slate-300">
                <th className="px-5 py-3.5 font-semibold">Modality / Scope</th>
                <th className="px-5 py-3.5 font-semibold">Dataset Provenance</th>
                <th className="px-5 py-3.5 font-semibold">Internal Evaluation</th>
                <th className="px-5 py-3.5 font-semibold">External Validation</th>
                <th className="px-5 py-3.5 font-semibold">Current Classification</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.07] bg-[#1A1D23] text-slate-300">
              {PLACEHOLDER_EVIDENCE_ROWS.map((row) => (
                <tr key={row.modality}>
                  <td className="px-5 py-4 font-semibold text-white">{row.modality}</td>
                  <td className="px-5 py-4 text-slate-400">{row.datasetStatus}</td>
                  <td className="px-5 py-4 font-mono text-xs text-slate-400">
                    {row.internalMetrics}
                  </td>
                  <td className="px-5 py-4 text-slate-400">{row.externalValidation}</td>
                  <td className="px-5 py-4 text-slate-300">{row.regulatoryStatus}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <MedicalDisclaimerBanner />

      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/[0.08] bg-[#1A1D23] p-6">
        <div>
          <h2 className="text-base font-bold text-white">
            Academic or clinical validation inquiry?
          </h2>
          <p className="mt-1 text-xs text-slate-400 sm:text-sm">
            Connect with our team regarding clinical study design, annotation standards, or research collaboration.
          </p>
        </div>
        <ButtonLink to="/contact" variant="primary">
          <span>Discuss Research Collaboration</span>
        </ButtonLink>
      </div>
    </div>
  );
}
