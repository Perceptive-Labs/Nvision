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

export const STORAGE_KEYS = {
  SELLER_STATE: "nvision_seller_state_v1",
  VERSIONS_BY_QUOTE: "nvision_customer_versions_by_quote_v1",
  LEGACY_VERSIONS: "nvision_customer_versions_v1",
} as const;

export const NVISION_STORAGE_EVENT = "nvision-storage-updated";

function emitStorageUpdate(): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new Event(NVISION_STORAGE_EVENT));
}

export interface SellerDemoState {
  rateCard: MaterialGroup[];
  requirements: CustomerRequirement[];
  activeRequirementId: string;
  formula: FormulaConfig;
}

interface LegacySellerState {
  rateCard?: MaterialGroup[];
  requirement?: Omit<CustomerRequirement, "id"> & { id?: string };
  requirements?: (Omit<CustomerRequirement, "id"> & { id?: string })[];
  activeRequirementId?: string;
  formula?: FormulaConfig;
}

function normalizeRequirement(
  raw: Omit<CustomerRequirement, "id"> & { id?: string },
  fallbackId: string
): CustomerRequirement {
  return {
    ...raw,
    id: raw.id && raw.id.trim() ? raw.id : fallbackId,
  };
}

export function getDefaultSellerState(): SellerDemoState {
  return {
    rateCard: INITIAL_RATE_CARD,
    requirements: [INITIAL_REQUIREMENT],
    activeRequirementId: INITIAL_REQUIREMENT.id,
    formula: INITIAL_FORMULA_CONFIG,
  };
}

export function loadSellerState(): SellerDemoState {
  if (typeof window === "undefined") {
    return getDefaultSellerState();
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.SELLER_STATE);
    if (!raw) {
      return getDefaultSellerState();
    }
    const parsed = JSON.parse(raw) as LegacySellerState;

    let requirements: CustomerRequirement[] = [INITIAL_REQUIREMENT];
    if (Array.isArray(parsed.requirements) && parsed.requirements.length > 0) {
      requirements = parsed.requirements.map((item, idx) =>
        normalizeRequirement(item, idx === 0 ? "req-1" : `req-${idx + 1}`)
      );
    } else if (parsed.requirement) {
      requirements = [normalizeRequirement(parsed.requirement, "req-1")];
    }

    const activeExists = requirements.some(
      (r) => r.id === parsed.activeRequirementId
    );
    const activeRequirementId = activeExists
      ? (parsed.activeRequirementId as string)
      : requirements[0].id;

    return {
      rateCard: parsed.rateCard ?? INITIAL_RATE_CARD,
      requirements,
      activeRequirementId,
      formula: parsed.formula ?? INITIAL_FORMULA_CONFIG,
    };
  } catch {
    return getDefaultSellerState();
  }
}

export function saveSellerState(state: SellerDemoState): boolean {
  if (typeof window === "undefined") return false;
  try {
    window.localStorage.setItem(
      STORAGE_KEYS.SELLER_STATE,
      JSON.stringify(state)
    );
    emitStorageUpdate();
    return true;
  } catch {
    // Ignore storage quota errors in demo mode
    return false;
  }
}

export function buildBaseVersion(
  baseRequirement: CustomerRequirement
): QuoteVersion {
  return {
    id: "v1-base",
    quoteId: baseRequirement.id,
    label: "v1 — Seller Original",
    isBase: true,
    createdAt: baseRequirement.date,
    requirement: baseRequirement,
  };
}

function readVersionsMap(): Record<string, QuoteVersion[]> {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.VERSIONS_BY_QUOTE);
    if (raw) {
      const parsed = JSON.parse(raw) as Record<string, QuoteVersion[]>;
      if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
        return parsed;
      }
    }

    // One-time fallback migration from legacy flat versions key
    const legacyRaw = window.localStorage.getItem(STORAGE_KEYS.LEGACY_VERSIONS);
    if (legacyRaw) {
      const legacyParsed = JSON.parse(legacyRaw) as QuoteVersion[];
      if (Array.isArray(legacyParsed) && legacyParsed.length > 0) {
        const seller = loadSellerState();
        const targetId = seller.requirements[0]?.id ?? INITIAL_REQUIREMENT.id;
        const normalized = legacyParsed.map((v) => ({
          ...v,
          quoteId: targetId,
          requirement: normalizeRequirement(v.requirement, targetId),
        }));
        const migrated: Record<string, QuoteVersion[]> = {
          [targetId]: normalized,
        };
        window.localStorage.setItem(
          STORAGE_KEYS.VERSIONS_BY_QUOTE,
          JSON.stringify(migrated)
        );
        return migrated;
      }
    }
  } catch {
    // Ignore malformed storage
  }
  return {};
}

