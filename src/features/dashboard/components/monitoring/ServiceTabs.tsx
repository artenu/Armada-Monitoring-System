import { MONITORING_SERVICE_TABS } from "@/features/dashboard/utils/order-stage";
import type { MonitoringTableState } from "@/features/dashboard/hooks/useMonitoringTable";
import { UnderlineTab } from "../atoms/UnderlineTab";

/** Tab layanan di atas tabel monitoring, dengan jumlah order per layanan */
export const ServiceTabs = ({ state }: { state: MonitoringTableState }) => (
  <div
    role="tablist"
    aria-label="Layanan"
    className="flex gap-1 border-b border-slate-200">
    {MONITORING_SERVICE_TABS.map((tab) => (
      <UnderlineTab
        key={tab.key}
        active={state.serviceTab === tab.key}
        count={state.serviceCounts[tab.key]}
        onClick={() => state.setServiceTab(tab.key)}>
        {tab.label}
      </UnderlineTab>
    ))}
  </div>
);
