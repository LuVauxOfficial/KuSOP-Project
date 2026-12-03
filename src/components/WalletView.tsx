/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import {
  ArrowDownLeft,
  ArrowUpRight,
  Building2,
  CheckCircle2,
  CreditCard,
  Fingerprint,
  Hash,
  Lock,
  Plus,
  Smartphone,
  Tv,
  Wifi,
  Zap,
} from 'lucide-react';
import type { KuSOPState, RouteId, Transaction, TransactionCategory } from '../types/kusop';
import { formatNaira, type BillPaymentInput, type BillServiceType } from '../utils/kusopLogic';
import { NairaAmount } from './NairaAmount';

interface WalletViewProps {
  state: KuSOPState;
  onNavigate: (route: RouteId) => void;
  onFundWallet: (
    amount: number,
    method: 'Bank Transfer' | 'Debit Card' | 'USSD'
  ) => Transaction | null;
  onPayBill: (
    input: BillPaymentInput
  ) => { transaction: Transaction; token?: string } | null;
}

const PRESET_AMOUNTS = [5000, 10000, 25000, 50000];
const METHODS: {
  id: 'Bank Transfer' | 'Debit Card' | 'USSD';
  label: string;
  hint: string;
  icon: typeof Building2;
}[] = [
  { id: 'Bank Transfer', label: 'Bank Transfer', hint: 'Instant NIP virtual account', icon: Building2 },
  { id: 'Debit Card', label: 'Debit Card', hint: 'Verve, Visa & Mastercard', icon: CreditCard },
  { id: 'USSD', label: 'USSD Code', hint: '*737# / *901# / *894#', icon: Hash },
];

const FILTERS: { id: 'all' | TransactionCategory; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'wallet', label: 'Wallet & Bills' },
  { id: 'delivery', label: 'Delivery' },
  { id: 'food', label: 'Food' },
  { id: 'swap', label: 'Battery Swap' },
];

const BILL_SERVICES: {
  id: BillServiceType;
  label: string;
  subtitle: string;
  icon: typeof Smartphone;
  providers: string[];
  accountLabel: string;
  defaultAccount: string;
  presets: { label: string; amount: number }[];
}[] = [
  {
    id: 'Airtime',
    label: 'Airtime',
    subtitle: 'Instant top-up',
    icon: Smartphone,
    providers: ['MTN Nigeria', 'Airtel Nigeria', 'Glo', '9mobile'],
    accountLabel: 'Mobile Number',
    defaultAccount: '0802 555 0194',
    presets: [
      { label: '₦500', amount: 500 },
      { label: '₦1,000', amount: 1000 },
      { label: '₦2,000', amount: 2000 },
      { label: '₦5,000', amount: 5000 },
    ],
  },
  {
    id: 'Data',
    label: 'Data',
    subtitle: 'Mobile bundles',
    icon: Wifi,
    providers: ['MTN Data', 'Airtel Data', 'Glo Data', '9mobile Data'],
    accountLabel: 'Phone Number',
    defaultAccount: '0802 555 0194',
    presets: [
      { label: '1.5GB · ₦1,000', amount: 1000 },
      { label: '3GB · ₦1,800', amount: 1800 },
      { label: '10GB · ₦3,500', amount: 3500 },
      { label: '20GB · ₦6,000', amount: 6000 },
    ],
  },
  {
    id: 'Cable TV',
    label: 'Cable TV',
    subtitle: 'Decoder renewal',
    icon: Tv,
    providers: ['DStv', 'GOtv', 'StarTimes'],
    accountLabel: 'Smartcard / IUC Number',
    defaultAccount: '7029481503',
    presets: [
      { label: 'Nova · ₦1,900', amount: 1900 },
      { label: 'GOtv Jolli · ₦4,850', amount: 4850 },
      { label: 'Max · ₦7,200', amount: 7200 },
      { label: 'Compact · ₦15,700', amount: 15700 },
    ],
  },
  {
    id: 'Electricity',
    label: 'Electricity',
    subtitle: 'Prepaid & Postpaid',
    icon: Zap,
    providers: ['PHEDC (Akwa Ibom)', 'Ibom Power Prepaid', 'Ikeja Electric'],
    accountLabel: 'Meter Number',
    defaultAccount: '45091827364',
    presets: [
      { label: '₦2,000', amount: 2000 },
      { label: '₦5,000', amount: 5000 },
      { label: '₦10,000', amount: 10000 },
      { label: '₦20,000', amount: 20000 },
    ],
  },
];

