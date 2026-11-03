"use client";

import { useEffect, useState } from "react";
import { useT } from "@/components/ui/LanguageSwitcher";
import { formatCurrency } from "@/lib/i18n/format";
import { projectCompoundSavingsCents } from "@/lib/interest";
import { fromCents } from "@/lib/money";

interface CompoundInterestModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function CompoundInterestModal({ isOpen, onClose }: CompoundInterestModalProps) {
  const { t, locale } = useT();
  const [initialDeposit, setInitialDeposit] = useState<number>(5000);
  const [monthlyContribution, setMonthlyContribution] = useState<number>(250);
  const [apy, setApy] = useState<number>(3.5);
  const [years, setYears] = useState<number>(5);

  useEffect(() => {
    if (!isOpen) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const projection = projectCompoundSavingsCents({
    initialDepositCents: Math.round(Math.max(0, initialDeposit) * 100),
    monthlyContributionCents: Math.round(Math.max(0, monthlyContribution) * 100),
    annualRatePct: Math.max(0, apy),
    years: Math.max(1, Math.min(40, years)),
  });

  const finalBalance = fromCents(projection.finalBalanceCents);
  const totalPrincipal = fromCents(projection.totalPrincipalCents);
  const totalInterest = fromCents(projection.totalInterestCents);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <button
        type="button"
        aria-label={t("receipt.close")}
        onClick={onClose}
        className="absolute inset-0 cursor-default bg-zinc-950/60 backdrop-blur-sm animate-fade-in"
      />
      <div
        className="relative w-full max-w-md rounded-2xl border border-zinc-200 bg-white p-6 shadow-2xl dark:border-white/10 dark:bg-zinc-900"
        role="dialog"
        aria-modal="true"
        aria-labelledby="compound-modal-title"
      >
        <div className="flex items-center justify-between border-b border-zinc-100 pb-4 dark:border-white/[0.06]">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400">
              <svg
                className="h-5 w-5"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={1.75}
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M2.25 18L9 11.25l4.306 4.307a11.95 11.95 0 015.814-5.519l2.74-1.22m0 0l-5.94-2.28m5.94 2.28l-2.28 5.941"
                />
              </svg>
            </span>
            <div>
              <h2
                id="compound-modal-title"
                className="text-base font-bold text-zinc-900 dark:text-white"
              >
                {t("compound.title")}
              </h2>
              <p className="text-xs text-zinc-600 dark:text-zinc-400">
                {t("compound.subtitle")}
              </p>
            </div>
          </div>
          <button
            type="button"
            aria-label={t("receipt.close")}
            onClick={onClose}
            className="rounded-lg p-1 text-zinc-500 hover:bg-zinc-100 hover:text-zinc-700 dark:text-zinc-400 dark:hover:bg-white/10 dark:hover:text-white"
          >
            <svg className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
              <path
                fillRule="evenodd"
                d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
                clipRule="evenodd"
              />
            </svg>
          </button>
        </div>

        <div className="mt-5 space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label
                htmlFor="compound-initial"
                className="block text-xs font-semibold uppercase tracking-wider text-zinc-600 dark:text-zinc-400"
              >
                {t("compound.initialDeposit")} ($)
              </label>
              <input
                id="compound-initial"
                type="number"
                min="0"
                step="100"
                value={initialDeposit}
                onChange={(e) =>
                  setInitialDeposit(Math.max(0, parseFloat(e.target.value) || 0))
                }
                className="mt-1.5 block w-full rounded-xl border border-zinc-300 bg-white px-3 py-2 text-sm font-semibold text-zinc-900 focus:border-emerald-600 focus:outline-none dark:border-white/10 dark:bg-zinc-800 dark:text-white"
              />
            </div>

            <div>
              <label
                htmlFor="compound-monthly"
                className="block text-xs font-semibold uppercase tracking-wider text-zinc-600 dark:text-zinc-400"
              >
                {t("compound.monthlyContribution")} ($)
              </label>
              <input
                id="compound-monthly"
                type="number"
                min="0"
                step="25"
                value={monthlyContribution}
                onChange={(e) =>
                  setMonthlyContribution(Math.max(0, parseFloat(e.target.value) || 0))
                }
                className="mt-1.5 block w-full rounded-xl border border-zinc-300 bg-white px-3 py-2 text-sm font-semibold text-zinc-900 focus:border-emerald-600 focus:outline-none dark:border-white/10 dark:bg-zinc-800 dark:text-white"
              />
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label
                htmlFor="compound-apy"
                className="block text-xs font-semibold uppercase tracking-wider text-zinc-600 dark:text-zinc-400"
              >
                {t("compound.apy")}
              </label>
              <input
                id="compound-apy"
                type="number"
                min="0"
                max="25"
                step="0.1"
                value={apy}
                onChange={(e) =>
                  setApy(Math.max(0, Math.min(25, parseFloat(e.target.value) || 0)))
                }
                className="mt-1.5 block w-full rounded-xl border border-zinc-300 bg-white px-3 py-2 text-sm font-semibold text-zinc-900 focus:border-emerald-600 focus:outline-none dark:border-white/10 dark:bg-zinc-800 dark:text-white"
              />
            </div>

            <div>
              <div className="flex items-center justify-between">
                <label
                  htmlFor="compound-years"
                  className="block text-xs font-semibold uppercase tracking-wider text-zinc-600 dark:text-zinc-400"
                >
                  {t("compound.years")}
                </label>
                <span className="text-xs font-bold text-zinc-900 dark:text-white">
                  {years}
                </span>
              </div>
              <input
                id="compound-years"
                type="range"
                min="1"
                max="30"
                value={years}
                onChange={(e) => setYears(Math.max(1, parseInt(e.target.value, 10) || 1))}
                className="mt-3 w-full accent-emerald-600"
              />
            </div>
          </div>

          {/* Projection summary */}
          <div className="rounded-xl border border-emerald-100 bg-emerald-50/70 p-4 text-center dark:border-emerald-950/60 dark:bg-emerald-950/20">
            <span className="text-xs text-zinc-600 dark:text-zinc-400">
              {t("compound.projectedBalance")}
            </span>
            <div className="mt-1 text-3xl font-extrabold text-emerald-700 dark:text-emerald-400">
              {formatCurrency(finalBalance, locale)}
            </div>
            <div className="mt-2 flex flex-wrap items-center justify-center gap-4 text-xs text-zinc-600 dark:text-zinc-400">
              <span>
                {t("compound.totalPrincipal")}:{" "}
                <strong className="text-zinc-900 dark:text-white">
                  {formatCurrency(totalPrincipal, locale)}
                </strong>
              </span>
              <span>•</span>
              <span>
                {t("compound.totalInterest")}:{" "}
                <strong className="text-emerald-700 dark:text-emerald-400">
                  +{formatCurrency(totalInterest, locale)}
                </strong>
              </span>
            </div>
          </div>
        </div>

        <div className="mt-6 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl bg-zinc-900 px-4 py-2 text-sm font-semibold text-white hover:bg-zinc-800 dark:bg-white dark:text-zinc-900 dark:hover:bg-zinc-200"
          >
            {t("receipt.close")}
          </button>
        </div>
      </div>
    </div>
  );
}
