import { useEffect, useState } from 'react';
import { APIProvider } from '@vis.gl/react-google-maps';
import { MessageCircle, Phone } from 'lucide-react';
import Navbar from './components/Navbar';
import HeroSection from './components/HeroSection';
import FleetSection from './components/FleetSection';
import DelhiNcrMapSection from './components/DelhiNcrMapSection';
import ChauffeurMembershipSection from './components/ChauffeurMembershipSection';
import LocationsConciergeSection from './components/LocationsConciergeSection';
import RulesFaqPage from './components/RulesFaqPage';
import Footer from './components/Footer';
import CarBookingModal from './components/CarBookingModal';
import {
  BRAND_CONFIG,
  DELIVERY_ZONES,
  DeliveryZoneId,
  FLEET_VEHICLES,
  PageRoute,
  TripMode,
  Vehicle,
  buildWhatsAppUrl,
  triggerHaptic,
} from './data/fleetData';

function formatDateOffset(daysFromToday: number): string {
  const date = new Date();
  date.setDate(date.getDate() + daysFromToday);
  return date.toISOString().split('T')[0];
}

function readHashRoute(): PageRoute {
  if (typeof window === 'undefined') return 'home';
  const h = window.location.hash.replace('#', '');
  if (h === 'fleet' || h === 'rules' || h === 'contact') return h;
  return 'home';
}

