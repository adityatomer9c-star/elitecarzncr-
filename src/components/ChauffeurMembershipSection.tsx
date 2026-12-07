import { Check } from 'lucide-react';
import { DRIVER_REVIEWS, RENTAL_PLANS, triggerHaptic } from '../data/fleetData';

interface ChauffeurMembershipSectionProps {
  onSelectPlan: (planName: string) => void;
}

export default function ChauffeurMembershipSection({
  onSelectPlan,
}: ChauffeurMembershipSectionProps) {
  return (
    <section id="chauffeur" className="py-18 lg:py-24 bg-[#09090B] text-white">
      <div className="max-w-7xl mx-auto px-6 lg:px-10 space-y-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-end">
          <div className="lg:col-span-7 space-y-3">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#DC2626]">
              1 to 4 Days · 5 to 10 Days · Monthly Plans
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-white">
              Transparent pricing with 250 km/day limit &amp; Same-to-Same fuel.
            </h2>
          </div>
          <div className="lg:col-span-5 text-sm sm:text-base text-neutral-300 leading-relaxed">
            Well-maintained cars, easy booking, complete safety &amp; 24/7 support—with ₹5,000–₹10,000 refundable security deposit returned on UPI.
          </div>
        </div>

        <div id="membership" className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {RENTAL_PLANS.map((plan, index) => (
            <div
              key={plan.id}
              className={`haptic-card rounded-xl p-6 sm:p-7 flex flex-col justify-between gap-8 border ${
                index === 1
                  ? 'bg-neutral-900 border-[#DC2626]'
                  : 'bg-[#121215] border-neutral-800'
              }`}
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-2 text-xs text-neutral-400">
                  <span>{plan.cadence}</span>
                  <span className="font-mono tabular-nums text-[#DC2626] font-semibold">
                    {plan.priceLabel}
                  </span>
                </div>

                <h3 className="font-display text-xl font-bold text-white tracking-wide">
                  {plan.name}
                </h3>

                <p className="text-sm text-neutral-300 leading-relaxed">{plan.summary}</p>

                <ul className="space-y-2.5 pt-2">
                  {plan.perks.map((perk) => (
                    <li
                      key={perk}
                      className="flex items-start gap-2.5 text-sm text-neutral-200"
                    >
                      <Check
                        className="w-4 h-4 text-[#DC2626] mt-0.5 shrink-0"
                        aria-hidden="true"
                      />
                      <span>{perk}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <button
                type="button"
                onClick={() => {
                  triggerHaptic([12, 16, 8]);
                  onSelectPlan(plan.name);
                }}
                className={`haptic-press w-full py-2.5 px-4 text-sm font-semibold rounded-lg cursor-pointer ${
                  index === 1
                    ? 'bg-[#DC2626] text-white hover:bg-[#B91C1C]'
                    : 'bg-white text-[#09090B] hover:bg-neutral-200'
                }`}
              >
                Enquire for {plan.name}
              </button>
            </div>
          ))}
        </div>

        <div className="pt-12 border-t border-neutral-800 grid grid-cols-1 lg:grid-cols-2 gap-8">
          {DRIVER_REVIEWS.map((review) => (
            <blockquote
              key={review.author}
              className="bg-[#121215] border border-neutral-800 rounded-xl p-6 sm:p-8 flex flex-col justify-between gap-6"
            >
              <p className="text-base sm:text-lg text-neutral-100 leading-relaxed">
                &ldquo;{review.quote}&rdquo;
              </p>
              <footer className="pt-4 border-t border-neutral-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <div className="text-sm font-semibold text-white">{review.author}</div>
                  <div className="text-xs text-neutral-400">
                    {review.area} · {review.vehicle}
                  </div>
                </div>
                <div className="text-xs font-mono text-[#DC2626] font-semibold">
                  {review.tripType}
                </div>
              </footer>
            </blockquote>
          ))}
        </div>
      </div>
    </section>
  );
}
