import {
  CustomerRequirement,
  FormulaConfig,
  MaterialGroup,
  StoneGroupType,
  StoneRequirementRow,
} from "../types/quotation";
import { INITIAL_FORMULA_CONFIG } from "../data/demoData";

export const STONE_GROUP_ORDER: StoneGroupType[] = [
  "Small Diamond",
  "Solitaire",
  "Fancy Shapes",
  "Gemstone",
];

const DEFAULT_PURITY_BY_CATEGORY: Record<string, number> = {
  "cat-24kt": 0.999,
  "cat-22kt": 0.916,
  "cat-18kt": 0.76,
  "cat-14kt": 0.585,
  "cat-10kt": 0.417,
};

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

export function resolvePurityFactor(
  goldCategoryId: string,
  rateCard?: MaterialGroup[],
  fallbackFactor = 0.76
): number {
  if (rateCard) {
    const cat = rateCard
      .flatMap((g) => g.categories)
      .find((c) => c.id === goldCategoryId);
    const puritySpec = cat?.specs.find((s) =>
      s.character.toLowerCase().includes("purity")
    );
    if (puritySpec?.value) {
      const pctMatch = puritySpec.value.match(/([0-9]+(?:\.[0-9]+)?)\s*%/);
      if (pctMatch) {
        const pct = parseFloat(pctMatch[1]);
        if (Number.isFinite(pct) && pct > 0) return pct / 100;
      }
      const codeMatch = puritySpec.value.match(/\((\d{3})\)/);
      if (codeMatch) {
        const code = parseFloat(codeMatch[1]);
        if (Number.isFinite(code) && code > 0) return code / 1000;
      }
    }
  }
  return DEFAULT_PURITY_BY_CATEGORY[goldCategoryId] ?? fallbackFactor;
}

export interface StoneRateDefaults {
  shape: string;
  colour: string;
  clarity: string;
  cutting: string;
  ratePerUnit: number;
}

export function resolveStoneDefaultsFromRateCard(
  group: StoneGroupType,
  rateCard: MaterialGroup[]
): StoneRateDefaults | null {
  const allCategories = rateCard.flatMap((g) => g.categories);
  const groupLower = group.toLowerCase();

  let matchedCategory = allCategories.find((c) =>
    c.name.toLowerCase().includes(groupLower)
  );
  if (!matchedCategory && group === "Gemstone") {
    const gemGroup = rateCard.find((g) =>
      g.name.toLowerCase().includes("gemstone")
    );
    matchedCategory = gemGroup?.categories[0];
  }
  if (!matchedCategory) return null;

  const findSpec = (keyword: string) =>
    matchedCategory.specs.find((s) =>
      s.character.toLowerCase().includes(keyword)
    )?.value;

  const rawShape = findSpec("shape");
  const rawColour = findSpec("colour") ?? findSpec("color");
  const rawClarity = findSpec("clarity");
  const rawCutting = findSpec("cutting");
  const rawRate = findSpec("rs") ?? findSpec("rate");

  const parsedRate = rawRate
    ? parseFloat(rawRate.replace(/[^0-9.]/g, ""))
    : NaN;

  return {
    shape: rawShape ? rawShape.split("/")[0].trim() : "Round",
    colour: rawColour ? rawColour.trim() : "",
    clarity: rawClarity ? rawClarity.trim() : "",
    cutting: rawCutting ? rawCutting.trim() : "Excellent",
    ratePerUnit: Number.isFinite(parsedRate) ? parsedRate : 0,
  };
}

export interface StoneGroupSummary {
  group: StoneGroupType;
  rowCount: number;
  totalPcs: number;
  avgWtPerPcs: number;
  totalWeight: number;
  avgRatePerUnit: number;
  totalAmount: number;
}

export function calcStoneGroupSummaries(
  stones: StoneRequirementRow[]
): StoneGroupSummary[] {
  return STONE_GROUP_ORDER.map((group) => {
    const rows = stones.filter((s) => s.group === group);
    let totalPcs = 0;
    let totalWeight = 0;
    let totalAmount = 0;

    for (const row of rows) {
      totalPcs += row.pcs;
      totalWeight += calcStoneTotalWeight(row);
      totalAmount += calcStoneAmount(row);
    }

    return {
      group,
      rowCount: rows.length,
      totalPcs,
      avgWtPerPcs: totalPcs > 0 ? totalWeight / totalPcs : 0,
      totalWeight,
      avgRatePerUnit: totalWeight > 0 ? totalAmount / totalWeight : 0,
      totalAmount,
    };
  });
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
  totalWithoutDiamonds: number;
  rawProductTotal: number;
  adjustmentAmount: number;
  productTotalAmount: number;
  gstAmount: number;
  estimatedInvoiceAmount: number;
}

export function calculateQuotationTotals(
  req: CustomerRequirement,
  formula: FormulaConfig = INITIAL_FORMULA_CONFIG,
  rateCard?: MaterialGroup[]
): QuotationTotals {
  const purityFactor = resolvePurityFactor(
    req.goldCategoryId,
    rateCard,
    formula.selectedPurityFactor
  );

  const effectiveGoldRatePerGram = formula.autoGoldFrom24KT
    ? calcKaratRatePerGram(
        formula.gold24Kt10gWithGst,
        formula.retailAlloyCharges10g,
        purityFactor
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

  const totalWithoutDiamonds = totalGoldAndLabour + totalOtherCharges;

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
    totalWithoutDiamonds,
    rawProductTotal,
    adjustmentAmount,
    productTotalAmount,
    gstAmount,
    estimatedInvoiceAmount,
  };
}
