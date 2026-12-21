import { Button } from "@/components/ui";
import { SearchInput } from "@/components/forms";
import type { BillingTab, BillingFilterBarProps } from "@/types";
import { BILLING_TAB_CONFIGS } from "@/data/billing-data";

export const BillingFilterBar = ({
  activeTab,
  onTabChange,
  searchQuery,
  onSearchChange,
  totalCount,
  stats,
}: BillingFilterBarProps) => {
  const countMap: Record<BillingTab, number> = {
    all: totalCount,
    ready_to_bill: stats.readyToBillCount,
    sent: stats.sentCount,
    received: stats.receivedCount,
    paid: stats.paidCount,
    revision: stats.revisionCount,
    pending_payment: 0,
  };

  return (
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 bg-white p-3 rounded-2xl border border-slate-200/80 shadow-2xs">
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
        {BILLING_TAB_CONFIGS.map((tab) => {
          const isActive = activeTab === tab.id;
          const count = countMap[tab.id] ?? 0;

          return (
            <Button
              key={tab.id}
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => onTabChange(tab.id)}
              className={`font-semibold whitespace-nowrap ${
                isActive ? tab.activeClass : "text-slate-600 hover:bg-slate-100"
              }`}>
              {tab.label} ({count})
            </Button>
          );
        })}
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
  );
};
