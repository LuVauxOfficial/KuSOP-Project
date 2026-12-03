/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {
  ArrowDownLeft,
  ArrowRight,
  ArrowUpRight,
  Car,
  ChevronRight,
  History,
  Package,
  Plus,
  Utensils,
  Wallet,
} from 'lucide-react';
import { HERO_BANNER_IMAGE } from '../data/seedData';
import type { KuSOPState, RouteId } from '../types/kusop';
import { SafeImage } from './SafeImage';
import { NairaAmount } from './NairaAmount';

interface HomeDashboardProps {
  state: KuSOPState;
  onNavigate: (route: RouteId) => void;
}

const CORE_SERVICES: {
  id: RouteId;
  title: string;
  subtitle: string;
  icon: typeof Package;
}[] = [
  {
    id: 'delivery',
    title: 'KuSOP Delivery',
    subtitle: 'Instant & scheduled EV dispatch',
    icon: Package,
  },
  {
    id: 'food',
    title: 'KuSOP Food',
    subtitle: 'Uyo local kitchens delivered hot',
    icon: Utensils,
  },
  {
    id: 'wallet',
    title: 'Wallet and Payments',
    subtitle: 'Airtime, data, cables, electricity & funds',
    icon: Wallet,
  },
  {
    id: 'ev',
    title: 'EV Service',
    subtitle: 'Buy, Pay Small Small & Lease',
    icon: Car,
  },
];

