import { useEffect, useState } from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import { Menu, ShieldCheck, Upload } from 'lucide-react';
import { Sidebar } from './Sidebar';
import { Footer } from './Footer';

const ROUTE_TITLES: Record<string, string> = {
  '/': 'Radiology Dashboard',
  '/image-quality': 'Image Upload & Quality Lab',
  '/imaging-areas': 'Study Library & Modalities',
  '/how-it-works': 'AI Analysis Workflow',
  '/technology': 'Platform Technology & Pipeline',
  '/research-validation': 'Model Performance & Validation',
  '/about': 'About & Project Mission',
  '/contact': 'Professional & Research Contact',
  '/sign-in': 'Settings & Clinician Portal',
};

export function Layout() {
  const { pathname } = useLocation();
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  useEffect(() => {
    window.scrollTo(0, 0);
    setMobileSidebarOpen(false);
  }, [pathname]);

  const pageTitle = ROUTE_TITLES[pathname] ?? 'AI Radiology Assistant';

  return (
    <div className="flex min-h-screen bg-[#121418] text-slate-100">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-[#269A91] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
      >
        Skip to main content
      </a>

      <Sidebar
        mobileOpen={mobileSidebarOpen}
        onClose={() => setMobileSidebarOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Dark Charcoal Bar */}
        <header className="sticky top-0 z-30 border-b border-white/[0.07] bg-[#14171C]/95 backdrop-blur-xs">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
            <div className="flex min-w-0 items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileSidebarOpen(true)}
                className="inline-flex items-center justify-center rounded-lg border border-white/10 bg-[#1C2027] p-2 text-slate-200 hover:bg-[#242933] lg:hidden"
                aria-label="Open navigation menu"
                aria-expanded={mobileSidebarOpen}
              >
                <Menu className="h-5 w-5" aria-hidden="true" />
              </button>

              <div className="min-w-0">
                <p className="truncate font-mono text-[10px] uppercase tracking-wider text-[#4FD1C5]">
                  AI Radiology Assistant • Research Interface
                </p>
                <h2 className="truncate font-display text-sm font-semibold text-white sm:text-base">
                  {pageTitle}
                </h2>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <span className="hidden items-center gap-1.5 rounded-full border border-white/10 bg-[#1C2027] px-3 py-1 font-mono text-[11px] text-slate-300 md:inline-flex">
                <ShieldCheck className="h-3.5 w-3.5 text-[#2EAD6B]" aria-hidden="true" />
                <span>Research Support • Not Confirmed Diagnosis</span>
              </span>

              <Link
                to="/image-quality"
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#1E8C84] px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#269A91] whitespace-nowrap"
              >
                <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">Upload &amp; Quality</span>
                <span className="sm:hidden">Upload</span>
              </Link>
            </div>
          </div>
        </header>

        <main id="main-content" className="flex-1">
          <Outlet />
        </main>

        <Footer />
      </div>
    </div>
  );
}
