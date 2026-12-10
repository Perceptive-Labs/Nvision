"use client";

import React, { useState } from "react";
import { QuoteVersion } from "../types/quotation";
import { ThemeSwitcher } from "./ThemeSwitcher";

export type ModuleId = "requirement" | "quotation" | "rate-card" | "formula";

interface NavItem {
  id: ModuleId;
  label: string;
  group: "desk" | "masters";
  icon: React.ReactNode;
}

export const SELLER_NAV_ITEMS: NavItem[] = [
  {
    id: "requirement",
    label: "Requirements",
    group: "desk",
    icon: (
      <svg
        className="w-4 h-4 shrink-0"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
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
    label: "Quotations",
    group: "desk",
    icon: (
      <svg
        className="w-4 h-4 shrink-0"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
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
    group: "masters",
    icon: (
      <svg
        className="w-4 h-4 shrink-0"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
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
    label: "Pricing Rules",
    group: "masters",
    icon: (
      <svg
        className="w-4 h-4 shrink-0"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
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

interface SellerShellProps {
  activeModule: ModuleId;
  requirementsCount: number;
  activeVersions: QuoteVersion[];
  headerTitle?: string;
  headerSubtitle?: string;
  topAction?: React.ReactNode;
  onSelectModule: (id: ModuleId) => void;
  onResetDemo: () => void;
  children: React.ReactNode;
}

export function SellerShell({
  activeModule,
  requirementsCount,
  activeVersions,
  headerTitle,
  headerSubtitle,
  topAction,
  onSelectModule,
  onResetDemo,
  children,
}: SellerShellProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const customVersionCount = activeVersions.filter((v) => !v.isBase).length;
  const currentNav =
    SELLER_NAV_ITEMS.find((item) => item.id === activeModule) ??
    SELLER_NAV_ITEMS[0];

  const deskItems = SELLER_NAV_ITEMS.filter((i) => i.group === "desk");
  const masterItems = SELLER_NAV_ITEMS.filter((i) => i.group === "masters");

  const handleNav = (id: ModuleId) => {
    setMobileMenuOpen(false);
    onSelectModule(id);
  };

  const renderSidebarContent = () => (
    <div className="flex flex-col h-full justify-between px-4 py-5">
      <div className="space-y-8">
        {/* Atelier Brand Mark */}
        <button
          type="button"
          onClick={() => handleNav("requirement")}
          className="flex items-center gap-2.5 px-2 text-left cursor-pointer"
        >
          <div className="w-7 h-7 rounded-sm border border-nv-border-tint bg-nv-tint flex items-center justify-center text-nv-accent shrink-0">
            <svg
              className="w-3.5 h-3.5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M6 3h12l4 6-10 12L2 9z" />
              <path d="M2 9h20" />
              <path d="M12 21 8.5 9 12 3l3.5 6z" />
            </svg>
          </div>
          <div>
            <div className="font-editorial text-2xl font-semibold tracking-tight text-nv-ink leading-none">
              NVision
            </div>
            <div className="text-[10px] uppercase tracking-[0.16em] text-nv-ink-4 mt-1">
              Atelier
            </div>
          </div>
        </button>

        {/* Grouped Navigation */}
        <nav aria-label="Primary modules" className="space-y-6">
          <div>
            <div className="px-2.5 mb-2 text-[10px] font-semibold uppercase tracking-[0.12em] text-nv-ink-4">
              Client Desk
            </div>
            <div className="space-y-0.5">
              {deskItems.map((item) => {
                const isActive = activeModule === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleNav(item.id)}
                    aria-current={isActive ? "page" : undefined}
                    className={`w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-sm text-[13px] transition-colors cursor-pointer relative ${
                      isActive
                        ? "bg-nv-tint text-nv-ink font-semibold"
                        : "text-nv-ink-2 font-medium hover:bg-nv-surface-alt hover:text-nv-ink"
                    }`}
                  >
                    {isActive && (
                      <span className="absolute left-0 top-1 bottom-1 w-[2px] bg-nv-accent" />
                    )}
                    <span className="flex items-center gap-2.5 min-w-0">
                      <span
                        className={
                          isActive ? "text-nv-accent" : "text-nv-ink-4"
                        }
                      >
                        {item.icon}
                      </span>
                      <span className="truncate">{item.label}</span>
                    </span>
                    {item.id === "requirement" && requirementsCount > 0 && (
                      <span className="font-mono text-[11px] text-nv-ink-4 tabular-nums shrink-0">
                        {requirementsCount}
                      </span>
                    )}
                    {item.id === "quotation" && customVersionCount > 0 && (
                      <span className="font-mono text-[11px] text-nv-accent shrink-0">
                        v{activeVersions.length}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <div className="px-2.5 mb-2 text-[10px] font-semibold uppercase tracking-[0.12em] text-nv-ink-4">
              Rate &amp; Rules
            </div>
            <div className="space-y-0.5">
              {masterItems.map((item) => {
                const isActive = activeModule === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleNav(item.id)}
                    aria-current={isActive ? "page" : undefined}
                    className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-sm text-[13px] transition-colors cursor-pointer relative ${
                      isActive
                        ? "bg-nv-tint text-nv-ink font-semibold"
                        : "text-nv-ink-2 font-medium hover:bg-nv-surface-alt hover:text-nv-ink"
                    }`}
                  >
                    {isActive && (
                      <span className="absolute left-0 top-1 bottom-1 w-[2px] bg-nv-accent" />
                    )}
                    <span
                      className={
                        isActive ? "text-nv-accent" : "text-nv-ink-4"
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

      {/* Bottom Reset */}
      <div className="pt-4 border-t border-nv-divider">
        <button
          type="button"
          onClick={onResetDemo}
          className="w-full rounded-sm border border-nv-border bg-transparent py-1.5 text-[11px] font-medium text-nv-ink-3 hover:text-nv-ink hover:bg-nv-surface-alt transition-colors cursor-pointer"
        >
          Reset Sample Data
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-nv-bg text-nv-ink">
      {/* Desktop Left Sidebar */}
      <aside className="no-print hidden lg:flex lg:flex-col w-56 shrink-0 bg-nv-surface border-r border-nv-border sticky top-0 h-screen">
        {renderSidebarContent()}
      </aside>

      {/* Mobile Sidebar Drawer */}
      {mobileMenuOpen && (
        <div className="no-print fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/35 backdrop-blur-[1px]"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative w-56 max-w-[80vw] bg-nv-surface h-full border-r border-nv-border z-10">
            {renderSidebarContent()}
          </aside>
        </div>
      )}

      {/* Right Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Slim Top Context Bar */}
        <header className="no-print h-14 bg-nv-surface border-b border-nv-border px-4 sm:px-8 flex items-center justify-between gap-4 sticky top-0 z-20">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden rounded-sm border border-nv-border-input p-1.5 text-nv-ink-2 hover:text-nv-ink cursor-pointer"
            >
              <svg
                className="w-4 h-4"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.7"
              >
                <line x1="3" y1="6" x2="21" y2="6" />
                <line x1="3" y1="12" x2="21" y2="12" />
                <line x1="3" y1="18" x2="21" y2="18" />
              </svg>
            </button>
            <div className="min-w-0">
              <div className="text-sm font-semibold text-nv-ink truncate tracking-tight">
                {headerTitle ?? currentNav.label}
              </div>
              {headerSubtitle && (
                <p className="text-[11px] text-nv-ink-3 truncate hidden sm:block">
                  {headerSubtitle}
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <ThemeSwitcher />
            {topAction}
          </div>
        </header>

        {/* Main Open Workspace */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 w-full">
          {children}
        </main>
      </div>
    </div>
  );
}
