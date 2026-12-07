import { useState } from 'react';
import { Menu, Phone, X } from 'lucide-react';
import { BRAND_CONFIG, PageRoute, triggerHaptic } from '../data/fleetData';
import EliteCarzLogo from './EliteCarzLogo';

interface NavbarProps {
  currentPage: PageRoute;
  onNavigate: (page: PageRoute) => void;
  onBookNow: () => void;
}

const NAV_PAGES: Array<{ id: PageRoute; label: string }> = [
  { id: 'home', label: 'Home' },
  { id: 'fleet', label: 'Cars & Rates' },
  { id: 'rules', label: 'Rules & KYC' },
  { id: 'contact', label: 'Map & Contact' },
];

export default function Navbar({ currentPage, onNavigate, onBookNow }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleNavClick = (page: PageRoute) => {
    triggerHaptic(10);
    setMobileOpen(false);
    onNavigate(page);
  };

  return (
    <header className="sticky top-0 z-40 bg-[#09090B]/95 backdrop-blur-md border-b border-neutral-800 text-white">
      <div className="max-w-7xl mx-auto px-6 lg:px-10 h-16 flex items-center justify-between gap-6">
        <button
          type="button"
          onClick={() => handleNavClick('home')}
          className="haptic-press whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DC2626] rounded-md"
        >
          <EliteCarzLogo variant="dark-bg" showTagline />
        </button>

        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-1 text-sm font-medium"
        >
          {NAV_PAGES.map((item) => {
            const isActive = currentPage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                className={`haptic-press px-3.5 py-2 rounded-lg whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                  isActive
                    ? 'bg-white/10 text-white border border-neutral-700'
                    : 'text-neutral-300 hover:text-white hover:bg-white/5'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="flex items-center gap-3 shrink-0">
          <div className="hidden lg:flex items-center gap-2 text-xs font-mono tabular-nums text-neutral-300 whitespace-nowrap">
            <Phone className="w-3.5 h-3.5 text-[#DC2626] shrink-0" aria-hidden="true" />
            <a
              href={`tel:${BRAND_CONFIG.rawPhone}`}
              onClick={() => triggerHaptic(10)}
              className="hover:text-white"
            >
              {BRAND_CONFIG.rawPhone}
            </a>
            <span className="text-neutral-600" aria-hidden="true">/</span>
            <a
              href={`tel:${BRAND_CONFIG.secondaryRawPhone}`}
              onClick={() => triggerHaptic(10)}
              className="hover:text-white"
            >
              {BRAND_CONFIG.secondaryRawPhone}
            </a>
          </div>

          <button
            type="button"
            onClick={() => {
              triggerHaptic([12, 16, 8]);
              onBookNow();
            }}
            className="haptic-press hidden sm:inline-flex items-center justify-center px-4 py-2 text-sm font-semibold text-white bg-[#DC2626] hover:bg-[#B91C1C] rounded-lg whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-[#09090B] focus-visible:ring-[#DC2626]"
          >
            Get Instant Quote
          </button>

          <button
            type="button"
            onClick={() => {
              triggerHaptic(10);
              setMobileOpen((prev) => !prev);
            }}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="haptic-press md:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg border border-neutral-700 bg-neutral-900 text-white hover:bg-neutral-800 cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t border-neutral-800 bg-[#09090B] px-6 py-4 space-y-3">
          <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
            {NAV_PAGES.map((item) => {
              const isActive = currentPage === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavClick(item.id)}
                  className={`haptic-press w-full text-left py-2.5 px-3 rounded-lg text-base font-medium cursor-pointer ${
                    isActive
                      ? 'bg-[#DC2626] text-white'
                      : 'text-neutral-200 hover:bg-neutral-900'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>
          <button
            type="button"
            onClick={() => {
              triggerHaptic([12, 16, 8]);
              setMobileOpen(false);
              onBookNow();
            }}
            className="haptic-press w-full py-2.5 px-4 text-sm font-semibold text-white bg-[#DC2626] hover:bg-[#B91C1C] rounded-lg cursor-pointer"
          >
            Book / Get Instant Quote
          </button>
        </div>
      )}
    </header>
  );
}
