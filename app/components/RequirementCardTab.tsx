"use client";

import React from "react";
import Image from "next/image";
import {
  CustomerRequirement,
  FormulaConfig,
  MaterialGroup,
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
} from "../utils/quotationCalc";

interface RequirementCardTabProps {
  requirement: CustomerRequirement;
  rateCard: MaterialGroup[];
  formula: FormulaConfig;
  onChange: (updated: CustomerRequirement) => void;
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
  rateCard,
  formula,
  onChange,
  onGoToQuotation,
}: RequirementCardTabProps) {
  const goldGroup =
    rateCard.find((g) => g.name.toLowerCase().includes("gold")) ?? rateCard[0];
  const goldCategories = goldGroup?.categories ?? [];
  const totals = calculateQuotationTotals(requirement, formula);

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
    const newRow: StoneRequirementRow = {
      id: `st-${Date.now()}`,
      group: "Small Diamond",
      shape: "Round",
      place: "",
      mm: "",
      colour: "E-F",
      clarity: "VVS",
      cutting: "Excellent",
      pcs: 1,
      wtPerPcs: 0.05,
      unit: "Carat",
      ratePerUnit: 58000,
    };
    onChange({ ...requirement, stones: [...requirement.stones, newRow] });
  };

  const handleUpdateStone = <K extends keyof StoneRequirementRow>(
    id: string,
    field: K,
    value: StoneRequirementRow[K]
  ) => {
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

  return (
    <div className="space-y-6 pb-6">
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
          {/* Product Image Preview */}
          <div className="lg:col-span-3 flex flex-col items-center justify-center rounded-xl border border-[#E7E2D8] bg-[#FAF8F5] p-3">
            <div className="w-full aspect-square max-w-[180px] rounded-lg overflow-hidden bg-white border border-[#E7E2D8] flex items-center justify-center relative">
              <Image
                src={requirement.productImage}
                alt={requirement.productName || "Jewellery product"}
                fill
                unoptimized
                className="object-cover"
              />
            </div>
            <span className="text-[11px] font-medium text-[#64605A] mt-2 text-center">
              {requirement.productName}
            </span>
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
          <table className="w-full text-left border-collapse min-w-[980px]">
            <thead>
              <tr className="bg-[#FAF8F5] border-b border-[#E7E2D8] text-[11px] font-semibold uppercase tracking-wider text-[#64605A]">
                <th className="py-2.5 px-2.5">Category</th>
                <th className="py-2.5 px-2">Shape</th>
                <th className="py-2.5 px-2">Place</th>
                <th className="py-2.5 px-2">MM</th>
                <th className="py-2.5 px-2">Colour</th>
                <th className="py-2.5 px-2">Clarity</th>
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
          {requirement.otherCharges.map((item) => (
            <div
              key={item.id}
              className="flex items-center justify-between gap-3 rounded-lg border border-[#EFEAE0] bg-[#FAF8F5] px-3 py-2"
            >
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
          ))}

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

        <button
          type="button"
          onClick={onGoToQuotation}
          className="w-full sm:w-auto rounded-lg bg-[#18181B] px-5 py-2 text-sm font-medium text-white hover:bg-[#27272A] transition-colors cursor-pointer"
        >
          View Quotation →
        </button>
      </div>
    </div>
  );
}
