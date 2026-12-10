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
    <div className="min-h-screen bg-[#FAF8F5] text-[#18181B]">
      {/* Version Switcher Top Bar */}
      <header className="no-print bg-white border-b border-[#E7E2D8] sticky top-0 z-30">
        <div className="max-w-[1600px] mx-auto px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <Link
              href="/"
              className="rounded-lg border border-[#D8D1C5] bg-white px-2.5 py-1.5 text-xs font-medium text-[#4A4742] hover:bg-[#FAF8F5] transition-colors mr-1"
            >
              ← Seller Studio
            </Link>

            <span className="text-[11px] font-mono px-2 py-1 rounded bg-[#FAF8F5] border border-[#E7E2D8] text-[#64605A]">
              {req.quotationNo}
            </span>

            {versions.map((ver) => {
              const isActive = ver.id === activeVersion.id;
              const verTotal = calculateQuotationTotals(
                ver.requirement,
                formula
              ).estimatedInvoiceAmount;

              return (
                <div
                  key={ver.id}
                  className={`inline-flex items-center rounded-lg border text-xs transition-colors ${
                    isActive
                      ? "bg-[#FDF9F0] border-[#9A722A] text-[#18181B]"
                      : "bg-[#FAF8F5] border-[#E7E2D8] text-[#4A4742] hover:bg-white"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setActiveVersionId(ver.id)}
                    className="px-3 py-1.5 flex items-center gap-2 cursor-pointer"
                  >
                    {ver.isBase && (
                      <span className="text-[10px] font-semibold uppercase px-1.5 py-0.5 rounded bg-[#18181B] text-[#E6C78B]">
                        Base
                      </span>
                    )}
                    <span className="font-semibold">{ver.label}</span>
                    <span className="font-mono tabular-nums text-[#9A722A]">
                      {formatINR(verTotal)}
                    </span>
                    {ver.isConfirmed && (
                      <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800">
                        ✓ Confirmed
                      </span>
                    )}
                  </button>
                  {!ver.isBase && (
                    <button
                      type="button"
                      onClick={() => handleDeleteVersion(ver.id)}
                      title="Delete version"
                      className="pr-2.5 pl-1 py-1.5 text-[#8C867D] hover:text-red-600 cursor-pointer"
                    >
                      ✕
                    </button>
                  )}
                </div>
              );
            })}
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={handleCreateVersion}
              className="rounded-lg bg-[#18181B] px-3.5 py-1.5 text-xs font-medium text-white hover:bg-[#27272A] transition-colors cursor-pointer"
            >
              + Create New Version
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="rounded-lg bg-[#9A722A] px-3.5 py-1.5 text-xs font-medium text-white hover:bg-[#825F21] transition-colors cursor-pointer"
            >
              Print / Save PDF
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-[1600px] mx-auto px-4 sm:px-6 py-6">
        {(submittedVersionLabel || confirmedVersion) && (
          <div className="no-print mb-5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs text-emerald-900 flex items-center justify-between max-w-5xl mx-auto">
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
          <div className="max-w-5xl mx-auto space-y-4">
            <div className="no-print bg-[#FDF9F0] border border-[#E6D5B3] rounded-xl px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-sm font-semibold text-[#18181B]">
                  Seller Original Quotation (v1)
                </h2>
                <p className="text-xs text-[#64605A]">
                  Want to try different Gold KT, weight, or diamonds? Create a
                  new version to customize side-by-side — your versions sync to
                  the seller automatically.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() =>
                    handleConfirmVersion(activeVersion.id, activeVersion.label)
                  }
                  className="rounded-lg border border-[#D8D1C5] bg-white px-3.5 py-2 text-xs font-medium text-[#18181B] hover:bg-[#FAF8F5] transition-colors cursor-pointer"
                >
                  {activeVersion.isConfirmed
                    ? "✓ Confirmed (v1)"
                    : "Confirm v1"}
                </button>
                <button
                  type="button"
                  onClick={handleCreateVersion}
                  className="rounded-lg bg-[#9A722A] px-4 py-2 text-xs font-medium text-white hover:bg-[#825F21] transition-colors cursor-pointer"
                >
                  + Create New Version →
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
          /* Custom Version (v2+): 50% / 50% Split Screen */
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
            {/* Left Half (50%): Material & Stone Customizer */}
            <div className="no-print space-y-5 min-w-0">
              {/* Version Header + Delta + Confirm */}
              <div className="bg-white border border-[#E7E2D8] rounded-xl p-4 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex-1">
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#8C867D] mb-1">
                    Custom Version Name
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
                    className="w-full rounded-lg border border-[#D8D1C5] px-3 py-1.5 text-sm font-semibold focus:outline-none focus:border-[#9A722A]"
                  />
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <div className="text-right">
                    <span className="block text-[10px] uppercase tracking-wider text-[#8C867D]">
                      vs. Seller Base
                    </span>
                    <span
                      className={`font-mono text-xs font-semibold tabular-nums ${
                        deltaVsBase < 0
                          ? "text-emerald-700"
                          : deltaVsBase > 0
                          ? "text-[#9A722A]"
                          : "text-[#64605A]"
                      }`}
                    >
                      {deltaVsBase === 0
                        ? "Same price"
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
                    className={`rounded-lg px-3.5 py-2 text-xs font-medium text-white transition-colors cursor-pointer ${
                      activeVersion.isConfirmed
                        ? "bg-emerald-700 hover:bg-emerald-800"
                        : "bg-[#9A722A] hover:bg-[#825F21]"
                    }`}
                  >
                    {activeVersion.isConfirmed
                      ? "✓ Version Confirmed"
                      : "Confirm Version"}
                  </button>
                </div>
              </div>

              {/* 1. Material Customization */}
              <section className="bg-white border border-[#E7E2D8] rounded-xl p-5 shadow-xs">
                <div className="flex items-center justify-between pb-3 mb-4 border-b border-[#F0ECE3]">
                  <div>
                    <h2 className="text-sm font-semibold text-[#18181B]">
                      1. Edit Material &amp; Metal
                    </h2>
                    <p className="text-xs text-[#64605A]">
                      Switch Gold KT, color, or gross weight
                    </p>
                  </div>
                  <span className="font-mono text-sm font-semibold text-[#18181B]">
                    {formatINR(totals.totalGoldAndLabour)}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                  <div>
                    <label className="block text-xs font-medium text-[#4A4742] mb-1">
                      Gold KT
                    </label>
                    <select
                      value={req.goldCategoryId}
                      onChange={(e) => handleSelectGoldCategory(e.target.value)}
                      className="w-full rounded-lg border border-[#D8D1C5] bg-white px-2.5 py-1.5 text-sm focus:outline-none focus:border-[#9A722A]"
                    >
                      {goldCategories.map((cat) => (
                        <option key={cat.id} value={cat.id}>
                          {cat.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[#4A4742] mb-1">
                      Gold Color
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
                      className="w-full rounded-lg border border-[#D8D1C5] bg-white px-2.5 py-1.5 text-sm focus:outline-none focus:border-[#9A722A]"
                    >
                      <option value="Yellow Gold">Yellow Gold</option>
                      <option value="Rose Gold">Rose Gold</option>
                      <option value="White Gold">White Gold</option>
                      <option value="Two-Tone">Two-Tone</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[#4A4742] mb-1">
                      Gross Weight (g)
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
                      className="w-full rounded-lg border border-[#D8D1C5] bg-white px-2.5 py-1.5 text-sm font-mono tabular-nums focus:outline-none focus:border-[#9A722A]"
                    />
                  </div>
                </div>
                    <div className="mt-3.5 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      <div>
                        <label className="block text-xs font-medium text-[#4A4742] mb-1">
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
                          className="w-full rounded-lg border border-[#D8D1C5] bg-white px-2.5 py-1.5 text-sm focus:outline-none focus:border-[#9A722A]"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-medium text-[#4A4742] mb-1">
                          Client Remark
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
                          placeholder="Any finish, sizing, or stone preference..."
                          className="w-full rounded-lg border border-[#D8D1C5] bg-white px-2.5 py-1.5 text-sm focus:outline-none focus:border-[#9A722A]"
                        />
                      </div>
                    </div>
                  </section>

              {/* 2. Diamond, Solitaire & Gemstone Items */}
              <section className="bg-white border border-[#E7E2D8] rounded-xl p-5 shadow-xs">
                <div className="flex items-center justify-between gap-3 pb-3 mb-4 border-b border-[#F0ECE3]">
                  <div>
                    <h2 className="text-sm font-semibold text-[#18181B]">
                      2. Edit Diamond, Solitaire &amp; Gemstone Items
                    </h2>
                    <p className="text-xs text-[#64605A]">
                      Changes update the live quotation sheet on the right
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleAddStone}
                    className="rounded-lg bg-[#9A722A] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#825F21] transition-colors cursor-pointer"
                  >
                    + Add Stone
                  </button>
                </div>

                <div className="overflow-x-auto border border-[#E7E2D8] rounded-lg">
                  <table className="w-full text-left border-collapse text-xs min-w-[760px]">
                    <thead>
                      <tr className="bg-[#FAF8F5] border-b border-[#E7E2D8] text-[11px] font-semibold uppercase tracking-wider text-[#64605A]">
                        <th className="py-2 px-2">Category</th>
                        <th className="py-2 px-1.5">Shape</th>
                        <th className="py-2 px-1.5">Col</th>
                        <th className="py-2 px-1.5">Clr</th>
                        <th className="py-2 px-1.5">Cutting</th>
                        <th className="py-2 px-1.5">Pcs</th>
                        <th className="py-2 px-1.5">Wt/Pcs</th>
                        <th className="py-2 px-1.5">Unit</th>
                        <th className="py-2 px-2 text-right">Total Wt</th>
                        <th className="py-2 px-2 text-right">Amount</th>
                        <th className="py-2 px-1.5"></th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#F0ECE3]">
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
                              className="w-28 rounded border border-[#D8D1C5] bg-white px-1.5 py-1 text-xs"
                            >
                              {STONE_GROUPS.map((g) => (
                                <option key={g} value={g}>
                                  {g}
                                </option>
                              ))}
                            </select>
                          </td>
                          <td className="py-2 px-1.5">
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
                              className="w-16 rounded border border-[#D8D1C5] px-1.5 py-1 text-xs"
                            />
                          </td>
                          <td className="py-2 px-1.5">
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
                              className="w-14 rounded border border-[#D8D1C5] px-1.5 py-1 text-xs"
                            />
                          </td>
                          <td className="py-2 px-1.5">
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
                              className="w-14 rounded border border-[#D8D1C5] px-1.5 py-1 text-xs"
                            />
                          </td>
                          <td className="py-2 px-1.5">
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
                              className="w-20 rounded border border-[#D8D1C5] px-1.5 py-1 text-xs"
                            />
                          </td>
                          <td className="py-2 px-1.5">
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
                              className="w-12 rounded border border-[#D8D1C5] px-1.5 py-1 text-right text-xs font-mono"
                            />
                          </td>
                          <td className="py-2 px-1.5">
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
                              className="w-14 rounded border border-[#D8D1C5] px-1.5 py-1 text-right text-xs font-mono"
                            />
                          </td>
                          <td className="py-2 px-1.5">
                            <select
                              value={row.unit}
                              onChange={(e) =>
                                handleUpdateStone(
                                  row.id,
                                  "unit",
                                  e.target.value as UnitType
                                )
                              }
                              className="rounded border border-[#D8D1C5] bg-white px-1 py-1 text-xs"
                            >
                              {UNITS.map((u) => (
                                <option key={u} value={u}>
                                  {u}
                                </option>
                              ))}
                            </select>
                          </td>
                          <td className="py-2 px-2 text-right font-mono tabular-nums text-[#4A4742]">
                            {formatNumber(calcStoneTotalWeight(row), 3)}
                          </td>
                          <td className="py-2 px-2 text-right font-mono font-semibold tabular-nums">
                            {formatINR(calcStoneAmount(row))}
                          </td>
                          <td className="py-2 px-1.5 text-center">
                            <button
                              type="button"
                              onClick={() => handleRemoveStone(row.id)}
                              className="text-[#A1A1AA] hover:text-red-600 cursor-pointer"
                              title="Remove stone"
                            >
                              ✕
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
              {/* 3. Product & Reference Photos */}
              <section className="bg-white border border-[#E7E2D8] rounded-xl p-5 shadow-xs">
                <div className="pb-3 mb-4 border-b border-[#F0ECE3]">
                  <h2 className="text-sm font-semibold text-[#18181B]">
                    3. Product &amp; Reference Photos
                  </h2>
                  <p className="text-xs text-[#64605A]">
                    Upload inspiration or custom design photos for this version
                  </p>
                </div>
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

            {/* Right Half (50%): Live NVision Quotation Sheet */}
            <div className="lg:sticky lg:top-20 min-w-0">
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
