"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import {
  INITIAL_FORMULA_CONFIG,
  INITIAL_RATE_CARD,
  INITIAL_REQUIREMENT,
} from "./data/demoData";
import {
  CustomerRequirement,
  FormulaConfig,
  MaterialGroup,
} from "./types/quotation";
import { RateCardTab } from "./components/RateCardTab";
import { RequirementCardTab } from "./components/RequirementCardTab";
import { FormulaTab } from "./components/FormulaTab";
import { QuotationTab } from "./components/QuotationTab";
import { calculateQuotationTotals, formatINR } from "./utils/quotationCalc";
import { clearDemoStorage, saveSellerState } from "./utils/demoStorage";

type ModuleId = "requirement" | "quotation" | "rate-card" | "formula";

interface NavItem {
  id: ModuleId;
  label: string;
  subtitle: string;
  group: "desk" | "masters";
  icon: React.ReactNode;
}

const NAV_ITEMS: NavItem[] = [
  {
    id: "requirement",
    label: "Customer Requirement",
    subtitle: "Order details, product preview, metal & stone breakdown",
    group: "desk",
    icon: (
      <svg
        className="w-4 h-4 shrink-0"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2" />
        <rect x="9" y="3" width="6" height="4" rx="1" />
        <path d="M9 12h6" />
        <path d="M9 16h4" />
      </svg>
    ),
  },
  {
    id: "quotation",
    label: "Quotation",
    subtitle: "Client-ready NVision estimate & printable PDF sheet",
    group: "desk",
    icon: (
      <svg
        className="w-4 h-4 shrink-0"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
        <polyline points="14 2 14 8 20 8" />
        <line x1="8" y1="13" x2="16" y2="13" />
        <line x1="8" y1="17" x2="13" y2="17" />
      </svg>
    ),
  },
  {
    id: "rate-card",
    label: "Rate Card",
    subtitle: "Material groups, purity categories & character-value specs",
    group: "masters",
    icon: (
      <svg
        className="w-4 h-4 shrink-0"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <polygon points="12 2 2 7 12 12 22 7 12 2" />
        <polyline points="2 17 12 22 22 17" />
        <polyline points="2 12 12 17 22 12" />
      </svg>
    ),
  },
  {
    id: "formula",
    label: "Formula",
    subtitle: "24KT conversion, wastage, labour, stone & rounding rules",
    group: "masters",
    icon: (
      <svg
        className="w-4 h-4 shrink-0"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M9 17H7A5 5 0 0 1 7 7h2" />
        <path d="M15 7h2a5 5 0 1 1 0 10h-2" />
        <line x1="8" y1="12" x2="16" y2="12" />
      </svg>
    ),
  },
];