export function HomeDashboard({ state, onNavigate }: HomeDashboardProps) {
  const firstName = state.profile.fullName.split(' ')[0] || 'Samuel';
  const recentTxns = state.transactions.slice(0, 3);
  const readyPacksCount = state.stations.reduce(
    (sum, s) => sum + s.bays.filter((b) => b.status === 'Ready').length,
    0
  );

  return (
    <div className="space-y-5 lg:space-y-6">
      {/* Greeting Header */}
      <section className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-1.5">
        <div>
          <p className="text-xs font-medium text-gray-500">
            {state.profile.city} · {state.profile.tier}
          </p>
          <h2 className="font-display text-2xl lg:text-3xl font-bold text-gray-950 tracking-tight mt-0.5">
            Good morning, {firstName}
          </h2>
        </div>
        <p className="text-xs text-gray-500">
          Interactive prototype · All balances and transactions are simulated
        </p>
      </section>

      {/* KuSOP Demo Wallet (reduced height to ~2/3 while keeping full horizontal width) */}
      <section
        aria-label="KuSOP Wallet Summary"
        className="w-full rounded-2xl bg-[#0D4A31] text-white p-3 sm:p-3.5 flex flex-col justify-between shadow-sm"
      >
        <div className="flex items-center justify-between gap-2">
          <div>
            <span className="text-[11px] font-medium text-emerald-200 block">
              KuSOP Demo Wallet
            </span>
            <p className="text-[11px] text-emerald-200/80 mt-0.5">Available Balance</p>
            <p
              data-testid="home-wallet-balance"
              className="text-[clamp(1.25rem,5.5vw,1.625rem)] font-semibold tracking-tight leading-tight mt-0.5"
            >
              <NairaAmount amount={state.walletBalance} />
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('wallet')}
            className="min-h-[32px] px-2.5 rounded-xl text-xs font-medium text-emerald-100 hover:bg-white/10 transition-colors inline-flex items-center gap-1 self-start shrink-0"
          >
            <History className="w-3.5 h-3.5" aria-hidden="true" />
            <span>History</span>
          </button>
        </div>

        <div className="mt-2.5 pt-2.5 border-t border-white/15 flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => onNavigate('wallet')}
            className="flex-1 min-h-[38px] px-3 py-1.5 rounded-xl bg-[#22C55E] hover:bg-[#16A34A] text-gray-950 font-semibold text-xs inline-flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5 stroke-[2.5]" aria-hidden="true" />
            <span>Add Funds</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('activity')}
            className="min-h-[38px] px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/15 text-white font-medium text-xs inline-flex items-center justify-center gap-1 transition-colors whitespace-nowrap"
          >
            <span>Activity</span>
            <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>
      </section>

      {/* 4 Core Services Grid (Immediately after the Demo Wallet) */}
      <section aria-label="Core Services">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-display text-lg font-bold text-gray-950">
            KuSOP Services
          </h3>
          <button
            type="button"
            onClick={() => onNavigate('discover')}
            className="min-h-[40px] px-2 text-xs font-semibold text-[#0D4A31] hover:underline inline-flex items-center gap-1"
          >
            <span>Explore ecosystem</span>
            <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
          {CORE_SERVICES.map((svc) => {
            const Icon = svc.icon;
            return (
              <button
                key={svc.id}
                type="button"
                onClick={() => onNavigate(svc.id)}
                className="group text-left p-4 sm:p-5 rounded-2xl bg-[#EAF7F0] hover:bg-[#DCF1E5] border border-[#CFEAD9] transition-colors flex flex-col justify-between min-h-[132px]"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="w-11 h-11 rounded-2xl bg-[#0D4A31] text-white flex items-center justify-center shrink-0">
                    <Icon className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <ChevronRight
                    className="w-4 h-4 text-[#0D4A31]/60 group-hover:translate-x-0.5 transition-transform"
                    aria-hidden="true"
                  />
                </div>
                <div className="mt-4">
                  <span className="font-display font-bold text-sm sm:text-base text-gray-950 block">
                    {svc.title}
                  </span>
                  <span className="text-xs text-gray-600 mt-0.5 block leading-snug">
                    {svc.subtitle}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Promotional Green Mobility Banner */}
      <section
        aria-label="Featured green mobility highlight"
        className="relative rounded-3xl overflow-hidden bg-[#06281A] flex flex-col md:flex-row md:items-end md:min-h-[230px]"
      >
        <div className="relative h-40 w-full shrink-0 md:absolute md:inset-0 md:h-full">
          <SafeImage
            src={HERO_BANNER_IMAGE}
            alt="KuSOP electric delivery motorbike in Uyo urban corridor"
            className="w-full h-full object-cover object-center"
            fallbackTitle="KuSOP Electric Mobility"
          />
          <div className="hidden md:block absolute inset-0 bg-[linear-gradient(90deg,rgba(6,40,26,0.96)_0%,rgba(6,40,26,0.86)_58%,rgba(6,40,26,0.42)_100%)]" />
        </div>
        <div className="relative z-10 p-4 sm:p-5 md:p-6 w-full flex flex-col md:flex-row md:items-end justify-between gap-4 bg-[#06281A] md:bg-transparent">
          <div className="max-w-md">
            <p className="inline-block px-2.5 py-1 rounded-lg bg-[#0D4A31] border border-[#15734E] text-[11px] sm:text-xs font-semibold text-[#D1FAE5] leading-snug">
              Zero-Emission Urban Fleet · {readyPacksCount} Charged Packs Ready in Uyo
            </p>
            <h3 className="font-display text-lg sm:text-xl md:text-2xl font-bold text-white mt-2.5 leading-snug">
              Own an Electric Bike with Pay Small Small
            </h3>
            <p className="text-xs sm:text-sm text-[#E8F6EE] mt-1.5 leading-relaxed">
              Flexible 6 to 24 month plans with instant access to KuSOP battery swap hubs in Uyo, Akwa Ibom.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('ev-installment')}
            className="w-full md:w-auto min-h-[44px] px-5 py-2.5 rounded-2xl bg-white text-[#0D4A31] font-semibold text-sm inline-flex items-center justify-center gap-2 hover:bg-[#E8F6EE] transition-colors shrink-0 whitespace-nowrap shadow-sm"
          >
            <span>Explore Plans</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </section>

      {/* Secondary Promo Strip + Recent Transactions */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Quick Shortcuts / Live Status */}
        <section className="lg:col-span-5 bg-white rounded-3xl border border-gray-200/80 p-5 flex flex-col justify-between">
          <div>
            <h3 className="font-display text-base font-bold text-gray-950">
              Active Highlights
            </h3>
            <p className="text-xs text-gray-500 mt-0.5">
              Jump directly to your live demo orders & swap hubs in Uyo
            </p>

            <div className="mt-4 divide-y divide-gray-100">
              <button
                type="button"
                onClick={() => onNavigate('delivery-track')}
                className="w-full min-h-[56px] py-3 flex items-center justify-between gap-3 text-left hover:bg-gray-50/80 rounded-xl px-2 -mx-2 transition-colors"
              >
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-gray-950 truncate">
                    Track Delivery · {state.deliveries[0]?.trackingCode ?? 'None'}
                  </p>
                  <p className="text-xs text-gray-500 truncate mt-0.5">
                    {state.deliveries[0]?.status ?? 'No deliveries'} · {state.deliveries[0]?.etaText ?? ''}
                  </p>
                </div>
                <ChevronRight className="w-4 h-4 text-gray-400 shrink-0" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={() => onNavigate('food-track')}
                className="w-full min-h-[56px] py-3 flex items-center justify-between gap-3 text-left hover:bg-gray-50/80 rounded-xl px-2 -mx-2 transition-colors"
              >
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-gray-950 truncate">
                    Food Order · {state.foodOrders[0]?.orderCode ?? 'None'}
                  </p>
                  <p className="text-xs text-gray-500 truncate mt-0.5">
                    {state.foodOrders[0]?.restaurantName ?? 'Order a meal'} · {state.foodOrders[0]?.status ?? ''}
                  </p>
                </div>
                <ChevronRight className="w-4 h-4 text-gray-400 shrink-0" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={() => onNavigate('ev-swap')}
                className="w-full min-h-[56px] py-3 flex items-center justify-between gap-3 text-left hover:bg-gray-50/80 rounded-xl px-2 -mx-2 transition-colors"
              >
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-gray-950 truncate">
                    Nearest Hub · {state.stations[0]?.name}
                  </p>
                  <p className="text-xs text-gray-500 truncate mt-0.5">
                    {state.stations[0]?.distanceKm} km away · {state.stations[0]?.bays.filter((b) => b.status === 'Ready').length} packs ready
                  </p>
                </div>
                <ChevronRight className="w-4 h-4 text-gray-400 shrink-0" aria-hidden="true" />
              </button>
            </div>
          </div>
        </section>

        {/* Recent Wallet Transactions */}
        <section className="lg:col-span-7 bg-white rounded-3xl border border-gray-200/80 p-5">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h3 className="font-display text-base font-bold text-gray-950">
                Recent Transactions
              </h3>
              <p className="text-xs text-gray-500 mt-0.5">
                Latest activity across your KuSOP Wallet
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('wallet')}
              className="min-h-[40px] px-3 rounded-xl text-xs font-semibold text-[#0D4A31] bg-[#E8F6EE] hover:bg-[#D5EFE0] transition-colors"
            >
              View All
            </button>
          </div>

          {recentTxns.length === 0 ? (
            <p className="text-sm text-gray-500 py-8 text-center">
              No transactions recorded yet.
            </p>
          ) : (
            <ul className="divide-y divide-gray-100">
              {recentTxns.map((txn) => {
                const isCredit = txn.type === 'credit';
                return (
                  <li key={txn.id} className="py-3.5 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                          isCredit
                            ? 'bg-[#E8F6EE] text-[#16A34A]'
                            : 'bg-gray-100 text-gray-700'
                        }`}
                      >
                        {isCredit ? (
                          <ArrowDownLeft className="w-4 h-4" aria-hidden="true" />
                        ) : (
                          <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-gray-950 truncate">
                          {txn.title}
                        </p>
                        <p className="text-xs text-gray-500 truncate mt-0.5">
                          {txn.subtitle} · {txn.timestamp}
                        </p>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <span
                        className={`text-xs sm:text-sm font-semibold block ${
                          isCredit ? 'text-[#16A34A]' : 'text-gray-950'
                        }`}
                      >
                        <NairaAmount amount={txn.amount} prefix={isCredit ? '+' : '-'} />
                      </span>
                      <span className="text-[11px] text-gray-500 block">
                        {txn.status}
                      </span>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
