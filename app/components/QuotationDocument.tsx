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
  calcStoneGroupSummaries,
  calcStoneTotalWeight,
  calculateQuotationTotals,
  formatINR,
  formatNumber,
} from "../utils/quotationCalc";

interface QuotationDocumentProps {
  requirement: CustomerRequirement;
  baseRequirement?: CustomerRequirement;
  rateCard: MaterialGroup[];
  formula: FormulaConfig;
  versionBadge?: string;
}

function DiffText({
  changed,
  oldValue,
  newValue,
  oldClassName = "text-red-600 line-through font-normal",
}: {
  changed: boolean;
  oldValue: React.ReactNode;
  newValue: React.ReactNode;
  oldClassName?: string;
}) {
  if (!changed) return <>{newValue}</>;
  return (
    <span className="inline-flex flex-wrap items-baseline gap-x-1.5 gap-y-0.5">
      <span className={oldClassName}>{oldValue}</span>
      <span>{newValue}</span>
    </span>
  );
}

function numChanged(a: number, b: number, eps = 0.0001): boolean {
  return Math.abs(a - b) > eps;
}

export function QuotationDocument({
  requirement,
  baseRequirement,
  rateCard,
  formula,
  versionBadge,
}: QuotationDocumentProps) {
  const totals = calculateQuotationTotals(requirement, formula, rateCard);
  const baseTotals = baseRequirement
    ? calculateQuotationTotals(baseRequirement, formula, rateCard)
    : null;
  const groupSummaries = calcStoneGroupSummaries(requirement.stones);
  const baseGroupSummaries = baseRequirement
    ? calcStoneGroupSummaries(baseRequirement.stones)
    : null;
  const activeGroupSummaries = groupSummaries.filter((g) => {
    const baseG = baseGroupSummaries?.find((b) => b.group === g.group);
    return g.rowCount > 0 || (baseG?.rowCount ?? 0) > 0;
  });

  const findGoldName = (catId: string) =>
    rateCard
      .flatMap((g) => g.categories)
      .find((c) => c.id === catId)?.name ?? "18KT Gold";

  const goldCategoryName = findGoldName(requirement.goldCategoryId);
  const baseGoldCategoryName = baseRequirement
    ? findGoldName(baseRequirement.goldCategoryId)
    : null;

  const activeOtherCharges = requirement.otherCharges.filter(
    (c) => c.amount > 0
  );

  const removedStones = baseRequirement
    ? baseRequirement.stones.filter(
        (b) => !requirement.stones.some((s) => s.id === b.id)
      )
    : [];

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
          <div className="md:col-span-2 flex flex-col items-center gap-2">
            <div className="w-20 h-20 rounded-lg overflow-hidden bg-white border border-[#E7E2D8] shrink-0 relative flex items-center justify-center">
              {requirement.productImage ? (
                <Image
                  src={requirement.productImage}
                  alt={requirement.productName || "Jewellery product"}
                  fill
                  unoptimized
                  className="object-cover"
                />
              ) : (
                <span className="text-[10px] text-[#8C867D]">No photo</span>
              )}
            </div>
            {baseRequirement &&
              baseRequirement.productImage !== requirement.productImage &&
              baseRequirement.productImage && (
                <div className="flex items-center gap-1.5">
                  <div className="w-8 h-8 rounded overflow-hidden border border-red-400 relative opacity-75">
                    <Image
                      src={baseRequirement.productImage}
                      alt="Previous product photo"
                      fill
                      unoptimized
                      className="object-cover"
                    />
                  </div>
                  <span className="text-[10px] text-red-600 line-through">
                    Old photo
                  </span>
                </div>
              )}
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
                Size:{" "}
                <DiffText
                  changed={Boolean(
                    baseRequirement &&
                      (baseRequirement.productSize || "") !==
                        (requirement.productSize || "")
                  )}
                  oldValue={baseRequirement?.productSize || "—"}
                  newValue={requirement.productSize || "—"}
                />
              </span>
            </div>
            <div>
              <span className="text-[#8C867D] block">Gold KT &amp; Color</span>
              <span className="font-semibold text-[#9A722A]">
                <DiffText
                  changed={Boolean(
                    baseRequirement &&
                      (baseRequirement.goldCategoryId !==
                        requirement.goldCategoryId ||
                        baseRequirement.goldColor !== requirement.goldColor)
                  )}
                  oldValue={`${baseGoldCategoryName} — ${baseRequirement?.goldColor}`}
                  newValue={`${goldCategoryName} — ${requirement.goldColor}`}
                />
              </span>
            </div>
            <div>
              <span className="text-[#8C867D] block">Client Remark</span>
              <span className="text-[#18181B]">
                <DiffText
                  changed={Boolean(
                    baseRequirement &&
                      (baseRequirement.clientRemark || "") !==
                        (requirement.clientRemark || "")
                  )}
                  oldValue={baseRequirement?.clientRemark || "—"}
                  newValue={requirement.clientRemark || "—"}
                />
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

        {/* Additional Reference Photos (if uploaded) */}
        {(requirement.referenceImages?.length ?? 0) > 0 && (
          <section className="bg-[#FAF8F5] border border-[#E7E2D8] rounded-lg px-4 py-3">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-[#64605A] mb-2">
              Reference Photos ({requirement.referenceImages?.length})
            </div>
            <div className="flex flex-wrap gap-2.5">
              {requirement.referenceImages?.map((img, idx) => {
                const isNewPhoto = Boolean(
                  baseRequirement &&
                    !(baseRequirement.referenceImages ?? []).includes(img) &&
                    baseRequirement.productImage !== img
                );
                return (
                  <div
                    key={`${img.slice(0, 32)}-${idx}`}
                    className="w-16 h-16 rounded-lg overflow-hidden bg-white border border-[#E7E2D8] relative"
                  >
                    <Image
                      src={img}
                      alt={`Reference photo ${idx + 1}`}
                      fill
                      unoptimized
                      className="object-cover"
                    />
                    {isNewPhoto && (
                      <span className="absolute bottom-0.5 right-0.5 text-[9px] font-semibold px-1 rounded bg-emerald-600 text-white">
                        New
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* Gold & Labour + Other Charges */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Gold & Labour */}
          <div className="border border-[#E7E2D8] rounded-lg overflow-hidden">
            <div className="bg-[#FAF8F5] px-4 py-2.5 border-b border-[#E7E2D8] font-semibold text-xs uppercase tracking-wider text-[#4A4742]">
              Gold &amp; Labour Details
            </div>
            <div className="divide-y divide-[#F0ECE3] text-xs">
              <div className="flex justify-between gap-3 px-4 py-2">
                <span className="text-[#64605A]">
                  Gold Gross Weight (Approx)
                </span>
                <span className="font-mono tabular-nums font-medium text-right">
                  <DiffText
                    changed={Boolean(
                      baseTotals &&
                        numChanged(
                          baseTotals.effectiveGoldWeight,
                          totals.effectiveGoldWeight
                        )
                    )}
                    oldValue={`${formatNumber(
                      baseTotals?.effectiveGoldWeight ?? 0,
                      3
                    )} g`}
                    newValue={`${formatNumber(totals.effectiveGoldWeight, 3)} g`}
                  />
                </span>
              </div>
              <div className="flex justify-between gap-3 px-4 py-2">
                <span className="text-[#64605A]">Gold Rate / Gram</span>
                <span className="font-mono tabular-nums font-medium text-right">
                  <DiffText
                    changed={Boolean(
                      baseTotals &&
                        numChanged(
                          baseTotals.effectiveGoldRatePerGram,
                          totals.effectiveGoldRatePerGram
                        )
                    )}
                    oldValue={formatINR(
                      baseTotals?.effectiveGoldRatePerGram ?? 0
                    )}
                    newValue={formatINR(totals.effectiveGoldRatePerGram)}
                  />
                </span>
              </div>
              <div className="flex justify-between gap-3 px-4 py-2 bg-[#FDFBF7]">
                <span className="font-medium text-[#18181B]">Gold Amount</span>
                <span className="font-mono tabular-nums font-semibold text-right">
                  <DiffText
                    changed={Boolean(
                      baseTotals &&
                        numChanged(baseTotals.goldAmount, totals.goldAmount)
                    )}
                    oldValue={formatINR(baseTotals?.goldAmount ?? 0)}
                    newValue={formatINR(totals.goldAmount)}
                  />
                </span>
              </div>
              <div className="flex justify-between gap-3 px-4 py-2">
                <span className="text-[#64605A]">Labour / Gram</span>
                <span className="font-mono tabular-nums font-medium text-right">
                  <DiffText
                    changed={Boolean(
                      baseRequirement &&
                        numChanged(
                          baseRequirement.labourPerGram,
                          requirement.labourPerGram
                        )
                    )}
                    oldValue={formatINR(baseRequirement?.labourPerGram ?? 0)}
                    newValue={formatINR(requirement.labourPerGram)}
                  />
                </span>
              </div>
              <div className="flex justify-between gap-3 px-4 py-2 bg-[#FDFBF7]">
                <span className="font-medium text-[#18181B]">
                  Labour Amount
                </span>
                <span className="font-mono tabular-nums font-semibold text-right">
                  <DiffText
                    changed={Boolean(
                      baseTotals &&
                        numChanged(baseTotals.labourAmount, totals.labourAmount)
                    )}
                    oldValue={formatINR(baseTotals?.labourAmount ?? 0)}
                    newValue={formatINR(totals.labourAmount)}
                  />
                </span>
              </div>
              <div className="flex justify-between gap-3 px-4 py-2.5 bg-[#FAF8F5] font-semibold text-[#18181B]">
                <span>Total Gold + Labour Amount</span>
                <span className="font-mono tabular-nums text-right">
                  <DiffText
                    changed={Boolean(
                      baseTotals &&
                        numChanged(
                          baseTotals.totalGoldAndLabour,
                          totals.totalGoldAndLabour
                        )
                    )}
                    oldValue={formatINR(baseTotals?.totalGoldAndLabour ?? 0)}
                    newValue={formatINR(totals.totalGoldAndLabour)}
                  />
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
                activeOtherCharges.map((item) => {
                  const baseItem = baseRequirement?.otherCharges.find(
                    (c) => c.id === item.id
                  );
                  const displayLabel = item.note?.trim()
                    ? `${item.label}: ${item.note.trim()}`
                    : item.pcs && item.pcs > 0
                    ? `${item.label} (${item.pcs} Pcs)`
                    : item.label;
                  return (
                    <div
                      key={item.id}
                      className="flex justify-between gap-3 px-4 py-2"
                    >
                      <span className="text-[#64605A]">{displayLabel}</span>
                      <span className="font-mono tabular-nums font-medium text-right">
                        <DiffText
                          changed={Boolean(
                            baseItem && numChanged(baseItem.amount, item.amount)
                          )}
                          oldValue={formatINR(baseItem?.amount ?? 0)}
                          newValue={formatINR(item.amount)}
                        />
                      </span>
                    </div>
                  );
                })
              )}
            </div>
            <div className="flex justify-between gap-3 px-4 py-2.5 bg-[#FAF8F5] border-t border-[#E7E2D8] text-xs font-semibold text-[#18181B]">
              <span>Total Other Charges</span>
              <span className="font-mono tabular-nums text-right">
                <DiffText
                  changed={Boolean(
                    baseTotals &&
                      numChanged(
                        baseTotals.totalOtherCharges,
                        totals.totalOtherCharges
                      )
                  )}
                  oldValue={formatINR(baseTotals?.totalOtherCharges ?? 0)}
                  newValue={formatINR(totals.totalOtherCharges)}
                />
              </span>
            </div>
          </div>
        </section>

        {/* Diamond, Solitaire & Gemstone Breakdown */}
        <section className="border border-[#E7E2D8] rounded-lg overflow-hidden">
          <div className="bg-[#FAF8F5] px-4 py-2.5 border-b border-[#E7E2D8] flex flex-wrap items-center justify-between gap-2">
            <span className="font-semibold text-xs uppercase tracking-wider text-[#4A4742]">
              Diamond, Solitaire &amp; Gemstone Breakdown
            </span>
            <span className="text-xs font-mono text-[#64605A]">
              <DiffText
                changed={Boolean(
                  baseTotals &&
                    (numChanged(baseTotals.totalStonePcs, totals.totalStonePcs) ||
                      numChanged(
                        baseTotals.totalStoneCarats,
                        totals.totalStoneCarats
                      ))
                )}
                oldValue={`${baseTotals?.totalStonePcs ?? 0} Pcs · ${formatNumber(
                  baseTotals?.totalStoneCarats ?? 0,
                  3
                )} Ct`}
                newValue={`${totals.totalStonePcs} Pcs · ${formatNumber(
                  totals.totalStoneCarats,
                  3
                )} Ct`}
              />
            </span>
          </div>

          {/* 4-Group Stone Summary Cards */}
          {activeGroupSummaries.length > 0 && (
            <div className="p-3 bg-[#FDFBF7] border-b border-[#E7E2D8] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
              {activeGroupSummaries.map((grp) => {
                const baseGrp = baseGroupSummaries?.find(
                  (b) => b.group === grp.group
                );
                return (
                  <div
                    key={grp.group}
                    className="rounded-lg border border-[#E7E2D8] bg-white px-3 py-2 text-[11px] space-y-1"
                  >
                    <div className="flex items-center justify-between gap-2 pb-1 border-b border-[#F0ECE3]">
                      <span className="font-semibold text-[#18181B]">
                        {grp.group}
                      </span>
                      <span className="font-mono font-bold text-[#9A722A] tabular-nums">
                        <DiffText
                          changed={Boolean(
                            baseGrp &&
                              numChanged(baseGrp.totalAmount, grp.totalAmount)
                          )}
                          oldValue={formatINR(baseGrp?.totalAmount ?? 0)}
                          newValue={formatINR(grp.totalAmount)}
                        />
                      </span>
                    </div>
                    <div className="flex justify-between text-[#64605A]">
                      <span>Pcs / Avg Wt</span>
                      <span className="font-mono tabular-nums text-[#18181B]">
                        <DiffText
                          changed={Boolean(
                            baseGrp &&
                              (numChanged(baseGrp.totalPcs, grp.totalPcs, 0) ||
                                numChanged(baseGrp.avgWtPerPcs, grp.avgWtPerPcs))
                          )}
                          oldValue={`${baseGrp?.totalPcs ?? 0} · ${formatNumber(
                            baseGrp?.avgWtPerPcs ?? 0,
                            3
                          )}`}
                          newValue={`${grp.totalPcs} · ${formatNumber(
                            grp.avgWtPerPcs,
                            3
                          )}`}
                        />
                      </span>
                    </div>
                    <div className="flex justify-between text-[#64605A]">
                      <span>Total Wt / Avg Rate</span>
                      <span className="font-mono tabular-nums text-[#18181B]">
                        <DiffText
                          changed={Boolean(
                            baseGrp &&
                              (numChanged(baseGrp.totalWeight, grp.totalWeight) ||
                                numChanged(
                                  baseGrp.avgRatePerUnit,
                                  grp.avgRatePerUnit
                                ))
                          )}
                          oldValue={`${formatNumber(
                            baseGrp?.totalWeight ?? 0,
                            3
                          )} · ${formatINR(baseGrp?.avgRatePerUnit ?? 0)}`}
                          newValue={`${formatNumber(
                            grp.totalWeight,
                            3
                          )} · ${formatINR(grp.avgRatePerUnit)}`}
                        />
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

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
                  <th className="py-2 px-3">Cutting</th>
                  <th className="py-2 px-3 text-right">Pcs</th>
                  <th className="py-2 px-3 text-right">Wt/Pcs</th>
                  <th className="py-2 px-3 text-right">Total Wt</th>
                  <th className="py-2 px-3 text-right">Rate/Unit</th>
                  <th className="py-2 px-3 text-right">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F0ECE3]">
                {requirement.stones.map((row, idx) => {
                  const baseRow = baseRequirement?.stones.find(
                    (b) => b.id === row.id
                  );
                  const isAddedRow = Boolean(baseRequirement && !baseRow);
                  const newWt = calcStoneTotalWeight(row);
                  const oldWt = baseRow ? calcStoneTotalWeight(baseRow) : 0;
                  const newAmt = calcStoneAmount(row);
                  const oldAmt = baseRow ? calcStoneAmount(baseRow) : 0;

                  return (
                    <tr key={row.id}>
                      <td className="py-2 px-3 font-mono text-[#8C867D]">
                        {idx + 1}
                        {isAddedRow && (
                          <span className="ml-1 text-[10px] font-sans font-semibold px-1 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200">
                            New
                          </span>
                        )}
                      </td>
                      <td className="py-2 px-3 font-medium text-[#18181B]">
                        <DiffText
                          changed={Boolean(
                            baseRow && baseRow.group !== row.group
                          )}
                          oldValue={baseRow?.group}
                          newValue={row.group}
                        />
                      </td>
                      <td className="py-2 px-3">
                        <DiffText
                          changed={Boolean(
                            baseRow && baseRow.shape !== row.shape
                          )}
                          oldValue={baseRow?.shape}
                          newValue={row.shape}
                        />
                      </td>
                      <td className="py-2 px-3 text-[#64605A]">
                        <DiffText
                          changed={Boolean(
                            baseRow && (baseRow.place || "") !== (row.place || "")
                          )}
                          oldValue={baseRow?.place || "—"}
                          newValue={row.place || "—"}
                        />
                      </td>
                      <td className="py-2 px-3 font-mono text-[#64605A]">
                        <DiffText
                          changed={Boolean(
                            baseRow && (baseRow.mm || "") !== (row.mm || "")
                          )}
                          oldValue={baseRow?.mm || "—"}
                          newValue={row.mm || "—"}
                        />
                      </td>
                      <td className="py-2 px-3">
                        <DiffText
                          changed={Boolean(
                            baseRow &&
                              (baseRow.colour !== row.colour ||
                                baseRow.clarity !== row.clarity)
                          )}
                          oldValue={`${baseRow?.colour} / ${baseRow?.clarity}`}
                          newValue={`${row.colour} / ${row.clarity}`}
                        />
                      </td>
                      <td className="py-2 px-3 text-[#64605A]">
                        <DiffText
                          changed={Boolean(
                            baseRow &&
                              (baseRow.cutting || "") !== (row.cutting || "")
                          )}
                          oldValue={baseRow?.cutting || "—"}
                          newValue={row.cutting || "—"}
                        />
                      </td>
                      <td className="py-2 px-3 text-right font-mono tabular-nums">
                        <DiffText
                          changed={Boolean(
                            baseRow && numChanged(baseRow.pcs, row.pcs, 0)
                          )}
                          oldValue={baseRow?.pcs}
                          newValue={row.pcs}
                        />
                      </td>
                      <td className="py-2 px-3 text-right font-mono tabular-nums">
                        <DiffText
                          changed={Boolean(
                            baseRow && numChanged(baseRow.wtPerPcs, row.wtPerPcs)
                          )}
                          oldValue={formatNumber(baseRow?.wtPerPcs ?? 0, 3)}
                          newValue={formatNumber(row.wtPerPcs, 3)}
                        />
                      </td>
                      <td className="py-2 px-3 text-right font-mono tabular-nums">
                        <DiffText
                          changed={Boolean(
                            baseRow &&
                              (numChanged(oldWt, newWt) ||
                                baseRow.unit !== row.unit)
                          )}
                          oldValue={`${formatNumber(oldWt, 3)} ${baseRow?.unit}`}
                          newValue={`${formatNumber(newWt, 3)} ${row.unit}`}
                        />
                      </td>
                      <td className="py-2 px-3 text-right font-mono tabular-nums">
                        <DiffText
                          changed={Boolean(
                            baseRow &&
                              numChanged(baseRow.ratePerUnit, row.ratePerUnit)
                          )}
                          oldValue={formatINR(baseRow?.ratePerUnit ?? 0)}
                          newValue={formatINR(row.ratePerUnit)}
                        />
                      </td>
                      <td className="py-2 px-3 text-right font-mono font-semibold tabular-nums">
                        <DiffText
                          changed={Boolean(baseRow && numChanged(oldAmt, newAmt))}
                          oldValue={formatINR(oldAmt)}
                          newValue={formatINR(newAmt)}
                        />
                      </td>
                    </tr>
                  );
                })}

                {removedStones.map((removed) => (
                  <tr
                    key={`removed-${removed.id}`}
                    className="bg-red-50/40 text-red-600 line-through"
                  >
                    <td className="py-2 px-3 font-mono">
                      —
                      <span className="ml-1 text-[10px] font-sans font-semibold no-underline inline-block px-1 py-0.5 rounded bg-red-100 text-red-700">
                        Removed
                      </span>
                    </td>
                    <td className="py-2 px-3 font-medium">{removed.group}</td>
                    <td className="py-2 px-3">{removed.shape}</td>
                    <td className="py-2 px-3">{removed.place || "—"}</td>
                    <td className="py-2 px-3 font-mono">{removed.mm || "—"}</td>
                    <td className="py-2 px-3">
                      {removed.colour} / {removed.clarity}
                    </td>
                    <td className="py-2 px-3">{removed.cutting || "—"}</td>
                    <td className="py-2 px-3 text-right font-mono tabular-nums">
                      {removed.pcs}
                    </td>
                    <td className="py-2 px-3 text-right font-mono tabular-nums">
                      {formatNumber(removed.wtPerPcs, 3)}
                    </td>
                    <td className="py-2 px-3 text-right font-mono tabular-nums">
                      {formatNumber(calcStoneTotalWeight(removed), 3)}{" "}
                      {removed.unit}
                    </td>
                    <td className="py-2 px-3 text-right font-mono tabular-nums">
                      {formatINR(removed.ratePerUnit)}
                    </td>
                    <td className="py-2 px-3 text-right font-mono font-semibold tabular-nums">
                      {formatINR(calcStoneAmount(removed))}
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                {totals.stoneSettingCharges > 0 && (
                  <tr className="bg-[#FDFBF7] border-t border-[#E7E2D8] text-xs">
                    <td colSpan={11} className="py-2 px-3 text-right text-[#64605A]">
                      Stone Setting Charges ({totals.totalStonePcs} Pcs)
                    </td>
                    <td className="py-2 px-3 text-right font-mono tabular-nums">
                      <DiffText
                        changed={Boolean(
                          baseTotals &&
                            numChanged(
                              baseTotals.stoneSettingCharges,
                              totals.stoneSettingCharges
                            )
                        )}
                        oldValue={formatINR(
                          baseTotals?.stoneSettingCharges ?? 0
                        )}
                        newValue={formatINR(totals.stoneSettingCharges)}
                      />
                    </td>
                  </tr>
                )}
                {totals.stoneAdjustmentAmount !== 0 && (
                  <tr className="bg-[#FDFBF7] border-t border-[#E7E2D8] text-xs">
                    <td colSpan={11} className="py-2 px-3 text-right text-[#64605A]">
                      Stone Markup / Discount Adjustment
                    </td>
                    <td className="py-2 px-3 text-right font-mono tabular-nums">
                      <DiffText
                        changed={Boolean(
                          baseTotals &&
                            numChanged(
                              baseTotals.stoneAdjustmentAmount,
                              totals.stoneAdjustmentAmount
                            )
                        )}
                        oldValue={`${
                          (baseTotals?.stoneAdjustmentAmount ?? 0) > 0
                            ? "+"
                            : ""
                        }${formatINR(baseTotals?.stoneAdjustmentAmount ?? 0)}`}
                        newValue={`${
                          totals.stoneAdjustmentAmount > 0 ? "+" : ""
                        }${formatINR(totals.stoneAdjustmentAmount)}`}
                      />
                    </td>
                  </tr>
                )}
                <tr className="bg-[#FAF8F5] border-t border-[#E7E2D8] font-semibold">
                  <td colSpan={11} className="py-2.5 px-3 text-right">
                    Total Diamond, Solitaire &amp; Gemstone Amount
                  </td>
                  <td className="py-2.5 px-3 text-right font-mono tabular-nums">
                    <DiffText
                      changed={Boolean(
                        baseTotals &&
                          numChanged(
                            baseTotals.totalStoneAmount,
                            totals.totalStoneAmount
                          )
                      )}
                      oldValue={formatINR(baseTotals?.totalStoneAmount ?? 0)}
                      newValue={formatINR(totals.totalStoneAmount)}
                    />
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
              <div className="flex justify-between gap-3 px-4 py-2.5">
                <span className="text-[#4A4742]">
                  Total (Without Diamonds)
                </span>
                <span className="font-mono font-semibold tabular-nums text-[#18181B] text-right">
                  <DiffText
                    changed={Boolean(
                      baseTotals &&
                        numChanged(
                          baseTotals.totalWithoutDiamonds,
                          totals.totalWithoutDiamonds
                        )
                    )}
                    oldValue={formatINR(baseTotals?.totalWithoutDiamonds ?? 0)}
                    newValue={formatINR(totals.totalWithoutDiamonds)}
                  />
                </span>
              </div>
              <div className="flex justify-between gap-3 px-4 py-2.5">
                <span className="text-[#4A4742]">Product Total Amount</span>
                <span className="font-mono font-semibold tabular-nums text-[#18181B] text-right">
                  <DiffText
                    changed={Boolean(
                      baseTotals &&
                        numChanged(
                          baseTotals.productTotalAmount,
                          totals.productTotalAmount
                        )
                    )}
                    oldValue={formatINR(baseTotals?.productTotalAmount ?? 0)}
                    newValue={formatINR(totals.productTotalAmount)}
                  />
                </span>
              </div>
              <div className="flex justify-between gap-3 px-4 py-2.5">
                <span className="text-[#4A4742]">
                  GST @ {requirement.gstPercent}%
                </span>
                <span className="font-mono font-semibold tabular-nums text-[#18181B] text-right">
                  <DiffText
                    changed={Boolean(
                      baseTotals &&
                        numChanged(baseTotals.gstAmount, totals.gstAmount)
                    )}
                    oldValue={formatINR(baseTotals?.gstAmount ?? 0)}
                    newValue={formatINR(totals.gstAmount)}
                  />
                </span>
              </div>
              <div className="flex justify-between items-center gap-3 px-4 py-3.5 bg-[#18181B] text-white">
                <span className="text-sm font-semibold">
                  Estimated Invoice Amount
                </span>
                <span className="font-mono text-lg font-bold tabular-nums text-[#E6C78B] text-right">
                  <DiffText
                    changed={Boolean(
                      baseTotals &&
                        numChanged(
                          baseTotals.estimatedInvoiceAmount,
                          totals.estimatedInvoiceAmount
                        )
                    )}
                    oldValue={formatINR(
                      baseTotals?.estimatedInvoiceAmount ?? 0
                    )}
                    newValue={formatINR(totals.estimatedInvoiceAmount)}
                    oldClassName="text-sm text-red-400 line-through font-normal"
                  />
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
