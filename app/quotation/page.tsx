"use client";

import React, {
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";
import { useRouter, useSearchParams } from "next/navigation";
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
import { SellerShell, ModuleId } from "../components/SellerShell";
import { QuotationTab } from "../components/QuotationTab";
import {
  NVISION_STORAGE_EVENT,
  STORAGE_KEYS,
  buildBaseVersion,
  clearDemoStorage,
  loadAllVersionsByQuote,
  loadSellerState,
  saveSellerState,
} from "../utils/demoStorage";

function QuotationDetailContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const requestedId = searchParams.get("id");

  const [rateCard, setRateCard] = useState<MaterialGroup[]>(INITIAL_RATE_CARD);
  const [requirements, setRequirements] = useState<CustomerRequirement[]>([
    INITIAL_REQUIREMENT,
  ]);
  const [activeRequirementId, setActiveRequirementId] = useState<string>(
    INITIAL_REQUIREMENT.id
  );
  const [formula, setFormula] = useState<FormulaConfig>(INITIAL_FORMULA_CONFIG);
  const [versionsByQuote, setVersionsByQuote] = useState<
    Record<string, QuoteVersion[]>
  >(() => ({
    [INITIAL_REQUIREMENT.id]: [buildBaseVersion(INITIAL_REQUIREMENT)],
  }));

  const syncFromStorage = useCallback(() => {
    const loaded = loadSellerState();
    const matched = requestedId
      ? loaded.requirements.find(
          (r) => r.id === requestedId || r.quotationNo === requestedId
        )
      : undefined;
    const targetId = matched?.id ?? loaded.activeRequirementId;

    setRateCard(loaded.rateCard);
    setRequirements(loaded.requirements);
    setActiveRequirementId(targetId);
    setFormula(loaded.formula);
    setVersionsByQuote(loadAllVersionsByQuote(loaded.requirements));
  }, [requestedId]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      syncFromStorage();
    }, 0);

    const handleCustomSync = () => syncFromStorage();
    const handleStorage = (e: StorageEvent) => {
      if (
        e.key === STORAGE_KEYS.SELLER_STATE ||
        e.key === STORAGE_KEYS.VERSIONS_BY_QUOTE ||
        e.key === STORAGE_KEYS.LEGACY_VERSIONS
      ) {
        syncFromStorage();
      }
    };
    const handleFocus = () => syncFromStorage();

    window.addEventListener(NVISION_STORAGE_EVENT, handleCustomSync);
    window.addEventListener("storage", handleStorage);
    window.addEventListener("focus", handleFocus);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener(NVISION_STORAGE_EVENT, handleCustomSync);
      window.removeEventListener("storage", handleStorage);
      window.removeEventListener("focus", handleFocus);
    };
  }, [syncFromStorage]);

  const activeRequirement =
    requirements.find((r) => r.id === activeRequirementId) ?? requirements[0];

  const syncedVersionsByQuote = useMemo(() => {
    const result: Record<string, QuoteVersion[]> = {};
    for (const req of requirements) {
      const existing = versionsByQuote[req.id] ?? [];
      const storedBase = existing.find((v) => v.isBase);
      const baseVer: QuoteVersion = {
        ...buildBaseVersion(req),
        isConfirmed: storedBase?.isConfirmed,
        confirmedAt: storedBase?.confirmedAt,
      };
      const customVers = existing
        .filter((v) => !v.isBase)
        .map((v) => ({
          ...v,
          quoteId: req.id,
          requirement: {
            ...v.requirement,
            id: req.id,
            quotationNo: req.quotationNo,
          },
        }));
      result[req.id] = [baseVer, ...customVers];
    }
    return result;
  }, [requirements, versionsByQuote]);

  const activeVersions =
    syncedVersionsByQuote[activeRequirement.id] ?? [
      buildBaseVersion(activeRequirement),
    ];

  const handleApplyCustomerVersion = (version: QuoteVersion) => {
    const cloned: CustomerRequirement = JSON.parse(
      JSON.stringify(version.requirement)
    );
    const updated: CustomerRequirement = {
      ...cloned,
      id: activeRequirement.id,
      quotationNo: activeRequirement.quotationNo,
    };
    const nextRequirements = requirements.map((item) =>
      item.id === updated.id ? updated : item
    );
    setRequirements(nextRequirements);
    saveSellerState({
      rateCard,
      requirements: nextRequirements,
      activeRequirementId,
      formula,
    });
  };

  const handleSelectModule = (id: ModuleId) => {
    router.push(`/requirements?tab=${encodeURIComponent(id)}`);
  };

  const handleResetDemo = () => {
    clearDemoStorage();
    setRateCard(INITIAL_RATE_CARD);
    setRequirements([INITIAL_REQUIREMENT]);
    setActiveRequirementId(INITIAL_REQUIREMENT.id);
    setFormula(INITIAL_FORMULA_CONFIG);
    setVersionsByQuote({
      [INITIAL_REQUIREMENT.id]: [buildBaseVersion(INITIAL_REQUIREMENT)],
    });
    router.push("/requirements?tab=quotation");
  };

  return (
    <SellerShell
      activeModule="quotation"
      requirementsCount={requirements.length}
      activeVersions={activeVersions}
      headerTitle={`Quotation · ${activeRequirement.quotationNo}`}
      headerSubtitle={
        activeRequirement.customerName
          ? `${activeRequirement.customerName} — Client-ready estimate & customer versions`
          : "Client-ready NVision estimate, customer versions & printable PDF"
      }
      topAction={
        <button
          type="button"
          onClick={() => window.print()}
          className="rounded-sm bg-nv-accent px-3.5 py-1.5 text-xs font-medium text-nv-accent-ink hover:bg-nv-accent-hover transition-colors cursor-pointer"
        >
          Print / Save PDF
        </button>
      }
      onSelectModule={handleSelectModule}
      onResetDemo={handleResetDemo}
    >
      <QuotationTab
        requirement={activeRequirement}
        requirements={requirements}
        versions={activeVersions}
        versionsByQuote={syncedVersionsByQuote}
        viewMode="detail"
        rateCard={rateCard}
        formula={formula}
        onViewModeChange={(mode) => {
          if (mode === "list") {
            router.push("/requirements?tab=quotation");
          }
        }}
        onSelectRequirement={(id) => {
          setActiveRequirementId(id);
          saveSellerState({
            rateCard,
            requirements,
            activeRequirementId: id,
            formula,
          });
          router.push(`/quotation?id=${encodeURIComponent(id)}`);
        }}
        onApplyVersion={handleApplyCustomerVersion}
        onBackToEdit={() =>
          router.push(`/requirements/detail?id=${encodeURIComponent(activeRequirement.id)}`)
        }
      />
    </SellerShell>
  );
}

export default function QuotationDetailPage() {
  return (
    <Suspense fallback={null}>
      <QuotationDetailContent />
    </Suspense>
  );
}
