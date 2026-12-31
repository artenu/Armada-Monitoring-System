import { Layers } from "lucide-react";
import { Button } from "@/components/ui";
import { SearchInput } from "@/components/forms";
import type { BillingFilterBarProps, BillingInvoiceKind } from "@/types";
import { BILLING_TAB_CONFIGS } from "@/data/billing-data";

const INVOICE_KIND_OPTIONS: { id: BillingInvoiceKind; label: string }[] = [
  { id: "all", label: "Semua Invoice" },
  { id: "combined", label: "Invoice Gabungan" },
  { id: "single", label: "Per Order" },
];

export const BillingFilterBar = ({
  activeTab,
  onTabChange,
  searchQuery,
  onSearchChange,
  tabCounts,
  invoiceKind,
  onInvoiceKindChange,
  combinedCount,
}: BillingFilterBarProps) => (
  <div className="flex flex-col gap-3 bg-white p-3 rounded-2xl border border-slate-200/80 shadow-2xs">
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
        {BILLING_TAB_CONFIGS.map((tab) => (
          <Button
            key={tab.id}
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => onTabChange(tab.id)}
            className={`font-semibold whitespace-nowrap ${
              activeTab === tab.id
                ? tab.activeClass
                : "text-slate-600 hover:bg-slate-100"
            }`}>
            {tab.label} ({tabCounts[tab.id] ?? 0})
          </Button>
        ))}
      </div>

      <div className="min-w-[240px]">
        <SearchInput
          placeholder="Cari customer, kapal, no. invoice..."
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          onClear={() => onSearchChange("")}
        />
      </div>
    </div>

    {/* Jenis invoice: invoice gabungan tampil satu baris per invoice */}
    <div
      role="group"
      aria-label="Jenis invoice"
      className="flex items-center gap-2 border-t border-slate-100 pt-3 overflow-x-auto">
      <span className="flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wide text-slate-400 whitespace-nowrap">
        <Layers className="w-3.5 h-3.5" />
        Jenis
      </span>
      {INVOICE_KIND_OPTIONS.map((option) => {
        const isActive = invoiceKind === option.id;
        return (
          <button
            key={option.id}
            type="button"
            aria-pressed={isActive}
            onClick={() => onInvoiceKindChange(option.id)}
            className={`px-2.5 py-1 rounded-full border text-xs font-semibold whitespace-nowrap transition-colors ${
              isActive
                ? "bg-blue-600 border-blue-600 text-white"
                : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50"
            }`}>
            {option.label}
            {option.id === "combined" && ` (${combinedCount})`}
          </button>
        );
      })}
    </div>
  </div>
);
