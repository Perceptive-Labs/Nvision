"use client";

import React from "react";
import {
  CustomerRequirement,
  FormulaConfig,
  LabourMode,
  MaterialGroup,
  RoundingMode,
} from "../types/quotation";
import {
  calcKaratRatePerGram,
  calculateQuotationTotals,
  formatINR,
  formatNumber,
} from "../utils/quotationCalc";

interface FormulaTabProps {
  formula: FormulaConfig;
  requirement: CustomerRequirement;
  rateCard?: MaterialGroup[];
  onChange: (updated: FormulaConfig) => void;
  onGoToQuotation: () => void;
}

const PURITY_TIERS = [
  { label: "24KT (999)", factor: 0.999 },
  { label: "22KT (916)", factor: 0.916 },
  { label: "18KT (760)", factor: 0.76 },
  { label: "14KT (585)", factor: 0.585 },
  { label: "10KT (417)", factor: 0.417 },
];

const inputCls =
  "w-full rounded-sm border border-nv-border-input bg-nv-surface px-2.5 py-1.5 text-sm font-mono tabular-nums text-nv-ink focus:outline-none focus:border-nv-accent";
const labelCls =
  "block text-[11px] font-medium uppercase tracking-[0.06em] text-nv-ink-3 mb-1.5";

export function FormulaTab({
  formula,
  requirement,
  rateCard,
  onChange,
  onGoToQuotation,
}: FormulaTabProps) {
  const totals = calculateQuotationTotals(requirement, formula, rateCard);
  const base24Kt10g =
    formula.gold24Kt10gWithGst + formula.retailAlloyCharges10g;

  const update = <K extends keyof FormulaConfig>(
    key: K,
    value: FormulaConfig[K]
  ) => {
    onChange({ ...formula, [key]: value });
  };

  return (
    <div className="space-y-6 pb-8">
      <div className="pb-5 border-b border-nv-border">
        <h1 className="font-editorial text-3xl font-semibold tracking-tight text-nv-ink">
          Pricing &amp; Formula Rules
        </h1>
        <p className="text-xs text-nv-ink-3 mt-1">
          Configure 24KT purity conversion, making logic, stone setting charges,
          margins, and invoice rounding
        </p>
      </div>

      {/* Flush Two-Column Split Workspace */}
      <div className="bg-nv-surface border border-nv-border grid grid-cols-1 lg:grid-cols-12">
        {/* Left: Rule Sections (8 cols) */}
        <div className="lg:col-span-8 divide-y divide-nv-border border-b lg:border-b-0 lg:border-r border-nv-border">
          {/* 1. 24KT Conversion */}
          <section className="p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              <div>
                <h2 className="font-editorial text-xl font-semibold text-nv-ink">
                  24KT → Karat Rate Derivation
                </h2>
                <p className="text-xs text-nv-ink-3">
                  Derive per-gram rates from 24KT (999) 10g price + alloy/retail
                  charges
                </p>
              </div>
              <label className="inline-flex items-center gap-2 text-xs font-medium text-nv-ink cursor-pointer">
                <input
                  type="checkbox"
                  checked={formula.autoGoldFrom24KT}
                  onChange={(e) =>
                    update("autoGoldFrom24KT", e.target.checked)
                  }
                  className="accent-nv-accent w-3.5 h-3.5 cursor-pointer"
                />
                Use auto-derived rate on quotes
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-5">
              <div>
                <label className={labelCls}>24KT / 10g with GST (₹)</label>
                <input
                  type="number"
                  min="0"
                  step="100"
                  value={formula.gold24Kt10gWithGst}
                  onChange={(e) =>
                    update(
                      "gold24Kt10gWithGst",
                      parseFloat(e.target.value) || 0
                    )
                  }
                  className={inputCls}
                />
              </div>
              <div>
                <label className={labelCls}>Retail / Alloy / 10g (₹)</label>
                <input
                  type="number"
                  min="0"
                  step="100"
                  value={formula.retailAlloyCharges10g}
                  onChange={(e) =>
                    update(
                      "retailAlloyCharges10g",
                      parseFloat(e.target.value) || 0
                    )
                  }
                  className={inputCls}
                />
              </div>
              <div>
                <label className={labelCls}>Fallback Purity Tier</label>
                <select
                  value={formula.selectedPurityFactor}
                  onChange={(e) =>
                    update("selectedPurityFactor", parseFloat(e.target.value))
                  }
                  className="w-full rounded-sm border border-nv-border-input bg-nv-surface px-2.5 py-1.5 text-sm text-nv-ink focus:outline-none focus:border-nv-accent"
                >
                  {PURITY_TIERS.map((tier) => (
                    <option key={tier.label} value={tier.factor}>
                      {tier.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="overflow-x-auto border border-nv-border">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-nv-surface-alt border-b border-nv-border text-[10px] font-semibold uppercase tracking-[0.08em] text-nv-ink-4">
                    <th className="py-2 px-3">Karat Tier</th>
                    <th className="py-2 px-3">Formula</th>
                    <th className="py-2 px-3 text-right">10g Rate</th>
                    <th className="py-2 px-3 text-right">1g Rate</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-nv-divider">
                  {PURITY_TIERS.map((tier) => {
                    const perGram = calcKaratRatePerGram(
                      formula.gold24Kt10gWithGst,
                      formula.retailAlloyCharges10g,
                      tier.factor
                    );
                    const isActive =
                      formula.autoGoldFrom24KT &&
                      formula.selectedPurityFactor === tier.factor;
                    return (
                      <tr
                        key={tier.label}
                        className={isActive ? "bg-nv-tint" : ""}
                      >
                        <td className="py-2 px-3 font-medium text-nv-ink">
                          {tier.label}
                        </td>
                        <td className="py-2 px-3 font-mono text-nv-ink-3">
                          ({formatINR(base24Kt10g)} × {tier.factor}) ÷ 10
                        </td>
                        <td className="py-2 px-3 text-right font-mono tabular-nums">
                          {formatINR(perGram * 10)}
                        </td>
                        <td className="py-2 px-3 text-right font-mono font-semibold tabular-nums text-nv-ink">
                          {formatINR(perGram)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>

          {/* 2. Wastage & Making */}
          <section className="p-5 sm:p-6">
            <h2 className="font-editorial text-xl font-semibold text-nv-ink mb-4">
              Wastage &amp; Making Rules
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div>
                <label className={labelCls}>Wastage / Ghat (%)</label>
                <input
                  type="number"
                  min="0"
                  step="0.5"
                  value={formula.wastagePercent}
                  onChange={(e) =>
                    update("wastagePercent", parseFloat(e.target.value) || 0)
                  }
                  className={inputCls}
                />
              </div>
              <div>
                <label className={labelCls}>Making Mode</label>
                <select
                  value={formula.labourMode}
                  onChange={(e) =>
                    update("labourMode", e.target.value as LabourMode)
                  }
                  className="w-full rounded-sm border border-nv-border-input bg-nv-surface px-2.5 py-1.5 text-sm text-nv-ink focus:outline-none focus:border-nv-accent"
                >
                  <option value="per_gram">Per Gram (Wt × Rate)</option>
                  <option value="flat">Flat / Per Piece (₹)</option>
                  <option value="percent_of_gold">% of Gold Value</option>
                </select>
              </div>
              {formula.labourMode === "flat" && (
                <div>
                  <label className={labelCls}>Flat Making (₹)</label>
                  <input
                    type="number"
                    min="0"
                    step="100"
                    value={formula.flatLabourAmount}
                    onChange={(e) =>
                      update(
                        "flatLabourAmount",
                        parseFloat(e.target.value) || 0
                      )
                    }
                    className={inputCls}
                  />
                </div>
              )}
              {formula.labourMode === "percent_of_gold" && (
                <div>
                  <label className={labelCls}>Making % of Gold</label>
                  <input
                    type="number"
                    min="0"
                    step="0.5"
                    value={formula.labourPercentOfGold}
                    onChange={(e) =>
                      update(
                        "labourPercentOfGold",
                        parseFloat(e.target.value) || 0
                      )
                    }
                    className={inputCls}
                  />
                </div>
              )}
              <div>
                <label className={labelCls}>Min Making Floor (₹)</label>
                <input
                  type="number"
                  min="0"
                  step="100"
                  value={formula.minLabourFloor}
                  onChange={(e) =>
                    update("minLabourFloor", parseFloat(e.target.value) || 0)
                  }
                  className={inputCls}
                />
              </div>
            </div>
          </section>

          {/* 3. Stone Rules */}
          <section className="p-5 sm:p-6">
            <h2 className="font-editorial text-xl font-semibold text-nv-ink mb-4">
              Diamond &amp; Stone Adjustments
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className={labelCls}>Setting / Stone (₹/Pcs)</label>
                <input
                  type="number"
                  min="0"
                  step="10"
                  value={formula.stoneSettingPerPiece}
                  onChange={(e) =>
                    update(
                      "stoneSettingPerPiece",
                      parseFloat(e.target.value) || 0
                    )
                  }
                  className={inputCls}
                />
              </div>
              <div>
                <label className={labelCls}>Stone Markup (%)</label>
                <input
                  type="number"
                  min="0"
                  step="0.5"
                  value={formula.stoneMarkupPercent}
                  onChange={(e) =>
                    update(
                      "stoneMarkupPercent",
                      parseFloat(e.target.value) || 0
                    )
                  }
                  className={inputCls}
                />
              </div>
              <div>
                <label className={labelCls}>Stone Discount (%)</label>
                <input
                  type="number"
                  min="0"
                  step="0.5"
                  value={formula.stoneDiscountPercent}
                  onChange={(e) =>
                    update(
                      "stoneDiscountPercent",
                      parseFloat(e.target.value) || 0
                    )
                  }
                  className={inputCls}
                />
              </div>
            </div>
          </section>

          {/* 4. Overall Margin & Rounding */}
          <section className="p-5 sm:p-6">
            <h2 className="font-editorial text-xl font-semibold text-nv-ink mb-4">
              Margin, Discount &amp; Rounding
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className={labelCls}>Markup / Margin (%)</label>
                <input
                  type="number"
                  min="0"
                  step="0.5"
                  value={formula.markupPercent}
                  onChange={(e) =>
                    update("markupPercent", parseFloat(e.target.value) || 0)
                  }
                  className={inputCls}
                />
              </div>
              <div>
                <label className={labelCls}>Client Discount (%)</label>
                <input
                  type="number"
                  min="0"
                  step="0.5"
                  value={formula.discountPercent}
                  onChange={(e) =>
                    update("discountPercent", parseFloat(e.target.value) || 0)
                  }
                  className={inputCls}
                />
              </div>
              <div>
                <label className={labelCls}>Invoice Rounding</label>
                <select
                  value={formula.roundingMode}
                  onChange={(e) =>
                    update("roundingMode", e.target.value as RoundingMode)
                  }
                  className="w-full rounded-sm border border-nv-border-input bg-nv-surface px-2.5 py-1.5 text-sm text-nv-ink focus:outline-none focus:border-nv-accent"
                >
                  <option value="none">Exact Amount</option>
                  <option value="nearest_10">Nearest ₹10</option>
                  <option value="nearest_100">Nearest ₹100</option>
                </select>
              </div>
            </div>
          </section>
        </div>

        {/* Right: Live Evaluation Tape (4 cols) */}
        <aside className="lg:col-span-4 p-5 sm:p-6 bg-nv-surface-alt/40 flex flex-col justify-between gap-6">
          <div className="space-y-4 lg:sticky lg:top-20">
            <div>
              <span className="text-[10px] font-semibold uppercase tracking-[0.12em] text-nv-accent block">
                Live Trace
              </span>
              <h3 className="font-editorial text-xl font-semibold text-nv-ink mt-0.5">
                {requirement.quotationNo}
              </h3>
              <p className="text-xs text-nv-ink-3">
                {requirement.customerName || "Active requirement"}
              </p>
            </div>

            <div className="divide-y divide-nv-divider border-t border-nv-border text-xs">
              <div className="py-2.5">
                <div className="flex justify-between font-medium text-nv-ink">
                  <span>Gold Value</span>
                  <span className="font-mono tabular-nums">
                    {formatINR(totals.goldAmount)}
                  </span>
                </div>
                <div className="font-mono text-[11px] text-nv-ink-4 mt-0.5">
                  {formatNumber(totals.effectiveGoldWeight, 3)}g ×{" "}
                  {formatINR(totals.effectiveGoldRatePerGram)}/g
                </div>
              </div>

              <div className="py-2.5">
                <div className="flex justify-between font-medium text-nv-ink">
                  <span>Making Charges</span>
                  <span className="font-mono tabular-nums">
                    {formatINR(totals.labourAmount)}
                  </span>
                </div>
                <div className="font-mono text-[11px] text-nv-ink-4 mt-0.5">
                  Mode: {formula.labourMode.replaceAll("_", " ")}
                </div>
              </div>

              <div className="py-2.5 flex justify-between font-medium text-nv-ink">
                <span>Stones (incl. Setting &amp; Adj.)</span>
                <span className="font-mono tabular-nums">
                  {formatINR(totals.totalStoneAmount)}
                </span>
              </div>

              <div className="py-2.5 flex justify-between font-medium text-nv-ink">
                <span>Ancillary Charges</span>
                <span className="font-mono tabular-nums">
                  {formatINR(totals.totalOtherCharges)}
                </span>
              </div>

              {totals.adjustmentAmount !== 0 && (
                <div className="py-2.5 flex justify-between font-medium text-nv-accent">
                  <span>
                    Margin / Discount (
                    {formula.markupPercent - formula.discountPercent}%)
                  </span>
                  <span className="font-mono tabular-nums">
                    {totals.adjustmentAmount > 0 ? "+" : ""}
                    {formatINR(totals.adjustmentAmount)}
                  </span>
                </div>
              )}

              <div className="py-2.5 flex justify-between font-medium text-nv-ink">
                <span>GST ({requirement.gstPercent}%)</span>
                <span className="font-mono tabular-nums">
                  {formatINR(totals.gstAmount)}
                </span>
              </div>

              <div className="pt-3.5 border-t-2 border-nv-ink flex justify-between items-baseline">
                <span className="font-editorial text-lg font-semibold text-nv-ink">
                  Estimated Invoice
                </span>
                <span className="font-mono text-lg font-bold tabular-nums text-nv-accent">
                  {formatINR(totals.estimatedInvoiceAmount)}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={onGoToQuotation}
              className="w-full rounded-sm bg-nv-accent py-2.5 text-xs font-semibold text-nv-accent-ink hover:bg-nv-accent-hover transition-colors cursor-pointer"
            >
              View Updated Quotation
            </button>
          </div>
        </aside>
      </div>
    </div>
  );
}
