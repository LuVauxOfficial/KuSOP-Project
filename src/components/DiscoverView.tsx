import {
  BatteryCharging,
  Car,
  ChevronRight,
  Package,
  Utensils,
} from 'lucide-react';
import { HERO_BANNER_IMAGE } from '../data/seedData';
import type { KuSOPState, RouteId } from '../types/kusop';
import { SafeImage } from './SafeImage';

interface DiscoverViewProps {
  state?: KuSOPState;
  onNavigate: (route: RouteId) => void;
}

export function DiscoverView({ onNavigate }: DiscoverViewProps) {
  return (
    <div className="space-y-6">
      <div className="relative rounded-3xl overflow-hidden bg-[#06281A] flex flex-col md:flex-row md:items-end md:min-h-[210px]">
        <div className="relative h-40 w-full shrink-0 md:absolute md:inset-0 md:h-full">
          <SafeImage
            src={HERO_BANNER_IMAGE}
            alt="KuSOP electric mobility fleet"
            className="w-full h-full object-cover object-center"
            fallbackTitle="Discover KuSOP"
          />
          <div className="hidden md:block absolute inset-0 bg-[linear-gradient(90deg,rgba(6,40,26,0.96)_0%,rgba(6,40,26,0.85)_58%,rgba(6,40,26,0.42)_100%)]" />
        </div>
        <div className="relative z-10 p-4 sm:p-5 md:p-6 bg-[#06281A] md:bg-transparent">
          <p className="inline-block px-2.5 py-1 rounded-lg bg-[#0D4A31] border border-[#15734E] text-[11px] sm:text-xs font-semibold text-[#D1FAE5] leading-snug">
            Discover KuSOP Ecosystem
          </p>
          <h2 className="font-display text-lg sm:text-xl md:text-2xl font-bold text-white mt-2.5 leading-snug">
            Cleaner Cities, Everyday Convenience
          </h2>
          <p className="text-xs sm:text-sm text-[#E8F6EE] mt-1.5 max-w-xl leading-relaxed">
            Every parcel, hot meal, and battery swap in KuSOP reduces urban emissions while keeping daily commerce fast.
          </p>
        </div>
      </div>

      {/* Featured Journeys */}
      <section>
        <h3 className="font-display text-lg font-bold text-gray-950 mb-3">
          Recommended Experiences
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <button
            type="button"
            onClick={() => onNavigate('delivery-schedule')}
            className="text-left p-5 rounded-3xl bg-[#EAF7F0] hover:bg-[#DCF1E5] border border-[#CFEAD9] transition-colors flex items-start gap-4"
          >
            <div className="w-11 h-11 rounded-2xl bg-[#0D4A31] text-white flex items-center justify-center shrink-0">
              <Package className="w-5 h-5" aria-hidden="true" />
            </div>
            <div className="flex-1">
              <div className="flex items-center justify-between">
                <h4 className="font-display text-sm font-bold text-gray-950">
                  Eco-Batch Scheduled Delivery
                </h4>
                <ChevronRight className="w-4 h-4 text-[#0D4A31]" aria-hidden="true" />
              </div>
              <p className="text-xs text-gray-700 mt-1">
                Save ₦200 on every scheduled pickup window for recurring business deliveries.
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('food')}
            className="text-left p-5 rounded-3xl bg-[#EAF7F0] hover:bg-[#DCF1E5] border border-[#CFEAD9] transition-colors flex items-start gap-4"
          >
            <div className="w-11 h-11 rounded-2xl bg-[#0D4A31] text-white flex items-center justify-center shrink-0">
              <Utensils className="w-5 h-5" aria-hidden="true" />
            </div>
            <div className="flex-1">
              <div className="flex items-center justify-between">
                <h4 className="font-display text-sm font-bold text-gray-950">
                  Zero-Emission Food Kitchens
                </h4>
                <ChevronRight className="w-4 h-4 text-[#0D4A31]" aria-hidden="true" />
              </div>
              <p className="text-xs text-gray-700 mt-1">
                Explore Afang soup, Ekpang Nkukwo, and Annang suya delivered by silent e-scooters in Uyo.
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('swap-availability')}
            className="text-left p-5 rounded-3xl bg-[#EAF7F0] hover:bg-[#DCF1E5] border border-[#CFEAD9] transition-colors flex items-start gap-4"
          >
            <div className="w-11 h-11 rounded-2xl bg-[#0D4A31] text-white flex items-center justify-center shrink-0">
              <BatteryCharging className="w-5 h-5" aria-hidden="true" />
            </div>
            <div className="flex-1">
              <div className="flex items-center justify-between">
                <h4 className="font-display text-sm font-bold text-gray-950">
                  Live Battery Cabinet Status
                </h4>
                <ChevronRight className="w-4 h-4 text-[#0D4A31]" aria-hidden="true" />
              </div>
              <p className="text-xs text-gray-700 mt-1">
                Check real-time State of Charge across Ibom Plaza, Aka Road, and Shelter Afrique hubs in Uyo.
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('ev-installment')}
            className="text-left p-5 rounded-3xl bg-[#EAF7F0] hover:bg-[#DCF1E5] border border-[#CFEAD9] transition-colors flex items-start gap-4"
          >
            <div className="w-11 h-11 rounded-2xl bg-[#0D4A31] text-white flex items-center justify-center shrink-0">
              <Car className="w-5 h-5" aria-hidden="true" />
            </div>
            <div className="flex-1">
              <div className="flex items-center justify-between">
                <h4 className="font-display text-sm font-bold text-gray-950">
                  Pay Small Small EV Ownership
                </h4>
                <ChevronRight className="w-4 h-4 text-[#0D4A31]" aria-hidden="true" />
              </div>
              <p className="text-xs text-gray-700 mt-1">
                Calculate monthly installments for a KuSOP Volt S1 or Emerald Urban E4.
              </p>
            </div>
          </button>
        </div>
      </section>
    </div>
  );
}
