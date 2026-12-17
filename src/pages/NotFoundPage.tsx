import { ButtonLink } from '../components/ui/ButtonLink';

export function NotFoundPage() {
  return (
    <section className="py-24">
      <div className="mx-auto max-w-2xl px-4 text-center sm:px-6">
        <p className="font-mono text-xs font-semibold uppercase tracking-wider text-[#4FD1C5]">
          404 • Route Not Found
        </p>
        <h1 className="mt-3 text-3xl font-extrabold text-white">
          The requested page does not exist.
        </h1>
        <p className="mt-3 text-sm text-slate-400 sm:text-base">
          Return to the AI Radiology Assistant dashboard or explore the Image Upload and Model Performance sections.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <ButtonLink to="/" variant="primary">
            Return to Dashboard
          </ButtonLink>
          <ButtonLink to="/image-quality" variant="secondary">
            Open Image Upload
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}
