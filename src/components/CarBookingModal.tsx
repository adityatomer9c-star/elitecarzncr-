import { useEffect, useState, FormEvent } from 'react';
import { Check, CheckCircle2, MessageCircle, X } from 'lucide-react';
import {
  BRAND_CONFIG,
  DELIVERY_ZONES,
  DeliveryZoneId,
  Vehicle,
  buildWhatsAppUrl,
  triggerHaptic,
} from '../data/fleetData';

interface CarBookingModalProps {
  vehicle: Vehicle | null;
  initialZone: DeliveryZoneId;
  initialPickupDate: string;
  initialReturnDate: string;
  onClose: () => void;
}

interface BookingFormErrors {
  name?: string;
  phone?: string;
}

export default function CarBookingModal({
  vehicle,
  initialZone,
  initialPickupDate,
  initialReturnDate,
  onClose,
}: CarBookingModalProps) {
  const [zoneId, setZoneId] = useState<DeliveryZoneId>(initialZone);
  const [pickupDate, setPickupDate] = useState(initialPickupDate);
  const [returnDate, setReturnDate] = useState(initialReturnDate);
  const [durationPlan, setDurationPlan] = useState<'daily' | 'monthly'>('daily');
  const [driveOption, setDriveOption] = useState<'self' | 'chauffeur'>('self');
  const [doorstepDelivery, setDoorstepDelivery] = useState(true);
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [errors, setErrors] = useState<BookingFormErrors>({});
  const [bookingId, setBookingId] = useState<string | null>(null);

  useEffect(() => {
    if (!vehicle) return;
    setZoneId(initialZone);
    setPickupDate(initialPickupDate);
    setReturnDate(initialReturnDate);
    setDurationPlan('daily');
    setDriveOption('self');
    setDoorstepDelivery(true);
    setBookingId(null);
    setErrors({});
  }, [vehicle, initialZone, initialPickupDate, initialReturnDate]);

  useEffect(() => {
    if (!vehicle) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [vehicle, onClose]);

  if (!vehicle) return null;

  const startMs = new Date(pickupDate).getTime();
  const endMs = new Date(returnDate).getTime();
  const rawDays =
    Number.isFinite(startMs) && Number.isFinite(endMs) && endMs > startMs
      ? Math.max(1, Math.round((endMs - startMs) / (1000 * 60 * 60 * 24)))
      : 1;

  const isMonthly = durationPlan === 'monthly';
  const rentalDays = isMonthly ? 30 : rawDays;
  const isFiveToTenTier = !isMonthly && rentalDays >= 5;
  const activeDailyRate = isFiveToTenTier ? vehicle.rate5To10Days : vehicle.rate1To4Days;
  const tierLabel = isMonthly
    ? 'Monthly Plan (30 days)'
    : isFiveToTenTier
      ? '5–10 Days Saver Tier'
      : '1–4 Days Standard Tier';

  const baseRental = isMonthly ? vehicle.rateMonthly : activeDailyRate * rentalDays;
  const driverCost =
    driveOption === 'chauffeur' ? vehicle.chauffeurRatePerDay * rentalDays : 0;
  const deliveryFee = doorstepDelivery ? 400 : 0;
  const totalPayable = baseRental + driverCost + deliveryFee;

  const selectedZoneName =
    DELIVERY_ZONES.find((z) => z.id === zoneId)?.name ?? 'Noida / Delhi NCR';

  const whatsappSummaryUrl = buildWhatsAppUrl(
    `Hi Elite Carz! Booking request:\nCar: ${vehicle.name}\nArea: ${selectedZoneName}\nPlan: ${tierLabel}\nDates: ${pickupDate} ${isMonthly ? '(30-day Monthly)' : `to ${returnDate} (${rentalDays} days)`}\nMode: ${driveOption === 'chauffeur' ? 'With Driver' : 'Self-Drive'}\nLimit: ${BRAND_CONFIG.kmLimitPerDay} km/day (Extra ₹${vehicle.extraKmRate}/km)\nFuel: ${BRAND_CONFIG.fuelPolicy}\nRefundable Deposit: ₹${vehicle.securityDeposit.toLocaleString('en-IN')}\nEstimated Rental: ₹${totalPayable.toLocaleString('en-IN')}\nName: ${customerName || 'Guest'}\nMobile: ${customerPhone || 'Shared on WhatsApp'}`
  );

  const handleConfirmBooking = (e: FormEvent) => {
    e.preventDefault();
    triggerHaptic([14, 18, 10]);
    const nextErrors: BookingFormErrors = {};
    if (customerName.trim().length < 2) {
      nextErrors.name = 'Enter your full name.';
    }
    if (customerPhone.trim().replace(/\D/g, '').length < 10) {
      nextErrors.phone = 'Enter a valid 10-digit WhatsApp / mobile number.';
    }
    setErrors(nextErrors);

    if (Object.keys(nextErrors).length === 0) {
      const code = `EC-${Math.floor(1000 + Math.random() * 9000)}`;
      setBookingId(code);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="booking-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/70 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="w-full max-w-4xl max-h-[92vh] overflow-y-auto bg-white border border-neutral-200 rounded-xl shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 z-10 bg-[#09090B] text-white border-b border-neutral-800 px-6 py-4 flex items-center justify-between gap-4">
          <div>
            <div className="text-xs text-[#DC2626] font-semibold">
              {vehicle.category} · {vehicle.fuelType} · {vehicle.transmission}
            </div>
            <h3
              id="booking-modal-title"
              className="font-display text-xl sm:text-2xl font-bold text-white"
            >
              {vehicle.name}
            </h3>
          </div>
          <button
            type="button"
            onClick={() => {
              triggerHaptic(8);
              onClose();
            }}
            aria-label="Close booking dialog"
            className="haptic-press w-9 h-9 inline-flex items-center justify-center rounded-lg border border-neutral-700 text-neutral-300 hover:text-white hover:bg-neutral-800 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-5 space-y-5">
            <div className="aspect-[4/3] rounded-lg overflow-hidden border border-neutral-200 bg-neutral-100">
              <img
                src={vehicle.image}
                alt={vehicle.imageAlt}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>

            {/* 3-Tier Tariff Summary */}
            <div className="grid grid-cols-3 divide-x divide-neutral-200 rounded-lg border border-neutral-200 bg-neutral-50 text-center">
              <div className="p-2.5">
                <div className="text-[11px] text-neutral-500">1–4 Days</div>
                <div className="font-mono tabular-nums text-sm font-bold text-[#09090B] mt-0.5">
                  ₹{vehicle.rate1To4Days.toLocaleString('en-IN')}
                </div>
              </div>
              <div className="p-2.5">
                <div className="text-[11px] text-neutral-500">5–10 Days</div>
                <div className="font-mono tabular-nums text-sm font-bold text-[#DC2626] mt-0.5">
                  ₹{vehicle.rate5To10Days.toLocaleString('en-IN')}
                </div>
              </div>
              <div className="p-2.5">
                <div className="text-[11px] text-neutral-500">Monthly</div>
                <div className="font-mono tabular-nums text-sm font-bold text-[#09090B] mt-0.5">
                  ₹{vehicle.rateMonthly.toLocaleString('en-IN')}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="p-3 rounded-lg bg-neutral-50 border border-neutral-200">
                <div className="text-neutral-500">Daily KM Limit</div>
                <div className="font-mono tabular-nums font-semibold text-[#09090B] mt-0.5">
                  {BRAND_CONFIG.kmLimitPerDay} km/d (₹{vehicle.extraKmRate}/km extra)
                </div>
              </div>
              <div className="p-3 rounded-lg bg-neutral-50 border border-neutral-200">
                <div className="text-neutral-500">Refundable Deposit</div>
                <div className="font-mono tabular-nums font-semibold text-[#09090B] mt-0.5">
                  ₹{vehicle.securityDeposit.toLocaleString('en-IN')}
                </div>
              </div>
              <div className="p-3 rounded-lg bg-neutral-50 border border-neutral-200 col-span-2">
                <div className="text-neutral-500">Fuel Policy</div>
                <div className="font-semibold text-[#09090B] mt-0.5">
                  {BRAND_CONFIG.fuelPolicy}
                </div>
              </div>
            </div>

            <div className="space-y-2 pt-1">
              <p className="text-xs font-semibold text-neutral-500">KYC &amp; Included Benefits</p>
              <ul className="space-y-2">
                {vehicle.highlights.map((item) => (
                  <li key={item} className="flex items-start gap-2 text-sm text-neutral-700">
                    <Check className="w-4 h-4 text-[#DC2626] shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{item}</span>
                  </li>
                ))}
                <li className="flex items-start gap-2 text-sm text-neutral-700">
                  <Check className="w-4 h-4 text-[#DC2626] shrink-0 mt-0.5" aria-hidden="true" />
                  <span>Original Driving Licence &amp; Aadhaar / Passport required at handover</span>
                </li>
              </ul>
            </div>
          </div>

          <div className="lg:col-span-7">
            {bookingId ? (
              <div className="bg-neutral-50 border border-neutral-200 rounded-xl p-6 sm:p-8 space-y-5">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-red-100 text-[#DC2626] flex items-center justify-center shrink-0">
                    <CheckCircle2 className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <div>
                    <div className="text-xs font-mono tabular-nums text-[#DC2626] font-semibold">
                      Booking Ref: {bookingId}
                    </div>
                    <h4 className="font-display text-xl font-bold text-[#09090B]">
                      Booking Request Confirmed
                    </h4>
                  </div>
                </div>

                <p className="text-sm text-neutral-600 leading-relaxed">
                  Thank you, <span className="font-semibold text-[#09090B]">{customerName}</span>. Our{' '}
                  {selectedZoneName} dispatch team has logged your{' '}
                  <span className="font-semibold text-[#09090B]">{vehicle.name}</span> booking and will confirm on{' '}
                  <span className="font-mono tabular-nums font-semibold text-[#09090B]">{customerPhone}</span>.
                </p>

                <div className="bg-white border border-neutral-200 rounded-lg p-4 space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-neutral-600">Pickup Area</span>
                    <span className="font-semibold text-[#09090B]">{selectedZoneName}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-neutral-600">Plan &amp; Duration</span>
                    <span className="font-mono tabular-nums text-[#09090B]">
                      {tierLabel}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-neutral-600">Refundable Deposit</span>
                    <span className="font-mono tabular-nums text-[#09090B]">
                      ₹{vehicle.securityDeposit.toLocaleString('en-IN')}
                    </span>
                  </div>
                  <div className="flex justify-between pt-2 border-t border-neutral-200">
                    <span className="font-semibold text-[#09090B]">Estimated Rental</span>
                    <span className="font-mono tabular-nums font-bold text-[#DC2626]">
                      ₹{totalPayable.toLocaleString('en-IN')}
                    </span>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-3">
                  <a
                    href={whatsappSummaryUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => triggerHaptic(12)}
                    className="haptic-press flex-1 inline-flex items-center justify-center gap-2 py-2.5 px-4 text-sm font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg"
                  >
                    <MessageCircle className="w-4 h-4" aria-hidden="true" />
                    <span>Send Slip on WhatsApp</span>
                  </a>
                  <button
                    type="button"
                    onClick={onClose}
                    className="haptic-press py-2.5 px-5 text-sm font-semibold text-[#09090B] border border-neutral-300 bg-white hover:bg-neutral-50 rounded-lg cursor-pointer"
                  >
                    Close
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleConfirmBooking} noValidate className="space-y-5">
                {/* Plan Switcher: Daily vs Monthly */}
                <div className="space-y-1.5">
                  <span className="block text-xs font-semibold text-neutral-700">
                    Select Package Type
                  </span>
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        triggerHaptic(10);
                        setDurationPlan('daily');
                      }}
                      className={`haptic-press p-3 rounded-lg border text-left cursor-pointer ${
                        durationPlan === 'daily'
                          ? 'border-[#DC2626] bg-red-50/50'
                          : 'border-neutral-200 hover:border-neutral-400'
                      }`}
                    >
                      <div className="text-sm font-semibold text-[#09090B]">Daily / Multi-Day</div>
                      <div className="text-xs font-mono tabular-nums text-neutral-600">
                        1–4d: ₹{vehicle.rate1To4Days.toLocaleString('en-IN')} · 5–10d: ₹{vehicle.rate5To10Days.toLocaleString('en-IN')}
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        triggerHaptic(10);
                        setDurationPlan('monthly');
                      }}
                      className={`haptic-press p-3 rounded-lg border text-left cursor-pointer ${
                        durationPlan === 'monthly'
                          ? 'border-[#DC2626] bg-red-50/50'
                          : 'border-neutral-200 hover:border-neutral-400'
                      }`}
                    >
                      <div className="text-sm font-semibold text-[#09090B]">Monthly Plan (30d)</div>
                      <div className="text-xs font-mono tabular-nums text-neutral-600">
                        Flat ₹{vehicle.rateMonthly.toLocaleString('en-IN')}/mo
                      </div>
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="space-y-1.5">
                    <label htmlFor="modal-zone" className="block text-xs font-semibold text-neutral-700">
                      Delhi NCR Pickup Area
                    </label>
                    <select
                      id="modal-zone"
                      value={zoneId}
                      onChange={(e) => setZoneId(e.target.value as DeliveryZoneId)}
                      className="w-full px-3 py-2 text-sm bg-white border border-neutral-300 rounded-lg text-[#09090B] focus:outline-none focus:ring-2 focus:ring-[#DC2626]"
                    >
                      {DELIVERY_ZONES.map((z) => (
                        <option key={z.id} value={z.id}>
                          {z.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="modal-pickup" className="block text-xs font-semibold text-neutral-700">
                      {isMonthly ? 'Start Date' : 'Pickup Date'}
                    </label>
                    <input
                      id="modal-pickup"
                      type="date"
                      value={pickupDate}
                      onChange={(e) => setPickupDate(e.target.value)}
                      className="w-full px-3 py-2 text-sm font-mono tabular-nums bg-white border border-neutral-300 rounded-lg text-[#09090B] focus:outline-none focus:ring-2 focus:ring-[#DC2626]"
                    />
                  </div>

                  {!isMonthly ? (
                    <div className="space-y-1.5">
                      <label htmlFor="modal-return" className="block text-xs font-semibold text-neutral-700">
                        Return Date
                      </label>
                      <input
                        id="modal-return"
                        type="date"
                        value={returnDate}
                        min={pickupDate}
                        onChange={(e) => setReturnDate(e.target.value)}
                        className="w-full px-3 py-2 text-sm font-mono tabular-nums bg-white border border-neutral-300 rounded-lg text-[#09090B] focus:outline-none focus:ring-2 focus:ring-[#DC2626]"
                      />
                    </div>
                  ) : (
                    <div className="space-y-1.5">
                      <span className="block text-xs font-semibold text-neutral-700">Duration</span>
                      <div className="px-3 py-2 text-sm font-mono tabular-nums bg-neutral-100 border border-neutral-200 rounded-lg text-[#09090B]">
                        30 Days Fixed
                      </div>
                    </div>
                  )}
                </div>

                <div className="space-y-1.5">
                  <span className="block text-xs font-semibold text-neutral-700">Rental Mode</span>
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        triggerHaptic(10);
                        setDriveOption('self');
                      }}
                      className={`haptic-press p-3 rounded-lg border text-left cursor-pointer ${
                        driveOption === 'self'
                          ? 'border-[#DC2626] bg-red-50/50'
                          : 'border-neutral-200 hover:border-neutral-400'
                      }`}
                    >
                      <div className="text-sm font-semibold text-[#09090B]">Self-Drive</div>
                      <div className="text-xs text-neutral-500">Drive yourself</div>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        triggerHaptic(10);
                        setDriveOption('chauffeur');
                      }}
                      className={`haptic-press p-3 rounded-lg border text-left cursor-pointer ${
                        driveOption === 'chauffeur'
                          ? 'border-[#DC2626] bg-red-50/50'
                          : 'border-neutral-200 hover:border-neutral-400'
                      }`}
                    >
                      <div className="text-sm font-semibold text-[#09090B]">With Driver</div>
                      <div className="text-xs font-mono tabular-nums text-neutral-500">
                        +₹{vehicle.chauffeurRatePerDay.toLocaleString('en-IN')}/day
                      </div>
                    </button>
                  </div>
                </div>

                <label className="flex items-center justify-between gap-3 p-3 rounded-lg border border-neutral-200 cursor-pointer hover:border-neutral-400">
                  <div>
                    <div className="text-xs font-semibold text-[#09090B]">
                      Doorstep Delivery in Noida / Gaur City / Ghaziabad / Delhi NCR
                    </div>
                    <div className="text-xs font-mono tabular-nums text-neutral-500">
                      ₹400 flat pickup &amp; drop convenience (or Free office pickup)
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={doorstepDelivery}
                    onChange={(e) => {
                      triggerHaptic(8);
                      setDoorstepDelivery(e.target.checked);
                    }}
                    className="w-4 h-4 accent-[#DC2626]"
                  />
                </label>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label htmlFor="guest-name" className="block text-xs font-semibold text-neutral-700">
                      Your Name
                    </label>
                    <input
                      id="guest-name"
                      type="text"
                      value={customerName}
                      onChange={(e) => {
                        setCustomerName(e.target.value);
                        if (errors.name) setErrors((p) => ({ ...p, name: undefined }));
                      }}
                      placeholder="Rohan Verma"
                      className={`w-full px-3 py-2 text-sm border rounded-lg focus:outline-none focus:ring-2 focus:ring-[#DC2626] ${
                        errors.name ? 'border-red-600' : 'border-neutral-300'
                      }`}
                    />
                    {errors.name && <p className="text-xs text-red-600">{errors.name}</p>}
                  </div>

                  <div className="space-y-1">
                    <label htmlFor="guest-phone" className="block text-xs font-semibold text-neutral-700">
                      WhatsApp / Mobile Number
                    </label>
                    <input
                      id="guest-phone"
                      type="tel"
                      value={customerPhone}
                      onChange={(e) => {
                        setCustomerPhone(e.target.value);
                        if (errors.phone) setErrors((p) => ({ ...p, phone: undefined }));
                      }}
                      placeholder="8743007876"
                      className={`w-full px-3 py-2 text-sm font-mono tabular-nums border rounded-lg focus:outline-none focus:ring-2 focus:ring-[#DC2626] ${
                        errors.phone ? 'border-red-600' : 'border-neutral-300'
                      }`}
                    />
                    {errors.phone && <p className="text-xs text-red-600">{errors.phone}</p>}
                  </div>
                </div>

                <div className="bg-neutral-50 border border-neutral-200 rounded-lg p-4 space-y-2 text-sm">
                  <div className="flex justify-between text-neutral-600">
                    <span>
                      {isMonthly
                        ? 'Monthly Rental (30 days)'
                        : `${tierLabel} (${rentalDays}d × ₹${activeDailyRate.toLocaleString('en-IN')})`}
                    </span>
                    <span className="font-mono tabular-nums text-[#09090B]">
                      ₹{baseRental.toLocaleString('en-IN')}
                    </span>
                  </div>
                  {driverCost > 0 && (
                    <div className="flex justify-between text-neutral-600">
                      <span>Driver Charges</span>
                      <span className="font-mono tabular-nums text-[#09090B]">
                        ₹{driverCost.toLocaleString('en-IN')}
                      </span>
                    </div>
                  )}
                  {deliveryFee > 0 && (
                    <div className="flex justify-between text-neutral-600">
                      <span>Doorstep NCR Delivery</span>
                      <span className="font-mono tabular-nums text-[#09090B]">
                        ₹{deliveryFee.toLocaleString('en-IN')}
                      </span>
                    </div>
                  )}
                  <div className="flex justify-between pt-2 border-t border-neutral-200 font-bold text-[#09090B]">
                    <span>Estimated Rental (excl. ₹{vehicle.securityDeposit.toLocaleString('en-IN')} deposit)</span>
                    <span className="font-mono tabular-nums text-[#DC2626]">
                      ₹{totalPayable.toLocaleString('en-IN')}
                    </span>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-3">
                  <button
                    type="submit"
                    className="haptic-press flex-1 py-3 px-6 text-sm font-semibold text-white bg-[#DC2626] hover:bg-[#B91C1C] rounded-lg cursor-pointer"
                  >
                    Confirm Booking
                  </button>
                  <a
                    href={whatsappSummaryUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => triggerHaptic(12)}
                    className="haptic-press inline-flex items-center justify-center gap-2 py-3 px-5 text-sm font-semibold text-white bg-[#09090B] hover:bg-neutral-800 rounded-lg"
                  >
                    <MessageCircle className="w-4 h-4 text-emerald-400" aria-hidden="true" />
                    <span>Book via WhatsApp</span>
                  </a>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
