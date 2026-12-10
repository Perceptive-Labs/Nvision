"use client";

import React from "react";
import Image from "next/image";
import {
  CustomerRequirement,
  FormulaConfig,
  MaterialGroup,
  QuoteVersion,
  StoneGroupType,
  StoneRequirementRow,
  UnitType,
} from "../types/quotation";
import { ProductPhotoUploader } from "./ProductPhotoUploader";
import {
  calcStoneAmount,
  calcStoneTotalWeight,
  calculateQuotationTotals,
  formatINR,
  formatNumber,
  resolveStoneDefaultsFromRateCard,
} from "../utils/quotationCalc";

interface RequirementCardTabProps {
  requirement: CustomerRequirement;
  requirements: CustomerRequirement[];
  versionsByQuote: Record<string, QuoteVersion[]>;
  viewMode: "list" | "detail";
  rateCard: MaterialGroup[];
  formula: FormulaConfig;
  isDirty?: boolean;
  isNew?: boolean;
  justSaved?: boolean;
  onViewModeChange: (mode: "list" | "detail") => void;
  onSelectRequirement: (id: string) => void;
  onOpenRequirementDetail?: (id: string) => void;
  onOpenQuotationDetail?: (id: string) => void;
  onCreateRequirement: (mode: "blank" | "duplicate") => void;
  onDeleteRequirement: (id: string) => void;
  onChange: (updated: CustomerRequirement) => void;
  onSave?: () => void;
  onDiscard?: () => void;
  onGoToQuotation: () => void;
}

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

const inputCls =
  "w-full rounded-sm border border-nv-border-input bg-nv-surface px-2.5 py-1.5 text-sm text-nv-ink focus:outline-none focus:border-nv-accent transition-colors";
const labelCls =
  "block text-[11px] font-medium uppercase tracking-[0.06em] text-nv-ink-3 mb-1.5";

