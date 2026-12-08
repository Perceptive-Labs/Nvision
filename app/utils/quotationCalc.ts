import {
  CustomerRequirement,
  FormulaConfig,
  StoneRequirementRow,
} from "../types/quotation";
import { INITIAL_FORMULA_CONFIG } from "../data/demoData";

export function formatINR(amount: number, decimals = 0): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(amount);
}

export function formatNumber(value: number, decimals = 2): string {
  return new Intl.NumberFormat("en-IN", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value);
}

export function calcStoneTotalWeight(row: StoneRequirementRow): number {
  return row.pcs * row.wtPerPcs;
}

export function calcStoneAmount(row: StoneRequirementRow): number {
  if (row.unit === "Pcs") {
    return row.pcs * row.ratePerUnit;
  }
  return calcStoneTotalWeight(row) * row.ratePerUnit;
}

export function calcKaratRatePerGram(
  gold24Kt10gWithGst: number,
  retailAlloyCharges10g: number,
  purityFactor: number
): number {
  const base24Kt10g = gold24Kt10gWithGst + retailAlloyCharges10g;
  return (base24Kt10g * purityFactor) / 10;
}

export interface QuotationTotals {
  effectiveGoldRatePerGram: number;
  effectiveGoldWeight: number;
  goldAmount: number;
  labourAmount: number;
  totalGoldAndLabour: number;
  totalStoneCarats: number;
  totalStonePcs: number;
  rawStoneAmount: number;
  stoneSettingCharges: number;
  stoneAdjustmentAmount: number;
  totalStoneAmount: number;
  totalOtherCharges: number;
  rawProductTotal: number;
  adjustmentAmount: number;
  productTotalAmount: number;
  gstAmount: number;
  estimatedInvoiceAmount: number;
}

export function calculateQuotationTotals(
  req: CustomerRequirement,
  formula: FormulaConfig = INITIAL_FORMULA_CONFIG
): QuotationTotals {
  const effectiveGoldRatePerGram = formula.autoGoldFrom24KT
    ? calcKaratRatePerGram(
        formula.gold24Kt10gWithGst,
        formula.retailAlloyCharges10g,
        formula.selectedPurityFactor
      )
    : req.goldRatePerGram;

  const effectiveGoldWeight =
    req.goldGrossWeight * (1 + formula.wastagePercent / 100);

  const goldAmount = effectiveGoldWeight * effectiveGoldRatePerGram;

  let computedLabour = 0;
  if (formula.labourMode === "flat") {
    computedLabour = formula.flatLabourAmount;
  } else if (formula.labourMode === "percent_of_gold") {
    computedLabour = goldAmount * (formula.labourPercentOfGold / 100);
  } else {
    computedLabour = req.goldGrossWeight * req.labourPerGram;
  }

  const labourAmount =
    req.goldGrossWeight > 0
      ? Math.max(computedLabour, formula.minLabourFloor)
      : computedLabour;

  const totalGoldAndLabour = goldAmount + labourAmount;

  let totalStoneCarats = 0;
  let totalStonePcs = 0;
  let rawStoneAmount = 0;

  for (const stone of req.stones) {
    totalStonePcs += stone.pcs;
    if (stone.unit === "Carat") {
      totalStoneCarats += calcStoneTotalWeight(stone);
    }
    rawStoneAmount += calcStoneAmount(stone);
  }

  const stoneSettingCharges = totalStonePcs * formula.stoneSettingPerPiece;
  const stoneAdjustmentAmount =
    rawStoneAmount *
    ((formula.stoneMarkupPercent - formula.stoneDiscountPercent) / 100);
  const totalStoneAmount =
    rawStoneAmount + stoneAdjustmentAmount + stoneSettingCharges;

  const totalOtherCharges = req.otherCharges.reduce(
    (sum, item) => sum + item.amount,
    0
  );

  const rawProductTotal =
    totalGoldAndLabour + totalStoneAmount + totalOtherCharges;

  const netPct = (formula.markupPercent - formula.discountPercent) / 100;
  const adjustmentAmount = rawProductTotal * netPct;
  const productTotalAmount = rawProductTotal + adjustmentAmount;
  const gstAmount = (productTotalAmount * req.gstPercent) / 100;
  const rawInvoice = productTotalAmount + gstAmount;

  let estimatedInvoiceAmount = rawInvoice;
  if (formula.roundingMode === "nearest_10") {
    estimatedInvoiceAmount = Math.round(rawInvoice / 10) * 10;
  } else if (formula.roundingMode === "nearest_100") {
    estimatedInvoiceAmount = Math.round(rawInvoice / 100) * 100;
  }

  return {
    effectiveGoldRatePerGram,
    effectiveGoldWeight,
    goldAmount,
    labourAmount,
    totalGoldAndLabour,
    totalStoneCarats,
    totalStonePcs,
    rawStoneAmount,
    stoneSettingCharges,
    stoneAdjustmentAmount,
    totalStoneAmount,
    totalOtherCharges,
    rawProductTotal,
    adjustmentAmount,
    productTotalAmount,
    gstAmount,
    estimatedInvoiceAmount,
  };
}
