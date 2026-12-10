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
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* Left: Formula Rules & 24KT Converter */}
      <div className="lg:col-span-8 space-y-6">
        {/* 1. 24KT to Karat Auto-Rate Derivation */}
        <section className="bg-white border border-[#E7E2D8] rounded-xl p-5 shadow-xs">
          <div className="pb-4 mb-4 border-b border-[#F0ECE3]">
            <h2 className="text-base font-semibold text-[#18181B]">
              1. 24KT → Karat Rate Calculator
            </h2>
            <p className="text-xs text-[#64605A]">
              Derives 10g &amp; 1g rates from 24KT (999) base price + retail/alloy charges
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-5">
            <div>
              <label className="block text-xs font-medium text-[#4A4742] mb-1">
                24KT (999) Price / 10g with GST (₹)
              </label>
              <input
                type="number"
                min="0"
                step="100"
                value={formula.gold24Kt10gWithGst}
                onChange={(e) =>
                  update("gold24Kt10gWithGst", parseFloat(e.target.value) || 0)
                }
                className="w-full rounded-lg border border-[#D8D1C5] bg-white px-3 py-1.5 text-sm font-mono tabular-nums focus:outline-none focus:border-[#9A722A]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#4A4742] mb-1">
                Retail, Sales, Alloy Charges / 10g (₹)
              </label>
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
                className="w-full rounded-lg border border-[#D8D1C5] bg-white px-3 py-1.5 text-sm font-mono tabular-nums focus:outline-none focus:border-[#9A722A]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#4A4742] mb-1">
                Highlight Purity Tier
              </label>
              <select
                value={formula.selectedPurityFactor}
                onChange={(e) =>
                  update("selectedPurityFactor", parseFloat(e.target.value))
                }
                className="w-full rounded-lg border border-[#D8D1C5] bg-white px-3 py-1.5 text-sm focus:outline-none focus:border-[#9A722A]"
              >
                {PURITY_TIERS.map((tier) => (
                  <option key={tier.label} value={tier.factor}>
                    {tier.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Derived Karat Table */}
          <div className="overflow-x-auto border border-[#E7E2D8] rounded-lg">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-[#FAF8F5] border-b border-[#E7E2D8] text-[11px] font-semibold uppercase tracking-wider text-[#64605A]">
                  <th className="py-2 px-3">Karat Tier</th>
                  <th className="py-2 px-3">Purity Formula</th>
                  <th className="py-2 px-3 text-right">Derived 10g Rate</th>
                  <th className="py-2 px-3 text-right">Final 1g Rate</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F0ECE3]">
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
                      className={isActive ? "bg-[#FDF9F0]" : ""}
                    >
                      <td className="py-2 px-3 font-medium text-[#18181B]">
                        {tier.label}
                        {isActive && (
                          <span className="ml-2 text-[10px] font-semibold uppercase px-1.5 py-0.5 rounded bg-[#9A722A] text-white">
                            Active
                          </span>
                        )}
                      </td>
                      <td className="py-2 px-3 font-mono text-[#64605A]">
                        ({formatINR(base24Kt10g)} × {tier.factor}) ÷ 10
                      </td>
                      <td className="py-2 px-3 text-right font-mono tabular-nums">
                        {formatINR(perGram * 10)}
                      </td>
                      <td className="py-2 px-3 text-right font-mono font-semibold tabular-nums text-[#18181B]">
                        {formatINR(perGram)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>

        {/* 2. Metal Wastage & Labour Rules */}
        <section className="bg-white border border-[#E7E2D8] rounded-xl p-5 shadow-xs">
          <div className="pb-4 mb-4 border-b border-[#F0ECE3]">
            <h2 className="text-base font-semibold text-[#18181B]">
              2. Metal Wastage &amp; Labour Rules
            </h2>
            <p className="text-xs text-[#64605A]">
              Configure wastage (ghat) percentage, labour calculation mode, and minimum floor
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#4A4742] mb-1">
                Wastage / Ghat (%)
              </label>
              <input
                type="number"
                min="0"
                step="0.5"
                value={formula.wastagePercent}
                onChange={(e) =>
                  update("wastagePercent", parseFloat(e.target.value) || 0)
                }
                className="w-full rounded-lg border border-[#D8D1C5] bg-white px-3 py-1.5 text-sm font-mono tabular-nums focus:outline-none focus:border-[#9A722A]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#4A4742] mb-1">
                Labour Mode
              </label>
              <select
                value={formula.labourMode}
                onChange={(e) =>
                  update("labourMode", e.target.value as LabourMode)
                }
                className="w-full rounded-lg border border-[#D8D1C5] bg-white px-3 py-1.5 text-sm focus:outline-none focus:border-[#9A722A]"
              >
                <option value="per_gram">Per Gram (Wt × Rate)</option>
                <option value="flat">Flat / Per Piece (₹)</option>
                <option value="percent_of_gold">% of Gold Amount</option>
              </select>
            </div>

            {formula.labourMode === "flat" && (
              <div>
                <label className="block text-xs font-medium text-[#4A4742] mb-1">
                  Flat Labour Amount (₹)
                </label>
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
                  className="w-full rounded-lg border border-[#D8D1C5] bg-white px-3 py-1.5 text-sm font-mono tabular-nums focus:outline-none focus:border-[#9A722A]"
                />
              </div>
            )}

            {formula.labourMode === "percent_of_gold" && (
              <div>
                <label className="block text-xs font-medium text-[#4A4742] mb-1">
                  Labour % of Gold Value
                </label>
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
                  className="w-full rounded-lg border border-[#D8D1C5] bg-white px-3 py-1.5 text-sm font-mono tabular-nums focus:outline-none focus:border-[#9A722A]"
                />
              </div>
            )}

            <div>
              <label className="block text-xs font-medium text-[#4A4742] mb-1">
                Min Labour Floor (₹)
              </label>
              <input
                type="number"
                min="0"
                step="100"
                value={formula.minLabourFloor}
                onChange={(e) =>
                  update("minLabourFloor", parseFloat(e.target.value) || 0)
                }
                className="w-full rounded-lg border border-[#D8D1C5] bg-white px-3 py-1.5 text-sm font-mono tabular-nums focus:outline-none focus:border-[#9A722A]"
              />
            </div>
          </div>
        </section>

        {/* 3. Diamond & Stone Formula Rules */}
        <section className="bg-white border border-[#E7E2D8] rounded-xl p-5 shadow-xs">
          <div className="pb-4 mb-4 border-b border-[#F0ECE3]">
            <h2 className="text-base font-semibold text-[#18181B]">
              3. Diamond &amp; Stone Formula Rules
            </h2>
            <p className="text-xs text-[#64605A]">
              Configure per-piece stone setting charges and diamond/gemstone markup or discount
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#4A4742] mb-1">
                Setting Charges / Stone (₹/Pcs)
              </label>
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
                className="w-full rounded-lg border border-[#D8D1C5] bg-white px-3 py-1.5 text-sm font-mono tabular-nums focus:outline-none focus:border-[#9A722A]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#4A4742] mb-1">
                Diamond / Stone Markup (%)
              </label>
              <input
                type="number"
                min="0"
                step="0.5"
                value={formula.stoneMarkupPercent}
                onChange={(e) =>
                  update("stoneMarkupPercent", parseFloat(e.target.value) || 0)
                }
                className="w-full rounded-lg border border-[#D8D1C5] bg-white px-3 py-1.5 text-sm font-mono tabular-nums focus:outline-none focus:border-[#9A722A]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#4A4742] mb-1">
                Diamond / Stone Discount (%)
              </label>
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
                className="w-full rounded-lg border border-[#D8D1C5] bg-white px-3 py-1.5 text-sm font-mono tabular-nums focus:outline-none focus:border-[#9A722A]"
              />
            </div>
          </div>
        </section>

        {/* 4. Margin, Discount & Invoice Rounding */}
        <section className="bg-white border border-[#E7E2D8] rounded-xl p-5 shadow-xs">
          <div className="pb-4 mb-4 border-b border-[#F0ECE3]">
            <h2 className="text-base font-semibold text-[#18181B]">
              4. Overall Margin, Discount &amp; Rounding
            </h2>
            <p className="text-xs text-[#64605A]">
              Apply B2B/B2C markup or discount before GST and round the final invoice
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#4A4742] mb-1">
                Markup / Margin (%)
              </label>
              <input
                type="number"
                min="0"
                step="0.5"
                value={formula.markupPercent}
                onChange={(e) =>
                  update("markupPercent", parseFloat(e.target.value) || 0)
                }
                className="w-full rounded-lg border border-[#D8D1C5] bg-white px-3 py-1.5 text-sm font-mono tabular-nums focus:outline-none focus:border-[#9A722A]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#4A4742] mb-1">
                Customer Discount (%)
              </label>
              <input
                type="number"
                min="0"
                step="0.5"
                value={formula.discountPercent}
                onChange={(e) =>
                  update("discountPercent", parseFloat(e.target.value) || 0)
                }
                className="w-full rounded-lg border border-[#D8D1C5] bg-white px-3 py-1.5 text-sm font-mono tabular-nums focus:outline-none focus:border-[#9A722A]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#4A4742] mb-1">
                Invoice Rounding
              </label>
              <select
                value={formula.roundingMode}
                onChange={(e) =>
                  update("roundingMode", e.target.value as RoundingMode)
                }
                className="w-full rounded-lg border border-[#D8D1C5] bg-white px-3 py-1.5 text-sm focus:outline-none focus:border-[#9A722A]"
              >
                <option value="none">Exact Amount</option>
                <option value="nearest_10">Nearest ₹10</option>
                <option value="nearest_100">Nearest ₹100</option>
              </select>
            </div>
          </div>
        </section>
      </div>

      {/* Right: Live Formula Evaluation Preview */}
      <aside className="lg:col-span-4 space-y-4">
        <div className="bg-white border border-[#E7E2D8] rounded-xl p-5 shadow-xs sticky top-24 space-y-4">
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#9A722A]">
              Live Formula Engine
            </span>
            <h3 className="text-base font-semibold text-[#18181B] mt-0.5">
              Active Calculation Trace
            </h3>
            <p className="text-xs text-[#64605A]">
              Using current Requirement Card values
            </p>
          </div>

          <div className="space-y-2.5 text-xs border-t border-b border-[#F0ECE3] py-3.5">
            <div className="space-y-0.5">
              <div className="flex justify-between font-medium text-[#18181B]">
                <span>Gold Amount</span>
                <span className="font-mono tabular-nums">
                  {formatINR(totals.goldAmount)}
                </span>
              </div>
              <div className="font-mono text-[11px] text-[#8C867D]">
                {formatNumber(totals.effectiveGoldWeight, 3)}g ×{" "}
                {formatINR(totals.effectiveGoldRatePerGram)}/g
              </div>
            </div>

            <div className="space-y-0.5">
              <div className="flex justify-between font-medium text-[#18181B]">
                <span>Labour Amount</span>
                <span className="font-mono tabular-nums">
                  {formatINR(totals.labourAmount)}
                </span>
              </div>
              <div className="font-mono text-[11px] text-[#8C867D]">
                Mode: {formula.labourMode.replaceAll("_", " ")}
                {formula.minLabourFloor > 0
                  ? ` (min ${formatINR(formula.minLabourFloor)})`
                  : ""}
              </div>
            </div>

            <div className="space-y-0.5">
              <div className="flex justify-between font-medium text-[#18181B]">
                <span>Stones (incl. Setting &amp; Adj.)</span>
                <span className="font-mono tabular-nums">
                  {formatINR(totals.totalStoneAmount)}
                </span>
              </div>
              {(totals.stoneSettingCharges > 0 ||
                totals.stoneAdjustmentAmount !== 0) && (
                <div className="font-mono text-[11px] text-[#8C867D]">
                  Base {formatINR(totals.rawStoneAmount)}
                  {totals.stoneSettingCharges > 0
                    ? ` + Setting ${formatINR(totals.stoneSettingCharges)}`
                    : ""}
                  {totals.stoneAdjustmentAmount !== 0
                    ? ` ${totals.stoneAdjustmentAmount > 0 ? "+" : ""}${formatINR(
                        totals.stoneAdjustmentAmount
                      )}`
                    : ""}
                </div>
              )}
            </div>

            <div className="flex justify-between font-medium text-[#18181B]">
              <span>Other Charges</span>
              <span className="font-mono tabular-nums">
                {formatINR(totals.totalOtherCharges)}
              </span>
            </div>

            {totals.adjustmentAmount !== 0 && (
              <div className="flex justify-between font-medium text-[#9A722A]">
                <span>
                  Margin / Discount ({formula.markupPercent - formula.discountPercent}%)
                </span>
                <span className="font-mono tabular-nums">
                  {totals.adjustmentAmount > 0 ? "+" : ""}
                  {formatINR(totals.adjustmentAmount)}
                </span>
              </div>
            )}

            <div className="flex justify-between font-medium text-[#18181B]">
              <span>GST ({requirement.gstPercent}%)</span>
              <span className="font-mono tabular-nums">
                {formatINR(totals.gstAmount)}
              </span>
            </div>
          </div>

          <div className="flex items-center justify-between bg-[#18181B] text-white rounded-lg px-4 py-3">
            <span className="text-xs font-medium">Estimated Invoice</span>
            <span className="font-mono text-base font-bold tabular-nums text-[#E6C78B]">
              {formatINR(totals.estimatedInvoiceAmount)}
            </span>
          </div>

          <button
            type="button"
            onClick={onGoToQuotation}
            className="w-full rounded-lg bg-[#9A722A] py-2 text-sm font-medium text-white hover:bg-[#825F21] transition-colors cursor-pointer"
          >
            View Updated Quotation →
          </button>
        </div>
      </aside>
    </div>
  );
}
