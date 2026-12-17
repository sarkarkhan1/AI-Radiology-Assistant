export function EvaluationConceptChart() {
  return (
    <div className="rounded-2xl border border-white/[0.08] bg-[#1A1D23] p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-white/[0.07] pb-4">
        <div>
          <p className="font-mono text-xs font-medium uppercase tracking-wider text-[#4FD1C5]">
            Methodological Reference Diagram
          </p>
          <h3 className="mt-1 text-lg font-bold text-white">
            Sensitivity, Specificity &amp; Calibration Concepts
          </h3>
        </div>
        <span className="rounded-md border border-amber-400/30 bg-amber-500/10 px-2.5 py-1 font-mono text-[11px] font-medium text-amber-300">
          Conceptual Only • No Empirical Model Data
        </span>
      </div>

      <div className="mt-5 grid gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-white/[0.07] bg-[#14171C] p-4">
          <p className="mb-2 font-mono text-xs font-semibold text-white">
            1. Operating Threshold Trade-off (Conceptual)
          </p>
          <svg
            viewBox="0 0 320 210"
            className="h-auto w-full rounded border border-white/10 bg-[#0F1115] p-2"
            role="img"
            aria-label="Conceptual sensitivity versus false positive rate operating curve"
          >
            <line x1="42" y1="175" x2="295" y2="175" stroke="#64748B" strokeWidth="1.2" />
            <line x1="42" y1="20" x2="42" y2="175" stroke="#64748B" strokeWidth="1.2" />
            <line
              x1="42"
              y1="175"
              x2="290"
              y2="25"
              stroke="#334155"
              strokeWidth="1.5"
              strokeDasharray="4 4"
            />
            <path d="M42,175 C52,78 96,42 290,25" fill="none" stroke="#4FD1C5" strokeWidth="2.4" />
            <circle cx="96" cy="68" r="5" fill="#2EAD6B" stroke="#0F1115" strokeWidth="1.5" />
            <text x="108" y="72" fill="#E2E8F0" fontSize="9.5" fontFamily="IBM Plex Mono, monospace">
              Example operating point
            </text>
            <text x="122" y="196" fill="#94A3B8" fontSize="9.5" fontFamily="Inter, sans-serif">
              1 − Specificity (False Positive Rate)
            </text>
            <text
              x="16"
              y="125"
              fill="#94A3B8"
              fontSize="9.5"
              fontFamily="Inter, sans-serif"
              transform="rotate(-90 16 125)"
            >
              Sensitivity
            </text>
            <text x="165" y="158" fill="#64748B" fontSize="8.5" fontFamily="IBM Plex Mono, monospace">
              ILLUSTRATIVE CURVE ONLY
            </text>
          </svg>
          <p className="mt-2.5 text-xs leading-relaxed text-slate-400">
            Selecting an operating threshold balances <strong className="text-white">sensitivity</strong> (catching target findings) against <strong className="text-white">specificity</strong> (avoiding excessive false flags).
          </p>
        </div>

        <div className="rounded-xl border border-white/[0.07] bg-[#14171C] p-4">
          <p className="mb-2 font-mono text-xs font-semibold text-white">
            2. Probability Calibration Alignment (Conceptual)
          </p>
          <svg
            viewBox="0 0 320 210"
            className="h-auto w-full rounded border border-white/10 bg-[#0F1115] p-2"
            role="img"
            aria-label="Conceptual probability calibration alignment diagram"
          >
            <line x1="42" y1="175" x2="295" y2="175" stroke="#64748B" strokeWidth="1.2" />
            <line x1="42" y1="20" x2="42" y2="175" stroke="#64748B" strokeWidth="1.2" />
            <line
              x1="42"
              y1="175"
              x2="290"
              y2="25"
              stroke="#2EAD6B"
              strokeWidth="1.8"
              strokeDasharray="5 3"
            />
            <path d="M42,175 Q110,140 166,100 T290,25" fill="none" stroke="#4FD1C5" strokeWidth="2.2" />
            <text x="155" y="54" fill="#6EE7B7" fontSize="9" fontFamily="IBM Plex Mono, monospace">
              Ideal alignment
            </text>
            <text x="115" y="196" fill="#94A3B8" fontSize="9.5" fontFamily="Inter, sans-serif">
              Predicted Confidence Score
            </text>
            <text
              x="16"
              y="138"
              fill="#94A3B8"
              fontSize="9.5"
              fontFamily="Inter, sans-serif"
              transform="rotate(-90 16 138)"
            >
              Observed Frequency
            </text>
            <text x="165" y="158" fill="#64748B" fontSize="8.5" fontFamily="IBM Plex Mono, monospace">
              CONCEPTUAL REFERENCE
            </text>
          </svg>
          <p className="mt-2.5 text-xs leading-relaxed text-slate-400">
            <strong className="text-white">Calibration</strong> verifies that reported uncertainty scores match real observed frequency on external validation sets.
          </p>
        </div>
      </div>
    </div>
  );
}
