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
    <article className="print-only-clean bg-nv-surface border border-nv-border w-full">
      {/* Top Hairline Signature Bar */}
      <div className="h-[2px] w-full bg-nv-accent" />

      <div className="p-6 sm:p-10 space-y-8">
        {/* Letterhead */}
        <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-nv-border">
          <div>
            <div className="flex flex-wrap items-baseline gap-3">
              <h2 className="font-editorial text-4xl font-semibold tracking-tight text-nv-ink leading-none">
                NVision
              </h2>
              <span className="text-[10px] uppercase tracking-[0.22em] font-semibold text-nv-accent">
                IGI Certified Diamond Jewellery
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-2.5 mt-2 text-[11px] text-nv-ink-3">
              <span>Estimation Specification</span>
              {versionBadge && (
                <>
                  <span className="text-nv-border-input">·</span>
                  <span className="font-medium text-nv-accent-hover">
                    {versionBadge}
                  </span>
                </>
              )}
            </div>
          </div>

          <div className="text-left sm:text-right text-xs space-y-0.5">
            <div className="font-mono text-base font-semibold text-nv-ink tracking-tight">
              {requirement.quotationNo}
            </div>
            <div className="text-nv-ink-3">Date: {requirement.date}</div>
            <div className="text-nv-ink-4">
              Prepared by {requirement.preparedBy || "—"}
            </div>
          </div>
        </header>

        {/* Client & Piece Dossier (Unboxed Architectural Grid) */}
        <section className="grid grid-cols-1 md:grid-cols-12 gap-6 pb-6 border-b border-nv-border text-xs items-start">
          <div className="md:col-span-2 flex flex-col items-start gap-2">
            <div className="w-24 h-24 overflow-hidden bg-nv-surface-alt border border-nv-border shrink-0 relative flex items-center justify-center">
              {requirement.productImage ? (
                <Image
                  src={requirement.productImage}
                  alt={requirement.productName || "Jewellery product"}
                  fill
                  unoptimized
                  className="object-cover"
                />
              ) : (
                <span className="text-[10px] text-nv-ink-4">No photo</span>
              )}
            </div>
            {baseRequirement &&
              baseRequirement.productImage !== requirement.productImage &&
              baseRequirement.productImage && (
                <div className="flex items-center gap-1.5">
                  <div className="w-7 h-7 overflow-hidden border border-red-400 relative opacity-75">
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

          <div className="md:col-span-6 grid grid-cols-2 gap-y-4 gap-x-6">
            <div>
              <span className="text-[10px] uppercase tracking-[0.1em] text-nv-ink-4 block mb-0.5">
                Client
              </span>
              <span className="font-semibold text-nv-ink text-sm">
                {requirement.customerName || "—"}
              </span>
              {requirement.customerPhone && (
                <span className="block text-nv-ink-3 mt-0.5">
                  {requirement.customerPhone}
                </span>
              )}
            </div>
            <div>
              <span className="text-[10px] uppercase tracking-[0.1em] text-nv-ink-4 block mb-0.5">
                Piece &amp; Size
              </span>
              <span className="font-semibold text-nv-ink text-sm">
                {requirement.productName || "—"}
              </span>
              <span className="block text-nv-ink-3 mt-0.5">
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
              <span className="text-[10px] uppercase tracking-[0.1em] text-nv-ink-4 block mb-0.5">
                Metal Purity &amp; Tone
              </span>
              <span className="font-semibold text-nv-accent">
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
              <span className="text-[10px] uppercase tracking-[0.1em] text-nv-ink-4 block mb-0.5">
                Client Note
              </span>
              <span className="text-nv-ink">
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

          <div className="md:col-span-4 border-t md:border-t-0 md:border-l border-nv-border pt-3 md:pt-0 md:pl-6 space-y-3">
            <div>
              <span className="text-[10px] uppercase tracking-[0.1em] text-nv-accent-hover font-semibold block mb-0.5">
                Gold Rate Policy
              </span>
              <span className="font-medium text-nv-ink leading-snug block">
                {requirement.goldRateMode === "fix"
                  ? "Gold Rate Fix — Full Advance Received"
                  : "Gold Rate Open — Higher of Order / Delivery Day"}
              </span>
            </div>
            <div>
              <span className="text-[10px] uppercase tracking-[0.1em] text-nv-ink-4 block mb-0.5">
                Atelier Note
              </span>
              <span className="text-nv-ink">
                {requirement.ourRemark || "—"}
              </span>
            </div>
          </div>
        </section>

        {/* Reference Photos */}
        {(requirement.referenceImages?.length ?? 0) > 0 && (
          <section className="pb-6 border-b border-nv-border">
            <div className="text-[10px] font-semibold uppercase tracking-[0.12em] text-nv-ink-4 mb-2.5">
              Reference Photographs ({requirement.referenceImages?.length})
            </div>
            <div className="flex flex-wrap gap-3">
              {requirement.referenceImages?.map((img, idx) => {
                const isNewPhoto = Boolean(
                  baseRequirement &&
                    !(baseRequirement.referenceImages ?? []).includes(img) &&
                    baseRequirement.productImage !== img
                );
                return (
                  <div
                    key={`${img.slice(0, 32)}-${idx}`}
                    className="w-16 h-16 overflow-hidden bg-nv-surface-alt border border-nv-border relative"
                  >
                    <Image
                      src={img}
                      alt={`Reference photo ${idx + 1}`}
                      fill
                      unoptimized
                      className="object-cover"
                    />
                    {isNewPhoto && (
                      <span className="absolute bottom-0.5 right-0.5 text-[9px] font-semibold px-1 bg-emerald-600 text-white">
                        New
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* Metal & Making + Ancillary Charges (Clean Unboxed Two-Column Tables) */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Gold & Making */}
          <div>
            <div className="pb-2 border-b border-nv-ink/25 font-semibold text-[11px] uppercase tracking-[0.12em] text-nv-ink">
              Gold &amp; Making Charges
            </div>
            <div className="divide-y divide-nv-divider text-xs">
              <div className="flex justify-between gap-3 py-2.5">
                <span className="text-nv-ink-3">
                  Gross Gold Weight (Approx)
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
              <div className="flex justify-between gap-3 py-2.5">
                <span className="text-nv-ink-3">Gold Rate / Gram</span>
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
              <div className="flex justify-between gap-3 py-2.5">
                <span className="text-nv-ink-2 font-medium">Gold Value</span>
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
              <div className="flex justify-between gap-3 py-2.5">
                <span className="text-nv-ink-3">Making / Gram</span>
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
              <div className="flex justify-between gap-3 py-2.5">
                <span className="text-nv-ink-2 font-medium">Making Amount</span>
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
              <div className="flex justify-between gap-3 py-2.5 border-t border-nv-ink/20 font-semibold text-nv-ink">
                <span>Total Gold + Making</span>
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

          {/* Ancillary Charges */}
          <div className="flex flex-col">
            <div className="pb-2 border-b border-nv-ink/25 font-semibold text-[11px] uppercase tracking-[0.12em] text-nv-ink">
              Certification &amp; Ancillary Charges
            </div>
            <div className="divide-y divide-nv-divider text-xs flex-1">
              {activeOtherCharges.length === 0 ? (
                <div className="py-6 text-nv-ink-4">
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
                      className="flex justify-between gap-3 py-2.5"
                    >
                      <span className="text-nv-ink-3">{displayLabel}</span>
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
            <div className="flex justify-between gap-3 py-2.5 border-t border-nv-ink/20 text-xs font-semibold text-nv-ink">
              <span>Total Ancillary Charges</span>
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

        {/* Diamond, Solitaire & Gemstone Schedule */}
        <section>
          <div className="pb-2 border-b border-nv-ink/25 flex flex-wrap items-baseline justify-between gap-2">
            <span className="font-semibold text-[11px] uppercase tracking-[0.12em] text-nv-ink">
              Diamond, Solitaire &amp; Gemstone Schedule
            </span>
            <span className="text-xs font-mono text-nv-ink-3">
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

          {/* 4-Group Stone Summary Hairline Strip */}
          {activeGroupSummaries.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-nv-border border-b border-nv-border bg-nv-surface-alt/40">
              {activeGroupSummaries.map((grp) => {
                const baseGrp = baseGroupSummaries?.find(
                  (b) => b.group === grp.group
                );
                return (
                  <div key={grp.group} className="px-3.5 py-2.5 text-[11px] space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-nv-ink">
                        {grp.group}
                      </span>
                      <span className="font-mono font-semibold text-nv-accent tabular-nums">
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
                    <div className="flex justify-between text-nv-ink-3">
                      <span>{grp.totalPcs} Pcs · Avg Wt</span>
                      <span className="font-mono tabular-nums text-nv-ink-2">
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
                <tr className="border-b border-nv-border text-[10px] font-semibold uppercase tracking-[0.08em] text-nv-ink-4">
                  <th className="py-2.5 pr-3">Sr.</th>
                  <th className="py-2.5 px-2.5">Category</th>
                  <th className="py-2.5 px-2.5">Shape</th>
                  <th className="py-2.5 px-2.5">Place</th>
                  <th className="py-2.5 px-2.5">MM</th>
                  <th className="py-2.5 px-2.5">Col / Clr</th>
                  <th className="py-2.5 px-2.5">Cutting</th>
                  <th className="py-2.5 px-2.5 text-right">Pcs</th>
                  <th className="py-2.5 px-2.5 text-right">Wt/Pcs</th>
                  <th className="py-2.5 px-2.5 text-right">Total Wt</th>
                  <th className="py-2.5 px-2.5 text-right">Rate/Unit</th>
                  <th className="py-2.5 pl-3 text-right">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-nv-divider">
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
                      <td className="py-2.5 pr-3 font-mono text-nv-ink-4">
                        {idx + 1}
                        {isAddedRow && (
                          <span className="ml-1 text-[9px] font-sans font-semibold text-emerald-700">
                            New
                          </span>
                        )}
                      </td>
                      <td className="py-2.5 px-2.5 font-medium text-nv-ink">
                        <DiffText
                          changed={Boolean(
                            baseRow && baseRow.group !== row.group
                          )}
                          oldValue={baseRow?.group}
                          newValue={row.group}
                        />
                      </td>
                      <td className="py-2.5 px-2.5">
                        <DiffText
                          changed={Boolean(
                            baseRow && baseRow.shape !== row.shape
                          )}
                          oldValue={baseRow?.shape}
                          newValue={row.shape}
                        />
                      </td>
                      <td className="py-2.5 px-2.5 text-nv-ink-3">
                        <DiffText
                          changed={Boolean(
                            baseRow && (baseRow.place || "") !== (row.place || "")
                          )}
                          oldValue={baseRow?.place || "—"}
                          newValue={row.place || "—"}
                        />
                      </td>
                      <td className="py-2.5 px-2.5 font-mono text-nv-ink-3">
                        <DiffText
                          changed={Boolean(
                            baseRow && (baseRow.mm || "") !== (row.mm || "")
                          )}
                          oldValue={baseRow?.mm || "—"}
                          newValue={row.mm || "—"}
                        />
                      </td>
                      <td className="py-2.5 px-2.5">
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
                      <td className="py-2.5 px-2.5 text-nv-ink-3">
                        <DiffText
                          changed={Boolean(
                            baseRow &&
                              (baseRow.cutting || "") !== (row.cutting || "")
                          )}
                          oldValue={baseRow?.cutting || "—"}
                          newValue={row.cutting || "—"}
                        />
                      </td>
                      <td className="py-2.5 px-2.5 text-right font-mono tabular-nums">
                        <DiffText
                          changed={Boolean(
                            baseRow && numChanged(baseRow.pcs, row.pcs, 0)
                          )}
                          oldValue={baseRow?.pcs}
                          newValue={row.pcs}
                        />
                      </td>
                      <td className="py-2.5 px-2.5 text-right font-mono tabular-nums">
                        <DiffText
                          changed={Boolean(
                            baseRow && numChanged(baseRow.wtPerPcs, row.wtPerPcs)
                          )}
                          oldValue={formatNumber(baseRow?.wtPerPcs ?? 0, 3)}
                          newValue={formatNumber(row.wtPerPcs, 3)}
                        />
                      </td>
                      <td className="py-2.5 px-2.5 text-right font-mono tabular-nums">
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
                      <td className="py-2.5 px-2.5 text-right font-mono tabular-nums">
                        <DiffText
                          changed={Boolean(
                            baseRow &&
                              numChanged(baseRow.ratePerUnit, row.ratePerUnit)
                          )}
                          oldValue={formatINR(baseRow?.ratePerUnit ?? 0)}
                          newValue={formatINR(row.ratePerUnit)}
                        />
                      </td>
                      <td className="py-2.5 pl-3 text-right font-mono font-semibold tabular-nums">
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
                    <td className="py-2.5 pr-3 font-mono">
                      —
                      <span className="ml-1 text-[9px] font-sans font-semibold no-underline inline-block text-red-700">
                        Removed
                      </span>
                    </td>
                    <td className="py-2.5 px-2.5 font-medium">{removed.group}</td>
                    <td className="py-2.5 px-2.5">{removed.shape}</td>
                    <td className="py-2.5 px-2.5">{removed.place || "—"}</td>
                    <td className="py-2.5 px-2.5 font-mono">{removed.mm || "—"}</td>
                    <td className="py-2.5 px-2.5">
                      {removed.colour} / {removed.clarity}
                    </td>
                    <td className="py-2.5 px-2.5">{removed.cutting || "—"}</td>
                    <td className="py-2.5 px-2.5 text-right font-mono tabular-nums">
                      {removed.pcs}
                    </td>
                    <td className="py-2.5 px-2.5 text-right font-mono tabular-nums">
                      {formatNumber(removed.wtPerPcs, 3)}
                    </td>
                    <td className="py-2.5 px-2.5 text-right font-mono tabular-nums">
                      {formatNumber(calcStoneTotalWeight(removed), 3)}{" "}
                      {removed.unit}
                    </td>
                    <td className="py-2.5 px-2.5 text-right font-mono tabular-nums">
                      {formatINR(removed.ratePerUnit)}
                    </td>
                    <td className="py-2.5 pl-3 text-right font-mono font-semibold tabular-nums">
                      {formatINR(calcStoneAmount(removed))}
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                {totals.stoneSettingCharges > 0 && (
                  <tr className="border-t border-nv-border text-xs">
                    <td colSpan={11} className="py-2 pr-3 text-right text-nv-ink-3">
                      Stone Setting Charges ({totals.totalStonePcs} Pcs)
                    </td>
                    <td className="py-2 pl-3 text-right font-mono tabular-nums">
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
                  <tr className="border-t border-nv-border text-xs">
                    <td colSpan={11} className="py-2 pr-3 text-right text-nv-ink-3">
                      Stone Markup / Discount Adjustment
                    </td>
                    <td className="py-2 pl-3 text-right font-mono tabular-nums">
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
                <tr className="border-t border-nv-ink/20 font-semibold">
                  <td colSpan={11} className="py-2.5 pr-3 text-right">
                    Total Diamond, Solitaire &amp; Gemstone Amount
                  </td>
                  <td className="py-2.5 pl-3 text-right font-mono tabular-nums">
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

        {/* Clean Unboxed Totals Ledger */}
        <section className="flex justify-end pt-2">
          <div className="w-full sm:w-96 text-xs divide-y divide-nv-divider border-t border-nv-border">
            <div className="flex justify-between gap-3 py-2.5">
              <span className="text-nv-ink-3">Total (Without Diamonds)</span>
              <span className="font-mono font-medium tabular-nums text-nv-ink text-right">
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
            <div className="flex justify-between gap-3 py-2.5">
              <span className="text-nv-ink-3">Product Total Amount</span>
              <span className="font-mono font-medium tabular-nums text-nv-ink text-right">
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
            <div className="flex justify-between gap-3 py-2.5">
              <span className="text-nv-ink-3">
                GST @ {requirement.gstPercent}%
              </span>
              <span className="font-mono font-medium tabular-nums text-nv-ink text-right">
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
            <div className="flex justify-between items-baseline gap-3 pt-3.5 pb-1 border-t-2 border-nv-ink">
              <span className="font-editorial text-xl font-semibold text-nv-ink">
                Estimated Invoice
              </span>
              <span className="font-mono text-xl font-bold tabular-nums text-nv-accent text-right">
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
                  oldClassName="text-sm text-red-600 line-through font-normal"
                />
              </span>
            </div>
          </div>
        </section>

        {/* Terms & Conditions Footer */}
        <footer className="pt-5 border-t border-nv-border text-[11px] text-nv-ink-3 space-y-1 text-center">
          <p className="text-nv-ink-2">
            CAD, CAM, Casting, Rhodium, Hallmarking, Certificate, Admin Charges,
            Taxes will be Levied if Product is cancelled in between Process
            after Confirmation.
          </p>
          <p className="text-nv-accent font-medium tracking-wide">
            Insured Shipping Charges Will Be As Per Location
          </p>
        </footer>
      </div>
    </article>
  );
}
