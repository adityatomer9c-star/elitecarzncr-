import { FormEvent, useState } from 'react';
import { ArrowRight, CheckCircle2, MapPin, MessageCircle, PhoneCall } from 'lucide-react';
import {
  BRAND_CONFIG,
  DELIVERY_ZONES,
  DeliveryZoneId,
  FLEET_VEHICLES,
  PageRoute,
  TripMode,
  buildWhatsAppUrl,
  triggerHaptic,
} from '../data/fleetData';

interface HeroSectionProps {
  selectedZone: DeliveryZoneId;
  tripMode: TripMode;
  pickupDate: string;
  returnDate: string;
  onChangeZone: (zone: DeliveryZoneId) => void;
  onChangeTripMode: (mode: TripMode) => void;
  onChangePickupDate: (date: string) => void;
  onChangeReturnDate: (date: string) => void;
  onExploreFleet: () => void;
  onNavigate: (page: PageRoute) => void;
}

const TRIP_MODES: TripMode[] = ['Self-Drive', 'Outstation', 'Airport', 'Chauffeur'];

export default function HeroSection({
  selectedZone,
  tripMode,
  pickupDate,
  returnDate,
  onChangeZone,
  onChangeTripMode,
  onChangePickupDate,
  onChangeReturnDate,
  onExploreFleet,
  onNavigate,
}: HeroSectionProps) {
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const [leadPhone, setLeadPhone] = useState('');
  const [leadCar, setLeadCar] = useState(FLEET_VEHICLES[1].name);
  const [leadSent, setLeadSent] = useState(false);
  const [leadError, setLeadError] = useState('');

  const activeZoneName =
    DELIVERY_ZONES.find((z) => z.id === selectedZone)?.name ?? 'Noida';

  const whatsappHeroLink = buildWhatsAppUrl(
    `Hi Elite Carz, I want to book a ${tripMode} car in ${activeZoneName} from ${pickupDate} to ${returnDate}. Please share available cars & rate.`
  );

  const handleQuickLeadSubmit = (e: FormEvent) => {
    e.preventDefault();
    triggerHaptic([14, 20, 10]);
    const cleanDigits = leadPhone.replace(/\D/g, '');
    if (cleanDigits.length < 10) {
      setLeadError('Enter 10-digit WhatsApp / Mobile number');
      return;
    }
    setLeadError('');
    setLeadSent(true);
  };

  return (
    <section className="bg-[#09090B] text-white pt-8 pb-14 lg:pt-12 lg:pb-16 border-b border-neutral-800">
      <div className="max-w-7xl mx-auto px-6 lg:px-10">
        {/* 2-Column Red-Black-White Editorial Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-between py-1">
            <div className="space-y-5">
              <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-neutral-300">
                <span className="inline-block w-2 h-2 rounded-full bg-[#DC2626]" aria-hidden="true" />
                <span>{BRAND_CONFIG.serviceAreaLabel}</span>
              </div>

              <h1 className="font-display text-4xl sm:text-5xl lg:text-[3.25rem] font-bold tracking-tight leading-[1.06] text-white max-w-xl">
                Self-drive cars across <span className="text-[#DC2626]">Delhi NCR</span> in 20 mins.
              </h1>

              <p className="text-sm sm:text-base text-neutral-300 leading-relaxed max-w-lg">
                Innova, Scorpio-N, Thar, XUV 500, Creta, Brezza, Ertiga, Baleno, Glanza &amp; Swift. Transparent 1–4 Day, 5–10 Day &amp; Monthly rates with <span className="text-white font-medium">250 km/day</span> limit.
              </p>

              {/* Quick 1-Tap Delhi NCR Zone Selector */}
              <div className="space-y-2">
                <div className="text-xs font-medium text-neutral-400">
                  Select pickup hub:
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {DELIVERY_ZONES.map((zone) => {
                    const isSelected = zone.id === selectedZone;
                    return (
                      <button
                        key={zone.id}
                        type="button"
                        onClick={() => {
                          triggerHaptic(12);
                          onChangeZone(zone.id);
                        }}
                        className={`haptic-press inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border cursor-pointer whitespace-nowrap shrink-0 ${
                          isSelected
                            ? 'bg-[#DC2626] text-white border-[#DC2626]'
                            : 'bg-neutral-900 text-neutral-200 border-neutral-700 hover:border-neutral-500'
                        }`}
                      >
                        <MapPin className="w-3 h-3" aria-hidden="true" />
                        <span>{zone.name}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Instant Callback / Lead Capture Box */}
              <div className="bg-white text-[#09090B] rounded-xl p-4 sm:p-5 border border-neutral-200 shadow-lg space-y-3">
                {leadSent ? (
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-start gap-2.5">
                      <CheckCircle2 className="w-5 h-5 text-[#DC2626] shrink-0 mt-0.5" aria-hidden="true" />
                      <div>
                        <p className="text-sm font-semibold text-[#09090B]">
                          Callback Requested for {leadCar}
                        </p>
                        <p className="text-xs text-neutral-600">
                          Our {activeZoneName} team will call {leadPhone} in 5–10 mins.
                        </p>
                      </div>
                    </div>
                    <a
                      href={buildWhatsAppUrl(
                        `Hi Elite Carz! My number is ${leadPhone}. Need ${leadCar} in ${activeZoneName} (${pickupDate} to ${returnDate}).`
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => triggerHaptic(12)}
                      className="haptic-press inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg whitespace-nowrap shrink-0"
                    >
                      <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Fast-Track on WhatsApp</span>
                    </a>
                  </div>
                ) : (
                  <form onSubmit={handleQuickLeadSubmit} noValidate className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-[#09090B] uppercase tracking-wider">
                        Get Instant Rate &amp; Callback
                      </span>
                      <span className="text-[11px] font-mono text-[#DC2626] font-semibold">
                        Zero Booking Fee
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
                      <select
                        aria-label="Choose car for quick quote"
                        value={leadCar}
                        onChange={(e) => setLeadCar(e.target.value)}
                        className="sm:col-span-4 px-3 py-2.5 text-sm bg-neutral-100 border border-neutral-300 rounded-lg text-[#09090B] focus:outline-none focus:ring-2 focus:ring-[#DC2626]"
                      >
                        {FLEET_VEHICLES.map((car) => (
                          <option key={car.id} value={car.name}>
                            {car.name}
                          </option>
                        ))}
                      </select>

                      <input
                        type="tel"
                        aria-label="Enter 10-digit WhatsApp or mobile number"
                        value={leadPhone}
                        onChange={(e) => {
                          setLeadPhone(e.target.value);
                          if (leadError) setLeadError('');
                        }}
                        placeholder="WhatsApp / Mobile No."
                        className={`sm:col-span-4 px-3 py-2.5 text-sm font-mono tabular-nums bg-neutral-100 border rounded-lg text-[#09090B] focus:outline-none focus:ring-2 focus:ring-[#DC2626] ${
                          leadError ? 'border-red-600' : 'border-neutral-300'
                        }`}
                      />

                      <button
                        type="submit"
                        className="sm:col-span-4 haptic-press inline-flex items-center justify-center gap-1.5 py-2.5 px-4 text-sm font-semibold text-white bg-[#DC2626] hover:bg-[#B91C1C] rounded-lg whitespace-nowrap cursor-pointer"
                      >
                        <PhoneCall className="w-4 h-4" aria-hidden="true" />
                        <span>Call Me Back</span>
                      </button>
                    </div>
                    {leadError && <p className="text-xs text-red-600">{leadError}</p>}
                  </form>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    triggerHaptic([12, 16, 8]);
                    onExploreFleet();
                  }}
                  className="haptic-press inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-[#09090B] bg-white hover:bg-neutral-200 rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>See All 13 Cars &amp; Rates</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>

                <a
                  href={whatsappHeroLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => triggerHaptic(14)}
                  className="haptic-press inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-emerald-700 hover:bg-emerald-600 rounded-lg whitespace-nowrap shrink-0"
                >
                  <MessageCircle className="w-4 h-4" aria-hidden="true" />
                  <span>WhatsApp {BRAND_CONFIG.rawPhone}</span>
                </a>

                <a
                  href={`tel:${BRAND_CONFIG.secondaryRawPhone}`}
                  onClick={() => triggerHaptic(12)}
                  className="haptic-press inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-neutral-900 hover:bg-neutral-800 border border-neutral-700 rounded-lg whitespace-nowrap shrink-0 font-mono tabular-nums"
                >
                  <PhoneCall className="w-4 h-4 text-[#DC2626]" aria-hidden="true" />
                  <span>{BRAND_CONFIG.secondaryRawPhone}</span>
                </a>
              </div>
            </div>

            <div className="mt-7 pt-5 border-t border-neutral-800 grid grid-cols-3 gap-4">
              <div>
                <div className="font-display text-xl sm:text-2xl font-bold text-white tabular-nums">
                  13 Cars
                </div>
                <div className="text-xs text-neutral-400 mt-0.5">Swift to Scorpio-N</div>
              </div>
              <div>
                <div className="font-display text-xl sm:text-2xl font-bold text-white tabular-nums">
                  250 km/d
                </div>
                <div className="text-xs text-neutral-400 mt-0.5">₹12/km Extra · Same Fuel</div>
              </div>
              <div>
                <div className="font-display text-xl sm:text-2xl font-bold text-[#DC2626] tabular-nums">
                  ₹2,000+
                </div>
                <div className="text-xs text-neutral-400 mt-0.5">₹1,800 on 5–10d trips</div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="relative h-full min-h-[290px] sm:min-h-[410px] lg:min-h-[490px] rounded-xl overflow-hidden border border-neutral-800 bg-neutral-950">
              {!heroImgFailed ? (
                <img
                  src="/src/assets/images/real_mahindra_scorpio_n_1796649897282.jpg"
                  alt="Glossy Black Mahindra Scorpio-N SUV ready for Delhi NCR self-drive and chauffeur rentals"
                  referrerPolicy="no-referrer"
                  onError={() => setHeroImgFailed(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full bg-gradient-to-br from-neutral-900 via-black to-neutral-950 flex items-center justify-center p-8 text-white">
                  <div className="text-center space-y-2">
                    <p className="font-display text-xl font-semibold">Elite Carz Delhi NCR</p>
                    <p className="text-sm text-neutral-300">
                      Noida · Greater Noida · Ghaziabad · Gaur City
                    </p>
                  </div>
                </div>
              )}
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/15 to-transparent pointer-events-none"
              />
              <div className="absolute bottom-5 left-5 right-5 flex flex-col sm:flex-row sm:items-end justify-between gap-3 text-white">
                <div className="space-y-0.5">
                  <p className="text-xs font-medium text-[#DC2626] uppercase tracking-wider">
                    {BRAND_CONFIG.tagline} · Active in {activeZoneName}
                  </p>
                  <p className="font-display text-lg font-semibold">
                    Mahindra Scorpio-N · Thar 4x4 · Innova · Creta · Swift
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    triggerHaptic(10);
                    onNavigate('contact');
                  }}
                  className="haptic-press inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-white text-[#09090B] hover:bg-neutral-200 rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <MapPin className="w-3.5 h-3.5 text-[#DC2626]" aria-hidden="true" />
                  <span>Live NCR Map</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Full-Width Interactive Booking Bar */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            triggerHaptic([14, 18, 10]);
            onExploreFleet();
          }}
          className="mt-9 bg-white text-[#09090B] border border-neutral-200 rounded-xl p-4 sm:p-5 space-y-4 shadow-xl"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-neutral-200">
            <div
              role="group"
              aria-label="Select trip type"
              className="inline-flex flex-wrap items-center gap-1 p-1 bg-neutral-100 rounded-lg"
            >
              {TRIP_MODES.map((mode) => {
                const isActive = tripMode === mode;
                return (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => {
                      triggerHaptic(10);
                      onChangeTripMode(mode);
                    }}
                    className={`haptic-press px-3.5 py-1.5 text-xs font-semibold rounded-md whitespace-nowrap shrink-0 cursor-pointer ${
                      isActive
                        ? 'bg-[#09090B] text-white'
                        : 'text-neutral-600 hover:text-[#09090B]'
                    }`}
                  >
                    {mode}
                  </button>
                );
              })}
            </div>

            <span className="text-xs text-neutral-600">
              DL &amp; Aadhaar KYC · Instant UPI Deposit Refund
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-end">
            <div className="space-y-1.5">
              <label htmlFor="hero-zone" className="block text-xs font-semibold text-neutral-700">
                Delhi NCR Area / Hub
              </label>
              <select
                id="hero-zone"
                value={selectedZone}
                onChange={(e) => {
                  triggerHaptic(10);
                  onChangeZone(e.target.value as DeliveryZoneId);
                }}
                className="w-full px-3.5 py-2.5 text-sm bg-neutral-100 border border-neutral-300 rounded-lg text-[#09090B] focus:outline-none focus:ring-2 focus:ring-[#DC2626]"
              >
                {DELIVERY_ZONES.map((zone) => (
                  <option key={zone.id} value={zone.id}>
                    {zone.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="hero-pickup" className="block text-xs font-semibold text-neutral-700">
                Pickup Date
              </label>
              <input
                id="hero-pickup"
                type="date"
                value={pickupDate}
                onChange={(e) => onChangePickupDate(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm font-mono tabular-nums bg-neutral-100 border border-neutral-300 rounded-lg text-[#09090B] focus:outline-none focus:ring-2 focus:ring-[#DC2626]"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="hero-return" className="block text-xs font-semibold text-neutral-700">
                Return Date
              </label>
              <input
                id="hero-return"
                type="date"
                value={returnDate}
                min={pickupDate}
                onChange={(e) => onChangeReturnDate(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm font-mono tabular-nums bg-neutral-100 border border-neutral-300 rounded-lg text-[#09090B] focus:outline-none focus:ring-2 focus:ring-[#DC2626]"
              />
            </div>

            <button
              type="submit"
              className="haptic-press w-full py-2.5 px-5 text-sm font-semibold text-white bg-[#DC2626] hover:bg-[#B91C1C] rounded-lg whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#DC2626] h-[42px]"
            >
              Show Available Cars
            </button>
          </div>
        </form>
      </div>
    </section>
  );
}
