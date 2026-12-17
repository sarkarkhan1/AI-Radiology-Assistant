import { Link } from 'react-router-dom';
import { PLATFORM_PRINCIPLE } from '../../data/platformData';

export function Footer() {
  return (
    <footer className="border-t border-white/[0.07] bg-[#111317] text-slate-400">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-4">
          <div className="lg:col-span-2">
            <div className="flex items-center gap-2.5">
              <span className="font-display text-base font-bold text-white">
                AI Radiology Assistant
              </span>
              <span className="rounded border border-white/10 bg-[#1C2027] px-2 py-0.5 font-mono text-[10px] uppercase text-[#4FD1C5]">
                Research Phase
              </span>
            </div>
            <p className="mt-2.5 max-w-md text-xs leading-relaxed text-slate-400">
              Medical imaging research and quality assessment interface designed to support qualified radiology professionals.
            </p>
            <p className="mt-3 font-display text-xs font-semibold text-slate-200">
              {PLATFORM_PRINCIPLE}
            </p>
          </div>

          <div>
            <h3 className="font-mono text-[11px] font-semibold uppercase tracking-wider text-slate-200">
              Workspace
            </h3>
            <ul className="mt-3 space-y-2 text-xs">
              <li>
                <Link to="/" className="hover:text-[#4FD1C5]">
                  Dashboard
                </Link>
              </li>
              <li>
                <Link to="/image-quality" className="hover:text-[#4FD1C5]">
                  Image Upload &amp; Quality
                </Link>
              </li>
              <li>
                <Link to="/imaging-areas" className="hover:text-[#4FD1C5]">
                  Study Library
                </Link>
              </li>
              <li>
                <Link to="/how-it-works" className="hover:text-[#4FD1C5]">
                  AI Analysis Workflow
                </Link>
              </li>
              <li>
                <Link to="/research-validation" className="hover:text-[#4FD1C5]">
                  Model Performance
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-mono text-[11px] font-semibold uppercase tracking-wider text-slate-200">
              Platform
            </h3>
            <ul className="mt-3 space-y-2 text-xs">
              <li>
                <Link to="/technology" className="hover:text-[#4FD1C5]">
                  Technology
                </Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-[#4FD1C5]">
                  About &amp; Mission
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-[#4FD1C5]">
                  Contact &amp; Collaboration
                </Link>
              </li>
              <li>
                <Link to="/sign-in" className="hover:text-[#4FD1C5]">
                  Settings &amp; Clinician Portal
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-8 space-y-2.5 border-t border-white/[0.07] pt-5 text-[11px] leading-relaxed text-slate-400">
          <p>
            <strong className="font-semibold text-slate-200">Medical Safety Notice:</strong>{' '}
            AI outputs and Gemini Vision observations on this platform are preliminary research and educational aids only—never a confirmed medical diagnosis or substitute for qualified radiologist interpretation or emergency care.
          </p>
          <p>
            <strong className="font-semibold text-slate-200">Medical Image Attribution:</strong>{' '}
            Reference scans displayed across this workspace are de-identified open educational medical images from the U.S. National Library of Medicine{' '}
            <a
              href="https://openi.nlm.nih.gov/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#4FD1C5] hover:underline"
            >
              NIH Open-i / MedPix
            </a>{' '}
            archive (MPX2663, MPX1271, MPX1957, MPX1595, MPX2172, MPX2044).
          </p>
        </div>
      </div>
    </footer>
  );
}
