"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  INITIAL_FORMULA_CONFIG,
  INITIAL_RATE_CARD,
  INITIAL_REQUIREMENT,
} from "../data/demoData";
import {
  CustomerRequirement,
  FormulaConfig,
  MaterialGroup,
  QuoteVersion,
  StoneGroupType,
  StoneRequirementRow,
  UnitType,
} from "../types/quotation";
import {
  calcStoneAmount,
  calcStoneTotalWeight,
  calculateQuotationTotals,
  formatINR,
  formatNumber,
  resolveStoneDefaultsFromRateCard,
} from "../utils/quotationCalc";
import {
  STORAGE_KEYS,
  buildBaseVersion,
  confirmVersionForQuote,
  loadSellerState,
  loadVersionsForQuote,
  saveVersionsForQuote,
} from "../utils/demoStorage";
import { QuotationDocument } from "../components/QuotationDocument";
import { ProductPhotoUploader } from "../components/ProductPhotoUploader";

const STONE_GROUPS: StoneGroupType[] = [
  "Small Diamond",
  "Solitaire",
  "Fancy Shapes",
  "Gemstone",
];
const UNITS: UnitType[] = ["Carat", "Pcs", "Gram"];

function parseNumericSpec(val: string | undefined): number | null {
  if (!val) return null;
  const cleaned = val.replace(/[^0-9.]/g, "");
  const num = parseFloat(cleaned);
  return Number.isFinite(num) ? num : null;
}

function resolveTargetRequirement(
  requirements: CustomerRequirement[],
  activeRequirementId: string,
  requestedId: string | null
): CustomerRequirement {
  if (requestedId) {
    const byIdOrNo = requirements.find(
      (r) => r.id === requestedId || r.quotationNo === requestedId
    );
    if (byIdOrNo) return byIdOrNo;
  }
  return (
    requirements.find((r) => r.id === activeRequirementId) ?? requirements[0]
  );
}