export function WalletView({ state, onNavigate, onFundWallet, onPayBill }: WalletViewProps) {
  const walletLocked =
    state.biometricSecurity.requireForWalletActions &&
    !state.biometricSecurity.isUnlocked;
  const [amountInput, setAmountInput] = useState('15000');
  const [selectedMethod, setSelectedMethod] = useState<
    'Bank Transfer' | 'Debit Card' | 'USSD'
  >('Bank Transfer');
  const [filter, setFilter] = useState<'all' | TransactionCategory>('all');
  const [receipt, setReceipt] = useState<Transaction | null>(null);
  const [errorMsg, setErrorMsg] = useState('');

  // Wallet Payment Services state (Airtime, Data, Cable TV, Electricity)
  const [activeBillService, setActiveBillService] = useState<BillServiceType>('Airtime');
  const currentBillConfig =
    BILL_SERVICES.find((s) => s.id === activeBillService) ?? BILL_SERVICES[0];
  const [billProvider, setBillProvider] = useState(BILL_SERVICES[0].providers[0]);
  const [billAccount, setBillAccount] = useState(BILL_SERVICES[0].defaultAccount);
  const [billAmount, setBillAmount] = useState<number>(BILL_SERVICES[0].presets[1].amount);
  const [billPlanLabel, setBillPlanLabel] = useState<string>(BILL_SERVICES[0].presets[1].label);
  const [billReceipt, setBillReceipt] = useState<{
    transaction: Transaction;
    token?: string;
  } | null>(null);
  const [billError, setBillError] = useState('');

  const parsedAmount = Number(amountInput.replace(/[^0-9.]/g, ''));

  const handleSelectBillService = (svcId: BillServiceType) => {
    const cfg = BILL_SERVICES.find((s) => s.id === svcId) ?? BILL_SERVICES[0];
    setActiveBillService(svcId);
    setBillProvider(cfg.providers[0]);
    setBillAccount(cfg.defaultAccount);
    setBillAmount(cfg.presets[0].amount);
    setBillPlanLabel(cfg.presets[0].label);
    setBillError('');
    setBillReceipt(null);
  };

  const handleBillSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setBillError('');
    const result = onPayBill({
      serviceType: activeBillService,
      provider: billProvider,
      accountNumber: billAccount,
      amount: billAmount,
      planLabel: billPlanLabel,
    });
    if (result) {
      setBillReceipt(result);
    } else if (walletLocked) {
      setBillError(
        'Unlock your Biometric Security Vault on Profile to complete wallet payments.'
      );
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    if (!Number.isFinite(parsedAmount) || parsedAmount < 100) {
      setErrorMsg('Please enter an amount of at least ₦100.');
      return;
    }
    const created = onFundWallet(parsedAmount, selectedMethod);
    if (created) {
      setReceipt(created);
    }
  };

  const filteredTxns =
    filter === 'all'
      ? state.transactions
      : state.transactions.filter((t) => t.category === filter);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Balance + Wallet Payment Services + Add Funds Form */}
        <div className="lg:col-span-5 space-y-5">
          <section className="rounded-3xl bg-[#0D4A31] text-white p-5 sm:p-6">
            <p className="text-xs font-medium text-emerald-200">
              KuSOP Customer Wallet · Simulated NGN Account
            </p>
            <p
              data-testid="wallet-balance-display"
              className="text-[clamp(1.6rem,7vw,2.25rem)] font-semibold tracking-tight mt-2 leading-tight"
            >
              <NairaAmount amount={state.walletBalance} />
            </p>
            <p className="text-xs text-emerald-100/85 mt-2">
              Pay for Airtime, Data, Cable TV, Electricity, Delivery, Food, and EV swaps.
            </p>
          </section>

          {/* Wallet Payment Services (listed directly under the wallet) */}
          <section
            aria-label="Wallet Payment Services"
            data-testid="wallet-payment-services"
            className="bg-white rounded-3xl border border-gray-200/80 p-5 sm:p-6 space-y-4"
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <h2 className="font-display text-lg font-bold text-gray-950">
                  Wallet Payment Services
                </h2>
                <p className="text-xs text-gray-500 mt-0.5">
                  Pay everyday utility bills directly from your KuSOP Wallet
                </p>
              </div>
              {walletLocked && (
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-700 shrink-0">
                  <Lock className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Locked</span>
                </span>
              )}
            </div>

            {/* 4 Utility Service Tiles: Airtime, Data, Cable TV, Electricity */}
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-2 gap-2.5">
              {BILL_SERVICES.map((svc) => {
                const Icon = svc.icon;
                const active = activeBillService === svc.id;
                return (
                  <button
                    key={svc.id}
                    type="button"
                    onClick={() => handleSelectBillService(svc.id)}
                    className={`p-3 rounded-2xl border text-left transition-colors flex items-center gap-2.5 min-h-[58px] ${
                      active
                        ? 'bg-[#EAF7F0] border-[#0D4A31] text-[#0D4A31]'
                        : 'bg-[#F8FAF9] border-gray-200 text-gray-800 hover:bg-gray-100'
                    }`}
                  >
                    <div
                      className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                        active ? 'bg-[#0D4A31] text-white' : 'bg-white text-[#0D4A31] border border-gray-200'
                      }`}
                    >
                      <Icon className="w-4 h-4" aria-hidden="true" />
                    </div>
                    <div className="min-w-0">
                      <span className="text-xs sm:text-sm font-bold block truncate">
                        {svc.label}
                      </span>
                      <span className="text-[11px] text-gray-500 block truncate">
                        {svc.subtitle}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Active Utility Payment Form */}
            <form onSubmit={handleBillSubmit} className="space-y-3.5 pt-2 border-t border-gray-100">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="bill-provider-select"
                    className="block text-xs font-semibold text-gray-700 mb-1"
                  >
                    Provider
                  </label>
                  <select
                    id="bill-provider-select"
                    value={billProvider}
                    onChange={(e) => setBillProvider(e.target.value)}
                    className="w-full min-h-[42px] px-3 rounded-xl border border-gray-300 bg-white text-sm text-gray-950 focus:outline-2 focus:outline-[#0D4A31]"
                  >
                    {currentBillConfig.providers.map((p) => (
                      <option key={p} value={p}>
                        {p}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="bill-account-input"
                    className="block text-xs font-semibold text-gray-700 mb-1"
                  >
                    {currentBillConfig.accountLabel}
                  </label>
                  <input
                    id="bill-account-input"
                    type="text"
                    required
                    value={billAccount}
                    onChange={(e) => {
                      setBillAccount(e.target.value);
                      setBillError('');
                    }}
                    className="w-full min-h-[42px] px-3 rounded-xl border border-gray-300 text-sm text-gray-950 font-mono focus:outline-2 focus:outline-[#0D4A31]"
                  />
                </div>
              </div>

              <div>
                <p className="text-xs font-semibold text-gray-700 mb-1.5">
                  Select {activeBillService} Plan / Amount
                </p>
                <div className="grid grid-cols-2 gap-2">
                  {currentBillConfig.presets.map((preset) => {
                    const selected = billPlanLabel === preset.label && billAmount === preset.amount;
                    return (
                      <button
                        key={preset.label}
                        type="button"
                        onClick={() => {
                          setBillAmount(preset.amount);
                          setBillPlanLabel(preset.label);
                          setBillError('');
                        }}
                        className={`min-h-[40px] px-2.5 py-1.5 rounded-xl text-xs font-semibold border transition-colors text-left truncate ${
                          selected
                            ? 'bg-[#EAF7F0] border-[#0D4A31] text-[#0D4A31]'
                            : 'bg-gray-50 border-gray-200 text-gray-700 hover:bg-gray-100'
                        }`}
                      >
                        {preset.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {(activeBillService === 'Airtime' || activeBillService === 'Electricity') && (
                <div>
                  <label
                    htmlFor="bill-custom-amount"
                    className="block text-xs font-semibold text-gray-700 mb-1"
                  >
                    Amount (₦)
                  </label>
                  <input
                    id="bill-custom-amount"
                    type="number"
                    min={100}
                    max={500000}
                    step={100}
                    value={billAmount}
                    onChange={(e) => {
                      setBillAmount(Number(e.target.value));
                      setBillPlanLabel('');
                      setBillError('');
                    }}
                    className="w-full min-h-[42px] px-3 rounded-xl border border-gray-300 font-mono text-sm font-semibold text-gray-950 focus:outline-2 focus:outline-[#0D4A31]"
                  />
                </div>
              )}

              {billError && (
                <div
                  role="alert"
                  className="text-xs font-medium text-amber-900 bg-amber-50 border border-amber-200 rounded-xl p-3 space-y-2"
                >
                  <p>{billError}</p>
                  {walletLocked && (
                    <button
                      type="button"
                      onClick={() => onNavigate('profile')}
                      className="min-h-[36px] px-3 rounded-xl bg-[#0D4A31] text-white text-xs font-semibold inline-flex items-center gap-1.5"
                    >
                      <Fingerprint className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Unlock on Profile</span>
                    </button>
                  )}
                </div>
              )}

              <button
                type="submit"
                className="w-full min-h-[46px] px-4 py-2.5 rounded-2xl bg-[#0D4A31] hover:bg-[#115E3F] text-white text-sm font-semibold inline-flex items-center justify-center gap-1.5 transition-colors"
              >
                <span>Pay</span>
                <NairaAmount amount={billAmount || 0} className="text-white" />
                <span>for {activeBillService}</span>
              </button>
            </form>

            {billReceipt && (
              <div
                data-testid="bill-payment-receipt"
                className="p-4 rounded-2xl bg-[#EAF7F0] border border-[#BDE4CD] space-y-1"
              >
                <div className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-5 h-5 text-[#16A34A] shrink-0 mt-0.5" aria-hidden="true" />
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-[#0D4A31]">
                      {billReceipt.transaction.title} Paid
                    </p>
                    <p className="text-xs text-gray-700 mt-0.5">
                      Debited <NairaAmount amount={billReceipt.transaction.amount} className="font-semibold" /> · Ref {billReceipt.transaction.reference}
                    </p>
                    {billReceipt.token && (
                      <p className="text-xs font-mono font-bold text-[#0D4A31] mt-1.5 bg-white px-2.5 py-1.5 rounded-lg border border-[#CFEAD9]">
                        Token: {billReceipt.token}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            )}
          </section>

          <section className="bg-white rounded-3xl border border-gray-200/80 p-5 sm:p-6">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h2 className="font-display text-lg font-bold text-gray-950">
                  Add Funds (Demo)
                </h2>
                <p className="text-xs text-gray-500 mt-0.5">
                  Select a preset or enter a custom Naira amount to simulate instant funding.
                </p>
              </div>
              {walletLocked && (
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-700 shrink-0">
                  <Lock className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Locked</span>
                </span>
              )}
            </div>

            {walletLocked ? (
              <div
                data-testid="wallet-biometric-gate"
                className="mt-4 rounded-2xl bg-[#EAF7F0] border border-[#CFEAD9] p-5 space-y-3"
              >
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-xl bg-[#0D4A31] text-white flex items-center justify-center shrink-0">
                    <Fingerprint className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-gray-950">
                      Biometric Verification Required
                    </p>
                    <p className="text-xs text-gray-700 mt-1 leading-relaxed">
                      Wallet funding actions are protected by your {state.biometricSecurity.method} security lock. Authenticate on your Profile to unlock deposits.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('profile')}
                  className="w-full min-h-[46px] px-4 py-2.5 rounded-2xl bg-[#0D4A31] hover:bg-[#115E3F] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors"
                >
                  <Fingerprint className="w-4 h-4" aria-hidden="true" />
                  <span>Unlock on Profile</span>
                </button>
              </div>
            ) : (
            <form onSubmit={handleSubmit} className="mt-4 space-y-4">
              <div>
                <label
                  htmlFor="wallet-amount-input"
                  className="block text-xs font-semibold text-gray-700 mb-1.5"
                >
                  Amount (₦)
                </label>
                <input
                  id="wallet-amount-input"
                  type="number"
                  min={100}
                  max={5000000}
                  step={100}
                  value={amountInput}
                  onChange={(e) => {
                    setAmountInput(e.target.value);
                    setErrorMsg('');
                  }}
                  placeholder="Enter amount e.g. 25000"
                  className="w-full min-h-[46px] px-4 rounded-2xl border border-gray-300 bg-white font-mono text-base font-semibold text-gray-950 focus:outline-2 focus:outline-[#0D4A31]"
                />
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mt-2.5">
                  {PRESET_AMOUNTS.map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => {
                        setAmountInput(String(preset));
                        setErrorMsg('');
                      }}
                      className={`min-h-[40px] px-2 rounded-xl text-[11px] sm:text-xs font-semibold border transition-colors flex items-center justify-center ${
                        parsedAmount === preset
                          ? 'bg-[#E8F6EE] border-[#0D4A31] text-[#0D4A31]'
                          : 'bg-gray-50 border-gray-200 text-gray-700 hover:bg-gray-100'
                      }`}
                    >
                      <NairaAmount amount={preset} prefix="+" />
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className="block text-xs font-semibold text-gray-700 mb-2">
                  Payment Method
                </p>
                <div className="space-y-2">
                  {METHODS.map((m) => {
                    const Icon = m.icon;
                    const active = selectedMethod === m.id;
                    return (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => setSelectedMethod(m.id)}
                        className={`w-full min-h-[54px] px-3.5 py-2.5 rounded-2xl border flex items-center gap-3 text-left transition-colors ${
                          active
                            ? 'bg-[#EAF7F0] border-[#0D4A31] text-[#0D4A31]'
                            : 'bg-white border-gray-200 text-gray-800 hover:bg-gray-50'
                        }`}
                      >
                        <div
                          className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                            active ? 'bg-[#0D4A31] text-white' : 'bg-gray-100 text-gray-600'
                          }`}
                        >
                          <Icon className="w-4 h-4" aria-hidden="true" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <span className="text-sm font-semibold block">{m.label}</span>
                          <span className="text-xs text-gray-500 block">{m.hint}</span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {errorMsg && (
                <p role="alert" className="text-xs font-medium text-red-700 bg-red-50 border border-red-200 rounded-xl px-3 py-2">
                  {errorMsg}
                </p>
              )}

              <button
                type="submit"
                className="w-full min-h-[48px] px-5 py-3 rounded-2xl bg-[#0D4A31] hover:bg-[#115E3F] text-white font-semibold text-sm inline-flex items-center justify-center gap-2 transition-colors"
              >
                <Plus className="w-4 h-4" aria-hidden="true" />
                <span>Complete Demo Funding</span>
              </button>
            </form>
            )}

            {receipt && (
              <div
                data-testid="wallet-funding-receipt"
                className="mt-4 p-4 rounded-2xl bg-[#EAF7F0] border border-[#BDE4CD]"
              >
                <div className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-5 h-5 text-[#16A34A] shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <p className="text-sm font-bold text-[#0D4A31]">
                      Simulated Top-Up Successful
                    </p>
                    <p className="text-xs text-gray-700 mt-1">
                      Credited <NairaAmount amount={receipt.amount} className="font-semibold" /> via {selectedMethod}.
                    </p>
                    <p className="text-[11px] font-mono text-gray-600 mt-1">
                      Ref: {receipt.reference} · {receipt.timestamp}
                    </p>
                  </div>
                </div>
              </div>
            )}
          </section>
        </div>

        {/* Right Column: Transaction Ledger */}
        <section className="lg:col-span-7 bg-white rounded-3xl border border-gray-200/80 p-5 sm:p-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
            <div>
              <h2 className="font-display text-lg font-bold text-gray-950">
                Transaction Ledger
              </h2>
              <p className="text-xs text-gray-500 mt-0.5">
                {filteredTxns.length} record{filteredTxns.length === 1 ? '' : 's'} shown
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-1 p-1 bg-gray-100 rounded-xl">
              {FILTERS.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setFilter(f.id)}
                  className={`min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                    filter === f.id
                      ? 'bg-white text-[#0D4A31] font-semibold shadow-xs'
                      : 'text-gray-600 hover:text-gray-950'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          {filteredTxns.length === 0 ? (
            <div className="py-12 text-center">
              <p className="text-sm font-medium text-gray-600">
                No transactions in this category yet.
              </p>
              <p className="text-xs text-gray-500 mt-1">
                Try funding your wallet or booking a KuSOP service.
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-gray-100">
              {filteredTxns.map((txn) => {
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
                          {txn.subtitle}
                        </p>
                        <p className="text-[11px] font-mono text-gray-400 mt-0.5">
                          {txn.reference} · {txn.timestamp}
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
                      <span className="text-[11px] text-gray-500 block mt-0.5">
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
