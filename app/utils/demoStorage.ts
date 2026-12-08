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
} from "../types/quotation";

const SELLER_STATE_KEY = "nvision_seller_state_v1";
const CUSTOMER_VERSIONS_KEY = "nvision_customer_versions_v1";

export interface SellerDemoState {
  rateCard: MaterialGroup[];
  requirement: CustomerRequirement;
  formula: FormulaConfig;
}

export function loadSellerState(): SellerDemoState {
  if (typeof window === "undefined") {
    return {
      rateCard: INITIAL_RATE_CARD,
      requirement: INITIAL_REQUIREMENT,
      formula: INITIAL_FORMULA_CONFIG,
    };
  }
  try {
    const raw = window.localStorage.getItem(SELLER_STATE_KEY);
    if (!raw) {
      return {
        rateCard: INITIAL_RATE_CARD,
        requirement: INITIAL_REQUIREMENT,
        formula: INITIAL_FORMULA_CONFIG,
      };
    }
    const parsed = JSON.parse(raw) as Partial<SellerDemoState>;
    return {
      rateCard: parsed.rateCard ?? INITIAL_RATE_CARD,
      requirement: parsed.requirement ?? INITIAL_REQUIREMENT,
      formula: parsed.formula ?? INITIAL_FORMULA_CONFIG,
    };
  } catch {
    return {
      rateCard: INITIAL_RATE_CARD,
      requirement: INITIAL_REQUIREMENT,
      formula: INITIAL_FORMULA_CONFIG,
    };
  }
}

export function saveSellerState(state: SellerDemoState): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(SELLER_STATE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors in demo mode
  }
}

export function buildBaseVersion(
  baseRequirement: CustomerRequirement
): QuoteVersion {
  return {
    id: "v1-base",
    label: "v1 — Seller Original",
    isBase: true,
    createdAt: baseRequirement.date,
    requirement: baseRequirement,
  };
}

export function loadCustomerVersions(
  baseRequirement: CustomerRequirement
): QuoteVersion[] {
  const baseVersion = buildBaseVersion(baseRequirement);
  if (typeof window === "undefined") return [baseVersion];

  try {
    const raw = window.localStorage.getItem(CUSTOMER_VERSIONS_KEY);
    if (!raw) return [baseVersion];
    const parsed = JSON.parse(raw) as QuoteVersion[];
    if (!Array.isArray(parsed) || parsed.length === 0) return [baseVersion];

    // Always keep v1 synced with the seller's latest base quotation
    const customVersions = parsed.filter((v) => !v.isBase);
    return [baseVersion, ...customVersions];
  } catch {
    return [baseVersion];
  }
}

export function saveCustomerVersions(versions: QuoteVersion[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(
      CUSTOMER_VERSIONS_KEY,
      JSON.stringify(versions)
    );
  } catch {
    // Ignore storage quota errors in demo mode
  }
}

export function clearDemoStorage(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(SELLER_STATE_KEY);
    window.localStorage.removeItem(CUSTOMER_VERSIONS_KEY);
  } catch {
    // Ignore
  }
}
