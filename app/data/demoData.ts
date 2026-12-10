import {
  CustomerRequirement,
  FormulaConfig,
  MaterialGroup,
} from "../types/quotation";
import demoRingImg from "../../public/demo-ring.jpg";

export const INITIAL_RATE_CARD: MaterialGroup[] = [
  {
    id: "grp-gold",
    name: "Gold",
    description: "Precious metal purity tiers, alloy ratios, and per-gram base rates.",
    categories: [
      {
        id: "cat-24kt",
        name: "24KT Gold (999)",
        specs: [
          { id: "s-24-1", character: "Purity", value: "99.9% (999)" },
          { id: "s-24-2", character: "24KT Price (10g with GST)", value: "82,500" },
          { id: "s-24-3", character: "Rate / Gram", value: "8,250" },
          { id: "s-24-4", character: "Color", value: "Pure Yellow" },
        ],
      },
      {
        id: "cat-22kt",
        name: "22KT Gold (916)",
        specs: [
          { id: "s-22-1", character: "Purity", value: "91.6% (916)" },
          { id: "s-22-2", character: "Rate / Gram", value: "7,560" },
          { id: "s-22-3", character: "Labour / Gram", value: "950" },
          { id: "s-22-4", character: "Color", value: "Yellow" },
        ],
      },
      {
        id: "cat-18kt",
        name: "18KT Gold (760)",
        specs: [
          { id: "s-18-1", character: "Purity", value: "76.0% (760)" },
          { id: "s-18-2", character: "Rate / Gram", value: "6,270" },
          { id: "s-18-3", character: "Labour / Gram", value: "1,200" },
          { id: "s-18-4", character: "Color", value: "Yellow / Rose / White" },
        ],
      },
      {
        id: "cat-14kt",
        name: "14KT Gold (585)",
        specs: [
          { id: "s-14-1", character: "Purity", value: "58.5% (585)" },
          { id: "s-14-2", character: "Rate / Gram", value: "4,830" },
          { id: "s-14-3", character: "Labour / Gram", value: "1,200" },
          { id: "s-14-4", character: "Color", value: "Rose / White / Yellow" },
        ],
      },
      {
        id: "cat-10kt",
        name: "10KT Gold (417)",
        specs: [
          { id: "s-10-1", character: "Purity", value: "41.7% (417)" },
          { id: "s-10-2", character: "Rate / Gram", value: "3,440" },
          { id: "s-10-3", character: "Labour / Gram", value: "1,100" },
          { id: "s-10-4", character: "Color", value: "White / Rose" },
        ],
      },
    ],
  },
  {
    id: "grp-diamond",
    name: "Diamonds",
    description: "Natural & IGI-certified diamond grades by size, clarity, and cut.",
    categories: [
      {
        id: "cat-small-vvs",
        name: "Small Diamond (EF-VVS)",
        specs: [
          { id: "s-sd-1", character: "Shape", value: "Round" },
          { id: "s-sd-2", character: "Colour", value: "E-F" },
          { id: "s-sd-3", character: "Clarity", value: "VVS" },
          { id: "s-sd-4", character: "Cutting", value: "Excellent" },
          { id: "s-sd-5", character: "Rs / Carat", value: "58,000" },
        ],
      },
      {
        id: "cat-solitaire",
        name: "Solitaire (GIA D-VVS1)",
        specs: [
          { id: "s-sol-1", character: "Shape", value: "Round / Oval" },
          { id: "s-sol-2", character: "Colour", value: "D" },
          { id: "s-sol-3", character: "Clarity", value: "VVS1" },
          { id: "s-sol-4", character: "Cutting", value: "Excellent" },
          { id: "s-sol-5", character: "Rs / Carat", value: "2,45,000" },
        ],
      },
      {
        id: "cat-fancy",
        name: "Fancy Shapes (EF-VS)",
        specs: [
          { id: "s-fn-1", character: "Shape", value: "Marquise / Pear / Emerald" },
          { id: "s-fn-2", character: "Colour", value: "E-F" },
          { id: "s-fn-3", character: "Clarity", value: "VS" },
          { id: "s-fn-4", character: "Cutting", value: "Excellent" },
          { id: "s-fn-5", character: "Rs / Carat", value: "72,000" },
        ],
      },
    ],
  },
  {
    id: "grp-gemstone",
    name: "Gemstones",
    description: "Precious & semi-precious coloured stones.",
    categories: [
      {
        id: "cat-emerald",
        name: "Zambian Emerald",
        specs: [
          { id: "s-gem-1", character: "Shape", value: "Emerald / Oval" },
          { id: "s-gem-2", character: "Colour", value: "Vivid Green" },
          { id: "s-gem-3", character: "Cutting", value: "Excellent" },
          { id: "s-gem-4", character: "Rs / Carat", value: "18,500" },
        ],
      },
    ],
  },
];

