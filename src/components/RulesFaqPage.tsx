import { useState } from 'react';
import { ChevronDown, FileCheck2, Fuel, Gauge, MessageCircle, ShieldCheck } from 'lucide-react';
import {
  BRAND_CONFIG,
  PageRoute,
  RENTAL_FAQS,
  buildWhatsAppUrl,
  triggerHaptic,
} from '../data/fleetData';

interface RulesFaqPageProps {
  onNavigate: (page: PageRoute) => void;
}

export default function RulesFaqPage({ onNavigate }: RulesFaqPageProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <div className="bg-[#FAFAFA]">
      {/* Page Header */}
      <section className="bg-[#09090B] text-white py-14 lg:py-18 border-b border-neutral-800">
        <div className="max-w-7xl mx-auto px-6 lg:px-10 space-y-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#DC2626]">
            Transparent Policies &amp; Instant KYC
          </p>
          <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-tight max-w-2xl">
            Simple rental rules. Zero hidden deductions.
          </h1>
          <p className="text-sm sm:text-base text-neutral-300 max-w-2xl leading-relaxed">
            Everything you need to know before picking up your self-drive car across Noida, Greater Noida, Ghaziabad, Gaur City, or Delhi NCR.
          </p>
        </div>
      </section>

      {/* Core Policy Cards */}
      <section className="py-14 lg:py-18 border-b border-neutral-200">
        <div className="max-w-7xl mx-auto px-6 lg:px-10">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            <div className="haptic-card bg-white border border-neutral-200 rounded-xl p-6 space-y-3">
              <div className="w-10 h-10 rounded-lg bg-[#09090B] text-white flex items-center justify-center">
                <ShieldCheck className="w-5 h-5 text-[#DC2626]" aria-hidden="true" />
              </div>
              <h2 className="font-display text-lg font-bold text-[#09090B]">
                Security Deposit
              </h2>
              <p className="font-mono tabular-nums text-sm font-semibold text-[#DC2626]">
                ₹5,000 – ₹10,000
              </p>
              <p className="text-xs text-neutral-600 leading-relaxed">
                100% refundable via UPI right at handover inspection upon return. ₹5k for Hatchbacks, ₹6k–₹7k for Compact SUVs/Ertiga, ₹10k for Innova/Scorpio/Thar/XUV500.
              </p>
            </div>

            <div className="haptic-card bg-white border border-neutral-200 rounded-xl p-6 space-y-3">
              <div className="w-10 h-10 rounded-lg bg-[#09090B] text-white flex items-center justify-center">
                <Gauge className="w-5 h-5 text-[#DC2626]" aria-hidden="true" />
              </div>
              <h2 className="font-display text-lg font-bold text-[#09090B]">
                Daily KM Limit
              </h2>
              <p className="font-mono tabular-nums text-sm font-semibold text-[#DC2626]">
                250 km/day · ₹12/km extra
              </p>
              <p className="text-xs text-neutral-600 leading-relaxed">
                Generous 250 km included per 24 hours, pooled across multi-day outstation bookings. Transparent ₹12/km only if you cross the pooled limit.
              </p>
            </div>

            <div className="haptic-card bg-white border border-neutral-200 rounded-xl p-6 space-y-3">
              <div className="w-10 h-10 rounded-lg bg-[#09090B] text-white flex items-center justify-center">
                <Fuel className="w-5 h-5 text-[#DC2626]" aria-hidden="true" />
              </div>
              <h2 className="font-display text-lg font-bold text-[#09090B]">
                Fuel &amp; FASTag
              </h2>
              <p className="text-sm font-semibold text-[#DC2626]">
                Same to Same (As received)
              </p>
              <p className="text-xs text-neutral-600 leading-relaxed">
                Simply return the car with the same fuel bar level recorded on pickup photos. All cars include active FASTag for expressway tolls.
              </p>
            </div>

            <div className="haptic-card bg-white border border-neutral-200 rounded-xl p-6 space-y-3">
              <div className="w-10 h-10 rounded-lg bg-[#09090B] text-white flex items-center justify-center">
                <FileCheck2 className="w-5 h-5 text-[#DC2626]" aria-hidden="true" />
              </div>
              <h2 className="font-display text-lg font-bold text-[#09090B]">
                Required KYC
              </h2>
              <p className="text-sm font-semibold text-[#DC2626]">
                Original DL + Aadhaar
              </p>
              <p className="text-xs text-neutral-600 leading-relaxed">
                Driver must be 21+ years old with a valid Original Indian Driving Licence plus Aadhaar Card or Passport at the time of delivery.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive FAQ + Direct WhatsApp CTA */}
      <section className="py-14 lg:py-20">
        <div className="max-w-4xl mx-auto px-6 lg:px-10 space-y-8">
          <div className="space-y-2">
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#09090B]">
              Frequently Asked Questions
            </h2>
            <p className="text-sm text-neutral-600">
              Tap any question below or message us directly for instant answers.
            </p>
          </div>

          <div className="space-y-3">
            {RENTAL_FAQS.map((faq, idx) => {
              const isOpen = openIndex === idx;
              return (
                <div
                  key={faq.question}
                  className={`bg-white border rounded-xl overflow-hidden transition-colors ${
                    isOpen ? 'border-[#DC2626]' : 'border-neutral-200'
                  }`}
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => {
                      triggerHaptic(10);
                      setOpenIndex(isOpen ? null : idx);
                    }}
                    className="haptic-press w-full px-6 py-4 text-left flex items-center justify-between gap-4 cursor-pointer"
                  >
                    <span className="font-display font-semibold text-base text-[#09090B]">
                      {faq.question}
                    </span>
                    <ChevronDown
                      className={`w-4 h-4 shrink-0 text-[#DC2626] transition-transform duration-200 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                  {isOpen && (
                    <div className="px-6 pb-5 pt-1 text-sm text-neutral-600 leading-relaxed border-t border-neutral-100">
                      {faq.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div className="bg-[#09090B] text-white rounded-xl p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
            <div className="space-y-1.5">
              <h3 className="font-display text-xl font-bold">
                Ready to verify KYC &amp; book your car?
              </h3>
              <p className="text-sm text-neutral-300">
                Owner: <span className="text-white font-medium">{BRAND_CONFIG.ownerName}</span> · Call/WhatsApp{' '}
                <span className="font-mono tabular-nums text-white">{BRAND_CONFIG.rawPhone}</span> /{' '}
                <span className="font-mono tabular-nums text-white">{BRAND_CONFIG.secondaryRawPhone}</span>.
              </p>
            </div>
            <div className="flex flex-wrap gap-3 shrink-0">
              <button
                type="button"
                onClick={() => {
                  triggerHaptic(12);
                  onNavigate('fleet');
                }}
                className="haptic-press px-5 py-2.5 text-sm font-semibold text-[#09090B] bg-white hover:bg-neutral-200 rounded-lg cursor-pointer"
              >
                Explore 13 Cars
              </button>
              <a
                href={buildWhatsAppUrl('Hi Elite Carz, I read the KYC & rental rules and want to book a car.')}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => triggerHaptic(12)}
                className="haptic-press inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#DC2626] hover:bg-[#B91C1C] rounded-lg"
              >
                <MessageCircle className="w-4 h-4" aria-hidden="true" />
                <span>WhatsApp Now</span>
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
