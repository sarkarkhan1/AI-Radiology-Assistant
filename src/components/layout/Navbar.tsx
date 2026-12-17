import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Menu, X, Lock } from 'lucide-react';

const NAV_ITEMS = [
  { label: 'Home', to: '/' },
  { label: 'Technology', to: '/technology' },
  { label: 'Imaging Areas', to: '/imaging-areas' },
  { label: 'Image Quality', to: '/image-quality' },
  { label: 'How It Works', to: '/how-it-works' },
  { label: 'Research & Validation', to: '/research-validation' },
  { label: 'About', to: '/about' },
  { label: 'Contact', to: '/contact' },
];

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-[#DCE4EC] bg-white/95 backdrop-blur-xs">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
        {/* Brand Identity */}
        <Link
          to="/"
          className="flex items-center gap-3 text-[#10243A] transition-opacity hover:opacity-90"
          onClick={() => setMobileOpen(false)}
        >
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#10243A] text-white shadow-xs">
            <svg
              viewBox="0 0 24 24"
              className="h-5 w-5"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              aria-hidden="true"
            >
              <rect x="3.5" y="3.5" width="17" height="17" rx="3" stroke="#FFFFFF" strokeOpacity="0.85" />
              <circle cx="12" cy="12" r="3.5" stroke="#63D2C8" />
              <path d="M12 6v2M12 16v2M6 12h2M16 12h2" stroke="#63D2C8" strokeLinecap="round" />
            </svg>
          </span>
          <div className="leading-tight">
            <span className="block font-display text-sm font-bold tracking-tight text-[#10243A] sm:text-base">
              AI Radiology Assistant
            </span>
            <span className="hidden font-mono text-[10px] uppercase tracking-wider text-[#269A91] sm:block">
              Medical Imaging Research Platform
            </span>
          </div>
        </Link>

        {/* Desktop Navigation */}
        <nav aria-label="Primary navigation" className="hidden items-center gap-0.5 lg:flex">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                `rounded-md px-2 py-1.5 text-[13px] xl:px-2.5 xl:text-sm font-medium transition-colors whitespace-nowrap ${
                  isActive
                    ? 'bg-[#10243A]/6 font-semibold text-[#10243A] ring-1 ring-[#DCE4EC]'
                    : 'text-[#536273] hover:bg-[#F3F6F9] hover:text-[#10243A]'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* Desktop Sign In Action */}
        <div className="hidden items-center gap-3 lg:flex">
          <Link
            to="/sign-in"
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#DCE4EC] bg-white px-3.5 py-1.5 text-sm font-semibold text-[#10243A] transition-colors hover:border-[#2878C8] hover:text-[#2878C8] whitespace-nowrap"
          >
            <Lock className="h-3.5 w-3.5 text-[#269A91]" aria-hidden="true" />
            <span>Sign In</span>
          </Link>
        </div>

        {/* Mobile Menu Toggle */}
        <button
          type="button"
          className="inline-flex items-center justify-center rounded-lg border border-[#DCE4EC] p-2 text-[#10243A] hover:bg-[#F3F6F9] lg:hidden"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          aria-controls="mobile-navigation"
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
        >
          {mobileOpen ? (
            <X className="h-5 w-5" aria-hidden="true" />
          ) : (
            <Menu className="h-5 w-5" aria-hidden="true" />
          )}
        </button>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <nav
          id="mobile-navigation"
          aria-label="Mobile navigation"
          className="border-t border-[#DCE4EC] bg-white px-4 py-4 lg:hidden"
        >
          <div className="flex flex-col space-y-1">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `rounded-md px-3 py-2.5 text-sm font-medium ${
                    isActive
                      ? 'bg-[#F3F6F9] font-semibold text-[#10243A]'
                      : 'text-[#536273] hover:bg-[#F3F6F9] hover:text-[#10243A]'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
            <div className="pt-2">
              <Link
                to="/sign-in"
                onClick={() => setMobileOpen(false)}
                className="flex w-full items-center justify-center gap-2 rounded-lg border border-[#DCE4EC] bg-[#F3F6F9] px-4 py-2.5 text-sm font-semibold text-[#10243A] hover:border-[#2878C8] hover:text-[#2878C8]"
              >
                <Lock className="h-4 w-4 text-[#269A91]" aria-hidden="true" />
                <span>Sign In (Future Clinical Portal)</span>
              </Link>
            </div>
          </div>
        </nav>
      )}
    </header>
  );
}
