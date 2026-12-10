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
  onViewModeChange: (mode: "list" | "detail") => void;
  onSelectRequirement: (id: string) => void;
  onOpenRequirementDetail?: (id: string) => void;
  onOpenQuotationDetail?: (id: string) => void;
  onCreateRequirement: (mode: "blank" | "duplicate") => void;
  onDeleteRequirement: (id: string) => void;
  onChange: (updated: CustomerRequirement) => void;
  onSave?: () => void;
  onDiscard?: () => void;
  isDirty?: boolean;
  isNew?: boolean;
  justSaved?: boolean;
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

export function RequirementCardTab({
  requirement,
  requirements,
  versionsByQuote,
  viewMode,
  rateCard,
  formula,
  onViewModeChange,
  onSelectRequirement,
  onOpenRequirementDetail,
  onOpenQuotationDetail,
  onCreateRequirement,
  onDeleteRequirement,
  onChange,
  onSave,
  onDiscard,
  isDirty = false,
  isNew = false,
  justSaved = false,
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
    return (
      <div className="space-y-6 pb-6">
        {/* Customer Requirements List View */}
        <section className="bg-white border border-[#E7E2D8] rounded-xl p-4 sm:p-5 shadow-xs">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3.5 mb-4 border-b border-[#F0ECE3]">
            <div>
              <h2 className="text-sm sm:text-base font-semibold text-[#18181B]">
                Customer Requirements ({requirements.length})
              </h2>
              <p className="text-xs text-[#64605A]">
                Click any requirement card to open and edit its details, or jump directly to its linked quotation
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => onCreateRequirement("blank")}
                className="rounded-lg bg-[#9A722A] px-3.5 py-1.5 text-xs font-medium text-white hover:bg-[#825F21] transition-colors cursor-pointer"
              >
                + New Requirement
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {requirements.map((item) => {
              const isSelected = item.id === requirement.id;
              const itemTotals = calculateQuotationTotals(item, formula, rateCard);
              const itemVersions = versionsByQuote[item.id] ?? [];
              const customCount = itemVersions.filter((v) => !v.isBase).length;
              const confirmedVer = itemVersions.find((v) => v.isConfirmed);

              return (
                <div
                  key={item.id}
                  onClick={() => {
                    if (onOpenRequirementDetail) {
                      onOpenRequirementDetail(item.id);
                    } else {
                      onSelectRequirement(item.id);
                      onViewModeChange("detail");
                    }
                  }}
                  role="button"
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
                  className={`group rounded-xl border p-3.5 transition-all cursor-pointer relative ${
                    isSelected
                      ? "bg-[#FDF9F0] border-[#9A722A] shadow-xs"
                      : "bg-[#FAF8F5] border-[#E7E2D8] hover:border-[#C9A35B] hover:bg-white"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="w-10 h-10 rounded-lg overflow-hidden bg-white border border-[#E7E2D8] shrink-0 relative flex items-center justify-center">
                        {item.productImage ? (
                          <Image
                            src={item.productImage}
                            alt={item.productName || "Product"}
                            fill
                            unoptimized
                            className="object-cover"
                          />
                        ) : (
                          <span className="text-[10px] text-[#8C867D]">No img</span>
                        )}
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="text-[11px] font-mono font-semibold text-[#825F21]">
                            {item.quotationNo}
                          </span>
                          {isSelected && (
                            <span className="text-[10px] font-semibold uppercase px-1.5 py-0.5 rounded bg-[#18181B] text-[#E6C78B]">
                              Active
                            </span>
                          )}
                        </div>
                        <div className="text-sm font-semibold text-[#18181B] truncate mt-0.5">
                          {item.customerName || "Untitled Customer"}
                        </div>
                      </div>
                    </div>

                    {requirements.length > 1 && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onDeleteRequirement(item.id);
                        }}
                        title="Delete requirement"
                        className="text-[#8C867D] hover:text-red-600 text-xs px-1 cursor-pointer"
                      >
                        ✕
                      </button>
                    )}
                  </div>

                  <div className="text-xs text-[#64605A] truncate mb-3">
                    {item.productName || "No product specified"}
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-2.5 border-t border-[#E7E2D8]/80">
                    <span className="text-xs font-mono font-bold tabular-nums text-[#18181B]">
                      {formatINR(itemTotals.estimatedInvoiceAmount)}
                    </span>

                    <div className="flex items-center gap-1.5">
                      {customCount > 0 && (
                        <span className="text-[10px] font-medium px-1.5 py-0.5 rounded bg-white border border-[#E6D5B3] text-[#825F21]">
                          {customCount + 1} vers
                        </span>
                      )}
                      {confirmedVer && (
                        <span className="text-[10px] font-medium px-1.5 py-0.5 rounded bg-emerald-50 border border-emerald-200 text-emerald-800">
                          ✓ Confirmed
                        </span>
                      )}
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
                        className="text-[11px] font-medium text-[#9A722A] hover:underline cursor-pointer ml-1"
                      >
                        Quote →
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-6">
      {/* Back to List + Active Requirement Bar */}
      <div className="bg-white border border-[#E7E2D8] rounded-xl px-4 py-3 shadow-xs flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => onViewModeChange("list")}
            className="text-sm font-medium text-[#4A4742] hover:text-[#18181B] cursor-pointer"
          >
            ← All Customer Requirements ({requirements.length})
          </button>
          <span className="text-xs font-mono px-2.5 py-1 rounded-md bg-[#FDF9F0] border border-[#E6D5B3] text-[#825F21] font-semibold">
            {requirement.quotationNo}
          </span>
          <span className="text-xs text-[#64605A] font-medium">
            {requirement.customerName || "Untitled Customer"}
          </span>
          {isDirty && (
            <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-amber-50 border border-amber-200 text-amber-800">
              {isNew ? "Unsaved New Draft" : "Unsaved Changes"}
            </span>
          )}
          {!isDirty && justSaved && (
            <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800">
              ✓ Saved
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {isDirty && !isNew && onDiscard && (
            <button
              type="button"
              onClick={onDiscard}
              className="rounded-lg border border-[#D8D1C5] bg-white px-3 py-1.5 text-xs font-medium text-[#4A4742] hover:bg-[#FAF8F5] transition-colors cursor-pointer"
            >
              Discard
            </button>
          )}
          {onSave && (
            <button
              type="button"
              onClick={onSave}
              disabled={!isDirty && !isNew}
              className={`rounded-lg px-4 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                isDirty || isNew
                  ? "bg-[#9A722A] text-white hover:bg-[#825F21]"
                  : "bg-[#EFEAE0] text-[#8C867D] cursor-default"
              }`}
            >
              {justSaved && !isDirty ? "✓ Saved" : "Save Requirement"}
            </button>
          )}
          <button
            type="button"
            onClick={onGoToQuotation}
            disabled={isNew}
            title={isNew ? "Save requirement first to view its quotation" : undefined}
            className="rounded-lg bg-[#18181B] px-3.5 py-1.5 text-xs font-medium text-white hover:bg-[#27272A] transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
          >
            View Linked Quotation →
          </button>
        </div>
      </div>

      {/* 1. Customer & Product Details */}
      <section className="bg-white border border-[#E7E2D8] rounded-xl p-5 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 mb-4 border-b border-[#F0ECE3]">
          <div>
            <h2 className="text-base font-semibold text-[#18181B]">
              1. Customer &amp; Product Details
            </h2>
            <p className="text-xs text-[#64605A]">
              Order metadata, product preview, sizing, remarks, and gold rate lock policy
            </p>
          </div>
          <span className="text-xs font-mono px-2.5 py-1 rounded-md bg-[#FAF8F5] border border-[#E7E2D8] text-[#64605A]">
            {requirement.quotationNo}
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Product Image Upload & Preview */}
          <div className="lg:col-span-3 flex">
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

          <div className="lg:col-span-9 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label className="block text-xs font-medium text-[#4A4742] mb-1">
              Customer Name
            </label>
            <input
              type="text"
              value={requirement.customerName}
              onChange={(e) => updateField("customerName", e.target.value)}
              className="w-full rounded-lg border border-[#D8D1C5] bg-white px-3 py-1.5 text-sm focus:outline-none focus:border-[#9A722A]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#4A4742] mb-1">
              Customer Phone
            </label>
            <input
              type="text"
              value={requirement.customerPhone}
              onChange={(e) => updateField("customerPhone", e.target.value)}
              className="w-full rounded-lg border border-[#D8D1C5] bg-white px-3 py-1.5 text-sm focus:outline-none focus:border-[#9A722A]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#4A4742] mb-1">
              Quotation Date
            </label>
            <input
              type="date"
              value={requirement.date}
              onChange={(e) => updateField("date", e.target.value)}
              className="w-full rounded-lg border border-[#D8D1C5] bg-white px-3 py-1.5 text-sm focus:outline-none focus:border-[#9A722A]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#4A4742] mb-1">
              Prepared By
            </label>
            <input
              type="text"
              value={requirement.preparedBy}
              onChange={(e) => updateField("preparedBy", e.target.value)}
              className="w-full rounded-lg border border-[#D8D1C5] bg-white px-3 py-1.5 text-sm focus:outline-none focus:border-[#9A722A]"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-[#4A4742] mb-1">
              Product Name / Design
            </label>
            <input
              type="text"
              value={requirement.productName}
              onChange={(e) => updateField("productName", e.target.value)}
              className="w-full rounded-lg border border-[#D8D1C5] bg-white px-3 py-1.5 text-sm focus:outline-none focus:border-[#9A722A]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#4A4742] mb-1">
              Product Size
            </label>
            <input
              type="text"
              value={requirement.productSize}
              onChange={(e) => updateField("productSize", e.target.value)}
              className="w-full rounded-lg border border-[#D8D1C5] bg-white px-3 py-1.5 text-sm focus:outline-none focus:border-[#9A722A]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#4A4742] mb-1">
              Gold Rate Policy
            </label>
            <select
              value={requirement.goldRateMode}
              onChange={(e) =>
                updateField(
                  "goldRateMode",
                  e.target.value as "fix" | "open"
                )
              }
              className="w-full rounded-lg border border-[#D8D1C5] bg-white px-3 py-1.5 text-sm focus:outline-none focus:border-[#9A722A]"
            >
              <option value="fix">Fix (Full Advance Received)</option>
              <option value="open">Open (Higher of Order/Delivery)</option>
            </select>
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-[#4A4742] mb-1">
              Client Remark
            </label>
            <input
              type="text"
              value={requirement.clientRemark}
              onChange={(e) => updateField("clientRemark", e.target.value)}
              className="w-full rounded-lg border border-[#D8D1C5] bg-white px-3 py-1.5 text-sm focus:outline-none focus:border-[#9A722A]"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-[#4A4742] mb-1">
              Our Remark
            </label>
            <input
              type="text"
              value={requirement.ourRemark}
              onChange={(e) => updateField("ourRemark", e.target.value)}
              className="w-full rounded-lg border border-[#D8D1C5] bg-white px-3 py-1.5 text-sm focus:outline-none focus:border-[#9A722A]"
            />
          </div>
        </div>
        </div>
      </section>

      {/* 2. Gold & Labour Requirement */}
      <section className="bg-white border border-[#E7E2D8] rounded-xl p-5 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 mb-4 border-b border-[#F0ECE3]">
          <div>
            <h2 className="text-base font-semibold text-[#18181B]">
              2. Metal &amp; Labour Specification
            </h2>
            <p className="text-xs text-[#64605A]">
              Pick a gold category from your Rate Card or enter custom weight &amp; rates
            </p>
          </div>
          <div className="text-right">
            <span className="text-xs text-[#64605A]">Total Gold + Labour: </span>
            <span className="text-sm font-semibold font-mono tabular-nums text-[#18181B]">
              {formatINR(totals.totalGoldAndLabour)}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          <div>
            <label className="block text-xs font-medium text-[#4A4742] mb-1">
              Gold KT (from Rate Card)
            </label>
            <select
              value={requirement.goldCategoryId}
              onChange={(e) => handleSelectGoldCategory(e.target.value)}
              className="w-full rounded-lg border border-[#D8D1C5] bg-white px-3 py-1.5 text-sm focus:outline-none focus:border-[#9A722A]"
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
              value={requirement.goldColor}
              onChange={(e) => updateField("goldColor", e.target.value)}
              className="w-full rounded-lg border border-[#D8D1C5] bg-white px-3 py-1.5 text-sm focus:outline-none focus:border-[#9A722A]"
            >
              <option value="Yellow Gold">Yellow Gold</option>
              <option value="Rose Gold">Rose Gold</option>
              <option value="White Gold">White Gold</option>
              <option value="Two-Tone">Two-Tone</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#4A4742] mb-1">
              Gross Weight (Grams)
            </label>
            <input
              type="number"
              step="0.001"
              min="0"
              value={requirement.goldGrossWeight}
              onChange={(e) =>
                updateField("goldGrossWeight", parseFloat(e.target.value) || 0)
              }
              className="w-full rounded-lg border border-[#D8D1C5] bg-white px-3 py-1.5 text-sm font-mono tabular-nums focus:outline-none focus:border-[#9A722A]"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#4A4742] mb-1">
              Gold Rate / Gram (₹)
            </label>
            <input
              type="number"
              step="1"
              min="0"
              value={requirement.goldRatePerGram}
              onChange={(e) =>
                updateField("goldRatePerGram", parseFloat(e.target.value) || 0)
              }
              className="w-full rounded-lg border border-[#D8D1C5] bg-white px-3 py-1.5 text-sm font-mono tabular-nums focus:outline-none focus:border-[#9A722A]"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#4A4742] mb-1">
              Labour / Gram (₹)
            </label>
            <input
              type="number"
              step="1"
              min="0"
              value={requirement.labourPerGram}
              onChange={(e) =>
                updateField("labourPerGram", parseFloat(e.target.value) || 0)
              }
              className="w-full rounded-lg border border-[#D8D1C5] bg-white px-3 py-1.5 text-sm font-mono tabular-nums focus:outline-none focus:border-[#9A722A]"
            />
          </div>
        </div>

        <div className="mt-4 pt-3 border-t border-[#F0ECE3] flex flex-wrap gap-6 text-xs text-[#64605A]">
          <div>
            Gold Amount:{" "}
            <span className="font-mono font-semibold text-[#18181B]">
              {formatINR(totals.goldAmount)}
            </span>
          </div>
          <div>
            Labour Amount:{" "}
            <span className="font-mono font-semibold text-[#18181B]">
              {formatINR(totals.labourAmount)}
            </span>
          </div>
        </div>
      </section>

      {/* 3. Diamond, Solitaire & Gemstone Breakdown */}
      <section className="bg-white border border-[#E7E2D8] rounded-xl p-5 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 mb-4 border-b border-[#F0ECE3]">
          <div>
            <h2 className="text-base font-semibold text-[#18181B]">
              3. Diamond, Solitaire &amp; Gemstone Items
            </h2>
            <p className="text-xs text-[#64605A]">
              Add stones or product units with pieces, weight/pcs, unit, and rate
            </p>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-right">
              <span className="text-xs text-[#64605A]">Stones Total: </span>
              <span className="text-sm font-semibold font-mono tabular-nums text-[#18181B]">
                {formatINR(totals.totalStoneAmount)}
              </span>
            </div>
            <button
              type="button"
              onClick={handleAddStone}
              className="rounded-lg bg-[#9A722A] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#825F21] transition-colors cursor-pointer"
            >
              + Add Item
            </button>
          </div>
        </div>

        <div
          tabIndex={0}
          role="region"
          aria-label="Diamond and gemstone requirement items"
          className="overflow-x-auto border border-[#E7E2D8] rounded-lg"
        >
          <table className="w-full text-left border-collapse min-w-[1060px]">
            <thead>
              <tr className="bg-[#FAF8F5] border-b border-[#E7E2D8] text-[11px] font-semibold uppercase tracking-wider text-[#64605A]">
                <th className="py-2.5 px-2.5">Category</th>
                <th className="py-2.5 px-2">Shape</th>
                <th className="py-2.5 px-2">Place</th>
                <th className="py-2.5 px-2">MM</th>
                <th className="py-2.5 px-2">Colour</th>
                <th className="py-2.5 px-2">Clarity</th>
                <th className="py-2.5 px-2">Cutting</th>
                <th className="py-2.5 px-2">Pcs</th>
                <th className="py-2.5 px-2">Wt / Pcs</th>
                <th className="py-2.5 px-2">Unit</th>
                <th className="py-2.5 px-2 text-right">Total Wt</th>
                <th className="py-2.5 px-2">Rate / Unit (₹)</th>
                <th className="py-2.5 px-2.5 text-right">Amount</th>
                <th className="py-2.5 px-2"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F0ECE3] text-xs">
              {requirement.stones.map((row) => {
                const totalWt = calcStoneTotalWeight(row);
                const amount = calcStoneAmount(row);
                return (
                  <tr key={row.id} className="hover:bg-[#FDFBF7]">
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
                        className="w-32 rounded border border-[#D8D1C5] bg-white px-2 py-1 text-xs"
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
                          handleUpdateStone(row.id, "shape", e.target.value)
                        }
                        className="w-20 rounded border border-[#D8D1C5] px-2 py-1 text-xs"
                      />
                    </td>
                    <td className="py-2 px-1.5">
                      <input
                        type="text"
                        value={row.place}
                        onChange={(e) =>
                          handleUpdateStone(row.id, "place", e.target.value)
                        }
                        placeholder="Center"
                        className="w-24 rounded border border-[#D8D1C5] px-2 py-1 text-xs"
                      />
                    </td>
                    <td className="py-2 px-1.5">
                      <input
                        type="text"
                        value={row.mm}
                        onChange={(e) =>
                          handleUpdateStone(row.id, "mm", e.target.value)
                        }
                        placeholder="6.50"
                        className="w-16 rounded border border-[#D8D1C5] px-2 py-1 text-xs font-mono"
                      />
                    </td>
                    <td className="py-2 px-1.5">
                      <input
                        type="text"
                        value={row.colour}
                        onChange={(e) =>
                          handleUpdateStone(row.id, "colour", e.target.value)
                        }
                        className="w-14 rounded border border-[#D8D1C5] px-2 py-1 text-xs"
                      />
                    </td>
                    <td className="py-2 px-1.5">
                      <input
                        type="text"
                        value={row.clarity}
                        onChange={(e) =>
                          handleUpdateStone(row.id, "clarity", e.target.value)
                        }
                        className="w-14 rounded border border-[#D8D1C5] px-2 py-1 text-xs"
                      />
                    </td>
                    <td className="py-2 px-1.5">
                      <input
                        type="text"
                        value={row.cutting}
                        onChange={(e) =>
                          handleUpdateStone(row.id, "cutting", e.target.value)
                        }
                        placeholder="Excellent"
                        className="w-20 rounded border border-[#D8D1C5] px-2 py-1 text-xs"
                      />
                    </td>
                    <td className="py-2 px-1.5">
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
                        className="w-14 rounded border border-[#D8D1C5] px-2 py-1 text-xs font-mono tabular-nums"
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
                        className="w-16 rounded border border-[#D8D1C5] px-2 py-1 text-xs font-mono tabular-nums"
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
                        className="w-20 rounded border border-[#D8D1C5] bg-white px-1.5 py-1 text-xs"
                      >
                        {UNITS.map((u) => (
                          <option key={u} value={u}>
                            {u}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="py-2 px-2 text-right font-mono tabular-nums text-[#4A4742]">
                      {formatNumber(totalWt, 3)}
                    </td>
                    <td className="py-2 px-1.5">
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
                        className="w-24 rounded border border-[#D8D1C5] px-2 py-1 text-xs font-mono tabular-nums"
                      />
                    </td>
                    <td className="py-2 px-2.5 text-right font-mono font-semibold tabular-nums text-[#18181B]">
                      {formatINR(amount)}
                    </td>
                    <td className="py-2 px-2 text-center">
                      <button
                        type="button"
                        onClick={() => handleRemoveStone(row.id)}
                        className="text-[#A1A1AA] hover:text-red-600 cursor-pointer"
                        title="Remove row"
                      >
                        ✕
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* 4. Other Charges & GST */}
      <section className="bg-white border border-[#E7E2D8] rounded-xl p-5 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 mb-4 border-b border-[#F0ECE3]">
          <div>
            <h2 className="text-base font-semibold text-[#18181B]">
              4. Other Charges &amp; Tax
            </h2>
            <p className="text-xs text-[#64605A]">
              Certification, hallmarking, CAD/CAM, shipping, and GST
            </p>
          </div>
          <div className="text-right">
            <span className="text-xs text-[#64605A]">Total Other Charges: </span>
            <span className="text-sm font-semibold font-mono tabular-nums text-[#18181B]">
              {formatINR(totals.totalOtherCharges)}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {requirement.otherCharges.map((item) => {
            const isTikli =
              item.id === "oc-7" || item.label.toLowerCase().includes("tikli");
            const isSpecify =
              item.id === "oc-9" ||
              item.label.toLowerCase().includes("specify");

            return (
              <div
                key={item.id}
                className="flex flex-col gap-2 rounded-lg border border-[#EFEAE0] bg-[#FAF8F5] px-3 py-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <label className="text-xs font-medium text-[#4A4742] flex-1">
                    {item.label}
                  </label>
                  <div className="relative w-28">
                    <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-xs text-[#8C867D]">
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
                      className="w-full rounded border border-[#D8D1C5] bg-white pl-6 pr-2 py-1 text-right text-xs font-mono tabular-nums focus:outline-none focus:border-[#9A722A]"
                    />
                  </div>
                </div>

                {isTikli && (
                  <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-[#E7E2D8]/80 text-[11px] text-[#64605A]">
                    <span>Tikli Pcs (₹100 / Pcs)</span>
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
                      className="w-20 rounded border border-[#D8D1C5] bg-white px-2 py-0.5 text-right font-mono tabular-nums text-xs focus:outline-none focus:border-[#9A722A]"
                    />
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
                    className="w-full rounded border border-[#D8D1C5] bg-white px-2 py-1 text-xs focus:outline-none focus:border-[#9A722A]"
                  />
                )}
              </div>
            );
          })}

          <div className="flex items-center justify-between gap-3 rounded-lg border border-[#E6D5B3] bg-[#FDF9F0] px-3 py-2">
            <label className="text-xs font-semibold text-[#825F21] flex-1">
              GST (%)
            </label>
            <input
              type="number"
              min="0"
              step="0.5"
              value={requirement.gstPercent}
              onChange={(e) =>
                updateField("gstPercent", parseFloat(e.target.value) || 0)
              }
              className="w-24 rounded border border-[#D8D1C5] bg-white px-2 py-1 text-right text-xs font-mono tabular-nums focus:outline-none focus:border-[#9A722A]"
            />
          </div>
        </div>
      </section>

      {/* Summary Footer Card */}
      <div className="bg-white border border-[#E7E2D8] rounded-xl p-4 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-4 sm:gap-6 text-xs text-[#64605A]">
          <div>
            Subtotal:{" "}
            <span className="font-mono font-semibold text-[#18181B]">
              {formatINR(totals.productTotalAmount)}
            </span>
          </div>
          <div>
            GST ({requirement.gstPercent}%):{" "}
            <span className="font-mono font-semibold text-[#18181B]">
              {formatINR(totals.gstAmount)}
            </span>
          </div>
          <div className="text-sm">
            Estimated Invoice:{" "}
            <span className="font-mono font-bold text-[#9A722A] text-base">
              {formatINR(totals.estimatedInvoiceAmount)}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 w-full sm:w-auto justify-end">
          {onSave && (
            <button
              type="button"
              onClick={onSave}
              disabled={!isDirty && !isNew}
              className={`w-full sm:w-auto rounded-lg px-5 py-2 text-sm font-semibold transition-colors cursor-pointer ${
                isDirty || isNew
                  ? "bg-[#9A722A] text-white hover:bg-[#825F21]"
                  : "bg-[#EFEAE0] text-[#8C867D] cursor-default"
              }`}
            >
              {justSaved && !isDirty ? "✓ Saved" : "Save Requirement"}
            </button>
          )}
          <button
            type="button"
            onClick={onGoToQuotation}
            disabled={isNew}
            title={isNew ? "Save requirement first to view its quotation" : undefined}
            className="w-full sm:w-auto rounded-lg bg-[#18181B] px-5 py-2 text-sm font-medium text-white hover:bg-[#27272A] transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
          >
            View Quotation →
          </button>
        </div>
      </div>
    </div>
  );
}