export default function Home() {
  const [activeModule, setActiveModule] = useState<ModuleId>("rate-card");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [rateCard, setRateCard] = useState<MaterialGroup[]>(INITIAL_RATE_CARD);
  const [requirement, setRequirement] =
    useState<CustomerRequirement>(INITIAL_REQUIREMENT);
  const [formula, setFormula] = useState<FormulaConfig>(INITIAL_FORMULA_CONFIG);

  const totals = calculateQuotationTotals(requirement, formula);
  const currentNav =
    NAV_ITEMS.find((item) => item.id === activeModule) ?? NAV_ITEMS[0];

  useEffect(() => {
    saveSellerState({ rateCard, requirement, formula });
  }, [rateCard, requirement, formula]);

  const handleResetDemo = () => {
    clearDemoStorage();
    setRateCard(INITIAL_RATE_CARD);
    setRequirement(INITIAL_REQUIREMENT);
    setFormula(INITIAL_FORMULA_CONFIG);
  };

  const handleSelectModule = (id: ModuleId) => {
    setActiveModule(id);
    setMobileMenuOpen(false);
  };

  const deskItems = NAV_ITEMS.filter((i) => i.group === "desk");
  const masterItems = NAV_ITEMS.filter((i) => i.group === "masters");

  const renderSidebarContent = () => (
    <div className="flex flex-col h-full justify-between p-4">
      <div className="space-y-6">
        {/* Brand */}
        <div className="flex items-center gap-3 px-2 pt-1">
          <div className="w-9 h-9 rounded-lg bg-[#18181B] flex items-center justify-center text-[#E6C78B] font-semibold text-sm shrink-0">
            NV
          </div>
          <div>
            <div className="text-base font-semibold tracking-tight text-[#18181B] leading-none">
              NVision
            </div>
            <div className="text-[11px] text-[#64605A] mt-0.5">
              Jewellery Studio
            </div>
          </div>
        </div>

        {/* Grouped Navigation */}
        <nav aria-label="Primary modules" className="space-y-5">
          <div>
            <div className="px-2.5 mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-[#8C867D]">
              Quotation Desk
            </div>
            <div className="space-y-1">
              {deskItems.map((item) => {
                const isActive = activeModule === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelectModule(item.id)}
                    aria-current={isActive ? "page" : undefined}
                    className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors cursor-pointer relative ${
                      isActive
                        ? "bg-[#FDF9F0] text-[#18181B] border border-[#E6D5B3]"
                        : "text-[#4A4742] hover:bg-[#FAF8F5] hover:text-[#18181B] border border-transparent"
                    }`}
                  >
                    {isActive && (
                      <span className="absolute left-0 top-1.5 bottom-1.5 w-1 rounded-r bg-[#9A722A]" />
                    )}
                    <span
                      className={
                        isActive ? "text-[#9A722A]" : "text-[#8C867D]"
                      }
                    >
                      {item.icon}
                    </span>
                    <span className="truncate">{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <div className="px-2.5 mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-[#8C867D]">
              Masters &amp; Rules
            </div>
            <div className="space-y-1">
              {masterItems.map((item) => {
                const isActive = activeModule === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelectModule(item.id)}
                    aria-current={isActive ? "page" : undefined}
                    className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors cursor-pointer relative ${
                      isActive
                        ? "bg-[#FDF9F0] text-[#18181B] border border-[#E6D5B3]"
                        : "text-[#4A4742] hover:bg-[#FAF8F5] hover:text-[#18181B] border border-transparent"
                    }`}
                  >
                    {isActive && (
                      <span className="absolute left-0 top-1.5 bottom-1.5 w-1 rounded-r bg-[#9A722A]" />
                    )}
                    <span
                      className={
                        isActive ? "text-[#9A722A]" : "text-[#8C867D]"
                      }
                    >
                      {item.icon}
                    </span>
                    <span className="truncate">{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </nav>
      </div>

      {/* Bottom Pinned Live Quote Snapshot */}
      <div className="space-y-3 pt-4 border-t border-[#F0ECE3]">
        <div
          onClick={() => handleSelectModule("quotation")}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              handleSelectModule("quotation");
            }
          }}
          className="rounded-xl border border-[#E7E2D8] bg-[#FAF8F5] p-3 hover:border-[#C9A35B] transition-colors cursor-pointer"
        >
          <div className="flex items-center gap-2.5 mb-2.5">
            <div className="w-10 h-10 rounded-lg overflow-hidden bg-white border border-[#E7E2D8] shrink-0 relative">
              <Image
                src={requirement.productImage}
                alt={requirement.productName || "Product"}
                fill
                unoptimized
                className="object-cover"
              />
            </div>
            <div className="min-w-0">
              <div className="text-[11px] font-mono text-[#8C867D] truncate">
                {requirement.quotationNo}
              </div>
              <div className="text-xs font-semibold text-[#18181B] truncate">
                {requirement.customerName || "Customer"}
              </div>
            </div>
          </div>
          <div className="flex items-baseline justify-between pt-2 border-t border-[#E7E2D8]">
            <span className="text-[11px] text-[#64605A]">Est. Invoice</span>
            <span className="text-sm font-mono font-bold tabular-nums text-[#9A722A]">
              {formatINR(totals.estimatedInvoiceAmount)}
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={handleResetDemo}
          className="w-full rounded-lg border border-[#D8D1C5] bg-white py-1.5 text-xs font-medium text-[#4A4742] hover:bg-[#FAF8F5] transition-colors cursor-pointer"
        >
          Reset Demo Data
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#FAF8F5] text-[#18181B]">
      {/* Desktop Left Sidebar */}
      <aside className="no-print hidden lg:flex lg:flex-col w-64 shrink-0 bg-white border-r border-[#E7E2D8] sticky top-0 h-screen">
        {renderSidebarContent()}
      </aside>

      {/* Mobile Sidebar Drawer */}
      {mobileMenuOpen && (
        <div className="no-print fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/30"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative w-64 max-w-[80vw] bg-white h-full border-r border-[#E7E2D8] z-10">
            {renderSidebarContent()}
          </aside>
        </div>
      )}

      {/* Right Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Slim Top Context Bar */}
        <header className="no-print h-14 bg-white border-b border-[#E7E2D8] px-4 sm:px-6 flex items-center justify-between gap-4 sticky top-0 z-20">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden rounded-lg border border-[#D8D1C5] p-1.5 text-[#4A4742] hover:bg-[#FAF8F5] cursor-pointer"
            >
              <svg
                className="w-5 h-5"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
              >
                <line x1="3" y1="6" x2="21" y2="6" />
                <line x1="3" y1="12" x2="21" y2="12" />
                <line x1="3" y1="18" x2="21" y2="18" />
              </svg>
            </button>
            <div className="min-w-0">
              <h1 className="text-sm sm:text-base font-semibold text-[#18181B] truncate">
                {currentNav.label}
              </h1>
              <p className="text-xs text-[#64605A] truncate hidden sm:block">
                {currentNav.subtitle}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <span className="hidden md:inline-block text-[11px] font-medium px-2.5 py-1 rounded-full bg-[#FDF9F0] border border-[#E6D5B3] text-[#825F21]">
              Demo Mode
            </span>
            {activeModule === "quotation" ? (
              <button
                type="button"
                onClick={() => window.print()}
                className="rounded-lg bg-[#9A722A] px-3.5 py-1.5 text-xs font-medium text-white hover:bg-[#825F21] transition-colors cursor-pointer"
              >
                Print / Save PDF
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setActiveModule("quotation")}
                className="rounded-lg bg-[#18181B] px-3.5 py-1.5 text-xs font-medium text-white hover:bg-[#27272A] transition-colors cursor-pointer"
              >
                View Quotation →
              </button>
            )}
          </div>
        </header>

        {/* Main Workspace */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-6xl w-full mx-auto">
          {activeModule === "rate-card" && (
            <RateCardTab groups={rateCard} onChange={setRateCard} />
          )}
          {activeModule === "requirement" && (
            <RequirementCardTab
              requirement={requirement}
              rateCard={rateCard}
              formula={formula}
              onChange={setRequirement}
              onGoToQuotation={() => setActiveModule("quotation")}
            />
          )}
          {activeModule === "formula" && (
            <FormulaTab
              formula={formula}
              requirement={requirement}
              onChange={setFormula}
              onGoToQuotation={() => setActiveModule("quotation")}
            />
          )}
          {activeModule === "quotation" && (
            <QuotationTab
              requirement={requirement}
              rateCard={rateCard}
              formula={formula}
              onBackToEdit={() => setActiveModule("requirement")}
            />
          )}
        </main>
      </div>
    </div>
  );
}