export default function CustomerQuotePage() {
  const [rateCard, setRateCard] = useState<MaterialGroup[]>(INITIAL_RATE_CARD);
  const [formula, setFormula] = useState<FormulaConfig>(INITIAL_FORMULA_CONFIG);
  const [quoteId, setQuoteId] = useState<string>(INITIAL_REQUIREMENT.id);
  const [versions, setVersions] = useState<QuoteVersion[]>(() => [
    buildBaseVersion(INITIAL_REQUIREMENT),
  ]);
  const [activeVersionId, setActiveVersionId] = useState<string>("v1-base");
  const [submittedVersionLabel, setSubmittedVersionLabel] = useState<
    string | null
  >(null);

  const syncFromStorage = useCallback(() => {
    const params = new URLSearchParams(window.location.search);
    const requestedId = params.get("id");
    const seller = loadSellerState();
    const targetReq = resolveTargetRequirement(
      seller.requirements,
      seller.activeRequirementId,
      requestedId
    );
    setRateCard(seller.rateCard);
    setFormula(seller.formula);
    setQuoteId(targetReq.id);
    const loaded = loadVersionsForQuote(targetReq);
    setVersions(loaded);
    setActiveVersionId((prev) =>
      loaded.some((v) => v.id === prev) ? prev : loaded[0].id
    );
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      syncFromStorage();
    }, 0);
    const handleStorage = (e: StorageEvent) => {
      if (
        e.key === STORAGE_KEYS.SELLER_STATE ||
        e.key === STORAGE_KEYS.VERSIONS_BY_QUOTE
      ) {
        syncFromStorage();
      }
    };
    window.addEventListener("storage", handleStorage);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("storage", handleStorage);
    };
  }, [syncFromStorage]);

  const persistVersions = (next: QuoteVersion[]) => {
    setVersions(next);
    saveVersionsForQuote(quoteId, next);
  };

  const baseVersion = versions[0];
  const activeVersion =
    versions.find((v) => v.id === activeVersionId) ?? baseVersion;
  const req = activeVersion.requirement;

  const baseTotals = calculateQuotationTotals(
    baseVersion.requirement,
    formula,
    rateCard
  );
  const totals = calculateQuotationTotals(req, formula, rateCard);
  const deltaVsBase =
    totals.estimatedInvoiceAmount - baseTotals.estimatedInvoiceAmount;

  const goldGroup =
    rateCard.find((g) => g.name.toLowerCase().includes("gold")) ?? rateCard[0];
  const goldCategories = goldGroup?.categories ?? [];

  const handleCreateVersion = () => {
    const nextNum = versions.length + 1;
    const clonedReq: CustomerRequirement = JSON.parse(JSON.stringify(req));
    const newVersion: QuoteVersion = {
      id: `v-${Date.now()}`,
      quoteId,
      label: `v${nextNum} — Custom Option`,
      isBase: false,
      createdAt: new Date().toISOString().slice(0, 10),
      requirement: clonedReq,
    };
    const next = [...versions, newVersion];
    persistVersions(next);
    setActiveVersionId(newVersion.id);
    setSubmittedVersionLabel(null);
  };

  const handleDeleteVersion = (id: string) => {
    if (id === baseVersion.id) return;
    const next = versions.filter((v) => v.id !== id);
    persistVersions(next);
    if (activeVersionId === id) {
      setActiveVersionId(baseVersion.id);
    }
  };

  const handleConfirmVersion = (versionId: string, label: string) => {
    const updated = confirmVersionForQuote(quoteId, versions, versionId);
    setVersions(updated);
    setSubmittedVersionLabel(label);
  };

  const updateActiveVersion = (
    updater: (prev: QuoteVersion) => QuoteVersion
  ) => {
    if (activeVersion.isBase) return;
    const next = versions.map((v) =>
      v.id === activeVersion.id ? updater(v) : v
    );
    persistVersions(next);
    setSubmittedVersionLabel(null);
  };

  const handleSelectGoldCategory = (categoryId: string) => {
    const cat = goldCategories.find((c) => c.id === categoryId);
    const rateSpec = cat?.specs.find((s) =>
      s.character.toLowerCase().includes("rate")
    );
    const labourSpec = cat?.specs.find((s) =>
      s.character.toLowerCase().includes("labour")
    );
    const parsedRate = parseNumericSpec(rateSpec?.value);
    const parsedLabour = parseNumericSpec(labourSpec?.value);

    updateActiveVersion((v) => ({
      ...v,
      requirement: {
        ...v.requirement,
        goldCategoryId: categoryId,
        goldRatePerGram: parsedRate ?? v.requirement.goldRatePerGram,
        labourPerGram: parsedLabour ?? v.requirement.labourPerGram,
      },
    }));
  };

  const handleAddStone = () => {
    const defaultGroup: StoneGroupType = "Small Diamond";
    const defaults = resolveStoneDefaultsFromRateCard(defaultGroup, rateCard);
    const newRow: StoneRequirementRow = {
      id: `st-${Date.now()}`,
      group: defaultGroup,
      shape: defaults?.shape ?? "Round",
      place: "Accent",
      mm: "1.50",
      colour: defaults?.colour ?? "E-F",
      clarity: defaults?.clarity ?? "VVS",
      cutting: defaults?.cutting ?? "Excellent",
      pcs: 1,
      wtPerPcs: 0.05,
      unit: "Carat",
      ratePerUnit: defaults?.ratePerUnit ?? 58000,
    };
    updateActiveVersion((v) => ({
      ...v,
      requirement: {
        ...v.requirement,
        stones: [...v.requirement.stones, newRow],
      },
    }));
  };

  const handleUpdateStone = <K extends keyof StoneRequirementRow>(
    stoneId: string,
    field: K,
    value: StoneRequirementRow[K]
  ) => {
    if (field === "group") {
      const nextGroup = value as StoneGroupType;
      const defaults = resolveStoneDefaultsFromRateCard(nextGroup, rateCard);
      updateActiveVersion((v) => ({
        ...v,
        requirement: {
          ...v.requirement,
          stones: v.requirement.stones.map((s) =>
            s.id === stoneId
              ? {
                  ...s,
                  group: nextGroup,
                  shape: defaults?.shape ?? s.shape,
                  colour: defaults?.colour || s.colour,
                  clarity: defaults?.clarity || s.clarity,
                  cutting: defaults?.cutting || s.cutting,
                  ratePerUnit:
                    defaults && defaults.ratePerUnit > 0
                      ? defaults.ratePerUnit
                      : s.ratePerUnit,
                }
              : s
          ),
        },
      }));
      return;
    }

    updateActiveVersion((v) => ({
      ...v,
      requirement: {
        ...v.requirement,
        stones: v.requirement.stones.map((s) =>
          s.id === stoneId ? { ...s, [field]: value } : s
        ),
      },
    }));
  };

  const handleRemoveStone = (stoneId: string) => {
    updateActiveVersion((v) => ({
      ...v,
      requirement: {
        ...v.requirement,
        stones: v.requirement.stones.filter((s) => s.id !== stoneId),
      },
    }));
  };

  const confirmedVersion = versions.find((v) => v.isConfirmed);

  return (
    <div className="min-h-screen bg-nv-bg text-nv-ink">
      {/* Bespoke Client Consultation Header */}
      <header className="no-print bg-nv-surface/95 backdrop-blur-xs border-b border-nv-border sticky top-0 z-30">
        <div className="w-full px-4 sm:px-8 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              href="/requirements"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-nv-ink-3 hover:text-nv-ink transition-colors mr-1"
            >
              <svg
                className="w-3.5 h-3.5"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
              >
                <polyline points="15 18 9 12 15 6" />
              </svg>
              Atelier
            </Link>

            <span className="font-editorial text-xl font-semibold text-nv-ink leading-none">
              NVision
            </span>

            <span className="text-[11px] font-mono text-nv-accent font-semibold">
              {req.quotationNo}
            </span>

            <span className="text-nv-border-input hidden sm:inline">|</span>

            {versions.map((ver) => {
              const isActive = ver.id === activeVersion.id;
              const verTotal = calculateQuotationTotals(
                ver.requirement,
                formula,
                rateCard
              ).estimatedInvoiceAmount;

              return (
                <div
                  key={ver.id}
                  className={`inline-flex items-center rounded-md border text-xs transition-colors ${
                    isActive
                      ? "bg-nv-tint border-nv-accent text-nv-ink"
                      : "bg-nv-surface-alt border-nv-border text-nv-ink-2 hover:bg-nv-surface"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setActiveVersionId(ver.id)}
                    className="px-2.5 py-1.5 flex items-center gap-2 cursor-pointer"
                  >
                    <span className="font-medium">{ver.label}</span>
                    <span className="font-mono tabular-nums text-nv-accent">
                      {formatINR(verTotal)}
                    </span>
                    {ver.isConfirmed && (
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-600" title="Confirmed" />
                    )}
                  </button>
                  {!ver.isBase && (
                    <button
                      type="button"
                      onClick={() => handleDeleteVersion(ver.id)}
                      title="Delete option"
                      aria-label="Delete option"
                      className="pr-2 pl-1 py-1.5 text-nv-ink-4 hover:text-red-600 cursor-pointer"
                    >
                      <svg
                        className="w-3 h-3"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                      >
                        <line x1="18" y1="6" x2="6" y2="18" />
                        <line x1="6" y1="6" x2="18" y2="18" />
                      </svg>
                    </button>
                  )}
                </div>
              );
            })}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleCreateVersion}
              className="rounded-md bg-nv-dark px-3.5 py-1.5 text-xs font-medium text-nv-dark-ink hover:bg-nv-dark-hover transition-colors cursor-pointer"
            >
              + New Option
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="rounded-md bg-nv-accent px-3.5 py-1.5 text-xs font-semibold text-nv-accent-ink hover:bg-nv-accent-hover transition-colors cursor-pointer"
            >
              Print / PDF
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="w-full px-4 sm:px-8 py-6">
        {(submittedVersionLabel || confirmedVersion) && (
          <div className="no-print mb-5 rounded-sm border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs text-emerald-900 flex items-center justify-between w-full">
            <span>
              <strong>
                {submittedVersionLabel ?? confirmedVersion?.label}
              </strong>{" "}
              is confirmed as your preferred selection for NVision (
              {req.quotationNo}) and is visible on the Seller Studio side.
            </span>
            {submittedVersionLabel && (
              <button
                type="button"
                onClick={() => setSubmittedVersionLabel(null)}
                className="text-emerald-700 hover:underline cursor-pointer"
              >
                Dismiss
              </button>
            )}
          </div>
        )}

        {activeVersion.isBase ? (
          /* Base Version (v1): Full-Width Exact NVision Quotation Sheet */
          <div className="w-full space-y-4">
            <div className="no-print bg-nv-tint border border-nv-border-tint rounded-lg px-4 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="font-editorial text-lg font-semibold text-nv-ink">
                  Original Atelier Estimate (v1)
                </h2>
                <p className="text-xs text-nv-ink-3">
                  Explore alternative gold purity, weight, or stone options by creating a custom option — your changes sync live with our desk.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() =>
                    handleConfirmVersion(activeVersion.id, activeVersion.label)
                  }
                  className="rounded-md border border-nv-border-input bg-nv-surface px-3.5 py-2 text-xs font-medium text-nv-ink hover:bg-nv-surface-alt transition-colors cursor-pointer"
                >
                  {activeVersion.isConfirmed
                    ? "Confirmed (v1)"
                    : "Confirm v1"}
                </button>
                <button
                  type="button"
                  onClick={handleCreateVersion}
                  className="rounded-md bg-nv-accent px-4 py-2 text-xs font-semibold text-nv-accent-ink hover:bg-nv-accent-hover transition-colors cursor-pointer"
                >
                  Create Custom Option
                </button>
              </div>
            </div>

            <QuotationDocument
              requirement={req}
              rateCard={rateCard}
              formula={formula}
              versionBadge={
                activeVersion.isConfirmed
                  ? `${activeVersion.label} · Confirmed`
                  : activeVersion.label
              }
            />
          </div>
        ) : (
          /* Custom Option (v2+): Unified Left Customizer Sheet + Right Appraisal Sheet */
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left Customizer (5 cols) */}
            <div className="no-print lg:col-span-5 bg-nv-surface border border-nv-border divide-y divide-nv-border min-w-0">
              {/* Option Header + Delta + Confirm */}
              <div className="p-5 flex flex-col sm:flex-row sm:items-end justify-between gap-3 bg-nv-surface-alt/50">
                <div className="flex-1">
                  <label className="block text-[10px] font-semibold uppercase tracking-[0.1em] text-nv-ink-4 mb-1.5">
                    Option Name
                  </label>
                  <input
                    type="text"
                    value={activeVersion.label}
                    onChange={(e) =>
                      updateActiveVersion((v) => ({
                        ...v,
                        label: e.target.value,
                      }))
                    }
                    className="w-full rounded-sm border border-nv-border-input bg-nv-surface px-2.5 py-1.5 text-sm font-semibold focus:outline-none focus:border-nv-accent"
                  />
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <div className="text-right">
                    <span className="block text-[10px] uppercase tracking-[0.08em] text-nv-ink-4">
                      vs. v1
                    </span>
                    <span
                      className={`font-mono text-xs font-semibold tabular-nums ${
                        deltaVsBase < 0
                          ? "text-emerald-700"
                          : deltaVsBase > 0
                          ? "text-nv-accent"
                          : "text-nv-ink-3"
                      }`}
                    >
                      {deltaVsBase === 0
                        ? "No change"
                        : `${deltaVsBase > 0 ? "+" : ""}${formatINR(
                            deltaVsBase
                          )}`}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      handleConfirmVersion(
                        activeVersion.id,
                        activeVersion.label
                      )
                    }
                    className={`rounded-sm px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                      activeVersion.isConfirmed
                        ? "bg-emerald-700 text-white hover:bg-emerald-800"
                        : "bg-nv-accent text-nv-accent-ink hover:bg-nv-accent-hover"
                    }`}
                  >
                    {activeVersion.isConfirmed ? "Confirmed" : "Confirm Option"}
                  </button>
                </div>
              </div>

              {/* Material & Piece Options */}
              <section className="p-5">
                <div className="flex items-baseline justify-between mb-4">
                  <h2 className="font-editorial text-xl font-semibold text-nv-ink">
                    Metal &amp; Sizing
                  </h2>
                  <span className="font-mono text-xs font-semibold text-nv-ink">
                    {formatINR(totals.totalGoldAndLabour)}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                  <div>
                    <label className="block text-[11px] uppercase tracking-[0.06em] font-medium text-nv-ink-3 mb-1.5">
                      Gold Purity
                    </label>
                    <select
                      value={req.goldCategoryId}
                      onChange={(e) => handleSelectGoldCategory(e.target.value)}
                      className="w-full rounded-sm border border-nv-border-input bg-nv-surface px-2.5 py-1.5 text-sm focus:outline-none focus:border-nv-accent"
                    >
                      {goldCategories.map((cat) => (
                        <option key={cat.id} value={cat.id}>
                          {cat.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] uppercase tracking-[0.06em] font-medium text-nv-ink-3 mb-1.5">
                      Gold Tone
                    </label>
                    <select
                      value={req.goldColor}
                      onChange={(e) =>
                        updateActiveVersion((v) => ({
                          ...v,
                          requirement: {
                            ...v.requirement,
                            goldColor: e.target.value,
                          },
                        }))
                      }
                      className="w-full rounded-sm border border-nv-border-input bg-nv-surface px-2.5 py-1.5 text-sm focus:outline-none focus:border-nv-accent"
                    >
                      <option value="Yellow Gold">Yellow Gold</option>
                      <option value="Rose Gold">Rose Gold</option>
                      <option value="White Gold">White Gold</option>
                      <option value="Two-Tone">Two-Tone</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] uppercase tracking-[0.06em] font-medium text-nv-ink-3 mb-1.5">
                      Gross Wt (g)
                    </label>
                    <input
                      type="number"
                      min="0"
                      step="0.05"
                      value={req.goldGrossWeight}
                      onChange={(e) =>
                        updateActiveVersion((v) => ({
                          ...v,
                          requirement: {
                            ...v.requirement,
                            goldGrossWeight: parseFloat(e.target.value) || 0,
                          },
                        }))
                      }
                      className="w-full rounded-sm border border-nv-border-input bg-nv-surface px-2.5 py-1.5 text-sm font-mono tabular-nums focus:outline-none focus:border-nv-accent"
                    />
                  </div>
                </div>

                <div className="mt-3.5 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-[11px] uppercase tracking-[0.06em] font-medium text-nv-ink-3 mb-1.5">
                      Product Size
                    </label>
                    <input
                      type="text"
                      value={req.productSize}
                      onChange={(e) =>
                        updateActiveVersion((v) => ({
                          ...v,
                          requirement: {
                            ...v.requirement,
                            productSize: e.target.value,
                          },
                        }))
                      }
                      className="w-full rounded-sm border border-nv-border-input bg-nv-surface px-2.5 py-1.5 text-sm focus:outline-none focus:border-nv-accent"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] uppercase tracking-[0.06em] font-medium text-nv-ink-3 mb-1.5">
                      Client Note
                    </label>
                    <input
                      type="text"
                      value={req.clientRemark}
                      onChange={(e) =>
                        updateActiveVersion((v) => ({
                          ...v,
                          requirement: {
                            ...v.requirement,
                            clientRemark: e.target.value,
                          },
                        }))
                      }
                      placeholder="Finish, sizing, or stone preference..."
                      className="w-full rounded-sm border border-nv-border-input bg-nv-surface px-2.5 py-1.5 text-sm focus:outline-none focus:border-nv-accent"
                    />
                  </div>
                </div>
              </section>

              {/* Stones Customizer */}
              <section className="p-5">
                <div className="flex items-center justify-between gap-3 mb-3.5">
                  <h2 className="font-editorial text-xl font-semibold text-nv-ink">
                    Diamonds &amp; Gemstones
                  </h2>
                  <button
                    type="button"
                    onClick={handleAddStone}
                    className="rounded-sm border border-nv-accent bg-nv-tint px-2.5 py-1 text-xs font-semibold text-nv-accent-hover hover:bg-nv-tint-hover transition-colors cursor-pointer"
                  >
                    + Add Stone
                  </button>
                </div>

                <div className="overflow-x-auto border border-nv-border">
                  <table className="w-full text-left border-collapse text-xs min-w-[720px]">
                    <thead>
                      <tr className="bg-nv-surface-alt border-b border-nv-border text-[10px] font-semibold uppercase tracking-[0.08em] text-nv-ink-4">
                        <th className="py-2 px-2">Category</th>
                        <th className="py-2 px-1.5">Shape</th>
                        <th className="py-2 px-1.5">Col</th>
                        <th className="py-2 px-1.5">Clr</th>
                        <th className="py-2 px-1.5">Cutting</th>
                        <th className="py-2 px-1.5">Pcs</th>
                        <th className="py-2 px-1.5">Wt/Pcs</th>
                        <th className="py-2 px-1.5">Unit</th>
                        <th className="py-2 px-2 text-right">Wt</th>
                        <th className="py-2 px-2 text-right">Amount</th>
                        <th className="py-2 px-1.5"></th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-nv-divider">
                      {req.stones.map((row) => (
                        <tr key={row.id}>
                          <td className="py-2 px-2">
                            <select
                              value={row.group}
                              onChange={(e) =>
                                handleUpdateStone(
                                  row.id,
                                  "group",
                                  e.target.value as StoneGroupType
                                )
                              }
                              className="w-26 rounded-sm border border-nv-border-input bg-nv-surface px-1 py-1 text-xs"
                            >
                              {STONE_GROUPS.map((g) => (
                                <option key={g} value={g}>
                                  {g}
                                </option>
                              ))}
                            </select>
                          </td>
                          <td className="py-2 px-1">
                            <input
                              type="text"
                              value={row.shape}
                              onChange={(e) =>
                                handleUpdateStone(
                                  row.id,
                                  "shape",
                                  e.target.value
                                )
                              }
                              className="w-15 rounded-sm border border-nv-border-input px-1.5 py-1 text-xs"
                            />
                          </td>
                          <td className="py-2 px-1">
                            <input
                              type="text"
                              value={row.colour}
                              onChange={(e) =>
                                handleUpdateStone(
                                  row.id,
                                  "colour",
                                  e.target.value
                                )
                              }
                              className="w-12 rounded-sm border border-nv-border-input px-1.5 py-1 text-xs"
                            />
                          </td>
                          <td className="py-2 px-1">
                            <input
                              type="text"
                              value={row.clarity}
                              onChange={(e) =>
                                handleUpdateStone(
                                  row.id,
                                  "clarity",
                                  e.target.value
                                )
                              }
                              className="w-12 rounded-sm border border-nv-border-input px-1.5 py-1 text-xs"
                            />
                          </td>
                          <td className="py-2 px-1">
                            <input
                              type="text"
                              value={row.cutting}
                              onChange={(e) =>
                                handleUpdateStone(
                                  row.id,
                                  "cutting",
                                  e.target.value
                                )
                              }
                              className="w-18 rounded-sm border border-nv-border-input px-1.5 py-1 text-xs"
                            />
                          </td>
                          <td className="py-2 px-1">
                            <input
                              type="number"
                              min="0"
                              value={row.pcs}
                              onChange={(e) =>
                                handleUpdateStone(
                                  row.id,
                                  "pcs",
                                  parseInt(e.target.value, 10) || 0
                                )
                              }
                              className="w-11 rounded-sm border border-nv-border-input px-1 py-1 text-right text-xs font-mono"
                            />
                          </td>
                          <td className="py-2 px-1">
                            <input
                              type="number"
                              min="0"
                              step="0.001"
                              value={row.wtPerPcs}
                              onChange={(e) =>
                                handleUpdateStone(
                                  row.id,
                                  "wtPerPcs",
                                  parseFloat(e.target.value) || 0
                                )
                              }
                              className="w-14 rounded-sm border border-nv-border-input px-1 py-1 text-right text-xs font-mono"
                            />
                          </td>
                          <td className="py-2 px-1">
                            <select
                              value={row.unit}
                              onChange={(e) =>
                                handleUpdateStone(
                                  row.id,
                                  "unit",
                                  e.target.value as UnitType
                                )
                              }
                              className="rounded-sm border border-nv-border-input bg-nv-surface px-1 py-1 text-xs"
                            >
                              {UNITS.map((u) => (
                                <option key={u} value={u}>
                                  {u}
                                </option>
                              ))}
                            </select>
                          </td>
                          <td className="py-2 px-2 text-right font-mono tabular-nums text-nv-ink-2">
                            {formatNumber(calcStoneTotalWeight(row), 3)}
                          </td>
                          <td className="py-2 px-2 text-right font-mono font-semibold tabular-nums">
                            {formatINR(calcStoneAmount(row))}
                          </td>
                          <td className="py-2 px-1.5 text-center">
                            <button
                              type="button"
                              onClick={() => handleRemoveStone(row.id)}
                              className="text-nv-ink-muted hover:text-red-600 cursor-pointer"
                              title="Remove stone"
                              aria-label="Remove stone"
                            >
                              <svg
                                className="w-3.5 h-3.5"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="1.8"
                              >
                                <line x1="18" y1="6" x2="6" y2="18" />
                                <line x1="6" y1="6" x2="18" y2="18" />
                              </svg>
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>

              {/* Photos */}
              <section className="p-5">
                <ProductPhotoUploader
                  productImage={req.productImage}
                  referenceImages={req.referenceImages}
                  productName={req.productName}
                  compact
                  onChange={(nextImage, nextRefs) =>
                    updateActiveVersion((v) => ({
                      ...v,
                      requirement: {
                        ...v.requirement,
                        productImage: nextImage,
                        referenceImages: nextRefs,
                      },
                    }))
                  }
                />
              </section>
            </div>

            {/* Right Sheet (7 cols): Live NVision Appraisal Sheet */}
            <div className="lg:col-span-7 lg:sticky lg:top-20 min-w-0">
              <QuotationDocument
                requirement={req}
                baseRequirement={baseVersion.requirement}
                rateCard={rateCard}
                formula={formula}
                versionBadge={
                  activeVersion.isConfirmed
                    ? `${activeVersion.label} · Confirmed`
                    : activeVersion.label
                }
              />
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
