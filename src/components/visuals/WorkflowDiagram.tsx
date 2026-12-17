import { useState } from 'react';
import {
  FileInput,
  ShieldCheck,
  Cpu,
  ScanSearch,
  Layers,
  UserCheck,
  ArrowRight,
} from 'lucide-react';
import { TECHNICAL_PIPELINE_STEPS } from '../../data/platformData';

const STEP_ICONS = [
  FileInput,
  ShieldCheck,
  Cpu,
  ScanSearch,
  Layers,
  UserCheck,
];

export function WorkflowDiagram() {
  const [activeIndex, setActiveIndex] = useState(0);
  const activeStep = TECHNICAL_PIPELINE_STEPS[activeIndex];

  return (
    <div className="rounded-2xl border border-white/[0.08] bg-[#1A1D23] p-5 sm:p-7">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.07] pb-4">
        <div>
          <p className="font-mono text-xs font-medium uppercase tracking-wider text-[#4FD1C5]">
            Proposed Pipeline Architecture
          </p>
          <h3 className="mt-1 text-lg font-bold text-white">
            Interactive 6-Stage Analysis &amp; Review Flow
          </h3>
        </div>
        <span className="rounded-lg border border-white/10 bg-[#14171C] px-2.5 py-1 font-mono text-xs text-slate-400">
          Select any stage to inspect safeguards
        </span>
      </div>

      <div
        className="grid gap-2 sm:grid-cols-2 lg:grid-cols-6"
        role="tablist"
        aria-label="Technical workflow stages"
      >
        {TECHNICAL_PIPELINE_STEPS.map((step, index) => {
          const Icon = STEP_ICONS[index];
          const isSelected = index === activeIndex;

          return (
            <button
              key={step.id}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => setActiveIndex(index)}
              className={`group relative flex flex-col items-start rounded-xl border p-3.5 text-left transition-colors ${
                isSelected
                  ? 'border-[#269A91] bg-[#269A91]/15 ring-1 ring-[#269A91]/40'
                  : 'border-white/[0.07] bg-[#14171C] hover:border-white/20 hover:bg-[#22262E]'
              }`}
            >
              <div className="flex w-full items-center justify-between">
                <span
                  className={`font-mono text-[11px] font-semibold ${
                    isSelected ? 'text-[#4FD1C5]' : 'text-slate-400'
                  }`}
                >
                  0{step.stepNumber}
                </span>
                <Icon
                  className={`h-4 w-4 ${
                    isSelected ? 'text-[#4FD1C5]' : 'text-slate-400'
                  }`}
                  aria-hidden="true"
                />
              </div>
              <p className="mt-2.5 text-sm font-semibold leading-snug text-white">
                {step.shortLabel}
              </p>
              {index < TECHNICAL_PIPELINE_STEPS.length - 1 && (
                <ArrowRight
                  className="mt-2 hidden h-3.5 w-3.5 text-slate-600 lg:block"
                  aria-hidden="true"
                />
              )}
            </button>
          );
        })}
      </div>

      <div
        role="tabpanel"
        className="mt-5 rounded-xl border border-white/[0.07] bg-[#14171C] p-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex h-7 w-7 items-center justify-center rounded-md bg-[#269A91] font-mono text-xs font-semibold text-white">
              0{activeStep.stepNumber}
            </span>
            <h4 className="text-lg font-bold text-white">{activeStep.title}</h4>
          </div>
          <span className="font-mono text-xs text-[#4FD1C5]">
            Stage {activeStep.stepNumber} of {TECHNICAL_PIPELINE_STEPS.length}
          </span>
        </div>

        <p className="mt-3 text-sm leading-relaxed text-slate-300 sm:text-base">
          {activeStep.summary}
        </p>

        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-lg border border-white/[0.07] bg-[#1A1D23] p-3.5">
            <p className="font-mono text-[11px] font-medium uppercase text-slate-400">
              Input
            </p>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-200">
              {activeStep.inputs}
            </p>
          </div>
          <div className="rounded-lg border border-white/[0.07] bg-[#1A1D23] p-3.5">
            <p className="font-mono text-[11px] font-medium uppercase text-[#4FD1C5]">
              Safety Gate
            </p>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-200">
              {activeStep.safeguards}
            </p>
          </div>
          <div className="rounded-lg border border-white/[0.07] bg-[#1A1D23] p-3.5">
            <p className="font-mono text-[11px] font-medium uppercase text-[#6EE7B7]">
              Stage Output
            </p>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-200">
              {activeStep.output}
            </p>
          </div>
          <div className="rounded-lg border border-white/[0.07] bg-[#1A1D23] p-3.5">
            <p className="font-mono text-[11px] font-medium uppercase text-slate-300">
              Human Oversight
            </p>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-200">
              {activeStep.clinicalResponsibility}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
