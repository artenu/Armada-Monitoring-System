import { useEffect, useId, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Clock, ExternalLink, History, ShieldCheck, X } from "lucide-react";
import { Button, ServiceBadge, StatusBadge } from "@/components/ui";
import { cn } from "@/utils/cn";
import { useAuthStore } from "@/stores/auth-store";
import { useOrderTimeline } from "@/features/dashboard/hooks/useOrderTimeline";
import {
  formatDateTime,
  formatPairLabel,
  getFleetPairs,
  getRouteStops,
  getWorkLocation,
} from "@/features/dashboard/utils/monitoring-utils";
import type { OrderItem } from "@/types";
import { OrderStepper } from "./OrderStepper";
import { OrderTimelineTab } from "./OrderTimelineTab";
import { OrderStatusTab } from "./OrderStatusTab";

/** Role yang boleh membuka halaman detail order (/jobs/:id/edit) dan Tracking Lokasi */
const JOB_DETAIL_ROLES = new Set([
  "admin",
  "direktur",
  "sales",
  "operasional",
  "sales_ops",
]);
const TRACKING_ROLES = JOB_DETAIL_ROLES;

type DetailTab = "timeline" | "status";

interface OrderDetailModalProps {
  order: OrderItem | null;
  now: number;
  onClose: () => void;
}

const headline = (order: OrderItem) => {
  const pairs = getFleetPairs(order);
  if (pairs.length > 0) {
    const first = formatPairLabel(pairs[0]);
    return pairs.length > 1 ? `${first} (+${pairs.length - 1} pasang)` : first;
  }
  return order.vessel || "Armada belum ditentukan";
};

const subline = (order: OrderItem) => {
  const { main } = getRouteStops(order);
  const route =
    main.length > 0
      ? main.map((s) => s.label).join(" → ")
      : getWorkLocation(order);
  const hasPairs = getFleetPairs(order).length > 0;
  return [hasPairs ? order.vessel : undefined, order.customer, route]
    .filter(Boolean)
    .join(" · ");
};

const OrderDetailDialog = ({
  order,
  now,
  onClose,
}: {
  order: OrderItem;
  now: number;
  onClose: () => void;
}) => {
  const titleId = useId();
  const navigate = useNavigate();
  const role = useAuthStore((s) => s.user?.role);
  const [tab, setTab] = useState<DetailTab>("timeline");
  const { entries, isLoading, error } = useOrderTimeline(
    order.id,
    order.updatedAt,
  );

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      }
    };
    document.addEventListener("keydown", handleKey);
    return () => document.removeEventListener("keydown", handleKey);
  }, [onClose]);

  const canOpenJob = Boolean(role && JOB_DETAIL_ROLES.has(role));
  const openOrderPage = () => {
    if (canOpenJob) {
      navigate(`/jobs/${encodeURIComponent(order.id)}/edit`, {
        state: { from: "/dashboard" },
      });
    } else {
      navigate("/billing");
    }
  };

  const tabs: Array<{ key: DetailTab; label: string; icon: typeof History }> =
    [
      { key: "timeline", label: "Timeline", icon: History },
      { key: "status", label: "Status Terakhir", icon: ShieldCheck },
    ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/60 backdrop-blur-xs animate-in fade-in duration-200"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl animate-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="shrink-0 space-y-4 border-b border-slate-100 px-5 pt-4 pb-0">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="font-mono text-xs font-bold text-red-700">
                  {order.id}
                </span>
                <ServiceBadge service={order.service} size="sm" short />
                <StatusBadge status={order.status} size="sm" dot />
              </div>
              <h3
                id={titleId}
                className="mt-1 truncate text-base font-bold text-slate-900 sm:text-lg"
                title={headline(order)}>
                {headline(order)}
              </h3>
              <p className="truncate text-xs text-slate-500" title={subline(order)}>
                {subline(order)}
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup detail order"
              className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer">
              <X className="h-4 w-4" />
            </button>
          </div>

          <OrderStepper order={order} />

          <div role="tablist" className="flex gap-1">
            {tabs.map(({ key, label, icon: Icon }) => {
              const active = tab === key;
              return (
                <button
                  key={key}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setTab(key)}
                  className={cn(
                    "-mb-px flex items-center gap-1.5 border-b-2 px-3 py-2 text-xs font-semibold cursor-pointer",
                    active
                      ? "border-red-600 text-red-700"
                      : "border-transparent text-slate-500 hover:text-slate-800",
                  )}>
                  <Icon className="h-3.5 w-3.5" />
                  {label}
                  {key === "timeline" && entries.length > 0 && (
                    <span
                      className={cn(
                        "rounded-md px-1.5 text-[10.5px]",
                        active
                          ? "bg-red-100 text-red-700"
                          : "bg-slate-100 text-slate-500",
                      )}>
                      {entries.length}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Isi tab */}
        <div className="flex-1 overflow-y-auto px-5 py-4">
          {tab === "timeline" ? (
            <OrderTimelineTab
              order={order}
              entries={entries}
              isLoading={isLoading}
              error={error}
            />
          ) : (
            <OrderStatusTab
              order={order}
              entries={entries}
              now={now}
              canOpenTracking={Boolean(role && TRACKING_ROLES.has(role))}
            />
          )}
        </div>

        {/* Footer */}
        <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-t border-slate-100 bg-slate-50/80 px-5 py-3">
          <span className="flex items-center gap-1.5 text-[11px] text-slate-500">
            <Clock className="h-3.5 w-3.5" />
            Terakhir diperbarui {formatDateTime(order.updatedAt)}
          </span>
          <div className="flex items-center gap-2">
            <Button type="button" variant="outline" size="sm" onClick={onClose}>
              Tutup
            </Button>
            <Button
              type="button"
              size="sm"
              rightIcon={ExternalLink}
              onClick={openOrderPage}>
              {canOpenJob ? "Buka Halaman Order" : "Buka di Billing"}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

/** Modal Detail Order (Timeline & Status Terakhir) saat baris tabel monitoring diklik */
export const OrderDetailModal = ({
  order,
  now,
  onClose,
}: OrderDetailModalProps) =>
  order ? (
    <OrderDetailDialog key={order.id} order={order} now={now} onClose={onClose} />
  ) : null;
