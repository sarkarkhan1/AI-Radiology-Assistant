import { useState, type FormEvent } from 'react';
import { Lock, Info, ArrowRight, Settings } from 'lucide-react';
import { ButtonLink } from '../components/ui/ButtonLink';
import { StatusBadge } from '../components/ui/StatusBadge';

export function SignInPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [attempted, setAttempted] = useState(false);

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setAttempted(true);
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="grid gap-8 lg:grid-cols-12 lg:items-start">
        <div className="space-y-5 lg:col-span-6">
          <StatusBadge status="Planned Architecture" />
          <h1 className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
            Settings &amp; Clinician Portal
          </h1>
          <p className="text-sm leading-relaxed text-slate-400 sm:text-base">
            This portal gateway separates the open research workbench from the future authenticated clinical-support environment.
          </p>

          <div className="rounded-2xl border border-white/[0.08] bg-[#1A1D23] p-5">
            <div className="flex items-center gap-2">
              <Settings className="h-4 w-4 text-[#4FD1C5]" aria-hidden="true" />
              <h2 className="font-mono text-xs font-semibold uppercase tracking-wider text-[#4FD1C5]">
                Planned Authenticated Capabilities (Future Phase)
              </h2>
            </div>
            <ul className="mt-3 space-y-2 text-sm text-slate-300">
              <li>• Role-based authorized hospital study worklists</li>
              <li>• DICOM PACS integration &amp; calibrated window/level presets</li>
              <li>• Radiologist review, correction, and approval sign-off</li>
              <li>• Immutable study history and model-version audit trails</li>
            </ul>
          </div>

          <div className="flex items-start gap-2.5 rounded-xl border border-white/[0.08] bg-[#1A1D23] p-4 text-xs leading-relaxed text-slate-400">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#4FD1C5]" aria-hidden="true" />
            <p>
              <strong className="text-white">Current Release Status:</strong> Institutional user authentication and patient-record storage are not active in this research phase.
            </p>
          </div>
        </div>

        <div className="lg:col-span-6">
          <form
            onSubmit={handleSubmit}
            className="rounded-2xl border border-white/[0.08] bg-[#1A1D23] p-6 sm:p-8"
          >
            <div className="flex items-center gap-2.5 border-b border-white/[0.07] pb-4">
              <div className="rounded-lg border border-white/10 bg-[#14171C] p-2 text-[#4FD1C5]">
                <Lock className="h-4 w-4" aria-hidden="true" />
              </div>
              <div>
                <h2 className="text-base font-bold text-white">Authorized Institutional Sign In</h2>
                <p className="font-mono text-[11px] text-slate-400">
                  Future Clinical-Support Environment
                </p>
              </div>
            </div>

            <div className="mt-6 space-y-4">
              <div>
                <label htmlFor="signin-email" className="block text-sm font-semibold text-white">
                  Institutional Email
                </label>
                <input
                  id="signin-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="clinician@hospital.org"
                  required
                  className="mt-1.5 w-full rounded-lg border border-white/10 bg-[#14171C] px-3.5 py-2 text-sm text-white placeholder:text-slate-500 focus:border-[#269A91] focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="signin-password" className="block text-sm font-semibold text-white">
                  Password
                </label>
                <input
                  id="signin-password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  required
                  className="mt-1.5 w-full rounded-lg border border-white/10 bg-[#14171C] px-3.5 py-2 text-sm text-white placeholder:text-slate-500 focus:border-[#269A91] focus:outline-none"
                />
              </div>

              {attempted && (
                <div
                  role="status"
                  className="rounded-xl border border-[#269A91]/35 bg-[#269A91]/10 p-3.5 text-xs leading-relaxed text-slate-200"
                >
                  <p className="font-semibold text-white">Authenticated Workspace Not Yet Active</p>
                  <p className="mt-1 text-slate-300">
                    Authentication and hospital PACS study management will launch in a separate validated phase. Reach out via Contact for research access.
                  </p>
                </div>
              )}

              <button
                type="submit"
                className="w-full rounded-lg bg-[#1E8C84] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#269A91]"
              >
                Continue to Clinical Portal
              </button>
            </div>

            <div className="mt-6 border-t border-white/[0.07] pt-4 text-center">
              <ButtonLink to="/contact" variant="ghost">
                <span>Request Collaboration or Research Access</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </ButtonLink>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