export const INITIAL_REQUIREMENT: CustomerRequirement = {
  id: "req-1",
  quotationNo: "NV-2026-0418",
  date: "2026-12-07",
  customerName: "Aarav Mehta",
  customerPhone: "+91 98204 51290",
  productName: "IGI Certified Solitaire & Emerald Halo Ring",
  productImage: demoRingImg.src,
  productSize: "14 (Indian)",
  preparedBy: "Kajal",
  goldRateMode: "fix",
  clientRemark: "Rose gold finish with hidden halo",
  ourRemark: "Delivery in 14 working days post advance",
  goldCategoryId: "cat-18kt",
  goldColor: "Rose Gold",
  goldGrossWeight: 4.85,
  goldRatePerGram: 6270,
  labourPerGram: 1200,
  stones: [
    {
      id: "st-1",
      group: "Solitaire",
      shape: "Round",
      place: "Center",
      mm: "6.50",
      colour: "D",
      clarity: "VVS1",
      cutting: "Excellent",
      pcs: 1,
      wtPerPcs: 1.0,
      unit: "Carat",
      ratePerUnit: 245000,
    },
    {
      id: "st-2",
      group: "Small Diamond",
      shape: "Round",
      place: "Halo & Shank",
      mm: "1.30",
      colour: "E-F",
      clarity: "VVS",
      cutting: "Excellent",
      pcs: 24,
      wtPerPcs: 0.01,
      unit: "Carat",
      ratePerUnit: 58000,
    },
    {
      id: "st-3",
      group: "Gemstone",
      shape: "Emerald",
      place: "Side Accent",
      mm: "3.5x2.5",
      colour: "Vivid Green",
      clarity: "AAA",
      cutting: "Excellent",
      pcs: 2,
      wtPerPcs: 0.25,
      unit: "Carat",
      ratePerUnit: 18500,
    },
  ],
  otherCharges: [
    { id: "oc-1", label: "Jewellery Certificate", amount: 1500 },
    { id: "oc-2", label: "Hallmarking", amount: 450 },
    { id: "oc-3", label: "Tunch", amount: 0 },
    { id: "oc-4", label: "CAM Charges", amount: 1200 },
    { id: "oc-5", label: "Shipping", amount: 850 },
    { id: "oc-6", label: "Laser Engraving / Inscription", amount: 300 },
    { id: "oc-7", label: "Tikli Charges", amount: 0 },
    { id: "oc-8", label: "Enamel - Mina Charges", amount: 0 },
    { id: "oc-9", label: "Other Charges (Specify)", amount: 0 },
  ],
  gstPercent: 3,
};

export function createBlankRequirement(
  id: string,
  quotationNo: string,
  preparedBy = "Kajal"
): CustomerRequirement {
  return {
    id,
    quotationNo,
    date: new Date().toISOString().slice(0, 10),
    customerName: "",
    customerPhone: "",
    productName: "",
    productImage: demoRingImg.src,
    productSize: "",
    preparedBy,
    goldRateMode: "fix",
    clientRemark: "",
    ourRemark: "",
    goldCategoryId: "cat-18kt",
    goldColor: "Yellow Gold",
    goldGrossWeight: 0,
    goldRatePerGram: 6270,
    labourPerGram: 1200,
    stones: [],
    otherCharges: INITIAL_REQUIREMENT.otherCharges.map((item) => ({
      ...item,
      amount: 0,
    })),
    gstPercent: 3,
  };
}

export const INITIAL_FORMULA_CONFIG: FormulaConfig = {
  autoGoldFrom24KT: false,
  gold24Kt10gWithGst: 80500,
  retailAlloyCharges10g: 2000,
  selectedPurityFactor: 0.76,
  wastagePercent: 0,
  labourMode: "per_gram",
  flatLabourAmount: 3500,
  labourPercentOfGold: 15,
  minLabourFloor: 0,
  markupPercent: 0,
  discountPercent: 0,
  roundingMode: "none",
  stoneDiscountPercent: 0,
  stoneMarkupPercent: 0,
  stoneSettingPerPiece: 0,
};
