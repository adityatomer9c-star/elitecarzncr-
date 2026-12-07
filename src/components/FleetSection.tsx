import { useState } from 'react';
import { ArrowRight, MessageCircle } from 'lucide-react';
import {
  BRAND_CONFIG,
  DELIVERY_ZONES,
  DeliveryZoneId,
  FLEET_VEHICLES,
  TripMode,
  Vehicle,
  VehicleCategory,
  buildWhatsAppUrl,
  triggerHaptic,
} from '../data/fleetData';

interface FleetSectionProps {
  selectedZone: DeliveryZoneId;
  tripMode: TripMode;
  pickupDate: string;
  returnDate: string;
  onSelectVehicle: (vehicle: Vehicle) => void;
  previewMode?: boolean;
  onViewAllCars?: () => void;
}

const CATEGORY_TABS: Array<'All 13 Cars' | VehicleCategory> = [
  'All 13 Cars',
  'Hatchback',
  'Compact SUV',
  'SUV & 4x4',
  '7-Seater MPV',
];

function FleetCardImage({ vehicle }: { vehicle: Vehicle }) {
  const [failed, setFailed] = useState(false);

  return (
    <div className="aspect-[4/3] w-full overflow-hidden rounded-lg bg-neutral-100 border border-neutral-200">
      {!failed ? (
        <img
          src={vehicle.image}
          alt={vehicle.imageAlt}
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.04]"
        />
      ) : (
        <div className="w-full h-full bg-gradient-to-br from-neutral-900 to-neutral-800 flex items-center justify-center p-6 text-center text-white">
          <div>
            <p className="font-display font-semibold">{vehicle.name}</p>
            <p className="text-xs text-neutral-300 mt-1">{vehicle.category}</p>
          </div>
        </div>
      )}
    </div>
  );
}

