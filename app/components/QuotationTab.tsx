"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  CustomerRequirement,
  FormulaConfig,
  MaterialGroup,
  QuoteVersion,
} from "../types/quotation";
import { calculateQuotationTotals, formatINR } from "../utils/quotationCalc";
import { QuotationDocument } from "./QuotationDocument";

interface QuotationTabProps {
  requirement: CustomerRequirement;
  requirements: CustomerRequirement[];
  versions: QuoteVersion[];
  versionsByQuote: Record<string, QuoteVersion[]>;
  viewMode: "list" | "detail";
  rateCard: MaterialGroup[];
  formula: FormulaConfig;
  onViewModeChange: (mode: "list" | "detail") => void;
  onSelectRequirement: (id: string) => void;
  onOpenQuotationDetail?: (id: string) => void;
  onApplyVersion: (version: QuoteVersion) => void;
  onBackToEdit: () => void;
}

export function QuotationTab({
  requirement,
  requirements,
  versions,
  versionsByQuote,
  viewMode,
  rateCard,
  formula,
  onViewModeChange,
  onSelectRequirement,
  onOpenQuotationDetail,
  onApplyVersion,
  onBackToEdit,
}: QuotationTabProps) {
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedCardId, setCopiedCardId] = useState<string | null>(null);
  const [selectedVersionIdByQuote, setSelectedVersionIdByQuote] = useState<
    Record<string, string>
  >({});
  const [appliedNotice, setAppliedNotice] = useState<string | null>(null);

  const baseVersion = versions[0];
  const preferredId = selectedVersionIdByQuote[requirement.id];
  const activeVersion =
    versions.find((v) => v.id === preferredId) ??
    versions.find((v) => v.isConfirmed) ??
    baseVersion;

  const baseTotals = calculateQuotationTotals(
    baseVersion.requirement,
    formula,
    rateCard
  );

  const customVersions = versions.filter((v) => !v.isBase);

  const handleSelectVersion = (versionId: string) => {
    setSelectedVersionIdByQuote((prev) => ({
      ...prev,
      [requirement.id]: versionId,
    }));
    setAppliedNotice(null);
  };

  const handleCopyCustomerLink = async (quoteId: string, fromCard = false) => {
    if (typeof window === "undefined") return;
    const url = `${window.location.origin}/quote?id=${encodeURIComponent(
      quoteId
    )}`;
    try {
      await navigator.clipboard.writeText(url);
      if (fromCard) {
        setCopiedCardId(quoteId);
        setTimeout(() => setCopiedCardId(null), 2000);
      } else {
        setCopiedLink(true);
        setTimeout(() => setCopiedLink(false), 2000);
      }
    } catch {
      // Ignore if clipboard blocked
    }
  };

  const handleApplyToBase = () => {
    if (activeVersion.isBase) return;
    onApplyVersion(activeVersion);
    setAppliedNotice(
      `Applied "${activeVersion.label}" changes to Seller Original (v1).`
    );
  };

  if (viewMode === "list") {
    const confirmedCount = requirements.filter((item) =>
      (versionsByQuote[item.id] ?? []).some((v) => v.isConfirmed)
    ).length;

    return (
      <div className="space-y-6 pb-8">
        {/* Page Header + Inline Stats */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-nv-border">
          <div>
            <h1 className="font-editorial text-3xl font-semibold tracking-tight text-nv-ink">
              Quotations
            </h1>
            <div className="flex flex-wrap items-center gap-3 text-xs text-nv-ink-3 mt-1.5">
              <span>
                <strong className="font-mono text-nv-ink">
                  {requirements.length}
                </strong>{" "}
                {requirements.length === 1 ? "quotation" : "quotations"}
              </span>
              <span className="text-nv-border-input">|</span>
              <span>
                <strong className="font-mono text-nv-ink">
                  {confirmedCount}
                </strong>{" "}
                client confirmed
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={onBackToEdit}
            className="self-start sm:self-auto rounded-sm border border-nv-border-input bg-nv-surface px-3.5 py-2 text-xs font-medium text-nv-ink hover:border-nv-accent transition-colors cursor-pointer"
          >
            Manage Requirements
          </button>
        </div>

        {/* Architectural Quotations Master Table */}
        <div className="bg-nv-surface border border-nv-border overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[780px]">
            <thead>
              <tr className="border-b border-nv-border bg-nv-surface-alt/80 text-[10px] font-semibold uppercase tracking-[0.12em] text-nv-ink-4">
                <th className="py-3 pl-5 pr-3">Quote No.</th>
                <th className="py-3 px-3">Client &amp; Piece</th>
                <th className="py-3 px-3 text-right">Base (v1)</th>
                <th className="py-3 px-3">Client Options</th>
                <th className="py-3 px-3">Confirmation</th>
                <th className="py-3 pl-3 pr-5 text-right">Share / Open</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-nv-divider text-xs">
              {requirements.map((item) => {
                const isSelected = item.id === requirement.id;
                const itemVersions = versionsByQuote[item.id] ?? [];
                const customVers = itemVersions.filter((v) => !v.isBase);
                const confirmedVer = itemVersions.find((v) => v.isConfirmed);
                const baseTotal = calculateQuotationTotals(
                  item,
                  formula,
                  rateCard
                ).estimatedInvoiceAmount;
                const confirmedTotal = confirmedVer
                  ? calculateQuotationTotals(
                      confirmedVer.requirement,
                      formula,
                      rateCard
                    ).estimatedInvoiceAmount
                  : null;

                return (
                  <tr
                    key={item.id}
                    onClick={() => {
                      if (onOpenQuotationDetail) {
                        onOpenQuotationDetail(item.id);
                      } else {
                        onSelectRequirement(item.id);
                        onViewModeChange("detail");
                      }
                    }}
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        if (onOpenQuotationDetail) {
                          onOpenQuotationDetail(item.id);
                        } else {
                          onSelectRequirement(item.id);
                          onViewModeChange("detail");
                        }
                      }
                    }}
                    className={`group transition-colors cursor-pointer ${
                      isSelected
                        ? "bg-nv-tint/45 hover:bg-nv-tint/80"
                        : "hover:bg-nv-surface-alt"
                    }`}
                  >
                    <td className="py-3.5 pl-5 pr-3 align-middle whitespace-nowrap">
                      <div className="font-mono font-semibold text-nv-accent">
                        {item.quotationNo}
                      </div>
                      <div className="text-[11px] text-nv-ink-4 mt-0.5">
                        {item.date}
                      </div>
                    </td>

                    <td className="py-3.5 px-3 align-middle">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-10 h-10 shrink-0 overflow-hidden bg-nv-surface-alt border border-nv-border relative flex items-center justify-center">
                          {item.productImage ? (
                            <Image
                              src={item.productImage}
                              alt={item.productName || "Product"}
                              fill
                              unoptimized
                              className="object-cover"
                            />
                          ) : (
                            <span className="text-[9px] text-nv-ink-4">
                              None
                            </span>
                          )}
                        </div>
                        <div className="min-w-0">
                          <div className="font-semibold text-sm text-nv-ink truncate">
                            {item.customerName || "Untitled Client"}
                          </div>
                          <div className="text-nv-ink-3 truncate max-w-[260px]">
                            {item.productName || "No piece title"}
                          </div>
                        </div>
                      </div>
                    </td>

                    <td className="py-3.5 px-3 align-middle text-right font-mono font-semibold tabular-nums text-nv-ink whitespace-nowrap">
                      {formatINR(baseTotal)}
                    </td>

                    <td className="py-3.5 px-3 align-middle whitespace-nowrap">
                      {customVers.length > 0 ? (
                        <span className="text-nv-accent-hover font-medium">
                          +{customVers.length} custom{" "}
                          {customVers.length === 1 ? "option" : "options"}
                        </span>
                      ) : (
                        <span className="text-nv-ink-4">Original only</span>
                      )}
                    </td>

                    <td className="py-3.5 px-3 align-middle whitespace-nowrap">
                      {confirmedVer && confirmedTotal !== null ? (
                        <div>
                          <span className="inline-flex items-center gap-1.5 text-emerald-700 font-medium">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-600" />
                            {confirmedVer.label.split("—")[0].trim()}
                          </span>
                          <div className="font-mono text-[11px] text-nv-ink-3">
                            {formatINR(confirmedTotal)}
                          </div>
                        </div>
                      ) : (
                        <span className="text-nv-ink-4">Pending</span>
                      )}
                    </td>

                    <td className="py-3.5 pl-3 pr-5 align-middle text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleCopyCustomerLink(item.id, true);
                          }}
                          className="rounded-sm border border-nv-border-input bg-nv-surface px-2.5 py-1 text-[11px] font-medium text-nv-ink-2 hover:text-nv-ink transition-colors cursor-pointer"
                        >
                          {copiedCardId === item.id ? "Copied" : "Copy Link"}
                        </button>
                        <Link
                          href={`/quote?id=${encodeURIComponent(item.id)}`}
                          target="_blank"
                          onClick={(e) => e.stopPropagation()}
                          className="rounded-sm border border-nv-border-tint bg-nv-tint px-2.5 py-1 text-[11px] font-medium text-nv-accent-hover hover:bg-nv-tint-hover transition-colors"
                        >
                          Client View
                        </Link>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  const versionBadge = activeVersion.isBase
    ? activeVersion.isConfirmed
      ? `${activeVersion.label} · Customer Confirmed`
      : undefined
    : activeVersion.isConfirmed
    ? `${activeVersion.label} · Customer Confirmed`
    : activeVersion.label;

  return (
    <div className="space-y-5 pb-10">
      {/* Top Action Strip (hidden when printing) */}
      <div className="no-print flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-nv-border">
        <div className="flex flex-wrap items-center gap-2.5 text-xs">
          <button
            type="button"
            onClick={() => onViewModeChange("list")}
            className="inline-flex items-center gap-1 font-medium text-nv-ink-3 hover:text-nv-ink cursor-pointer"
          >
            <svg
              className="w-3.5 h-3.5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
            >
              <polyline points="15 18 9 12 15 6" />
            </svg>
            Quotations ({requirements.length})
          </button>
          <span className="text-nv-border-input">/</span>
          <span className="font-mono font-semibold text-nv-accent">
            {requirement.quotationNo}
          </span>
          <span className="text-nv-border-input">·</span>
          <button
            type="button"
            onClick={onBackToEdit}
            className="font-medium text-nv-ink-2 hover:text-nv-accent underline underline-offset-2 cursor-pointer"
          >
            Edit Requirement
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => handleCopyCustomerLink(requirement.id, false)}
            className="rounded-sm border border-nv-border-input bg-nv-surface px-3 py-1.5 text-xs font-medium text-nv-ink hover:bg-nv-surface-alt transition-colors cursor-pointer"
          >
            {copiedLink ? "Link Copied" : "Copy Client Link"}
          </button>
          <Link
            href={`/quote?id=${encodeURIComponent(requirement.id)}`}
            target="_blank"
            className="rounded-sm border border-nv-border-tint bg-nv-tint px-3 py-1.5 text-xs font-semibold text-nv-accent-hover hover:bg-nv-tint-hover transition-colors"
          >
            Open Client View
          </Link>
          <button
            type="button"
            onClick={() => window.print()}
            className="rounded-sm bg-nv-accent px-3.5 py-1.5 text-xs font-semibold text-nv-accent-ink hover:bg-nv-accent-hover transition-colors cursor-pointer"
          >
            Print / PDF
          </button>
        </div>
      </div>

      {/* Sheet Container: Flush Revision Tabs Bar directly attached to the Appraisal Sheet */}
      <div className="w-full">
        <div className="no-print bg-nv-surface-alt border border-b-0 border-nv-border px-4 pt-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1">
            {versions.map((ver) => {
              const isSelected = ver.id === activeVersion.id;
              const verTotal = calculateQuotationTotals(
                ver.requirement,
                formula,
                rateCard
              ).estimatedInvoiceAmount;
              const verDelta = verTotal - baseTotals.estimatedInvoiceAmount;

              return (
                <button
                  key={ver.id}
                  type="button"
                  onClick={() => handleSelectVersion(ver.id)}
                  className={`relative px-3.5 py-2.5 text-xs transition-colors cursor-pointer flex items-center gap-2 border-t border-x ${
                    isSelected
                      ? "bg-nv-surface border-nv-border text-nv-ink font-semibold -mb-px pb-[11px]"
                      : "bg-transparent border-transparent text-nv-ink-3 hover:text-nv-ink"
                  }`}
                >
                  <span>{ver.label}</span>
                  <span className="font-mono tabular-nums text-nv-accent">
                    {formatINR(verTotal)}
                  </span>
                  {!ver.isBase && verDelta !== 0 && (
                    <span
                      className={`font-mono text-[11px] tabular-nums ${
                        verDelta < 0
                          ? "text-emerald-700"
                          : "text-nv-accent-hover"
                      }`}
                    >
                      ({verDelta > 0 ? "+" : ""}
                      {formatINR(verDelta)})
                    </span>
                  )}
                  {ver.isConfirmed && (
                    <span
                      className="w-1.5 h-1.5 rounded-full bg-emerald-600"
                      title="Customer confirmed"
                    />
                  )}
                </button>
              );
            })}
          </div>

          <div className="pb-2 flex items-center gap-3">
            {customVersions.length > 0 && !activeVersion.isBase && (
              <span className="text-[11px] text-nv-ink-3 hidden md:inline">
                Old v1 values shown in red
              </span>
            )}
            {!activeVersion.isBase && (
              <button
                type="button"
                onClick={handleApplyToBase}
                className="rounded-sm bg-nv-dark px-3 py-1 text-[11px] font-medium text-nv-dark-ink hover:bg-nv-dark-hover transition-colors cursor-pointer"
              >
                Adopt as Base (v1)
              </button>
            )}
          </div>
        </div>

        {appliedNotice && (
          <div className="no-print border-x border-nv-border bg-emerald-50 px-4 py-2 text-xs text-emerald-900 flex items-center justify-between">
            <span>{appliedNotice}</span>
            <button
              type="button"
              onClick={() => setAppliedNotice(null)}
              className="text-emerald-700 hover:underline cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        )}

        <QuotationDocument
          requirement={activeVersion.requirement}
          baseRequirement={
            !activeVersion.isBase ? baseVersion.requirement : undefined
          }
          rateCard={rateCard}
          formula={formula}
          versionBadge={versionBadge}
        />
      </div>
    </div>
  );
}
