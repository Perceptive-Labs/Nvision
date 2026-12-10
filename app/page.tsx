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
} from "./data/demoData";
import {
  CustomerRequirement,
  FormulaConfig,
  MaterialGroup,
  QuoteVersion,
} from "./types/quotation";
import { RateCardTab } from "./components/RateCardTab";
import { RequirementCardTab } from "./components/RequirementCardTab";
import { FormulaTab } from "./components/FormulaTab";
import { QuotationTab } from "./components/QuotationTab";
import { SellerShell, ModuleId } from "./components/SellerShell";
import {
  NVISION_STORAGE_EVENT,
  STORAGE_KEYS,
  buildBaseVersion,
  clearDemoStorage,
  deleteVersionsForQuote,
  generateNextQuotationNo,
  loadAllVersionsByQuote,
  loadSellerState,
  saveSellerState,
} from "./utils/demoStorage";

const VALID_TABS: ModuleId[] = [
  "requirement",
  "quotation",
  "rate-card",
  "formula",
];

function HomeContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const tabParam = searchParams.get("tab") as ModuleId | null;

  const [activeModule, setActiveModule] = useState<ModuleId>("requirement");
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
    setRateCard(loaded.rateCard);
    setRequirements(loaded.requirements);
    setActiveRequirementId(loaded.activeRequirementId);
    setFormula(loaded.formula);
    setVersionsByQuote(loadAllVersionsByQuote(loaded.requirements));
  }, []);

  // Hydrate & sync whenever ?tab=... changes or storage updates in-tab / cross-tab
  useEffect(() => {
    const timer = window.setTimeout(() => {
      syncFromStorage();
      if (tabParam && VALID_TABS.includes(tabParam)) {
        setActiveModule(tabParam);
      }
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
  }, [tabParam, syncFromStorage]);

  const activeRequirement =
    requirements.find((r) => r.id === activeRequirementId) ?? requirements[0];

  // Always keep v1-base in each quotation's version list synced with latest seller requirement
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

  const handleUpdateRateCard = (nextRateCard: MaterialGroup[]) => {
    setRateCard(nextRateCard);
    saveSellerState({
      rateCard: nextRateCard,
      requirements,
      activeRequirementId,
      formula,
    });
  };

  const handleUpdateFormula = (nextFormula: FormulaConfig) => {
    setFormula(nextFormula);
    saveSellerState({
      rateCard,
      requirements,
      activeRequirementId,
      formula: nextFormula,
    });
  };

  const handleUpdateActiveRequirement = (updated: CustomerRequirement) => {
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

  const handleCreateRequirement = (mode: "blank" | "duplicate") => {
    if (mode === "blank") {
      router.push("/requirement?new=1");
      return;
    }
    const nextId = `req-${Date.now()}`;
    const nextQuotationNo = generateNextQuotationNo(requirements);
    const cloned: CustomerRequirement = JSON.parse(
      JSON.stringify(activeRequirement)
    );
    const created: CustomerRequirement = {
      ...cloned,
      id: nextId,
      quotationNo: nextQuotationNo,
      date: new Date().toISOString().slice(0, 10),
      customerName: cloned.customerName ? `${cloned.customerName} (Copy)` : "",
    };

    const nextRequirements = [...requirements, created];
    setRequirements(nextRequirements);
    setActiveRequirementId(created.id);
    saveSellerState({
      rateCard,
      requirements: nextRequirements,
      activeRequirementId: created.id,
      formula,
    });
    router.push(`/requirement?id=${encodeURIComponent(created.id)}`);
  };

  const handleDeleteRequirement = (id: string) => {
    if (requirements.length <= 1) return;
    const remaining = requirements.filter((r) => r.id !== id);
    const nextActiveId =
      activeRequirementId === id ? remaining[0].id : activeRequirementId;
    setRequirements(remaining);
    setActiveRequirementId(nextActiveId);
    saveSellerState({
      rateCard,
      requirements: remaining,
      activeRequirementId: nextActiveId,
      formula,
    });
    deleteVersionsForQuote(id);
  };

  const handleApplyCustomerVersion = (version: QuoteVersion) => {
    const cloned: CustomerRequirement = JSON.parse(
      JSON.stringify(version.requirement)
    );
    const updated: CustomerRequirement = {
      ...cloned,
      id: activeRequirement.id,
      quotationNo: activeRequirement.quotationNo,
    };
    handleUpdateActiveRequirement(updated);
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
  };

  const openRequirementPage = (id: string) => {
    setActiveRequirementId(id);
    saveSellerState({
      rateCard,
      requirements,
      activeRequirementId: id,
      formula,
    });
    router.push(`/requirement?id=${encodeURIComponent(id)}`);
  };

  const openQuotationPage = (id: string) => {
    setActiveRequirementId(id);
    saveSellerState({
      rateCard,
      requirements,
      activeRequirementId: id,
      formula,
    });
    router.push(`/quotation?id=${encodeURIComponent(id)}`);
  };

  return (
    <SellerShell
      activeModule={activeModule}
      requirementsCount={requirements.length}
      activeVersions={activeVersions}
      topAction={
        <button
          type="button"
          onClick={() => openQuotationPage(activeRequirement.id)}
          className="rounded-sm bg-nv-dark px-3.5 py-1.5 text-xs font-medium text-nv-dark-ink hover:bg-nv-dark-hover transition-colors cursor-pointer"
        >
          Active Quotation
        </button>
      }
      onSelectModule={setActiveModule}
      onResetDemo={handleResetDemo}
    >
      {activeModule === "rate-card" && (
        <RateCardTab groups={rateCard} onChange={handleUpdateRateCard} />
      )}
      {activeModule === "requirement" && (
        <RequirementCardTab
          requirement={activeRequirement}
          requirements={requirements}
          versionsByQuote={syncedVersionsByQuote}
          viewMode="list"
          rateCard={rateCard}
          formula={formula}
          onViewModeChange={(mode) => {
            if (mode === "detail") {
              openRequirementPage(activeRequirement.id);
            }
          }}
          onSelectRequirement={setActiveRequirementId}
          onOpenRequirementDetail={openRequirementPage}
          onOpenQuotationDetail={openQuotationPage}
          onCreateRequirement={handleCreateRequirement}
          onDeleteRequirement={handleDeleteRequirement}
          onChange={handleUpdateActiveRequirement}
          onGoToQuotation={() => openQuotationPage(activeRequirement.id)}
        />
      )}
      {activeModule === "formula" && (
        <FormulaTab
          formula={formula}
          requirement={activeRequirement}
          rateCard={rateCard}
          onChange={handleUpdateFormula}
          onGoToQuotation={() => openQuotationPage(activeRequirement.id)}
        />
      )}
      {activeModule === "quotation" && (
        <QuotationTab
          requirement={activeRequirement}
          requirements={requirements}
          versions={activeVersions}
          versionsByQuote={syncedVersionsByQuote}
          viewMode="list"
          rateCard={rateCard}
          formula={formula}
          onViewModeChange={(mode) => {
            if (mode === "detail") {
              openQuotationPage(activeRequirement.id);
            }
          }}
          onSelectRequirement={setActiveRequirementId}
          onOpenQuotationDetail={openQuotationPage}
          onApplyVersion={handleApplyCustomerVersion}
          onBackToEdit={() => setActiveModule("requirement")}
        />
      )}
    </SellerShell>
  );
}

export default function Home() {
  return (
    <Suspense fallback={null}>
      <HomeContent />
    </Suspense>
  );
}
