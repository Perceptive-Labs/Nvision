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
import {
  calculateQuotationTotals,
  formatINR,
} from "../utils/quotationCalc";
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
    return (
      <div className="space-y-6 pb-6">
        <section className="bg-white border border-[#E7E2D8] rounded-xl p-4 sm:p-5 shadow-xs">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3.5 mb-4 border-b border-[#F0ECE3]">
            <div>
              <h2 className="text-sm sm:text-base font-semibold text-[#18181B]">
                Quotations ({requirements.length})
              </h2>
              <p className="text-xs text-[#64605A]">
                Click any quotation card to open its sheet and inspect all customer-created versions
              </p>
            </div>
            <button
              type="button"
              onClick={onBackToEdit}
              className="self-start sm:self-auto rounded-lg border border-[#D8D1C5] bg-white px-3 py-1.5 text-xs font-medium text-[#18181B] hover:bg-[#FAF8F5] transition-colors cursor-pointer"
            >
              Manage Requirements
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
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
                <div
                  key={item.id}
                  onClick={() => {
                    if (onOpenQuotationDetail) {
                      onOpenQuotationDetail(item.id);
                    } else {
                      onSelectRequirement(item.id);
                      onViewModeChange("detail");
                    }
                  }}
                  role="button"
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
                  className={`rounded-xl border p-3.5 transition-all cursor-pointer flex flex-col justify-between ${
                    isSelected
                      ? "bg-[#FDF9F0] border-[#9A722A] shadow-xs"
                      : "bg-[#FAF8F5] border-[#E7E2D8] hover:border-[#C9A35B] hover:bg-white"
                  }`}
                >
                  <div>
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="w-10 h-10 rounded-lg overflow-hidden bg-white border border-[#E7E2D8] shrink-0 relative flex items-center justify-center">
                          {item.productImage ? (
                            <Image
                              src={item.productImage}
                              alt={item.productName || "Product"}
                              fill
                              unoptimized
                              className="object-cover"
                            />
                          ) : (
                            <span className="text-[10px] text-[#8C867D]">
                              No img
                            </span>
                          )}
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <span className="text-[11px] font-mono font-semibold text-[#825F21]">
                              {item.quotationNo}
                            </span>
                            {isSelected && (
                              <span className="text-[10px] font-semibold uppercase px-1.5 py-0.5 rounded bg-[#18181B] text-[#E6C78B]">
                                Active
                              </span>
                            )}
                          </div>
                          <div className="text-sm font-semibold text-[#18181B] truncate mt-0.5">
                            {item.customerName || "Untitled Customer"}
                          </div>
                        </div>
                      </div>

                      <span className="text-[11px] text-[#8C867D] shrink-0">
                        {item.date}
                      </span>
                    </div>

                    <div className="text-xs text-[#64605A] truncate mb-2.5">
                      {item.productName || "No product specified"}
                    </div>

                    {/* Versions Summary Pills */}
                    <div className="flex flex-wrap items-center gap-1.5 mb-3">
                      <span className="text-[10px] font-medium px-1.5 py-0.5 rounded bg-white border border-[#E7E2D8] text-[#4A4742]">
                        v1 Base: {formatINR(baseTotal)}
                      </span>
                      {customVers.length > 0 && (
                        <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-[#FDF9F0] border border-[#E6D5B3] text-[#825F21]">
                          +{customVers.length} customer{" "}
                          {customVers.length === 1 ? "version" : "versions"}
                        </span>
                      )}
                      {confirmedVer && confirmedTotal !== null && (
                        <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-emerald-50 border border-emerald-200 text-emerald-800">
                          ✓ {confirmedVer.label.split("—")[0].trim()} (
                          {formatINR(confirmedTotal)})
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-2.5 border-t border-[#E7E2D8]/80 text-[11px]">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleCopyCustomerLink(item.id, true);
                        }}
                        className="font-medium text-[#4A4742] hover:text-[#18181B] cursor-pointer"
                      >
                        {copiedCardId === item.id ? "✓ Copied" : "Copy Link"}
                      </button>
                      <span className="text-[#D8D1C5]">·</span>
                      <Link
                        href={`/quote?id=${encodeURIComponent(item.id)}`}
                        target="_blank"
                        onClick={(e) => e.stopPropagation()}
                        className="font-medium text-[#825F21] hover:underline"
                      >
                        Customer View ↗
                      </Link>
                    </div>

                    <span className="font-semibold text-[#9A722A]">
                      Open →
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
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
    <div className="space-y-4">
      {/* Action Bar (hidden when printing) */}
      <div className="no-print flex flex-wrap items-center justify-between gap-3 bg-white border border-[#E7E2D8] rounded-xl px-4 py-3 shadow-xs">
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => onViewModeChange("list")}
            className="text-sm font-medium text-[#4A4742] hover:text-[#18181B] cursor-pointer"
          >
            ← All Quotations ({requirements.length})
          </button>

          <span className="text-[#D8D1C5]">|</span>

          <button
            type="button"
            onClick={onBackToEdit}
            className="text-xs font-medium text-[#825F21] hover:underline cursor-pointer"
          >
            Edit Requirement
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => handleCopyCustomerLink(requirement.id, false)}
            className="rounded-lg border border-[#D8D1C5] bg-white px-3.5 py-2 text-xs font-medium text-[#18181B] hover:bg-[#FAF8F5] transition-colors cursor-pointer"
          >
            {copiedLink ? "✓ Link Copied" : "Copy Customer Link"}
          </button>
          <Link
            href={`/quote?id=${encodeURIComponent(requirement.id)}`}
            target="_blank"
            className="rounded-lg border border-[#E6D5B3] bg-[#FDF9F0] px-3.5 py-2 text-xs font-semibold text-[#825F21] hover:bg-[#F7EEDB] transition-colors"
          >
            Open Customer View ↗
          </Link>
          <button
            type="button"
            onClick={() => window.print()}
            className="rounded-lg bg-[#9A722A] px-4 py-2 text-xs sm:text-sm font-medium text-white hover:bg-[#825F21] transition-colors cursor-pointer"
          >
            Print / Save PDF
          </button>
        </div>
      </div>

      {/* Customer & Seller Versions Panel (hidden when printing) */}
      <section className="no-print bg-white border border-[#E7E2D8] rounded-xl p-4 shadow-xs space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-semibold text-[#18181B]">
              Quotation Versions ({versions.length})
            </h2>
            <p className="text-xs text-[#64605A]">
              {customVersions.length > 0
                ? `Old base values are shown in red inside the quotation when viewing a customer version.`
                : `No customer versions created yet for ${requirement.quotationNo}. Share the customer link so they can create custom options.`}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
            {!activeVersion.isBase && (
              <button
                type="button"
                onClick={handleApplyToBase}
                className="rounded-lg bg-[#18181B] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#27272A] transition-colors cursor-pointer"
              >
                Apply to Seller Base (v1)
              </button>
            )}
            <span className="text-[11px] font-mono px-2.5 py-1 rounded-md bg-[#FAF8F5] border border-[#E7E2D8] text-[#64605A]">
              Linked to {requirement.quotationNo}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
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
                className={`inline-flex items-center gap-2 rounded-lg border px-3 py-1.5 text-xs transition-colors cursor-pointer ${
                  isSelected
                    ? "bg-[#FDF9F0] border-[#9A722A] text-[#18181B] shadow-xs"
                    : "bg-[#FAF8F5] border-[#E7E2D8] text-[#4A4742] hover:bg-white"
                }`}
              >
                {ver.isBase ? (
                  <span className="text-[10px] font-semibold uppercase px-1.5 py-0.5 rounded bg-[#18181B] text-[#E6C78B]">
                    Base
                  </span>
                ) : (
                  <span className="text-[10px] font-semibold uppercase px-1.5 py-0.5 rounded bg-[#EFEAE0] text-[#4A4742]">
                    Customer
                  </span>
                )}
                <span className="font-semibold">{ver.label}</span>
                <span className="font-mono tabular-nums font-semibold text-[#9A722A]">
                  {formatINR(verTotal)}
                </span>
                {!ver.isBase && verDelta !== 0 && (
                  <span
                    className={`font-mono text-[11px] tabular-nums ${
                      verDelta < 0 ? "text-emerald-700" : "text-[#825F21]"
                    }`}
                  >
                    ({verDelta > 0 ? "+" : ""}
                    {formatINR(verDelta)})
                  </span>
                )}
                {ver.isConfirmed && (
                  <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800">
                    ✓ Customer Confirmed
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {appliedNotice && (
          <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs text-emerald-900 flex items-center justify-between">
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
      </section>

      {/* Printable Quotation Sheet */}
      <div className="max-w-5xl mx-auto">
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
