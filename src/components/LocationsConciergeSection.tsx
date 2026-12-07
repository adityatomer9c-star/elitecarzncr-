import { useEffect, useState, FormEvent } from 'react';
import { CheckCircle2, Mail, MessageCircle, Phone, User } from 'lucide-react';
import {
  BRAND_CONFIG,
  DELIVERY_ZONES,
  DeliveryZoneId,
  buildWhatsAppUrl,
  triggerHaptic,
} from '../data/fleetData';

interface LocationsConciergeSectionProps {
  selectedZone: DeliveryZoneId;
  preselectedPlan?: string;
}

interface ConciergeErrors {
  name?: string;
  phone?: string;
  details?: string;
}

export default function LocationsConciergeSection({
  selectedZone,
  preselectedPlan,
}: LocationsConciergeSectionProps) {
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [areaName, setAreaName] = useState(
    DELIVERY_ZONES.find((z) => z.id === selectedZone)?.name ?? 'Noida'
  );
  const [requestType, setRequestType] = useState('1 to 4 Days Self-Drive');
  const [details, setDetails] = useState('');
  const [errors, setErrors] = useState<ConciergeErrors>({});
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    const matched = DELIVERY_ZONES.find((z) => z.id === selectedZone);
    if (matched) setAreaName(matched.name);
  }, [selectedZone]);

  useEffect(() => {
    if (!preselectedPlan) return;
    setRequestType(preselectedPlan);
  }, [preselectedPlan]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    triggerHaptic([14, 18, 10]);
    const nextErrors: ConciergeErrors = {};
    if (fullName.trim().length < 2) {
      nextErrors.name = 'Please enter your name.';
    }
    if (phone.trim().replace(/\D/g, '').length < 10) {
      nextErrors.phone = 'Please enter a valid 10-digit WhatsApp/mobile number.';
    }
    if (details.trim().length < 8) {
      nextErrors.details = 'Share car name, pickup date, and Noida/NCR area.';
    }
    setErrors(nextErrors);

    if (Object.keys(nextErrors).length === 0) {
      setSubmitted(true);
    }
  };

  const directWhatsAppUrl = buildWhatsAppUrl(
    `Hi Elite Carz (${areaName}), I want to book a car. Please share availability.`
  );

  return (
    <section id="locations" className="py-18 lg:py-24 bg-[#FAFAFA]">
      <div className="max-w-7xl mx-auto px-6 lg:px-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* Left Column: Direct WhatsApp, Phone & Email Card */}
          <div className="lg:col-span-5 space-y-6">
            <div className="space-y-2.5">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#DC2626]">
                24/7 Delhi NCR Booking Desk
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#09090B]">
                Book fast in Noida, Gaur City or Ghaziabad.
              </h2>
              <p className="text-sm sm:text-base text-neutral-600 leading-relaxed">
                Call or WhatsApp directly for live car photos, availability, and doorstep delivery—or drop your details for an instant callback.
              </p>
            </div>

            <div className="bg-[#09090B] text-white border border-neutral-800 rounded-xl p-6 space-y-5">
              <div className="space-y-1">
                <h3 className="font-display text-lg font-bold text-white">
                  Elite Carz — {BRAND_CONFIG.tagline}
                </h3>
                <p className="text-sm text-neutral-400">
                  {BRAND_CONFIG.serviceAreaLabel}
                </p>
              </div>

              <div className="pt-4 border-t border-neutral-800 space-y-3 text-sm">
                <div className="flex items-center gap-3">
                  <User className="w-4 h-4 text-[#DC2626] shrink-0" aria-hidden="true" />
                  <span className="text-sm font-semibold text-white">
                    Owner: {BRAND_CONFIG.ownerName}
                  </span>
                </div>
                <div className="flex items-start gap-3">
                  <Phone className="w-4 h-4 text-[#DC2626] shrink-0 mt-0.5" aria-hidden="true" />
                  <div className="flex flex-col gap-1 font-mono tabular-nums text-sm font-semibold">
                    <a
                      href={`tel:${BRAND_CONFIG.rawPhone}`}
                      className="text-white hover:text-[#DC2626]"
                    >
                      {BRAND_CONFIG.displayPhone} ({BRAND_CONFIG.rawPhone})
                    </a>
                    <a
                      href={`tel:${BRAND_CONFIG.secondaryRawPhone}`}
                      className="text-white hover:text-[#DC2626]"
                    >
                      {BRAND_CONFIG.secondaryDisplayPhone} ({BRAND_CONFIG.secondaryRawPhone})
                    </a>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Mail className="w-4 h-4 text-[#DC2626] shrink-0" aria-hidden="true" />
                  <a
                    href={`mailto:${BRAND_CONFIG.email}`}
                    className="text-sm text-neutral-200 hover:text-white underline decoration-neutral-600"
                  >
                    {BRAND_CONFIG.email}
                  </a>
                </div>
                <p className="text-xs text-neutral-400 pt-1">
                  {BRAND_CONFIG.depositRangeLabel} · {BRAND_CONFIG.kmLimitPerDay} km/day (₹{BRAND_CONFIG.extraKmRate}/km extra) · Fuel: {BRAND_CONFIG.fuelPolicy}.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <a
                  href={directWhatsAppUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => triggerHaptic(12)}
                  className="haptic-press inline-flex items-center justify-center gap-2 py-3 px-4 text-sm font-semibold text-white bg-emerald-700 hover:bg-emerald-600 rounded-lg"
                >
                  <MessageCircle className="w-4 h-4" aria-hidden="true" />
                  <span>WhatsApp ({BRAND_CONFIG.rawPhone})</span>
                </a>
                <a
                  href={`tel:${BRAND_CONFIG.secondaryRawPhone}`}
                  onClick={() => triggerHaptic(12)}
                  className="haptic-press inline-flex items-center justify-center gap-2 py-3 px-4 text-sm font-semibold text-white bg-[#DC2626] hover:bg-[#B91C1C] rounded-lg font-mono tabular-nums"
                >
                  <Phone className="w-4 h-4" aria-hidden="true" />
                  <span>Call {BRAND_CONFIG.secondaryRawPhone}</span>
                </a>
              </div>
            </div>
          </div>

          {/* Right Column: High-Conversion Lead Form */}
          <div className="lg:col-span-7">
            <div className="bg-white border border-neutral-200 rounded-xl p-6 sm:p-8 shadow-xs">
              {submitted ? (
                <div className="py-10 text-center max-w-md mx-auto space-y-4">
                  <div className="w-12 h-12 rounded-full bg-red-100 text-[#DC2626] flex items-center justify-center mx-auto">
                    <CheckCircle2 className="w-6 h-6" aria-hidden="true" />
                  </div>
                  <h3 className="font-display text-2xl font-bold text-[#09090B]">
                    Callback Request Sent
                  </h3>
                  <p className="text-sm text-neutral-600 leading-relaxed">
                    Thank you, {fullName}. Our {areaName} dispatch team has received your{' '}
                    <span className="font-semibold text-[#09090B]">{requestType}</span> inquiry and will reach out on{' '}
                    <span className="font-mono tabular-nums font-semibold text-[#09090B]">{phone}</span> shortly.
                  </p>
                  <div className="flex flex-wrap justify-center gap-3 pt-2">
                    <a
                      href={buildWhatsAppUrl(
                        `Hi Elite Carz! I submitted a callback request.\nName: ${fullName}\nPhone: ${phone}\nArea: ${areaName}\nPlan: ${requestType}\nDetails: ${details}`
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="haptic-press inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-[#DC2626] hover:bg-[#B91C1C] rounded-lg"
                    >
                      <MessageCircle className="w-4 h-4" aria-hidden="true" />
                      <span>Send on WhatsApp</span>
                    </a>
                    <button
                      type="button"
                      onClick={() => {
                        triggerHaptic(10);
                        setFullName('');
                        setPhone('');
                        setDetails('');
                        setErrors({});
                        setSubmitted(false);
                      }}
                      className="haptic-press px-4 py-2 text-sm font-medium text-[#09090B] border border-neutral-300 rounded-lg hover:bg-neutral-50 cursor-pointer"
                    >
                      New Inquiry
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate className="space-y-5">
                  <div className="space-y-1">
                    <h3 className="font-display text-xl font-bold text-[#09090B]">
                      Request Callback or Lock Your Car
                    </h3>
                    <p className="text-sm text-neutral-500">
                      For self-drive cars, monthly plans, wedding fleets, or doorstep NCR delivery.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label htmlFor="concierge-name" className="block text-xs font-semibold text-[#09090B]">
                        Full Name
                      </label>
                      <input
                        id="concierge-name"
                        type="text"
                        value={fullName}
                        onChange={(e) => {
                          setFullName(e.target.value);
                          if (errors.name) setErrors((p) => ({ ...p, name: undefined }));
                        }}
                        placeholder="Aarav Sharma"
                        className={`w-full px-3.5 py-2.5 text-sm border rounded-lg focus:outline-none focus:ring-2 focus:ring-[#DC2626] ${
                          errors.name ? 'border-red-600' : 'border-neutral-300'
                        }`}
                      />
                      {errors.name && <p className="text-xs text-red-600">{errors.name}</p>}
                    </div>

                    <div className="space-y-1.5">
                      <label htmlFor="concierge-phone" className="block text-xs font-semibold text-[#09090B]">
                        WhatsApp / Mobile Number
                      </label>
                      <input
                        id="concierge-phone"
                        type="tel"
                        value={phone}
                        onChange={(e) => {
                          setPhone(e.target.value);
                          if (errors.phone) setErrors((p) => ({ ...p, phone: undefined }));
                        }}
                        placeholder="8743007876"
                        className={`w-full px-3.5 py-2.5 text-sm font-mono tabular-nums border rounded-lg focus:outline-none focus:ring-2 focus:ring-[#DC2626] ${
                          errors.phone ? 'border-red-600' : 'border-neutral-300'
                        }`}
                      />
                      {errors.phone && <p className="text-xs text-red-600">{errors.phone}</p>}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label htmlFor="concierge-area" className="block text-xs font-semibold text-[#09090B]">
                        Pickup Area
                      </label>
                      <select
                        id="concierge-area"
                        value={areaName}
                        onChange={(e) => setAreaName(e.target.value)}
                        className="w-full px-3.5 py-2.5 text-sm bg-white border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#DC2626]"
                      >
                        {DELIVERY_ZONES.map((z) => (
                          <option key={z.id} value={z.name}>
                            {z.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="space-y-1.5">
                      <label htmlFor="concierge-type" className="block text-xs font-semibold text-[#09090B]">
                        Package Type
                      </label>
                      <select
                        id="concierge-type"
                        value={requestType}
                        onChange={(e) => setRequestType(e.target.value)}
                        className="w-full px-3.5 py-2.5 text-sm bg-white border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#DC2626]"
                      >
                        <option>1 to 4 Days Self-Drive</option>
                        <option>5 to 10 Days Saver</option>
                        <option>Monthly Car Plans</option>
                      </select>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="concierge-details" className="block text-xs font-semibold text-[#09090B]">
                      Car &amp; Date Details
                    </label>
                    <textarea
                      id="concierge-details"
                      rows={3}
                      value={details}
                      onChange={(e) => {
                        setDetails(e.target.value);
                        if (errors.details) setErrors((p) => ({ ...p, details: undefined }));
                      }}
                      placeholder="Example: Need a Scorpio-N or Creta in Gaur City / Noida Sector 62 for 3 days."
                      className={`w-full px-3.5 py-2.5 text-sm border rounded-lg focus:outline-none focus:ring-2 focus:ring-[#DC2626] ${
                        errors.details ? 'border-red-600' : 'border-neutral-300'
                      }`}
                    />
                    {errors.details && <p className="text-xs text-red-600">{errors.details}</p>}
                  </div>

                  <button
                    type="submit"
                    className="haptic-press w-full sm:w-auto px-6 py-3 text-sm font-semibold text-white bg-[#DC2626] hover:bg-[#B91C1C] rounded-lg cursor-pointer"
                  >
                    Request Instant Callback
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
