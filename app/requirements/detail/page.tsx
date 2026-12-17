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
  createBlankRequirement,
} from "../../data/demoData";
import {
  CustomerRequirement,
  FormulaConfig,
  MaterialGroup,
  QuoteVersion,
} from "../../types/quotation";
import { SellerShell, ModuleId } from "../../components/SellerShell";
import { RequirementCardTab } from "../../components/RequirementCardTab";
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
} from "../../utils/demoStorage";

function RequirementDetailContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const isNewParam = searchParams.get("new") === "1";
  const requestedId = searchParams.get("id");

  const [rateCard, setRateCard] = useState<MaterialGroup[]>(INITIAL_RATE_CARD);
  const [requirements, setRequirements] = useState<CustomerRequirement[]>([
    INITIAL_REQUIREMENT,
  ]);
  const [activeRequirementId, setActiveRequirementId] = useState<string>(
    INITIAL_REQUIREMENT.id
  );
  const [draftRequirement, setDraftRequirement] =
    useState<CustomerRequirement>(INITIAL_REQUIREMENT);
  const [isNew, setIsNew] = useState(false);
  const [justSaved, setJustSaved] = useState(false);

  const [formula, setFormula] = useState<FormulaConfig>(INITIAL_FORMULA_CONFIG);
  const [versionsByQuote, setVersionsByQuote] = useState<
    Record<string, QuoteVersion[]>
  >(() => ({
    [INITIAL_REQUIREMENT.id]: [buildBaseVersion(INITIAL_REQUIREMENT)],
  }));

  const loadForRoute = useCallback(() => {
    const loaded = loadSellerState();
    setRateCard(loaded.rateCard);
    setRequirements(loaded.requirements);
    setFormula(loaded.formula);
    setVersionsByQuote(loadAllVersionsByQuote(loaded.requirements));

    if (isNewParam) {
      const nextId = `req-${Date.now()}`;
      const nextNo = generateNextQuotationNo(loaded.requirements);
      const defaultPreparedBy = loaded.requirements[0]?.preparedBy || "Kajal";
      const blank = createBlankRequirement(nextId, nextNo, defaultPreparedBy);
      setIsNew(true);
      setActiveRequirementId(loaded.activeRequirementId);
      setDraftRequirement(blank);
      setJustSaved(false);
    } else {
      const matched = requestedId
        ? loaded.requirements.find(
            (r) => r.id === requestedId || r.quotationNo === requestedId
          )
        : undefined;
      const target =
        matched ??
        loaded.requirements.find((r) => r.id === loaded.activeRequirementId) ??
        loaded.requirements[0];
      setIsNew(false);
      setActiveRequirementId(target.id);
      setDraftRequirement(target);
      setJustSaved(false);
    }
  }, [isNewParam, requestedId]);

  const refreshVersions = useCallback((reqs: CustomerRequirement[]) => {
    setVersionsByQuote(loadAllVersionsByQuote(reqs));
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      loadForRoute();
    }, 0);

    const handleStorage = (e: StorageEvent) => {
      if (
        e.key === STORAGE_KEYS.VERSIONS_BY_QUOTE ||
        e.key === STORAGE_KEYS.LEGACY_VERSIONS
      ) {
        const latest = loadSellerState();
        refreshVersions(latest.requirements);
      }
    };
    const handleCustomSync = () => {
      const latest = loadSellerState();
      refreshVersions(latest.requirements);
    };
    const handleFocus = () => {
      const latest = loadSellerState();
      refreshVersions(latest.requirements);
    };

    window.addEventListener(NVISION_STORAGE_EVENT, handleCustomSync);
    window.addEventListener("storage", handleStorage);
    window.addEventListener("focus", handleFocus);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener(NVISION_STORAGE_EVENT, handleCustomSync);
      window.removeEventListener("storage", handleStorage);
      window.removeEventListener("focus", handleFocus);
    };
  }, [loadForRoute, refreshVersions]);

  const savedRequirement =
    requirements.find((r) => r.id === activeRequirementId) ?? requirements[0];

  const isDirty = useMemo(() => {
    if (isNew) return true;
    return JSON.stringify(draftRequirement) !== JSON.stringify(savedRequirement);
  }, [isNew, draftRequirement, savedRequirement]);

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
    syncedVersionsByQuote[savedRequirement.id] ?? [
      buildBaseVersion(savedRequirement),
    ];

  const handleDraftChange = (updated: CustomerRequirement) => {
    setDraftRequirement(updated);
    setJustSaved(false);
  };

  const handleSaveRequirement = () => {
    const wasNew = isNew;
    const existsInList = requirements.some(
      (item) => item.id === draftRequirement.id
    );
    const nextRequirements =
      wasNew && !existsInList
        ? [...requirements, draftRequirement]
        : requirements.map((item) =>
            item.id === draftRequirement.id ? draftRequirement : item
          );

    const saved = saveSellerState({
      rateCard,
      requirements: nextRequirements,
      activeRequirementId: draftRequirement.id,
      formula,
    });
    if (!saved) return;

    setRequirements(nextRequirements);
    setActiveRequirementId(draftRequirement.id);
    setIsNew(false);
    setJustSaved(true);

    if (wasNew) {
      router.replace(
        `/requirements/detail?id=${encodeURIComponent(draftRequirement.id)}`
      );
    }
  };

  const handleDiscardChanges = () => {
    setDraftRequirement(savedRequirement);
    setJustSaved(false);
  };

  const handleCreateRequirement = (mode: "blank" | "duplicate") => {
    const nextId = `req-${Date.now()}`;
    const nextQuotationNo = generateNextQuotationNo(requirements);
    if (mode === "duplicate") {
      const cloned: CustomerRequirement = JSON.parse(
        JSON.stringify(draftRequirement)
      );
      setIsNew(true);
      setDraftRequirement({
        ...cloned,
        id: nextId,
        quotationNo: nextQuotationNo,
        date: new Date().toISOString().slice(0, 10),
        customerName: cloned.customerName
          ? `${cloned.customerName} (Copy)`
          : "",
      });
    } else {
      setIsNew(true);
      setDraftRequirement(
        createBlankRequirement(
          nextId,
          nextQuotationNo,
          draftRequirement.preparedBy || "Kajal"
        )
      );
    }
    setJustSaved(false);
  };

  const handleDeleteRequirement = (id: string) => {
    if (requirements.length <= 1) return;
    const remaining = requirements.filter((r) => r.id !== id);
    setRequirements(remaining);
    setActiveRequirementId(remaining[0].id);
    saveSellerState({
      rateCard,
      requirements: remaining,
      activeRequirementId: remaining[0].id,
      formula,
    });
    deleteVersionsForQuote(id);
    router.push("/requirements?tab=requirement");
  };

  const handleSelectModule = (id: ModuleId) => {
    router.push(`/requirements?tab=${encodeURIComponent(id)}`);
  };

  const handleResetDemo = () => {
    clearDemoStorage();
    setRateCard(INITIAL_RATE_CARD);
    setRequirements([INITIAL_REQUIREMENT]);
    setActiveRequirementId(INITIAL_REQUIREMENT.id);
    setDraftRequirement(INITIAL_REQUIREMENT);
    setIsNew(false);
    setFormula(INITIAL_FORMULA_CONFIG);
    setVersionsByQuote({
      [INITIAL_REQUIREMENT.id]: [buildBaseVersion(INITIAL_REQUIREMENT)],
    });
    router.push("/requirements?tab=requirement");
  };

  return (
    <SellerShell
      activeModule="requirement"
      requirementsCount={requirements.length}
      activeVersions={activeVersions}
      headerTitle={`Customer Requirement · ${draftRequirement.quotationNo}`}
      headerSubtitle={
        draftRequirement.customerName
          ? `${draftRequirement.customerName} — ${
              draftRequirement.productName || "Requirement details"
            }`
          : "Order details, product preview, metal & stone breakdown"
      }
      topAction={
        <button
          type="button"
          onClick={handleSaveRequirement}
          disabled={!isDirty && !isNew}
          className={`rounded-sm px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
            isDirty || isNew
              ? "bg-nv-accent text-nv-accent-ink hover:bg-nv-accent-hover"
              : "bg-nv-surface-pill text-nv-ink-4 cursor-default"
          }`}
        >
          {justSaved && !isDirty ? "✓ Saved" : "Save Requirement"}
        </button>
      }
      onSelectModule={handleSelectModule}
      onResetDemo={handleResetDemo}
    >
      <RequirementCardTab
        requirement={draftRequirement}
        requirements={requirements}
        versionsByQuote={syncedVersionsByQuote}
        viewMode="detail"
        rateCard={rateCard}
        formula={formula}
        isDirty={isDirty}
        isNew={isNew}
        justSaved={justSaved}
        onViewModeChange={(mode) => {
          if (mode === "list") {
            router.push("/requirements?tab=requirement");
          }
        }}
        onSelectRequirement={(id) => {
          setActiveRequirementId(id);
          router.push(`/requirements/detail?id=${encodeURIComponent(id)}`);
        }}
        onCreateRequirement={handleCreateRequirement}
        onDeleteRequirement={handleDeleteRequirement}
        onChange={handleDraftChange}
        onSave={handleSaveRequirement}
        onDiscard={handleDiscardChanges}
        onGoToQuotation={() => {
          if (isNew) return;
          router.push(
            `/quotation?id=${encodeURIComponent(draftRequirement.id)}`
          );
        }}
      />
    </SellerShell>
  );
}

export default function RequirementDetailPage() {
  return (
    <Suspense fallback={null}>
      <RequirementDetailContent />
    </Suspense>
  );
}
