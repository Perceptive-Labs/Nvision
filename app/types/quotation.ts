export interface SpecPair {
  id: string;
  character: string;
  value: string;
}

export interface RateCategory {
  id: string;
  name: string;
  specs: SpecPair[];
}

export interface MaterialGroup {
  id: string;
  name: string;
  description: string;
  categories: RateCategory[];
}

export type StoneGroupType =
  | "Small Diamond"
  | "Solitaire"
  | "Fancy Shapes"
  | "Gemstone";

export type UnitType = "Carat" | "Pcs" | "Gram";

export interface StoneRequirementRow {
  id: string;
  group: StoneGroupType;
  shape: string;
  place: string;
  mm: string;
  colour: string;
  clarity: string;
  cutting: string;
  pcs: number;
  wtPerPcs: number;
  unit: UnitType;
  ratePerUnit: number;
}

export interface OtherChargeItem {
  id: string;
  label: string;
  amount: number;
  note?: string;
  pcs?: number;
}

export interface CustomerRequirement {
  id: string;
  quotationNo: string;
  date: string;
  customerName: string;
  customerPhone: string;
  productName: string;
  productImage: string;
  referenceImages?: string[];
  productSize: string;
  preparedBy: string;
  goldRateMode: "fix" | "open";
  clientRemark: string;
  ourRemark: string;
  goldCategoryId: string;
  goldColor: string;
  goldGrossWeight: number;
  goldRatePerGram: number;
  labourPerGram: number;
  stones: StoneRequirementRow[];
  otherCharges: OtherChargeItem[];
  gstPercent: number;
}

export type LabourMode = "per_gram" | "flat" | "percent_of_gold";
export type RoundingMode = "none" | "nearest_10" | "nearest_100";

export interface FormulaConfig {
  autoGoldFrom24KT: boolean;
  gold24Kt10gWithGst: number;
  retailAlloyCharges10g: number;
  selectedPurityFactor: number; // e.g. 0.76 for 18KT (760)
  wastagePercent: number;
  labourMode: LabourMode;
  flatLabourAmount: number;
  labourPercentOfGold: number;
  minLabourFloor: number;
  markupPercent: number;
  discountPercent: number;
  roundingMode: RoundingMode;
  stoneDiscountPercent: number;
  stoneMarkupPercent: number;
  stoneSettingPerPiece: number;
}

export interface QuoteVersion {
  id: string;
  quoteId: string;
  label: string;
  isBase: boolean;
  isConfirmed?: boolean;
  confirmedAt?: string;
  createdAt: string;
  requirement: CustomerRequirement;
}
