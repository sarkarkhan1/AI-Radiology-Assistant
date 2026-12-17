import { useEffect, useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import {
  Activity,
  Cpu,
  FolderOpen,
  Info,
  LayoutDashboard,
  Mail,
  Microscope,
  Settings,
  SlidersHorizontal,
  Upload,
  X,
} from 'lucide-react';
import { PLATFORM_PRINCIPLE } from '../../data/platformData';
import { fetchGeminiStatus, type GeminiStatusResponse } from '../../services/analyzeApi';

const PRIMARY_NAV = [
  { label: 'Dashboard', to: '/', icon: LayoutDashboard },
  { label: 'Image Upload', to: '/image-quality', icon: Upload },
  { label: 'Study Library', to: '/imaging-areas', icon: FolderOpen },
  { label: 'AI Analysis', to: '/how-it-works', icon: Activity },
  { label: 'Model Performance', to: '/research-validation', icon: Microscope },
];

const PLATFORM_NAV = [
  { label: 'Technology', to: '/technology', icon: Cpu },
  { label: 'About', to: '/about', icon: Info },
  { label: 'Contact', to: '/contact', icon: Mail },
  { label: 'Settings', to: '/sign-in', icon: Settings },
];

interface SidebarProps {
  mobileOpen: boolean;
  onClose: () => void;
}

export function Sidebar({ mobileOpen, onClose }: SidebarProps) {
  const [geminiStatus, setGeminiStatus] = useState<GeminiStatusResponse | null>(null);

  useEffect(() => {
    let active = true;
    const loadStatus = () => {
      fetchGeminiStatus().then((status) => {
        if (active) setGeminiStatus(status);
      });
    };
    loadStatus();
    const timer = window.setInterval(loadStatus, 10000);
    return () => {
      active = false;
      window.clearInterval(timer);
    };
  }, []);

  const navContent = (
    <div className="flex h-full flex-col justify-between bg-[#111317] text-slate-300">
      <div>
        {/* Brand Header */}
        <div className="flex items-center justify-between border-b border-white/[0.07] px-5 py-4">
          <Link
            to="/"
            onClick={onClose}
            className="flex items-center gap-3 text-white transition-opacity hover:opacity-90"
          >
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#1E8C84]/15 ring-1 ring-[#269A91]/40">
              <svg
                viewBox="0 0 24 24"
                className="h-5 w-5"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                aria-hidden="true"
              >
                <rect x="3.5" y="3.5" width="17" height="17" rx="3" stroke="#E2E8F0" strokeOpacity="0.85" />
                <circle cx="12" cy="12" r="3.5" stroke="#4FD1C5" />
                <path d="M12 6v2M12 16v2M6 12h2M16 12h2" stroke="#2EAD6B" strokeLinecap="round" />
              </svg>
            </span>
            <div className="leading-tight">
              <span className="block font-display text-sm font-bold tracking-tight text-white">
                AI Radiology Assistant
              </span>
              <span className="block font-mono text-[10px] uppercase tracking-wider text-[#4FD1C5]">
                Medical Imaging Suite
              </span>
            </div>
          </Link>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white lg:hidden"
            aria-label="Close sidebar navigation"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Navigation Groups */}
        <nav aria-label="Sidebar navigation" className="space-y-6 px-3.5 py-5">
          <div>
            <p className="px-3 font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-500">
              Workspace
            </p>
            <ul className="mt-2 space-y-1">
              {PRIMARY_NAV.map(({ label, to, icon: Icon }) => (
                <li key={to}>
                  <NavLink
                    to={to}
                    end={to === '/'}
                    onClick={onClose}
                    className={({ isActive }) =>
                      `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
                        isActive
                          ? 'bg-[#22262E] font-semibold text-white ring-1 ring-white/10'
                          : 'text-slate-400 hover:bg-white/[0.04] hover:text-slate-100'
                      }`
                    }
                  >
                    {({ isActive }) => (
                      <>
                        <Icon
                          className={`h-4 w-4 shrink-0 ${
                            isActive ? 'text-[#4FD1C5]' : 'text-slate-500'
                          }`}
                          aria-hidden="true"
                        />
                        <span>{label}</span>
                      </>
                    )}
                  </NavLink>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="px-3 font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-500">
              Platform &amp; Settings
            </p>
            <ul className="mt-2 space-y-1">
              {PLATFORM_NAV.map(({ label, to, icon: Icon }) => (
                <li key={to}>
                  <NavLink
                    to={to}
                    onClick={onClose}
                    className={({ isActive }) =>
                      `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
                        isActive
                          ? 'bg-[#22262E] font-semibold text-white ring-1 ring-white/10'
                          : 'text-slate-400 hover:bg-white/[0.04] hover:text-slate-100'
                      }`
                    }
                  >
                    {({ isActive }) => (
                      <>
                        <Icon
                          className={`h-4 w-4 shrink-0 ${
                            isActive ? 'text-[#4FD1C5]' : 'text-slate-500'
                          }`}
                          aria-hidden="true"
                        />
                        <span>{label}</span>
                      </>
                    )}
                  </NavLink>
                </li>
              ))}
            </ul>
          </div>
        </nav>
      </div>

      {/* System Status Panel */}
      <div className="border-t border-white/[0.07] p-4">
        <div className="rounded-xl border border-white/[0.08] bg-[#181B21] p-3.5 text-xs">
          <div className="flex items-center justify-between gap-2">
            <span className="text-slate-400">Gemini Vision</span>
            {geminiStatus?.configured ? (
              <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-medium text-[#2EAD6B]">
                <span className="h-2 w-2 rounded-full bg-[#2EAD6B]" aria-hidden="true" />
                Connected
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-medium text-[#E07A68]">
                <span className="h-2 w-2 rounded-full bg-[#C94A38]" aria-hidden="true" />
                Offline
              </span>
            )}
          </div>
          <div className="mt-2 flex items-center justify-between gap-2">
            <span className="text-slate-400">Quality Engine</span>
            <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-medium text-[#4FD1C5]">
              <SlidersHorizontal className="h-3 w-3" aria-hidden="true" />
              Active
            </span>
          </div>
          <p className="mt-3 border-t border-white/[0.07] pt-2.5 font-display text-[11px] font-semibold text-slate-200">
            {PLATFORM_PRINCIPLE}
          </p>
        </div>
      </div>
    </div>
  );

  return (
    <>
      <aside
        aria-label="Primary sidebar"
        className="hidden w-64 shrink-0 border-r border-white/[0.07] bg-[#111317] lg:block"
      >
        <div className="sticky top-0 h-screen overflow-y-auto">{navContent}</div>
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/75 backdrop-blur-xs"
            onClick={onClose}
            aria-hidden="true"
          />
          <aside
            aria-label="Mobile sidebar"
            className="relative z-10 h-full w-72 max-w-[85vw] overflow-y-auto shadow-2xl"
          >
            {navContent}
          </aside>
        </div>
      )}
    </>
  );
}