export default function FleetSection({
  selectedZone,
  tripMode,
  pickupDate,
  returnDate,
  onSelectVehicle,
  previewMode = false,
  onViewAllCars,
}: FleetSectionProps) {
  const [activeCategory, setActiveCategory] = useState<'All 13 Cars' | VehicleCategory>(
    'All 13 Cars'
  );
  const [seatFilter, setSeatFilter] = useState<'all' | '5' | '7'>('all');
  const [touchedCardId, setTouchedCardId] = useState<string | null>(null);

  const triggerCardTouchHaptic = (carId: string) => {
    triggerHaptic([12, 18, 10]);
    setTouchedCardId(carId);
    window.setTimeout(() => {
      setTouchedCardId((current) => (current === carId ? null : current));
    }, 320);
  };

  const baseList = previewMode
    ? FLEET_VEHICLES.filter((car) => car.featured)
    : FLEET_VEHICLES;

  const filteredVehicles = baseList.filter((car) => {
    const matchesCategory = activeCategory === 'All 13 Cars' || car.category === activeCategory;
    const matchesSeats =
      seatFilter === 'all' ||
      (seatFilter === '5' && car.seats <= 5) ||
      (seatFilter === '7' && car.seats >= 7);
    return matchesCategory && matchesSeats;
  });

  const activeZoneName =
    DELIVERY_ZONES.find((z) => z.id === selectedZone)?.name ?? 'Delhi NCR';

  return (
    <section id="fleet" className="py-16 lg:py-22 bg-[#FAFAFA] border-b border-neutral-200">
      <div className="max-w-7xl mx-auto px-6 lg:px-10">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-9">
          <div className="space-y-2 max-w-xl">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#DC2626]">
              {previewMode
                ? `Most Booked in ${activeZoneName} · ${tripMode}`
                : `Complete Rate Card · Ready in ${activeZoneName} (${tripMode})`}
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#09090B]">
              {previewMode
                ? 'Top Delhi NCR self-drive cars.'
                : `Choose from all ${FLEET_VEHICLES.length} inspected cars.`}
            </h2>
          </div>

          {previewMode && onViewAllCars ? (
            <button
              type="button"
              onClick={() => {
                triggerHaptic(12);
                onViewAllCars();
              }}
              className="haptic-press inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#09090B] hover:bg-[#DC2626] rounded-lg self-start cursor-pointer whitespace-nowrap"
            >
              <span>View Full 13-Car Rate Card</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          ) : (
            <div
              role="group"
              aria-label="Filter by seating capacity"
              className="inline-flex items-center gap-1 p-1 bg-neutral-200/80 rounded-lg self-start"
            >
              {[
                { id: 'all', label: 'All Seats' },
                { id: '5', label: '4–5 Seater' },
                { id: '7', label: '7 Seater' },
              ].map((opt) => {
                const isActive = seatFilter === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      triggerHaptic(10);
                      setSeatFilter(opt.id as 'all' | '5' | '7');
                    }}
                    className={`haptic-press px-3 py-1.5 text-xs font-semibold rounded-md whitespace-nowrap shrink-0 cursor-pointer ${
                      isActive
                        ? 'bg-[#09090B] text-white'
                        : 'text-neutral-700 hover:text-[#09090B]'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Category Filter Tabs (shown on full fleet page) */}
        {!previewMode && (
          <div className="flex flex-wrap items-center justify-between gap-4 pb-7 border-b border-neutral-200 mb-8">
            <div
              role="tablist"
              aria-label="Vehicle category filter"
              className="flex flex-wrap items-center gap-1.5"
            >
              {CATEGORY_TABS.map((category) => {
                const isActive = activeCategory === category;
                return (
                  <button
                    key={category}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => {
                      triggerHaptic(10);
                      setActiveCategory(category);
                    }}
                    className={`haptic-press px-3.5 py-2 text-xs font-semibold rounded-lg whitespace-nowrap shrink-0 cursor-pointer ${
                      isActive
                        ? 'bg-[#DC2626] text-white'
                        : 'bg-white border border-neutral-300 text-[#09090B] hover:border-[#09090B]'
                    }`}
                  >
                    {category}
                  </button>
                );
              })}
            </div>

            <span className="text-xs font-mono tabular-nums text-neutral-600">
              Showing {filteredVehicles.length} of {FLEET_VEHICLES.length} cars
            </span>
          </div>
        )}

        {/* 3-Column Haptic Fleet Grid */}
        {filteredVehicles.length === 0 ? (
          <div className="bg-white border border-neutral-200 rounded-xl p-12 text-center space-y-4">
            <p className="font-display text-xl font-semibold text-[#09090B]">
              No cars match this category + seating combination
            </p>
            <button
              type="button"
              onClick={() => {
                triggerHaptic(10);
                setActiveCategory('All 13 Cars');
                setSeatFilter('all');
              }}
              className="haptic-press px-4 py-2 text-sm font-semibold text-white bg-[#DC2626] hover:bg-[#B91C1C] rounded-lg cursor-pointer"
            >
              Show All 13 Cars
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-7">
            {filteredVehicles.map((car) => {
              const waMessage = `Hi Elite Carz, I want to book ${car.name} (${tripMode}) in ${activeZoneName} from ${pickupDate} to ${returnDate}. (1-4d: ₹${car.rate1To4Days}/d | 5-10d: ₹${car.rate5To10Days}/d | Monthly: ₹${car.rateMonthly})`;

              return (
                <article
                  key={car.id}
                  data-haptic={touchedCardId === car.id ? 'true' : 'false'}
                  onPointerDown={() => triggerCardTouchHaptic(car.id)}
                  className="group car-card-haptic bg-white border border-neutral-200 rounded-xl p-5 flex flex-col justify-between gap-4 select-none"
                >
                  <div className="space-y-4">
                    <FleetCardImage vehicle={car} />

                    <div className="space-y-2.5">
                      <div className="flex items-center gap-2 text-xs text-neutral-500">
                        <span className="font-semibold text-[#DC2626]">{car.category}</span>
                        <span aria-hidden="true">·</span>
                        <span>{car.fuelType}</span>
                        <span aria-hidden="true">·</span>
                        <span>{car.seats} Seats</span>
                      </div>

                      <div className="flex items-baseline justify-between gap-3">
                        <h3 className="font-display text-lg font-bold text-[#09090B] truncate">
                          {car.name}
                        </h3>
                        <span className="text-xs font-mono tabular-nums text-neutral-500 whitespace-nowrap shrink-0">
                          {car.transmission}
                        </span>
                      </div>

                      {/* Exact 3-Tier Red-Black-White Rate Grid */}
                      <div className="grid grid-cols-3 divide-x divide-neutral-200 rounded-lg border border-neutral-200 bg-neutral-50 text-center">
                        <div className="py-2 px-1.5">
                          <div className="text-[11px] text-neutral-500">1–4 Days</div>
                          <div className="font-mono tabular-nums text-sm font-bold text-[#09090B] mt-0.5">
                            ₹{car.rate1To4Days.toLocaleString('en-IN')}
                          </div>
                        </div>
                        <div className="py-2 px-1.5">
                          <div className="text-[11px] text-neutral-500">5–10 Days</div>
                          <div className="font-mono tabular-nums text-sm font-bold text-[#DC2626] mt-0.5">
                            ₹{car.rate5To10Days.toLocaleString('en-IN')}
                          </div>
                        </div>
                        <div className="py-2 px-1.5">
                          <div className="text-[11px] text-neutral-500">Monthly</div>
                          <div className="font-mono tabular-nums text-sm font-bold text-[#09090B] mt-0.5">
                            ₹{car.rateMonthly.toLocaleString('en-IN')}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center justify-between text-xs text-neutral-600 pt-0.5">
                        <span className="font-mono tabular-nums">
                          {BRAND_CONFIG.kmLimitPerDay} km/d · ₹{car.extraKmRate}/km extra
                        </span>
                        <span className="font-mono tabular-nums text-neutral-500">
                          Dep. ₹{car.securityDeposit.toLocaleString('en-IN')}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-neutral-200 flex items-center gap-2.5">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        triggerHaptic([14, 18, 10]);
                        onSelectVehicle(car);
                      }}
                      className="haptic-press flex-1 py-2.5 px-4 text-sm font-semibold text-white bg-[#DC2626] hover:bg-[#B91C1C] rounded-lg whitespace-nowrap cursor-pointer"
                    >
                      Book / Lock Rate
                    </button>
                    <a
                      href={buildWhatsAppUrl(waMessage)}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => {
                        e.stopPropagation();
                        triggerHaptic(12);
                      }}
                      aria-label={`Book ${car.name} on WhatsApp`}
                      className="haptic-press inline-flex items-center justify-center gap-1.5 py-2.5 px-3.5 text-sm font-semibold text-white bg-[#09090B] hover:bg-neutral-800 rounded-lg whitespace-nowrap shrink-0"
                    >
                      <MessageCircle className="w-4 h-4 text-emerald-400" aria-hidden="true" />
                      <span>WhatsApp</span>
                    </a>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {/* Complete 13-Car Comparison Table (on Full Fleet page) */}
        {!previewMode && (
          <div className="mt-14 bg-white border border-neutral-200 rounded-xl overflow-hidden">
            <div className="bg-[#09090B] text-white px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h3 className="font-display text-lg font-bold">
                  Elite Carz Complete Rate Card
                </h3>
                <p className="text-xs text-neutral-400">
                  All rates in INR · 250 km/day limit (Extra ₹12/km) · Fuel: Same to Same
                </p>
              </div>
              <a
                href={buildWhatsAppUrl('Hi Elite Carz, please share today availability for a car in Delhi NCR.')}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs font-semibold text-[#DC2626] hover:underline"
              >
                WhatsApp: {BRAND_CONFIG.rawPhone}
              </a>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-neutral-200 bg-neutral-50 text-xs uppercase tracking-wider text-neutral-600">
                    <th className="py-3 px-5 font-semibold">Car Model</th>
                    <th className="py-3 px-4 font-semibold">1 to 4 Days</th>
                    <th className="py-3 px-4 font-semibold text-[#DC2626]">5 to 10 Days</th>
                    <th className="py-3 px-4 font-semibold">Monthly</th>
                    <th className="py-3 px-4 font-semibold">Refundable Dep.</th>
                    <th className="py-3 px-5 font-semibold text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-200">
                  {FLEET_VEHICLES.map((car) => (
                    <tr
                      key={car.id}
                      className="hover:bg-neutral-50 transition-colors"
                    >
                      <td className="py-3 px-5 font-semibold text-[#09090B]">
                        {car.name}
                        <span className="block text-xs font-normal text-neutral-500">
                          {car.category} · {car.seats} Seats
                        </span>
                      </td>
                      <td className="py-3 px-4 font-mono tabular-nums font-semibold text-[#09090B]">
                        ₹{car.rate1To4Days.toLocaleString('en-IN')}
                      </td>
                      <td className="py-3 px-4 font-mono tabular-nums font-bold text-[#DC2626]">
                        ₹{car.rate5To10Days.toLocaleString('en-IN')}
                      </td>
                      <td className="py-3 px-4 font-mono tabular-nums font-semibold text-[#09090B]">
                        ₹{car.rateMonthly.toLocaleString('en-IN')}
                      </td>
                      <td className="py-3 px-4 font-mono tabular-nums text-neutral-600">
                        ₹{car.securityDeposit.toLocaleString('en-IN')}
                      </td>
                      <td className="py-3 px-5 text-right">
                        <button
                          type="button"
                          onClick={() => {
                            triggerHaptic(12);
                            onSelectVehicle(car);
                          }}
                          className="haptic-press px-3.5 py-1.5 text-xs font-semibold text-white bg-[#09090B] hover:bg-[#DC2626] rounded-md cursor-pointer"
                        >
                          Book
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Rate Card Policy Strip */}
        <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-4 bg-[#09090B] text-white rounded-xl p-6">
          <div className="space-y-1">
            <div className="text-xs font-semibold uppercase tracking-wider text-[#DC2626]">
              Security Deposit (Refundable)
            </div>
            <div className="font-display text-base font-bold tabular-nums">
              {BRAND_CONFIG.depositRangeLabel}
            </div>
            <p className="text-xs text-neutral-400">
              Depending on car segment · instant UPI refund on return
            </p>
          </div>
          <div className="space-y-1 md:border-x md:border-neutral-800 md:px-6">
            <div className="text-xs font-semibold uppercase tracking-wider text-[#DC2626]">
              Daily KM Limit
            </div>
            <div className="font-display text-base font-bold tabular-nums">
              {BRAND_CONFIG.kmLimitPerDay} km/day (Extra KM: ₹{BRAND_CONFIG.extraKmRate}/km)
            </div>
            <p className="text-xs text-neutral-400">
              Pooled across multi-day self-drive &amp; outstation trips
            </p>
          </div>
          <div className="space-y-1 md:pl-2">
            <div className="text-xs font-semibold uppercase tracking-wider text-[#DC2626]">
              Fuel Policy
            </div>
            <div className="font-display text-base font-bold">
              {BRAND_CONFIG.fuelPolicy}
            </div>
            <p className="text-xs text-neutral-400">
              Return with the same fuel gauge level received at pickup
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
