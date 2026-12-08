"use client";

import React from "react";
import Image from "next/image";
import {
  CustomerRequirement,
  FormulaConfig,
  MaterialGroup,
} from "../types/quotation";
import {
  calcStoneAmount,
  calcStoneTotalWeight,
  calculateQuotationTotals,
  formatINR,
  formatNumber,
} from "../utils/quotationCalc";

interface QuotationDocumentProps {
  requirement: CustomerRequirement;
  rateCard: MaterialGroup[];
  formula: FormulaConfig;
  versionBadge?: string;
}

export function QuotationDocument({
  requirement,
  rateCard,
  formula,
  versionBadge,
}: QuotationDocumentProps) {
  const totals = calculateQuotationTotals(requirement, formula);

  const goldCategoryName =
    rateCard
      .flatMap((g) => g.categories)
      .find((c) => c.id === requirement.goldCategoryId)?.name ?? "18KT Gold";

  const activeOtherCharges = requirement.otherCharges.filter(
    (c) => c.amount > 0
  );

  return (
    <article className="print-only-clean bg-white border border-[#E7E2D8] rounded-xl shadow-sm overflow-hidden w-full">
      {/* Top Banner */}
      <header className="bg-[#18181B] text-white px-6 py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h2 className="text-2xl font-semibold tracking-tight text-[#E6C78B]">
              NVision
            </h2>
            <span className="text-[11px] uppercase tracking-widest px-2.5 py-0.5 rounded border border-[#E6C78B]/40 text-[#E6C78B]">
              IGI Certified Diamond Jewellery
            </span>
            {versionBadge && (
              <span className="text-[11px] font-medium px-2 py-0.5 rounded bg-white/10 text-zinc-200">
                {versionBadge}
              </span>
            )}
          </div>
          <p className="text-xs text-zinc-300 mt-1">
            Remark: Quotation Calculation are based on Estimation
          </p>
        </div>

        <div className="text-left sm:text-right text-xs space-y-0.5">
          <div className="font-mono text-sm font-semibold text-white">
            {requirement.quotationNo}
          </div>
          <div className="text-zinc-300">Date: {requirement.date}</div>
          <div className="text-zinc-400">
            Prepared By: {requirement.preparedBy}
          </div>
        </div>
      </header>

      <div className="p-5 sm:p-6 space-y-5">
        {/* Customer & Order Info Grid */}
        <section className="grid grid-cols-1 md:grid-cols-12 gap-4 bg-[#FAF8F5] border border-[#E7E2D8] rounded-lg p-4 text-xs items-center">
          <div className="md:col-span-2 flex justify-center">
            <div className="w-20 h-20 rounded-lg overflow-hidden bg-white border border-[#E7E2D8] shrink-0 relative">
              <Image
                src={requirement.productImage}
                alt={requirement.productName || "Jewellery product"}
                fill
                unoptimized
                className="object-cover"
              />
            </div>
          </div>

          <div className="md:col-span-6 grid grid-cols-2 gap-y-2.5 gap-x-4">
            <div>
              <span className="text-[#8C867D] block">Customer</span>
              <span className="font-semibold text-[#18181B] text-sm">
                {requirement.customerName || "—"}
              </span>
              {requirement.customerPhone && (
                <span className="block text-[#64605A]">
                  {requirement.customerPhone}
                </span>
              )}
            </div>
            <div>
              <span className="text-[#8C867D] block">Product</span>
              <span className="font-semibold text-[#18181B] text-sm">
                {requirement.productName || "—"}
              </span>
              <span className="block text-[#64605A]">
                Size: {requirement.productSize || "—"}
              </span>
            </div>
            <div>
              <span className="text-[#8C867D] block">Gold KT &amp; Color</span>
              <span className="font-semibold text-[#9A722A]">
                {goldCategoryName} — {requirement.goldColor}
              </span>
            </div>
            <div>
              <span className="text-[#8C867D] block">Client Remark</span>
              <span className="text-[#18181B]">
                {requirement.clientRemark || "—"}
              </span>
            </div>
          </div>

          <div className="md:col-span-4 border-t md:border-t-0 md:border-l border-[#E7E2D8] pt-3 md:pt-0 md:pl-4 flex flex-col justify-between gap-2">
            <div className="rounded bg-[#FDF9F0] border border-[#E6D5B3] px-3 py-2">
              <span className="text-[10px] font-semibold uppercase tracking-wider text-[#825F21] block">
                Gold Rate Policy
              </span>
              <span className="font-medium text-[#18181B]">
                {requirement.goldRateMode === "fix"
                  ? "Gold Rate Fix - If Full Advance Received"
                  : "Gold Rate Open - If No Adv. Received will count Higher of Order / Delivery Day."}
              </span>
            </div>
            <div>
              <span className="text-[#8C867D] block">Our Remark</span>
              <span className="text-[#18181B]">
                {requirement.ourRemark || "—"}
              </span>
            </div>
          </div>
        </section>

        {/* Gold & Labour + Other Charges */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Gold & Labour */}
          <div className="border border-[#E7E2D8] rounded-lg overflow-hidden">
            <div className="bg-[#FAF8F5] px-4 py-2.5 border-b border-[#E7E2D8] font-semibold text-xs uppercase tracking-wider text-[#4A4742]">
              Gold &amp; Labour Details
            </div>
            <div className="divide-y divide-[#F0ECE3] text-xs">
              <div className="flex justify-between px-4 py-2">
                <span className="text-[#64605A]">
                  Gold Gross Weight (Approx)
                </span>
                <span className="font-mono tabular-nums font-medium">
                  {formatNumber(totals.effectiveGoldWeight, 3)} g
                </span>
              </div>
              <div className="flex justify-between px-4 py-2">
                <span className="text-[#64605A]">Gold Rate / Gram</span>
                <span className="font-mono tabular-nums font-medium">
                  {formatINR(totals.effectiveGoldRatePerGram)}
                </span>
              </div>
              <div className="flex justify-between px-4 py-2 bg-[#FDFBF7]">
                <span className="font-medium text-[#18181B]">Gold Amount</span>
                <span className="font-mono tabular-nums font-semibold">
                  {formatINR(totals.goldAmount)}
                </span>
              </div>
              <div className="flex justify-between px-4 py-2">
                <span className="text-[#64605A]">Labour / Gram</span>
                <span className="font-mono tabular-nums font-medium">
                  {formatINR(requirement.labourPerGram)}
                </span>
              </div>
              <div className="flex justify-between px-4 py-2 bg-[#FDFBF7]">
                <span className="font-medium text-[#18181B]">
                  Labour Amount
                </span>
                <span className="font-mono tabular-nums font-semibold">
                  {formatINR(totals.labourAmount)}
                </span>
              </div>
              <div className="flex justify-between px-4 py-2.5 bg-[#FAF8F5] font-semibold text-[#18181B]">
                <span>Total Gold + Labour Amount</span>
                <span className="font-mono tabular-nums">
                  {formatINR(totals.totalGoldAndLabour)}
                </span>
              </div>
            </div>
          </div>

          {/* Other Charges */}
          <div className="border border-[#E7E2D8] rounded-lg overflow-hidden flex flex-col">
            <div className="bg-[#FAF8F5] px-4 py-2.5 border-b border-[#E7E2D8] font-semibold text-xs uppercase tracking-wider text-[#4A4742]">
              Other Charges
            </div>
            <div className="divide-y divide-[#F0ECE3] text-xs flex-1">
              {activeOtherCharges.length === 0 ? (
                <div className="px-4 py-6 text-center text-[#8C867D]">
                  No additional charges applied
                </div>
              ) : (
                activeOtherCharges.map((item) => (
                  <div
                    key={item.id}
                    className="flex justify-between px-4 py-2"
                  >
                    <span className="text-[#64605A]">{item.label}</span>
                    <span className="font-mono tabular-nums font-medium">
                      {formatINR(item.amount)}
                    </span>
                  </div>
                ))
              )}
            </div>
            <div className="flex justify-between px-4 py-2.5 bg-[#FAF8F5] border-t border-[#E7E2D8] text-xs font-semibold text-[#18181B]">
              <span>Total Other Charges</span>
              <span className="font-mono tabular-nums">
                {formatINR(totals.totalOtherCharges)}
              </span>
            </div>
          </div>
        </section>

        {/* Diamond, Solitaire & Gemstone Breakdown */}
        <section className="border border-[#E7E2D8] rounded-lg overflow-hidden">
          <div className="bg-[#FAF8F5] px-4 py-2.5 border-b border-[#E7E2D8] flex items-center justify-between">
            <span className="font-semibold text-xs uppercase tracking-wider text-[#4A4742]">
              Diamond, Solitaire &amp; Gemstone Breakdown
            </span>
            <span className="text-xs font-mono text-[#64605A]">
              {totals.totalStonePcs} Pcs ·{" "}
              {formatNumber(totals.totalStoneCarats, 3)} Ct
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-[#E7E2D8] bg-[#FDFBF7] text-[11px] font-semibold uppercase tracking-wider text-[#64605A]">
                  <th className="py-2 px-3">Sr.</th>
                  <th className="py-2 px-3">Category</th>
                  <th className="py-2 px-3">Shape</th>
                  <th className="py-2 px-3">Place</th>
                  <th className="py-2 px-3">MM</th>
                  <th className="py-2 px-3">Col / Clr</th>
                  <th className="py-2 px-3 text-right">Pcs</th>
                  <th className="py-2 px-3 text-right">Wt/Pcs</th>
                  <th className="py-2 px-3 text-right">Total Wt</th>
                  <th className="py-2 px-3 text-right">Rate/Unit</th>
                  <th className="py-2 px-3 text-right">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F0ECE3]">
                {requirement.stones.map((row, idx) => (
                  <tr key={row.id}>
                    <td className="py-2 px-3 font-mono text-[#8C867D]">
                      {idx + 1}
                    </td>
                    <td className="py-2 px-3 font-medium text-[#18181B]">
                      {row.group}
                    </td>
                    <td className="py-2 px-3">{row.shape}</td>
                    <td className="py-2 px-3 text-[#64605A]">
                      {row.place || "—"}
                    </td>
                    <td className="py-2 px-3 font-mono text-[#64605A]">
                      {row.mm || "—"}
                    </td>
                    <td className="py-2 px-3">
                      {row.colour} / {row.clarity}
                    </td>
                    <td className="py-2 px-3 text-right font-mono tabular-nums">
                      {row.pcs}
                    </td>
                    <td className="py-2 px-3 text-right font-mono tabular-nums">
                      {formatNumber(row.wtPerPcs, 3)}
                    </td>
                    <td className="py-2 px-3 text-right font-mono tabular-nums">
                      {formatNumber(calcStoneTotalWeight(row), 3)} {row.unit}
                    </td>
                    <td className="py-2 px-3 text-right font-mono tabular-nums">
                      {formatINR(row.ratePerUnit)}
                    </td>
                    <td className="py-2 px-3 text-right font-mono font-semibold tabular-nums">
                      {formatINR(calcStoneAmount(row))}
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                {totals.stoneSettingCharges > 0 && (
                  <tr className="bg-[#FDFBF7] border-t border-[#E7E2D8] text-xs">
                    <td colSpan={10} className="py-2 px-3 text-right text-[#64605A]">
                      Stone Setting Charges ({totals.totalStonePcs} Pcs)
                    </td>
                    <td className="py-2 px-3 text-right font-mono tabular-nums">
                      {formatINR(totals.stoneSettingCharges)}
                    </td>
                  </tr>
                )}
                {totals.stoneAdjustmentAmount !== 0 && (
                  <tr className="bg-[#FDFBF7] border-t border-[#E7E2D8] text-xs">
                    <td colSpan={10} className="py-2 px-3 text-right text-[#64605A]">
                      Stone Markup / Discount Adjustment
                    </td>
                    <td className="py-2 px-3 text-right font-mono tabular-nums">
                      {totals.stoneAdjustmentAmount > 0 ? "+" : ""}
                      {formatINR(totals.stoneAdjustmentAmount)}
                    </td>
                  </tr>
                )}
                <tr className="bg-[#FAF8F5] border-t border-[#E7E2D8] font-semibold">
                  <td colSpan={10} className="py-2.5 px-3 text-right">
                    Total Diamond, Solitaire &amp; Gemstone Amount
                  </td>
                  <td className="py-2.5 px-3 text-right font-mono tabular-nums">
                    {formatINR(totals.totalStoneAmount)}
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        </section>

        {/* Final Invoice Summary */}
        <section className="flex justify-end">
          <div className="w-full sm:w-96 border border-[#E6D5B3] rounded-lg overflow-hidden bg-[#FDF9F0]">
            <div className="divide-y divide-[#EDE2C9] text-xs">
              <div className="flex justify-between px-4 py-2.5">
                <span className="text-[#4A4742]">Product Total Amount</span>
                <span className="font-mono font-semibold tabular-nums text-[#18181B]">
                  {formatINR(totals.productTotalAmount)}
                </span>
              </div>
              <div className="flex justify-between px-4 py-2.5">
                <span className="text-[#4A4742]">
                  GST @ {requirement.gstPercent}%
                </span>
                <span className="font-mono font-semibold tabular-nums text-[#18181B]">
                  {formatINR(totals.gstAmount)}
                </span>
              </div>
              <div className="flex justify-between items-center px-4 py-3.5 bg-[#18181B] text-white">
                <span className="text-sm font-semibold">
                  Estimated Invoice Amount
                </span>
                <span className="font-mono text-lg font-bold tabular-nums text-[#E6C78B]">
                  {formatINR(totals.estimatedInvoiceAmount)}
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* Terms & Conditions Footer */}
        <footer className="pt-4 border-t border-[#E7E2D8] text-[11px] text-[#64605A] space-y-1 text-center">
          <p className="font-medium text-[#4A4742]">
            CAD, CAM, Casting, Rhodium, Hallmarking, Certificate, Admin Charges,
            Taxes will be Levied if Product is cancelled in between Process
            after Confirmation.
          </p>
          <p className="text-[#9A722A] font-medium">
            * Insured Shipping Charges Will Be As Per Location *
          </p>
        </footer>
      </div>
    </article>
  );
}
