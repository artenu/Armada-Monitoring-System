import { useEffect, useId, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Clock, ExternalLink, FolderOpen, History, ShieldCheck, X } from "lucide-react";
import { Button, ServiceBadge, StatusBadge } from "@/components/ui";
import { useAuthStore } from "@/types/stores/auth-store";
import { useOrderTimeline } from "@/features/dashboard/hooks/useOrderTimeline";
import { formatDateTime } from "@/features/dashboard/utils/date-format";
import {
  getOrderHeadline,
  getOrderSubline,
} from "@/features/dashboard/utils/order-display";
import { OrderDocumentsList } from "@/features/operational/components/OrderDocumentsList";
import { countOrderDocuments } from "@/features/operational/utils/order-documents";
import { RevisionNotice } from "@/components/shared/RevisionNotice";
import type { OrderItem } from "@/types";
import { UnderlineTab } from "../atoms/UnderlineTab";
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

type DetailTab = "timeline" | "status" | "documents";

interface OrderDetailModalProps {
  order: OrderItem | null;
  now: number;
  onClose: () => void;
}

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

  const headline = getOrderHeadline(order);
  const subline = getOrderSubline(order);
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

  const tabCounts: Partial<Record<DetailTab, number>> = {
    timeline: entries.length,
    documents: countOrderDocuments(order).uploaded,
  };
  const tabs: Array<{ key: DetailTab; label: string; icon: typeof History }> = [
    { key: "timeline", label: "Timeline", icon: History },
    { key: "status", label: "Status Terakhir", icon: ShieldCheck },
    { key: "documents", label: "Dokumen", icon: FolderOpen },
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
                title={headline}>
                {headline}
              </h3>
              <p className="truncate text-xs text-slate-500" title={subline}>
                {subline}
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
          <RevisionNotice order={order} />

          <div role="tablist" className="flex gap-1">
            {tabs.map(({ key, label, icon }) => (
              <UnderlineTab
                key={key}
                size="sm"
                icon={icon}
                active={tab === key}
                count={tabCounts[key] || undefined}
                onClick={() => setTab(key)}>
                {label}
              </UnderlineTab>
            ))}
          </div>
        </div>

        {/* Isi tab */}
        <div className="flex-1 overflow-y-auto px-5 py-4">
          {tab === "documents" && <OrderDocumentsList order={order} />}
          {tab === "timeline" && (
            <OrderTimelineTab
              order={order}
              entries={entries}
              isLoading={isLoading}
              error={error}
            />
          )}
          {tab === "status" && (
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

/** Modal Detail Order (Timeline, Status Terakhir & Dokumen) saat baris tabel monitoring diklik */
export const OrderDetailModal = ({
  order,
  now,
  onClose,
}: OrderDetailModalProps) =>
  order ? (
    <OrderDetailDialog
      key={order.id}
      order={order}
      now={now}
      onClose={onClose}
    />
  ) : null;