const RAW_MAPS_API_KEY = (import.meta.env.VITE_GOOGLE_MAPS_API_KEY ?? '')
  .trim()
  .replace(/^["']|["']$/g, '');
const HAS_VALID_MAPS_KEY =
  /^[\x21-\x7E]{10,}$/.test(RAW_MAPS_API_KEY) &&
  !RAW_MAPS_API_KEY.includes('MY_') &&
  !RAW_MAPS_API_KEY.includes('YOUR_');

export default function App() {
  const [currentPage, setCurrentPage] = useState<PageRoute>(readHashRoute);
  const [selectedZone, setSelectedZone] = useState<DeliveryZoneId>('noida');
  const [tripMode, setTripMode] = useState<TripMode>('Self-Drive');
  const [pickupDate, setPickupDate] = useState<string>(() => formatDateOffset(1));
  const [returnDate, setReturnDate] = useState<string>(() => formatDateOffset(3));
  const [activeVehicle, setActiveVehicle] = useState<Vehicle | null>(null);
  const [preselectedPlan, setPreselectedPlan] = useState<string | undefined>(undefined);
  const [quotaExceeded, setQuotaExceeded] = useState(false);
  const [mapsAuthFailed, setMapsAuthFailed] = useState(false);

  useEffect(() => {
    const handleQuota = () => setQuotaExceeded(true);
    const handleAuthFailure = () => setMapsAuthFailed(true);
    window.addEventListener('gmp-quota-exceeded', handleQuota);
    window.addEventListener('gmp-auth-failure', handleAuthFailure);
    return () => {
      window.removeEventListener('gmp-quota-exceeded', handleQuota);
      window.removeEventListener('gmp-auth-failure', handleAuthFailure);
    };
  }, []);

  useEffect(() => {
    const handleHashChange = () => {
      setCurrentPage(readHashRoute());
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const navigateTo = (page: PageRoute) => {
    setCurrentPage(page);
    if (typeof window !== 'undefined') {
      window.location.hash = page === 'home' ? '' : page;
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleBookFromHeader = () => {
    setActiveVehicle(FLEET_VEHICLES[1]); // Scorpio-N default flagship
  };

  const handleSelectPlan = (planName: string) => {
    setPreselectedPlan(planName);
    navigateTo('contact');
  };

  const handlePickupChange = (nextPickup: string) => {
    setPickupDate(nextPickup);
    if (returnDate < nextPickup) {
      setReturnDate(nextPickup);
    }
  };

  const activeZoneName =
    DELIVERY_ZONES.find((z) => z.id === selectedZone)?.name ?? 'Noida';

  const floatingWhatsAppUrl = buildWhatsAppUrl(
    `Hi Elite Carz, I am looking for a ${tripMode} car in ${activeZoneName} from ${pickupDate} to ${returnDate}.`
  );

  const appContent = (
      <div className="min-h-screen flex flex-col bg-[#FAFAFA] text-[#09090B]">
        {quotaExceeded && (
          <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm">
            <span>
              Google Maps Platform quota reached. If you are the app owner, visit{' '}
              <a
                href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
                target="_blank"
                rel="noopener noreferrer"
                className="underline font-semibold text-amber-950 hover:text-amber-800"
              >
                maps developer site
              </a>{' '}
              for instructions to update your account.
            </span>
          </div>
        )}

        <Navbar
          currentPage={currentPage}
          onNavigate={navigateTo}
          onBookNow={handleBookFromHeader}
        />

        <main className="flex-1">
          {currentPage === 'home' && (
            <>
              <HeroSection
                selectedZone={selectedZone}
                tripMode={tripMode}
                pickupDate={pickupDate}
                returnDate={returnDate}
                onChangeZone={setSelectedZone}
                onChangeTripMode={setTripMode}
                onChangePickupDate={handlePickupChange}
                onChangeReturnDate={setReturnDate}
                onExploreFleet={() => navigateTo('fleet')}
                onNavigate={navigateTo}
              />

              <FleetSection
                selectedZone={selectedZone}
                tripMode={tripMode}
                pickupDate={pickupDate}
                returnDate={returnDate}
                onSelectVehicle={setActiveVehicle}
                previewMode
                onViewAllCars={() => navigateTo('fleet')}
              />

              <DelhiNcrMapSection
                selectedZoneId={selectedZone}
                onSelectZone={setSelectedZone}
                mapsConfigured={HAS_VALID_MAPS_KEY && !mapsAuthFailed}
              />

              <ChauffeurMembershipSection onSelectPlan={handleSelectPlan} />

              <LocationsConciergeSection
                selectedZone={selectedZone}
                preselectedPlan={preselectedPlan}
              />
            </>
          )}

          {currentPage === 'fleet' && (
            <>
              <section className="bg-[#09090B] text-white py-12 lg:py-16 border-b border-neutral-800">
                <div className="max-w-7xl mx-auto px-6 lg:px-10 space-y-3">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#DC2626]">
                    Complete 13-Car Fleet &amp; Rate Card
                  </p>
                  <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-tight">
                    Touch any car card to inspect &amp; lock your rate.
                  </h1>
                  <p className="text-sm sm:text-base text-neutral-300 max-w-2xl">
                    1–4 Days, 5–10 Days &amp; Monthly packages across Noida, Greater Noida, Ghaziabad, Gaur City &amp; Delhi NCR.
                  </p>
                </div>
              </section>

              <FleetSection
                selectedZone={selectedZone}
                tripMode={tripMode}
                pickupDate={pickupDate}
                returnDate={returnDate}
                onSelectVehicle={setActiveVehicle}
              />

              <ChauffeurMembershipSection onSelectPlan={handleSelectPlan} />
            </>
          )}

          {currentPage === 'rules' && <RulesFaqPage onNavigate={navigateTo} />}

          {currentPage === 'contact' && (
            <>
              <section className="bg-[#09090B] text-white py-12 lg:py-16 border-b border-neutral-800">
                <div className="max-w-7xl mx-auto px-6 lg:px-10 space-y-3">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#DC2626]">
                    Delhi NCR Pickup Hubs &amp; Lead Desk
                  </p>
                  <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-tight">
                    Noida · Gaur City · Greater Noida · Ghaziabad.
                  </h1>
                  <p className="text-sm sm:text-base text-neutral-300 max-w-2xl">
                    Call or WhatsApp {BRAND_CONFIG.rawPhone} / {BRAND_CONFIG.secondaryRawPhone} or email {BRAND_CONFIG.email} for 20-minute car delivery.
                  </p>
                </div>
              </section>

              <DelhiNcrMapSection
                selectedZoneId={selectedZone}
                onSelectZone={setSelectedZone}
                mapsConfigured={HAS_VALID_MAPS_KEY && !mapsAuthFailed}
              />

              <LocationsConciergeSection
                selectedZone={selectedZone}
                preselectedPlan={preselectedPlan}
              />
            </>
          )}
        </main>

        <Footer onNavigate={navigateTo} />

        {/* Desktop Floating WhatsApp Button */}
        <a
          href={floatingWhatsAppUrl}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => triggerHaptic([12, 16, 8])}
          aria-label="Chat on WhatsApp for instant car booking"
          className="hidden sm:inline-flex haptic-press fixed bottom-5 right-5 z-40 items-center gap-2 px-4 py-2.5 rounded-full bg-[#DC2626] hover:bg-[#B91C1C] text-white text-sm font-semibold shadow-xl border border-red-500/40 whitespace-nowrap"
        >
          <MessageCircle className="w-4 h-4" aria-hidden="true" />
          <span>WhatsApp {BRAND_CONFIG.rawPhone}</span>
        </a>

        {/* Mobile Bottom Sticky Call + WhatsApp Lead Bar */}
        <div className="sm:hidden fixed bottom-0 inset-x-0 z-40 bg-[#09090B]/95 backdrop-blur-md border-t border-neutral-800 p-2.5 grid grid-cols-2 gap-2.5">
          <a
            href={`tel:${BRAND_CONFIG.rawPhone}`}
            onClick={() => triggerHaptic(12)}
            className="haptic-press inline-flex items-center justify-center gap-2 py-2.5 px-3 rounded-lg bg-white text-[#09090B] text-xs font-bold"
          >
            <Phone className="w-4 h-4 text-[#DC2626]" aria-hidden="true" />
            <span>Call {BRAND_CONFIG.rawPhone}</span>
          </a>
          <a
            href={floatingWhatsAppUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => triggerHaptic([12, 16, 8])}
            className="haptic-press inline-flex items-center justify-center gap-2 py-2.5 px-3 rounded-lg bg-[#DC2626] text-white text-xs font-bold"
          >
            <MessageCircle className="w-4 h-4" aria-hidden="true" />
            <span>WhatsApp Quote</span>
          </a>
        </div>

        <CarBookingModal
          vehicle={activeVehicle}
          initialZone={selectedZone}
          initialPickupDate={pickupDate}
          initialReturnDate={returnDate}
          onClose={() => setActiveVehicle(null)}
        />
      </div>
  );

  return HAS_VALID_MAPS_KEY && !mapsAuthFailed ? (
    <APIProvider apiKey={RAW_MAPS_API_KEY} region="IN" language="en">
      {appContent}
    </APIProvider>
  ) : (
    appContent
  );
}