function writeVersionsMap(map: Record<string, QuoteVersion[]>): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(
      STORAGE_KEYS.VERSIONS_BY_QUOTE,
      JSON.stringify(map)
    );
    emitStorageUpdate();
  } catch {
    // Ignore storage quota errors in demo mode
  }
}

export function loadVersionsForQuote(
  baseRequirement: CustomerRequirement
): QuoteVersion[] {
  const baseVersion = buildBaseVersion(baseRequirement);
  if (typeof window === "undefined") return [baseVersion];

  const map = readVersionsMap();
  const stored = map[baseRequirement.id];
  if (!Array.isArray(stored) || stored.length === 0) {
    return [baseVersion];
  }

  // Always keep v1 synced with the seller's latest base quotation
  const customVersions = stored
    .filter((v) => !v.isBase)
    .map((v) => ({
      ...v,
      quoteId: baseRequirement.id,
      requirement: {
        ...v.requirement,
        id: baseRequirement.id,
        quotationNo: baseRequirement.quotationNo,
      },
    }));

  const storedBase = stored.find((v) => v.isBase);
  const syncedBase: QuoteVersion = {
    ...baseVersion,
    isConfirmed: storedBase?.isConfirmed,
    confirmedAt: storedBase?.confirmedAt,
  };

  return [syncedBase, ...customVersions];
}

export function loadAllVersionsByQuote(
  requirements: CustomerRequirement[]
): Record<string, QuoteVersion[]> {
  const result: Record<string, QuoteVersion[]> = {};
  for (const req of requirements) {
    result[req.id] = loadVersionsForQuote(req);
  }
  return result;
}

export function saveVersionsForQuote(
  quoteId: string,
  versions: QuoteVersion[]
): void {
  if (typeof window === "undefined") return;
  const map = readVersionsMap();
  map[quoteId] = versions.map((v) => ({ ...v, quoteId }));
  writeVersionsMap(map);
}

export function confirmVersionForQuote(
  quoteId: string,
  versions: QuoteVersion[],
  versionId: string
): QuoteVersion[] {
  const nowIso = new Date().toISOString();
  const updated = versions.map((v) =>
    v.id === versionId
      ? { ...v, isConfirmed: true, confirmedAt: nowIso }
      : { ...v, isConfirmed: false, confirmedAt: undefined }
  );
  saveVersionsForQuote(quoteId, updated);
  return updated;
}

export function deleteVersionsForQuote(quoteId: string): void {
  if (typeof window === "undefined") return;
  const map = readVersionsMap();
  if (quoteId in map) {
    delete map[quoteId];
    writeVersionsMap(map);
  }
}

export function generateNextQuotationNo(
  existing: CustomerRequirement[]
): string {
  const year = new Date().getFullYear();
  let maxSeq = 418;
  for (const req of existing) {
    const match = req.quotationNo.match(/(\d+)$/);
    if (match) {
      const num = parseInt(match[1], 10);
      if (Number.isFinite(num) && num > maxSeq) {
        maxSeq = num;
      }
    }
  }
  const nextSeq = String(maxSeq + 1).padStart(4, "0");
  return `NV-${year}-${nextSeq}`;
}

export function clearDemoStorage(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(STORAGE_KEYS.SELLER_STATE);
    window.localStorage.removeItem(STORAGE_KEYS.VERSIONS_BY_QUOTE);
    window.localStorage.removeItem(STORAGE_KEYS.LEGACY_VERSIONS);
    emitStorageUpdate();
  } catch {
    // Ignore
  }
}
