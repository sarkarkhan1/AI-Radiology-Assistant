import { useState, type FormEvent } from 'react';
import { CheckCircle2, Mail, ShieldAlert } from 'lucide-react';
import { MedicalDisclaimerBanner } from '../components/ui/MedicalDisclaimerBanner';

type OrganizationCategory =
  | 'Healthcare Organization'
  | 'Radiology Professional'
  | 'Research Collaborator'
  | 'Academic Institution';

interface FormState {
  fullName: string;
  email: string;
  organization: string;
  category: OrganizationCategory;
  topic: string;
  message: string;
  privacyConfirmed: boolean;
}

const INITIAL_FORM: FormState = {
  fullName: '',
  email: '',
  organization: '',
  category: 'Radiology Professional',
  topic: 'Research & Validation Collaboration',
  message: '',
  privacyConfirmed: false,
};

export function ContactPage() {
  const [form, setForm] = useState<FormState>(INITIAL_FORM);
  const [errors, setErrors] = useState<Partial<Record<keyof FormState, string>>>({});
  const [submittedData, setSubmittedData] = useState<FormState | null>(null);

  function validate(): boolean {
    const nextErrors: Partial<Record<keyof FormState, string>> = {};

    if (!form.fullName.trim()) {
      nextErrors.fullName = 'Please enter your full name.';
    }
    if (!form.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      nextErrors.email = 'Please enter a valid institutional or work email address.';
    }
    if (!form.organization.trim()) {
      nextErrors.organization = 'Please specify your hospital, clinic, university, or organization.';
    }
    if (!form.message.trim() || form.message.trim().length < 20) {
      nextErrors.message = 'Please include a brief summary of your inquiry (at least 20 characters).';
    }
    if (!form.privacyConfirmed) {
      nextErrors.privacyConfirmed =
        'Please confirm that your message contains no patient-identifiable medical information.';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!validate()) return;
    setSubmittedData(form);
    setErrors({});
  }

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6 lg:px-8">
      <section className="rounded-2xl border border-white/[0.08] bg-[#1A1D23] p-6">
        <p className="font-mono text-xs font-medium uppercase tracking-wider text-[#4FD1C5]">
          Professional &amp; Academic Engagement
        </p>
        <h1 className="mt-2 max-w-3xl text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
          Contact the AI Radiology Assistant team.
        </h1>
        <p className="mt-3 max-w-3xl text-sm leading-relaxed text-slate-400 sm:text-base">
          We welcome inquiries from healthcare organizations, radiology professionals, research collaborators, and academic institutions interested in clinical feedback, validation partnerships, or technical architecture.
        </p>
      </section>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-5">
          <div className="rounded-2xl border border-amber-400/30 bg-amber-500/10 p-5">
            <div className="flex items-start gap-3">
              <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-amber-300" aria-hidden="true" />
              <div>
                <h2 className="text-sm font-bold text-amber-200">
                  Privacy Notice: Do Not Submit Patient Information
                </h2>
                <p className="mt-1.5 text-xs leading-relaxed text-amber-100/90 sm:text-sm">
                  Do not include patient-identifiable information, medical record numbers, diagnostic scans, or personal health questions in this general contact form.
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-white/[0.08] bg-[#1A1D23] p-6">
            <h2 className="text-base font-bold text-white">Intended Inquiry Categories</h2>
            <ul className="mt-4 space-y-3 text-sm text-slate-400">
              <li>
                <strong className="text-white">Healthcare Organizations:</strong> Workflow integration needs, clinical safety review, and governance alignment.
              </li>
              <li>
                <strong className="text-white">Radiology Professionals:</strong> Domain feedback, prototype scope review, and usability consultation.
              </li>
              <li>
                <strong className="text-white">Research Collaborators:</strong> Dataset governance, multi-site external validation planning, and methodology review.
              </li>
              <li>
                <strong className="text-white">Academic Institutions:</strong> Joint medical-imaging studies, ethics reviews, and educational initiatives.
              </li>
            </ul>
          </div>

          <MedicalDisclaimerBanner compact />
        </div>

        <div className="lg:col-span-7">
          {submittedData ? (
            <div className="rounded-2xl border border-[#2EAD6B]/40 bg-[#1A1D23] p-6 sm:p-8">
              <div className="flex items-start gap-3">
                <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-[#2EAD6B]" aria-hidden="true" />
                <div>
                  <h2 className="text-xl font-bold text-white">
                    Inquiry Preview Recorded (Static Website Demo)
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-slate-300">
                    Thank you, <strong className="text-white">{submittedData.fullName}</strong>. Your form passed validation. No backend database submission occurred in this static inquiry interface.
                  </p>
                  <div className="mt-4 rounded-xl border border-white/10 bg-[#14171C] p-4 font-mono text-xs text-slate-300">
                    <p>Category: {submittedData.category}</p>
                    <p className="mt-1">Organization: {submittedData.organization}</p>
                    <p className="mt-1">Topic: {submittedData.topic}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setSubmittedData(null);
                      setForm(INITIAL_FORM);
                    }}
                    className="mt-5 rounded-lg border border-white/10 bg-[#22262E] px-4 py-2 text-sm font-semibold text-white hover:border-[#269A91]"
                  >
                    Send Another Inquiry
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <form
              onSubmit={handleSubmit}
              noValidate
              className="rounded-2xl border border-white/[0.08] bg-[#1A1D23] p-6 sm:p-8"
            >
              <div className="flex items-center gap-2 border-b border-white/[0.07] pb-4">
                <Mail className="h-5 w-5 text-[#4FD1C5]" aria-hidden="true" />
                <h2 className="text-lg font-bold text-white">Professional Inquiry Form</h2>
              </div>

              <div className="mt-6 grid gap-5 sm:grid-cols-2">
                <div>
                  <label htmlFor="fullName" className="block text-sm font-semibold text-white">
                    Full Name *
                  </label>
                  <input
                    id="fullName"
                    type="text"
                    value={form.fullName}
                    onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                    placeholder="Dr. Name or Researcher Name"
                    className="mt-1.5 w-full rounded-lg border border-white/10 bg-[#14171C] px-3.5 py-2 text-sm text-white placeholder:text-slate-500 focus:border-[#269A91] focus:outline-none"
                    aria-invalid={Boolean(errors.fullName)}
                  />
                  {errors.fullName && (
                    <p className="mt-1 text-xs text-[#F08A7B]">{errors.fullName}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="email" className="block text-sm font-semibold text-white">
                    Work or Institutional Email *
                  </label>
                  <input
                    id="email"
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    placeholder="name@institution.org"
                    className="mt-1.5 w-full rounded-lg border border-white/10 bg-[#14171C] px-3.5 py-2 text-sm text-white placeholder:text-slate-500 focus:border-[#269A91] focus:outline-none"
                    aria-invalid={Boolean(errors.email)}
                  />
                  {errors.email && (
                    <p className="mt-1 text-xs text-[#F08A7B]">{errors.email}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="category" className="block text-sm font-semibold text-white">
                    Role / Organization Type *
                  </label>
                  <select
                    id="category"
                    value={form.category}
                    onChange={(e) =>
                      setForm({ ...form, category: e.target.value as OrganizationCategory })
                    }
                    className="mt-1.5 w-full rounded-lg border border-white/10 bg-[#14171C] px-3.5 py-2 text-sm text-white focus:border-[#269A91] focus:outline-none"
                  >
                    <option value="Radiology Professional">Radiology Professional</option>
                    <option value="Healthcare Organization">Healthcare Organization</option>
                    <option value="Research Collaborator">Research Collaborator</option>
                    <option value="Academic Institution">Academic Institution</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="organization" className="block text-sm font-semibold text-white">
                    Organization / Institution *
                  </label>
                  <input
                    id="organization"
                    type="text"
                    value={form.organization}
                    onChange={(e) => setForm({ ...form, organization: e.target.value })}
                    placeholder="Hospital, Imaging Center, or University"
                    className="mt-1.5 w-full rounded-lg border border-white/10 bg-[#14171C] px-3.5 py-2 text-sm text-white placeholder:text-slate-500 focus:border-[#269A91] focus:outline-none"
                    aria-invalid={Boolean(errors.organization)}
                  />
                  {errors.organization && (
                    <p className="mt-1 text-xs text-[#F08A7B]">{errors.organization}</p>
                  )}
                </div>
              </div>

              <div className="mt-5">
                <label htmlFor="topic" className="block text-sm font-semibold text-white">
                  Area of Interest
                </label>
                <select
                  id="topic"
                  value={form.topic}
                  onChange={(e) => setForm({ ...form, topic: e.target.value })}
                  className="mt-1.5 w-full rounded-lg border border-white/10 bg-[#14171C] px-3.5 py-2 text-sm text-white focus:border-[#269A91] focus:outline-none"
                >
                  <option value="Research & Validation Collaboration">
                    Research &amp; Validation Collaboration
                  </option>
                  <option value="Clinical Advisory & Workflow Review">
                    Clinical Advisory &amp; Workflow Review
                  </option>
                  <option value="Dataset Governance & Licensing">
                    Dataset Governance &amp; Licensing
                  </option>
                  <option value="Technical Architecture Inquiry">
                    Technical Architecture Inquiry
                  </option>
                </select>
              </div>

              <div className="mt-5">
                <label htmlFor="message" className="block text-sm font-semibold text-white">
                  Message *
                </label>
                <textarea
                  id="message"
                  rows={5}
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                  placeholder="Describe your institutional interest or research question. Do not include patient-identifiable data."
                  className="mt-1.5 w-full rounded-lg border border-white/10 bg-[#14171C] px-3.5 py-2 text-sm text-white placeholder:text-slate-500 focus:border-[#269A91] focus:outline-none"
                  aria-invalid={Boolean(errors.message)}
                />
                {errors.message && (
                  <p className="mt-1 text-xs text-[#F08A7B]">{errors.message}</p>
                )}
              </div>

              <div className="mt-5">
                <label className="flex items-start gap-2.5 text-sm text-slate-300">
                  <input
                    type="checkbox"
                    checked={form.privacyConfirmed}
                    onChange={(e) => setForm({ ...form, privacyConfirmed: e.target.checked })}
                    className="mt-1 h-4 w-4 accent-[#269A91]"
                  />
                  <span>
                    I confirm this inquiry contains no patient-identifiable medical information (PHI) or personal clinical records.
                  </span>
                </label>
                {errors.privacyConfirmed && (
                  <p className="mt-1 text-xs text-[#F08A7B]">{errors.privacyConfirmed}</p>
                )}
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-white/[0.07] pt-5">
                <p className="font-mono text-[11px] text-slate-400">
                  Public inquiry interface • No PHI accepted
                </p>
                <button
                  type="submit"
                  className="rounded-lg bg-[#1E8C84] px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#269A91]"
                >
                  Submit Inquiry
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