export function RequirementCardTab({
  requirement,
  requirements,
  versionsByQuote,
  viewMode,
  rateCard,
  formula,
  isDirty = false,
  isNew = false,
  justSaved = false,
  onViewModeChange,
  onSelectRequirement,
  onOpenRequirementDetail,
  onOpenQuotationDetail,
  onCreateRequirement,
  onDeleteRequirement,
  onChange,
  onSave,
  onDiscard,
  onGoToQuotation,
}: RequirementCardTabProps) {
  const goldGroup =
    rateCard.find((g) => g.name.toLowerCase().includes("gold")) ?? rateCard[0];
  const goldCategories = goldGroup?.categories ?? [];
  const totals = calculateQuotationTotals(requirement, formula, rateCard);

  const updateField = <K extends keyof CustomerRequirement>(
    key: K,
    value: CustomerRequirement[K]
  ) => {
    onChange({ ...requirement, [key]: value });
  };

  const handleSelectGoldCategory = (categoryId: string) => {
    const cat = goldCategories.find((c) => c.id === categoryId);
    if (!cat) {
      updateField("goldCategoryId", categoryId);
      return;
    }

    const rateSpec = cat.specs.find((s) =>
      s.character.toLowerCase().includes("rate")
    );
    const labourSpec = cat.specs.find((s) =>
      s.character.toLowerCase().includes("labour")
    );

    const parsedRate = parseNumericSpec(rateSpec?.value);
    const parsedLabour = parseNumericSpec(labourSpec?.value);

    onChange({
      ...requirement,
      goldCategoryId: categoryId,
      goldRatePerGram: parsedRate ?? requirement.goldRatePerGram,
      labourPerGram: parsedLabour ?? requirement.labourPerGram,
    });
  };

  const handleAddStone = () => {
    const defaultGroup: StoneGroupType = "Small Diamond";
    const defaults = resolveStoneDefaultsFromRateCard(defaultGroup, rateCard);
    const newRow: StoneRequirementRow = {
      id: `st-${Date.now()}`,
      group: defaultGroup,
      shape: defaults?.shape ?? "Round",
      place: "",
      mm: "",
      colour: defaults?.colour ?? "E-F",
      clarity: defaults?.clarity ?? "VVS",
      cutting: defaults?.cutting ?? "Excellent",
      pcs: 1,
      wtPerPcs: 0.05,
      unit: "Carat",
      ratePerUnit: defaults?.ratePerUnit ?? 58000,
    };
    onChange({ ...requirement, stones: [...requirement.stones, newRow] });
  };

  const handleUpdateStone = <K extends keyof StoneRequirementRow>(
    id: string,
    field: K,
    value: StoneRequirementRow[K]
  ) => {
    if (field === "group") {
      const nextGroup = value as StoneGroupType;
      const defaults = resolveStoneDefaultsFromRateCard(nextGroup, rateCard);
      onChange({
        ...requirement,
        stones: requirement.stones.map((row) =>
          row.id === id
            ? {
                ...row,
                group: nextGroup,
                shape: defaults?.shape ?? row.shape,
                colour: defaults?.colour || row.colour,
                clarity: defaults?.clarity || row.clarity,
                cutting: defaults?.cutting || row.cutting,
                ratePerUnit:
                  defaults && defaults.ratePerUnit > 0
                    ? defaults.ratePerUnit
                    : row.ratePerUnit,
              }
            : row
        ),
      });
      return;
    }

    onChange({
      ...requirement,
      stones: requirement.stones.map((row) =>
        row.id === id ? { ...row, [field]: value } : row
      ),
    });
  };

  const handleRemoveStone = (id: string) => {
    onChange({
      ...requirement,
      stones: requirement.stones.filter((row) => row.id !== id),
    });
  };

  const handleUpdateOtherCharge = (id: string, amount: number) => {
    onChange({
      ...requirement,
      otherCharges: requirement.otherCharges.map((item) =>
        item.id === id ? { ...item, amount } : item
      ),
    });
  };

  const handleUpdateOtherChargeMeta = (
    id: string,
    patch: { note?: string; pcs?: number; amount?: number }
  ) => {
    onChange({
      ...requirement,
      otherCharges: requirement.otherCharges.map((item) =>
        item.id === id ? { ...item, ...patch } : item
      ),
    });
  };

  if (viewMode === "list") {
    const totalPipelineValue = requirements.reduce(
      (sum, item) =>
        sum + calculateQuotationTotals(item, formula, rateCard).estimatedInvoiceAmount,
      0
    );

    return (
      <div className="space-y-6 pb-8">
        {/* Page Header + Inline Summary Strip */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-nv-border">
          <div>
            <h1 className="font-editorial text-3xl font-semibold tracking-tight text-nv-ink">
              Client Requirements
            </h1>
            <div className="flex flex-wrap items-center gap-3 text-xs text-nv-ink-3 mt-1.5">
              <span>
                <strong className="font-mono text-nv-ink">
                  {requirements.length}
                </strong>{" "}
                {requirements.length === 1 ? "brief" : "briefs"}
              </span>
              <span className="text-nv-border-input">|</span>
              <span>
                Total pipeline{" "}
                <strong className="font-mono text-nv-ink">
                  {formatINR(totalPipelineValue)}
                </strong>
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onCreateRequirement("blank")}
            className="inline-flex items-center gap-2 self-start sm:self-auto rounded-sm bg-nv-accent px-4 py-2 text-xs font-semibold text-nv-accent-ink hover:bg-nv-accent-hover transition-colors cursor-pointer"
          >
            <svg
              className="w-3.5 h-3.5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <line x1="12" y1="5" x2="12" y2="19" />
              <line x1="5" y1="12" x2="19" y2="12" />
            </svg>
            New Requirement
          </button>
        </div>

        {/* Architectural Master Table */}
        <div className="bg-nv-surface border border-nv-border overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[780px]">
            <thead>
              <tr className="border-b border-nv-border bg-nv-surface-alt/80 text-[10px] font-semibold uppercase tracking-[0.12em] text-nv-ink-4">
                <th className="py-3 pl-5 pr-3">Ref No.</th>
                <th className="py-3 px-3">Client &amp; Piece</th>
                <th className="py-3 px-3">Metal</th>
                <th className="py-3 px-3">Stones</th>
                <th className="py-3 px-3">Revisions</th>
                <th className="py-3 px-3 text-right">Estimate</th>
                <th className="py-3 pl-3 pr-5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-nv-divider text-xs">
              {requirements.map((item) => {
                const isSelected = item.id === requirement.id;
                const itemTotals = calculateQuotationTotals(
                  item,
                  formula,
                  rateCard
                );
                const itemVersions = versionsByQuote[item.id] ?? [];
                const customCount = itemVersions.filter((v) => !v.isBase).length;
                const confirmedVer = itemVersions.find((v) => v.isConfirmed);
                const goldName =
                  goldCategories.find((c) => c.id === item.goldCategoryId)
                    ?.name ?? item.goldCategoryId;

                return (
                  <tr
                    key={item.id}
                    onClick={() => {
                      if (onOpenRequirementDetail) {
                        onOpenRequirementDetail(item.id);
                      } else {
                        onSelectRequirement(item.id);
                        onViewModeChange("detail");
                      }
                    }}
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        if (onOpenRequirementDetail) {
                          onOpenRequirementDetail(item.id);
                        } else {
                          onSelectRequirement(item.id);
                          onViewModeChange("detail");
                        }
                      }
                    }}
                    className={`group transition-colors cursor-pointer ${
                      isSelected
                        ? "bg-nv-tint/45 hover:bg-nv-tint/80"
                        : "hover:bg-nv-surface-alt"
                    }`}
                  >
                    <td className="py-3.5 pl-5 pr-3 align-middle whitespace-nowrap">
                      <div className="font-mono font-semibold text-nv-accent">
                        {item.quotationNo}
                      </div>
                      <div className="text-[11px] text-nv-ink-4 mt-0.5">
                        {item.date}
                      </div>
                    </td>

                    <td className="py-3.5 px-3 align-middle">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-10 h-10 shrink-0 overflow-hidden bg-nv-surface-alt border border-nv-border relative flex items-center justify-center">
                          {item.productImage ? (
                            <Image
                              src={item.productImage}
                              alt={item.productName || "Product"}
                              fill
                              unoptimized
                              className="object-cover"
                            />
                          ) : (
                            <span className="text-[9px] text-nv-ink-4">
                              None
                            </span>
                          )}
                        </div>
                        <div className="min-w-0">
                          <div className="font-semibold text-sm text-nv-ink truncate">
                            {item.customerName || "Untitled Client"}
                          </div>
                          <div className="text-nv-ink-3 truncate max-w-[260px]">
                            {item.productName || "Specification pending"}
                          </div>
                        </div>
                      </div>
                    </td>

                    <td className="py-3.5 px-3 align-middle whitespace-nowrap">
                      <div className="text-nv-ink font-medium">{goldName}</div>
                      <div className="text-nv-ink-3 font-mono text-[11px]">
                        {formatNumber(item.goldGrossWeight, 2)} g · {item.goldColor}
                      </div>
                    </td>

                    <td className="py-3.5 px-3 align-middle whitespace-nowrap">
                      <div className="font-mono text-nv-ink">
                        {itemTotals.totalStonePcs} pcs
                      </div>
                      <div className="font-mono text-[11px] text-nv-ink-3">
                        {formatNumber(itemTotals.totalStoneCarats, 3)} ct
                      </div>
                    </td>

                    <td className="py-3.5 px-3 align-middle whitespace-nowrap">
                      {confirmedVer ? (
                        <span className="inline-flex items-center gap-1.5 text-emerald-700 font-medium">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-600" />
                          {confirmedVer.label.split("—")[0].trim()} confirmed
                        </span>
                      ) : customCount > 0 ? (
                        <span className="text-nv-accent-hover font-medium">
                          {customCount + 1} versions
                        </span>
                      ) : (
                        <span className="text-nv-ink-4">Base v1</span>
                      )}
                    </td>

                    <td className="py-3.5 px-3 align-middle text-right font-mono font-semibold text-sm tabular-nums text-nv-ink whitespace-nowrap">
                      {formatINR(itemTotals.estimatedInvoiceAmount)}
                    </td>

                    <td className="py-3.5 pl-3 pr-5 align-middle text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            if (onOpenQuotationDetail) {
                              onOpenQuotationDetail(item.id);
                            } else {
                              onSelectRequirement(item.id);
                              onGoToQuotation();
                            }
                          }}
                          className="rounded-sm border border-nv-border-input bg-nv-surface px-2.5 py-1 text-[11px] font-medium text-nv-ink-2 hover:border-nv-accent hover:text-nv-accent transition-colors cursor-pointer"
                        >
                          Quotation
                        </button>
                        {requirements.length > 1 && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onDeleteRequirement(item.id);
                            }}
                            title="Delete requirement"
                            aria-label="Delete requirement"
                            className="p-1 text-nv-ink-4 hover:text-red-600 transition-colors cursor-pointer"
                          >
                            <svg
                              className="w-3.5 h-3.5"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="1.7"
                            >
                              <polyline points="3 6 5 6 21 6" />
                              <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
                              <path d="M10 11v6M14 11v6" />
                            </svg>
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-10">
      {/* Top Breadcrumb Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-nv-border">
        <div className="flex flex-wrap items-center gap-2.5 text-xs">
          <button
            type="button"
            onClick={() => onViewModeChange("list")}
            className="inline-flex items-center gap-1 font-medium text-nv-ink-3 hover:text-nv-ink cursor-pointer"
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
            Requirements ({requirements.length})
          </button>
          <span className="text-nv-border-input">/</span>
          <span className="font-mono font-semibold text-nv-accent">
            {requirement.quotationNo}
          </span>
          {requirement.customerName && (
            <>
              <span className="text-nv-border-input">·</span>
              <span className="font-medium text-nv-ink">
                {requirement.customerName}
              </span>
            </>
          )}
        </div>

        <div className="flex items-center gap-3 text-xs">
          {isDirty && (
            <span className="inline-flex items-center gap-1.5 font-medium text-amber-700">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
              {isNew ? "Unsaved draft" : "Unsaved changes"}
            </span>
          )}
          {!isDirty && justSaved && (
            <span className="inline-flex items-center gap-1.5 font-medium text-emerald-700">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-600" />
              Saved to ledger
            </span>
          )}
        </div>
      </div>

      {/* Two-Column Split Workspace: Unified Specification Sheet + Sticky Costing Rail */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Unified Specification Sheet (8 cols) */}
        <div className="lg:col-span-8 bg-nv-surface border border-nv-border divide-y divide-nv-border">
          {/* Section 01: Client & Piece Details */}
          <section className="p-5 sm:p-6">
            <div className="flex items-baseline justify-between mb-4">
              <h2 className="font-editorial text-xl font-semibold text-nv-ink">
                Client &amp; Piece Details
              </h2>
              <span className="font-mono text-[11px] text-nv-ink-4">01</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div>
                <label className={labelCls}>Customer Name</label>
                <input
                  type="text"
                  value={requirement.customerName}
                  onChange={(e) => updateField("customerName", e.target.value)}
                  className={inputCls}
                />
              </div>
              <div>
                <label className={labelCls}>Customer Phone</label>
                <input
                  type="text"
                  value={requirement.customerPhone}
                  onChange={(e) => updateField("customerPhone", e.target.value)}
                  className={inputCls}
                />
              </div>
              <div>
                <label className={labelCls}>Quotation Date</label>
                <input
                  type="date"
                  value={requirement.date}
                  onChange={(e) => updateField("date", e.target.value)}
                  className={inputCls}
                />
              </div>
              <div>
                <label className={labelCls}>Prepared By</label>
                <input
                  type="text"
                  value={requirement.preparedBy}
                  onChange={(e) => updateField("preparedBy", e.target.value)}
                  className={inputCls}
                />
              </div>

              <div className="sm:col-span-2">
                <label className={labelCls}>Product Name / Design</label>
                <input
                  type="text"
                  value={requirement.productName}
                  onChange={(e) => updateField("productName", e.target.value)}
                  className={inputCls}
                />
              </div>
              <div>
                <label className={labelCls}>Product Size</label>
                <input
                  type="text"
                  value={requirement.productSize}
                  onChange={(e) => updateField("productSize", e.target.value)}
                  className={inputCls}
                />
              </div>
              <div>
                <label className={labelCls}>Gold Rate Policy</label>
                <select
                  value={requirement.goldRateMode}
                  onChange={(e) =>
                    updateField(
                      "goldRateMode",
                      e.target.value as "fix" | "open"
                    )
                  }
                  className={inputCls}
                >
                  <option value="fix">Fix (Full Advance)</option>
                  <option value="open">Open (Order / Delivery)</option>
                </select>
              </div>

              <div className="sm:col-span-2">
                <label className={labelCls}>Client Remark</label>
                <input
                  type="text"
                  value={requirement.clientRemark}
                  onChange={(e) => updateField("clientRemark", e.target.value)}
                  className={inputCls}
                />
              </div>
              <div className="sm:col-span-2">
                <label className={labelCls}>Our Remark</label>
                <input
                  type="text"
                  value={requirement.ourRemark}
                  onChange={(e) => updateField("ourRemark", e.target.value)}
                  className={inputCls}
                />
              </div>
            </div>
          </section>

          {/* Section 02: Metal & Making */}
          <section className="p-5 sm:p-6">
            <div className="flex items-baseline justify-between mb-4">
              <h2 className="font-editorial text-xl font-semibold text-nv-ink">
                Metal &amp; Making Specification
              </h2>
              <span className="font-mono text-[11px] text-nv-ink-4">02</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
              <div>
                <label className={labelCls}>Gold Purity</label>
                <select
                  value={requirement.goldCategoryId}
                  onChange={(e) => handleSelectGoldCategory(e.target.value)}
                  className={inputCls}
                >
                  {goldCategories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className={labelCls}>Gold Tone</label>
                <select
                  value={requirement.goldColor}
                  onChange={(e) => updateField("goldColor", e.target.value)}
                  className={inputCls}
                >
                  <option value="Yellow Gold">Yellow Gold</option>
                  <option value="Rose Gold">Rose Gold</option>
                  <option value="White Gold">White Gold</option>
                  <option value="Two-Tone">Two-Tone</option>
                </select>
              </div>

              <div>
                <label className={labelCls}>Gross Wt (g)</label>
                <input
                  type="number"
                  step="0.001"
                  min="0"
                  value={requirement.goldGrossWeight}
                  onChange={(e) =>
                    updateField(
                      "goldGrossWeight",
                      parseFloat(e.target.value) || 0
                    )
                  }
                  className={`${inputCls} font-mono tabular-nums`}
                />
              </div>

              <div>
                <label className={labelCls}>Rate / Gram (₹)</label>
                <input
                  type="number"
                  step="1"
                  min="0"
                  value={requirement.goldRatePerGram}
                  onChange={(e) =>
                    updateField(
                      "goldRatePerGram",
                      parseFloat(e.target.value) || 0
                    )
                  }
                  className={`${inputCls} font-mono tabular-nums`}
                />
              </div>

              <div>
                <label className={labelCls}>Making / g (₹)</label>
                <input
                  type="number"
                  step="1"
                  min="0"
                  value={requirement.labourPerGram}
                  onChange={(e) =>
                    updateField("labourPerGram", parseFloat(e.target.value) || 0)
                  }
                  className={`${inputCls} font-mono tabular-nums`}
                />
              </div>
            </div>
          </section>

          {/* Section 03: Diamond, Solitaire & Gemstone Schedule */}
          <section className="p-5 sm:p-6">
            <div className="flex items-center justify-between gap-3 mb-4">
              <div>
                <h2 className="font-editorial text-xl font-semibold text-nv-ink">
                  Diamond, Solitaire &amp; Gemstones
                </h2>
                <p className="text-[11px] text-nv-ink-3">
                  Selecting a stone group auto-fills defaults from your Rate Card
                </p>
              </div>
              <button
                type="button"
                onClick={handleAddStone}
                className="rounded-sm border border-nv-accent bg-nv-tint px-3 py-1.5 text-xs font-semibold text-nv-accent-hover hover:bg-nv-tint-hover transition-colors cursor-pointer"
              >
                + Add Stone
              </button>
            </div>

            <div
              tabIndex={0}
              role="region"
              aria-label="Diamond and gemstone requirement items"
              className="overflow-x-auto border border-nv-border"
            >
              <table className="w-full text-left border-collapse min-w-[960px]">
                <thead>
                  <tr className="bg-nv-surface-alt border-b border-nv-border text-[10px] font-semibold uppercase tracking-[0.08em] text-nv-ink-4">
                    <th className="py-2 px-2">Category</th>
                    <th className="py-2 px-1.5">Shape</th>
                    <th className="py-2 px-1.5">Place</th>
                    <th className="py-2 px-1.5">MM</th>
                    <th className="py-2 px-1.5">Colour</th>
                    <th className="py-2 px-1.5">Clarity</th>
                    <th className="py-2 px-1.5">Cutting</th>
                    <th className="py-2 px-1.5">Pcs</th>
                    <th className="py-2 px-1.5">Wt/Pcs</th>
                    <th className="py-2 px-1.5">Unit</th>
                    <th className="py-2 px-2 text-right">Total Wt</th>
                    <th className="py-2 px-1.5">Rate (₹)</th>
                    <th className="py-2 px-2 text-right">Amount</th>
                    <th className="py-2 px-1.5"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-nv-divider text-xs">
                  {requirement.stones.length === 0 ? (
                    <tr>
                      <td
                        colSpan={14}
                        className="py-6 text-center text-nv-ink-4"
                      >
                        No stones added yet. Click &ldquo;+ Add Stone&rdquo; to
                        add diamonds or gemstones.
                      </td>
                    </tr>
                  ) : (
                    requirement.stones.map((row) => {
                      const totalWt = calcStoneTotalWeight(row);
                      const amount = calcStoneAmount(row);
                      return (
                        <tr key={row.id} className="hover:bg-nv-surface-soft">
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
                              className="w-28 rounded-sm border border-nv-border-input bg-nv-surface px-1.5 py-1 text-xs"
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
                              className="w-16 rounded-sm border border-nv-border-input px-1.5 py-1 text-xs"
                            />
                          </td>
                          <td className="py-2 px-1">
                            <input
                              type="text"
                              value={row.place}
                              onChange={(e) =>
                                handleUpdateStone(
                                  row.id,
                                  "place",
                                  e.target.value
                                )
                              }
                              placeholder="Center"
                              className="w-20 rounded-sm border border-nv-border-input px-1.5 py-1 text-xs"
                            />
                          </td>
                          <td className="py-2 px-1">
                            <input
                              type="text"
                              value={row.mm}
                              onChange={(e) =>
                                handleUpdateStone(row.id, "mm", e.target.value)
                              }
                              placeholder="6.50"
                              className="w-14 rounded-sm border border-nv-border-input px-1.5 py-1 text-xs font-mono"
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
                              placeholder="Excellent"
                              className="w-18 rounded-sm border border-nv-border-input px-1.5 py-1 text-xs"
                            />
                          </td>
                          <td className="py-2 px-1">
                            <input
                              type="number"
                              min="0"
                              step="1"
                              value={row.pcs}
                              onChange={(e) =>
                                handleUpdateStone(
                                  row.id,
                                  "pcs",
                                  parseInt(e.target.value, 10) || 0
                                )
                              }
                              className="w-12 rounded-sm border border-nv-border-input px-1.5 py-1 text-right text-xs font-mono tabular-nums"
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
                              className="w-14 rounded-sm border border-nv-border-input px-1.5 py-1 text-right text-xs font-mono tabular-nums"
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
                              className="w-18 rounded-sm border border-nv-border-input bg-nv-surface px-1 py-1 text-xs"
                            >
                              {UNITS.map((u) => (
                                <option key={u} value={u}>
                                  {u}
                                </option>
                              ))}
                            </select>
                          </td>
                          <td className="py-2 px-2 text-right font-mono tabular-nums text-nv-ink-2">
                            {formatNumber(totalWt, 3)}
                          </td>
                          <td className="py-2 px-1">
                            <input
                              type="number"
                              min="0"
                              step="100"
                              value={row.ratePerUnit}
                              onChange={(e) =>
                                handleUpdateStone(
                                  row.id,
                                  "ratePerUnit",
                                  parseFloat(e.target.value) || 0
                                )
                              }
                              className="w-22 rounded-sm border border-nv-border-input px-1.5 py-1 text-right text-xs font-mono tabular-nums"
                            />
                          </td>
                          <td className="py-2 px-2 text-right font-mono font-semibold tabular-nums text-nv-ink">
                            {formatINR(amount)}
                          </td>
                          <td className="py-2 px-1.5 text-center">
                            <button
                              type="button"
                              onClick={() => handleRemoveStone(row.id)}
                              className="text-nv-ink-muted hover:text-red-600 cursor-pointer"
                              title="Remove row"
                              aria-label="Remove stone row"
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
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </section>

          {/* Section 04: Ancillary Charges & Tax */}
          <section className="p-5 sm:p-6">
            <div className="flex items-baseline justify-between mb-4">
              <h2 className="font-editorial text-xl font-semibold text-nv-ink">
                Ancillary Charges &amp; Tax
              </h2>
              <span className="font-mono text-[11px] text-nv-ink-4">04</span>
            </div>

            <div className="divide-y divide-nv-divider border-t border-nv-border">
              {requirement.otherCharges.map((item) => {
                const isTikli =
                  item.id === "oc-7" ||
                  item.label.toLowerCase().includes("tikli");
                const isSpecify =
                  item.id === "oc-9" ||
                  item.label.toLowerCase().includes("specify");

                return (
                  <div
                    key={item.id}
                    className="py-2.5 flex flex-wrap items-center justify-between gap-3 text-xs"
                  >
                    <div className="flex flex-wrap items-center gap-3 flex-1 min-w-[200px]">
                      <span className="font-medium text-nv-ink-2">
                        {item.label}
                      </span>
                      {isTikli && (
                        <div className="inline-flex items-center gap-1.5 text-[11px] text-nv-ink-3">
                          <span>(₹100/pc ×</span>
                          <input
                            type="number"
                            min="0"
                            step="1"
                            value={item.pcs ?? Math.round(item.amount / 100)}
                            onChange={(e) => {
                              const pcs = Math.max(
                                0,
                                parseInt(e.target.value, 10) || 0
                              );
                              handleUpdateOtherChargeMeta(item.id, {
                                pcs,
                                amount: pcs * 100,
                              });
                            }}
                            aria-label="Tikli pieces"
                            className="w-14 rounded-sm border border-nv-border-input bg-nv-surface px-1.5 py-0.5 text-right font-mono tabular-nums text-xs"
                          />
                          <span>pcs)</span>
                        </div>
                      )}
                      {isSpecify && (
                        <input
                          type="text"
                          value={item.note ?? ""}
                          onChange={(e) =>
                            handleUpdateOtherChargeMeta(item.id, {
                              note: e.target.value,
                            })
                          }
                          placeholder="Specify charge name..."
                          className="w-48 rounded-sm border border-nv-border-input bg-nv-surface px-2 py-1 text-xs focus:outline-none focus:border-nv-accent"
                        />
                      )}
                    </div>

                    <div className="relative w-28 shrink-0">
                      <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-xs text-nv-ink-4">
                        ₹
                      </span>
                      <input
                        type="number"
                        min="0"
                        step="50"
                        value={item.amount}
                        onChange={(e) =>
                          handleUpdateOtherCharge(
                            item.id,
                            parseFloat(e.target.value) || 0
                          )
                        }
                        className="w-full rounded-sm border border-nv-border-input bg-nv-surface pl-6 pr-2 py-1 text-right text-xs font-mono tabular-nums focus:outline-none focus:border-nv-accent"
                      />
                    </div>
                  </div>
                );
              })}

              <div className="py-3 flex items-center justify-between gap-3 text-xs bg-nv-tint/60 px-2">
                <label className="font-semibold text-nv-accent-hover">
                  GST Percentage (%)
                </label>
                <input
                  type="number"
                  min="0"
                  step="0.5"
                  value={requirement.gstPercent}
                  onChange={(e) =>
                    updateField("gstPercent", parseFloat(e.target.value) || 0)
                  }
                  className="w-28 rounded-sm border border-nv-border-input bg-nv-surface px-2 py-1 text-right text-xs font-mono tabular-nums focus:outline-none focus:border-nv-accent"
                />
              </div>
            </div>
          </section>
        </div>

        {/* Right: Sticky Photo & Live Costing Rail (4 cols) */}
        <aside className="lg:col-span-4 lg:sticky lg:top-20 bg-nv-surface border border-nv-border divide-y divide-nv-border">
          {/* Piece Photo Manager */}
          <div className="p-5">
            <ProductPhotoUploader
              productImage={requirement.productImage}
              referenceImages={requirement.referenceImages}
              productName={requirement.productName}
              onChange={(nextImage, nextRefs) =>
                onChange({
                  ...requirement,
                  productImage: nextImage,
                  referenceImages: nextRefs,
                })
              }
            />
          </div>

          {/* Live Costing Ledger */}
          <div className="p-5 space-y-3">
            <div className="text-[10px] font-semibold uppercase tracking-[0.12em] text-nv-ink-4">
              Live Costing Summary
            </div>

            <div className="divide-y divide-nv-divider text-xs">
              <div className="flex justify-between py-2">
                <span className="text-nv-ink-3">Gold Value</span>
                <span className="font-mono tabular-nums text-nv-ink">
                  {formatINR(totals.goldAmount)}
                </span>
              </div>
              <div className="flex justify-between py-2">
                <span className="text-nv-ink-3">Making Charges</span>
                <span className="font-mono tabular-nums text-nv-ink">
                  {formatINR(totals.labourAmount)}
                </span>
              </div>
              <div className="flex justify-between py-2">
                <span className="text-nv-ink-3">
                  Stones ({totals.totalStonePcs} pcs)
                </span>
                <span className="font-mono tabular-nums text-nv-ink">
                  {formatINR(totals.totalStoneAmount)}
                </span>
              </div>
              <div className="flex justify-between py-2">
                <span className="text-nv-ink-3">Ancillary Charges</span>
                <span className="font-mono tabular-nums text-nv-ink">
                  {formatINR(totals.totalOtherCharges)}
                </span>
              </div>
              <div className="flex justify-between py-2">
                <span className="text-nv-ink-3">Without Diamonds</span>
                <span className="font-mono tabular-nums text-nv-ink">
                  {formatINR(totals.totalWithoutDiamonds)}
                </span>
              </div>
              <div className="flex justify-between py-2">
                <span className="text-nv-ink-3">
                  GST ({requirement.gstPercent}%)
                </span>
                <span className="font-mono tabular-nums text-nv-ink">
                  {formatINR(totals.gstAmount)}
                </span>
              </div>
              <div className="flex justify-between items-baseline pt-3 border-t-2 border-nv-ink">
                <span className="font-editorial text-lg font-semibold text-nv-ink">
                  Estimated Total
                </span>
                <span className="font-mono text-lg font-bold tabular-nums text-nv-accent">
                  {formatINR(totals.estimatedInvoiceAmount)}
                </span>
              </div>
            </div>
          </div>

          {/* Primary Actions */}
          <div className="p-5 bg-nv-surface-alt/60 space-y-2.5">
            {onSave && (
              <button
                type="button"
                onClick={onSave}
                disabled={!isDirty && !isNew}
                className={`w-full rounded-sm py-2.5 text-xs font-semibold transition-colors cursor-pointer ${
                  isDirty || isNew
                    ? "bg-nv-accent text-nv-accent-ink hover:bg-nv-accent-hover"
                    : "bg-nv-surface-pill text-nv-ink-4 cursor-default"
                }`}
              >
                {justSaved && !isDirty ? "Saved" : "Save Requirement"}
              </button>
            )}

            <div className="flex items-center gap-2">
              {isDirty && !isNew && onDiscard && (
                <button
                  type="button"
                  onClick={onDiscard}
                  className="flex-1 rounded-sm border border-nv-border-input bg-nv-surface py-2 text-xs font-medium text-nv-ink-2 hover:text-nv-ink transition-colors cursor-pointer"
                >
                  Discard
                </button>
              )}
              <button
                type="button"
                onClick={onGoToQuotation}
                disabled={isNew}
                title={
                  isNew
                    ? "Save requirement first to view its quotation"
                    : undefined
                }
                className="flex-1 rounded-sm bg-nv-dark py-2 text-xs font-medium text-nv-dark-ink hover:bg-nv-dark-hover transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
              >
                Open Quotation
              </button>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
