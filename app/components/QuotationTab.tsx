"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  CustomerRequirement,
  FormulaConfig,
  MaterialGroup,
} from "../types/quotation";
import { QuotationDocument } from "./QuotationDocument";

interface QuotationTabProps {
  requirement: CustomerRequirement;
  rateCard: MaterialGroup[];
  formula: FormulaConfig;
  onBackToEdit: () => void;
}

export function QuotationTab({
  requirement,
  rateCard,
  formula,
  onBackToEdit,
}: QuotationTabProps) {
  const [copiedLink, setCopiedLink] = useState(false);

  const handleCopyCustomerLink = async () => {
    if (typeof window === "undefined") return;
    const url = `${window.location.origin}/quote?id=${encodeURIComponent(
      requirement.quotationNo
    )}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      // Ignore if clipboard blocked
    }
  };

  return (
    <div className="space-y-4">
      {/* Action Bar (hidden when printing) */}
      <div className="no-print flex flex-wrap items-center justify-between gap-3 bg-white border border-[#E7E2D8] rounded-xl px-4 py-3 shadow-xs">
        <button
          type="button"
          onClick={onBackToEdit}
          className="text-sm font-medium text-[#4A4742] hover:text-[#18181B] cursor-pointer"
        >
          ← Back to Requirement Card
        </button>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleCopyCustomerLink}
            className="rounded-lg border border-[#D8D1C5] bg-white px-3.5 py-2 text-xs font-medium text-[#18181B] hover:bg-[#FAF8F5] transition-colors cursor-pointer"
          >
            {copiedLink ? "✓ Link Copied" : "Copy Customer Link"}
          </button>
          <Link
            href={`/quote?id=${encodeURIComponent(requirement.quotationNo)}`}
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

      {/* Printable Quotation Sheet */}
      <div className="max-w-5xl mx-auto">
        <QuotationDocument
          requirement={requirement}
          rateCard={rateCard}
          formula={formula}
        />
      </div>
    </div>
  );
}
