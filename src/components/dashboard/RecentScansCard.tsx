import { ArrowRight, Eye } from 'lucide-react';
import type { DemoStudyRecord } from '../../types/studies';

interface RecentScansCardProps {
  studies: DemoStudyRecord[];
  activeStudyId: string | undefined;
  onSelectStudy: (study: DemoStudyRecord) => void;
  onOpenAllModal: () => void;
  onOpenDetails: (study: DemoStudyRecord) => void;
}

export function RecentScansCard({
  studies,
  activeStudyId,
  onSelectStudy,
  onOpenAllModal,
  onOpenDetails,
}: RecentScansCardProps) {
  const topStudies = studies.slice(0, 4);

  return (
    <section
      aria-label="Recent Scans and Review Status"
      className="rounded-2xl border border-white/[0.08] bg-[#1A1D23] p-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-base font-bold text-white">Recent Scans</h3>
          <p className="font-mono text-[11px] text-slate-400">
            Anonymized sample studies • Click row to inspect
          </p>
        </div>
        <button
          type="button"
          onClick={onOpenAllModal}
          className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-[#22262E] px-3 py-1.5 text-xs font-semibold text-slate-200 transition-colors hover:border-[#269A91] hover:text-[#4FD1C5]"
        >
          <span>View All</span>
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>

      <div className="mt-4">
        <table className="w-full table-fixed border-collapse text-left text-xs">
          <thead>
            <tr className="border-b border-white/[0.08] font-mono text-[10px] uppercase tracking-wider text-slate-400">
              <th className="w-[44%] pb-2.5 pr-2 font-semibold">Study / Case</th>
              <th className="w-[18%] pb-2.5 pr-1 font-semibold">Type</th>
              <th className="w-[22%] pb-2.5 pr-1 font-semibold">Status</th>
              <th className="w-[16%] pb-2.5 text-right font-semibold">Info</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/[0.06]">
            {topStudies.map((study) => {
              const isSelected = study.study_id === activeStudyId;
              const statusClass =
                study.review_status === 'Reviewed'
                  ? 'bg-[#2EAD6B]/15 text-[#6EE7B7] border-[#2EAD6B]/30'
                  : study.review_status === 'Priority Review'
                  ? 'bg-[#C94A38]/15 text-[#F08A7B] border-[#C94A38]/35'
                  : 'bg-[#269A91]/15 text-[#4FD1C5] border-[#269A91]/30';

              const shortStatus =
                study.review_status === 'Priority Review'
                  ? 'Priority'
                  : study.review_status;

              return (
                <tr
                  key={study.study_id}
                  onClick={() => onSelectStudy(study)}
                  className={`cursor-pointer transition-colors ${
                    isSelected ? 'bg-white/[0.06]' : 'hover:bg-white/[0.03]'
                  }`}
                >
                  <td className="py-3 pr-2">
                    <div className="flex min-w-0 items-center gap-2.5">
                      <img
                        src={study.image_path}
                        alt=""
                        className="h-8 w-8 shrink-0 rounded-lg border border-white/10 bg-black object-cover"
                      />
                      <div className="min-w-0">
                        <p className="truncate font-semibold text-white">
                          {study.demo_case_label}
                        </p>
                        <p className="truncate font-mono text-[10px] text-slate-400">
                          {study.study_id} • {study.time_label}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="py-3 pr-1 truncate font-medium text-slate-200">
                    {study.modality_label}
                  </td>
                  <td className="py-3 pr-1">
                    <span
                      title={study.review_status}
                      className={`inline-flex max-w-full items-center truncate rounded-full border px-2 py-0.5 font-mono text-[10px] font-semibold ${statusClass}`}
                    >
                      {shortStatus}
                    </span>
                  </td>
                  <td className="py-3 text-right">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onOpenDetails(study);
                      }}
                      className="inline-flex items-center gap-1 rounded-md border border-white/10 bg-[#22262E] px-2 py-1 font-mono text-[10px] font-medium text-slate-200 hover:border-[#269A91] hover:text-[#4FD1C5]"
                      aria-label={`View details for ${study.study_id}`}
                    >
                      <Eye className="h-3 w-3 shrink-0" aria-hidden="true" />
                      <span className="hidden sm:inline">View</span>
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
