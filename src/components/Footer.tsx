import { BRAND_CONFIG, PageRoute, triggerHaptic } from '../data/fleetData';
import EliteCarzLogo from './EliteCarzLogo';

interface FooterProps {
  onNavigate: (page: PageRoute) => void;
}

export default function Footer({ onNavigate }: FooterProps) {
  return (
    <footer className="border-t border-neutral-800 bg-[#09090B] text-neutral-300 py-12 pb-24 sm:pb-12">
      <div className="max-w-7xl mx-auto px-6 lg:px-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
        <div className="space-y-2">
          <EliteCarzLogo variant="dark-bg" showTagline />
          <p className="text-xs text-neutral-400">
            {BRAND_CONFIG.serviceAreaLabel}
          </p>
        </div>

        <nav
          aria-label="Footer navigation"
          className="flex flex-wrap items-center gap-6 text-sm text-neutral-300"
        >
          {(
            [
              { id: 'home', label: 'Home' },
              { id: 'fleet', label: 'Cars & Rates' },
              { id: 'rules', label: 'Rules & KYC' },
              { id: 'contact', label: 'Map & Contact' },
            ] as Array<{ id: PageRoute; label: string }>
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                triggerHaptic(8);
                onNavigate(item.id);
              }}
              className="hover:text-[#DC2626] transition-colors cursor-pointer"
            >
              {item.label}
            </button>
          ))}
        </nav>

        <div className="text-xs text-neutral-400 space-y-1 lg:text-right">
          <div>
            Call / WhatsApp:{' '}
            <a
              href={`tel:${BRAND_CONFIG.rawPhone}`}
              className="font-mono tabular-nums text-white hover:text-[#DC2626]"
            >
              {BRAND_CONFIG.rawPhone}
            </a>{' '}
            /{' '}
            <a
              href={`tel:${BRAND_CONFIG.secondaryRawPhone}`}
              className="font-mono tabular-nums text-white hover:text-[#DC2626]"
            >
              {BRAND_CONFIG.secondaryRawPhone}
            </a>{' '}
            ·{' '}
            <a
              href={`mailto:${BRAND_CONFIG.email}`}
              className="text-white hover:text-[#DC2626]"
            >
              {BRAND_CONFIG.email}
            </a>
          </div>
          <div>
            Owner: <span className="text-white font-medium">{BRAND_CONFIG.ownerName}</span> · &copy; {new Date().getFullYear()} {BRAND_CONFIG.brandName}. {BRAND_CONFIG.tagline}.
          </div>
        </div>
      </div>
    </footer>
  );
}
