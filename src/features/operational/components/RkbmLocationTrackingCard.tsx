import { useState, useMemo } from "react";
import {
  MapPin,
  Clock,
  Search,
  ArrowRight,
  Ship,
  RefreshCw,
  Radio,
  Navigation,
  Calendar,
} from "lucide-react";
import {
  Badge,
  Button,
  TableCard,
  Table,
  THead,
  TBody,
  TR,
  TH,
  TD,
  EmptyState,
} from "@/components/ui";
import { Select } from "@/components/forms";
import { isRkbmService } from "@/data/service-constants";
import type { OrderItem, LocationHistoryEntry } from "@/types";

export interface RkbmLocationTrackingCardProps {
  orders: OrderItem[];
  title?: string;
  showSearch?: boolean;
  maxRows?: number;
  onRefresh?: () => void;
  isLive?: boolean;
  lastSyncedAt?: string;
}

const getEntries = (order: OrderItem): LocationHistoryEntry[] => {
  if (order.positionHistory && order.positionHistory.length > 0) {
    return order.positionHistory;
  }
  if (order.position) {
    return [
      {
        position: order.position,
        timestamp: order.positionUpdatedAt || order.startDate || "-",
        notes: order.operationalNotes,
      },
    ];
  }
  return [];
};

const isOrderFinished = (order: OrderItem): boolean =>
  Boolean(order.vesselCompleteDate) ||
  [
    "Selesai Muat",
    "Siap Ditagihkan",
    "Menunggu Pembayaran",
    "Terkirim",
    "Diterima",
    "Lunas",
  ].includes(order.status);

interface DeadlineInfo {
  formattedDate: string;
  badgeText?: string;
  badgeVariant?: "danger" | "warning" | "neutral";
}

const getDeadlineInfo = (
  etaPod: string | undefined,
  finished: boolean,
): DeadlineInfo | null => {
  if (!etaPod) {
    return null;
  }
  const parsed = new Date(`${etaPod}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) {
    return { formattedDate: etaPod };
  }

  const formattedDate = parsed.toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

  if (finished) {
    return { formattedDate };
  }

  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const diffDays = Math.round(
    (parsed.getTime() - today.getTime()) / (1000 * 60 * 60 * 24),
  );

  if (diffDays < 0) {
    return {
      formattedDate,
      badgeText: `Lewat ${Math.abs(diffDays)} hari`,
      badgeVariant: "danger",
    };
  }
  if (diffDays === 0) {
    return {
      formattedDate,
      badgeText: "Hari ini",
      badgeVariant: "warning",
    };
  }
  if (diffDays <= 3) {
    return {
      formattedDate,
      badgeText: `H-${diffDays}`,
      badgeVariant: "warning",
    };
  }
  return {
    formattedDate,
    badgeText: `H-${diffDays}`,
    badgeVariant: "neutral",
  };
};

export const RkbmLocationTrackingCard = ({
  orders,
  title = "Live Tracking Lokasi Pekerjaan RKBM",
  showSearch = false,
  maxRows,
  onRefresh,
  isLive = true,
  lastSyncedAt,
}: RkbmLocationTrackingCardProps) => {
  const [query, setQuery] = useState("");
  const [phaseFilter, setPhaseFilter] = useState<
    "all" | "in_progress" | "completed"
  >("all");
  const [locationFilter, setLocationFilter] = useState<string>("ALL");

  const baseOrders = useMemo(
    () =>
      orders.filter(
        (o) => isRkbmService(o.service) && o.status !== "Draft Sales",
      ),
    [orders],
  );

  // Daftar lokasi unik dari riwayat & posisi aktif untuk dropdown filter lokasi
  const availableLocations = useMemo(() => {
    const locs = new Set<string>();
    baseOrders.forEach((o) => {
      if (o.position) {
        locs.add(o.position);
      }
      o.positionHistory?.forEach((h) => {
        if (h.position) {
          locs.add(h.position);
        }
      });
    });
    return Array.from(locs);
  }, [baseOrders]);

  const rkbmOrders = useMemo(() => {
    const byPhase =
      phaseFilter === "all"
        ? baseOrders
        : phaseFilter === "in_progress"
          ? baseOrders.filter((o) => !isOrderFinished(o))
          : baseOrders.filter((o) => isOrderFinished(o));

    const byLocation =
      locationFilter === "ALL"
        ? byPhase
        : byPhase.filter((o) => {
            const entries = getEntries(o);
            return (
              o.position === locationFilter ||
              entries.some((e) => e.position === locationFilter)
            );
          });

    const filtered = query.trim()
      ? byLocation.filter((o) => {
          const q = query.toLowerCase();
          const historyText = getEntries(o)
            .map((h) => `${h.position} ${h.notes || ""}`)
            .join(" ")
            .toLowerCase();
          return (
            o.id.toLowerCase().includes(q) ||
            o.customer.toLowerCase().includes(q) ||
            (o.vessel || "").toLowerCase().includes(q) ||
            (o.pod || "").toLowerCase().includes(q) ||
            (o.etaPod || "").toLowerCase().includes(q) ||
            historyText.includes(q)
          );
        })
      : byLocation;

    return maxRows ? filtered.slice(0, maxRows) : filtered;
  }, [baseOrders, phaseFilter, locationFilter, query, maxRows]);

  return (
    <div className="space-y-3">
      {/* Header Ringkas */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-sm sm:text-base font-bold text-slate-900 flex items-center gap-2">
              <MapPin className="w-4 h-4 text-red-600" />
              <span>{title}</span>
            </h2>
            {isLive && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-[10px] font-bold text-emerald-700">
                <Radio className="w-2.5 h-2.5 animate-pulse" />
                LIVE
              </span>
            )}
          </div>
          <p className="text-xs text-slate-500">
            Pantau pergerakan posisi armada RKBM secara langsung baik saat masih
            berjalan maupun setelah selesai.
            {lastSyncedAt && (
              <span className="ml-1.5 font-mono text-[10.5px] text-slate-400">
                (Update: {lastSyncedAt})
              </span>
            )}
          </p>
        </div>

        {onRefresh && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            leftIcon={RefreshCw}
            onClick={onRefresh}>
            Refresh
          </Button>
        )}
      </div>

      {/* Bar Filter & Search dengan Komponen Select Terpadu */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 bg-white p-3 rounded-2xl border border-slate-200 shadow-2xs">
        <div className="flex flex-wrap sm:flex-nowrap items-center gap-2.5 flex-1">
          <div className="w-full sm:w-52">
            <Select
              value={phaseFilter}
              onValueChange={(val) =>
                setPhaseFilter(val as "all" | "in_progress" | "completed")
              }
              options={[
                { label: `Semua Status (${baseOrders.length})`, value: "all" },
                {
                  label: `Sedang Berjalan (${baseOrders.filter((o) => !isOrderFinished(o)).length})`,
                  value: "in_progress",
                },
                {
                  label: `Selesai Ops (${baseOrders.filter((o) => isOrderFinished(o)).length})`,
                  value: "completed",
                },
              ]}
            />
          </div>

          <div className="w-full sm:w-52">
            <Select
              value={locationFilter}
              onValueChange={setLocationFilter}
              startIcon={MapPin}
              options={[
                { label: "Semua Lokasi", value: "ALL" },
                ...availableLocations.map((loc) => ({
                  label: loc,
                  value: loc,
                })),
              ]}
            />
          </div>
        </div>

        {showSearch && (
          <div className="relative w-full sm:w-72">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Cari order, vessel, customer, tujuan, lokasi..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="w-full pl-8 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-red-600 focus:bg-white transition-all"
            />
          </div>
        )}
      </div>

      <TableCard>
        <Table>
          <THead>
            <tr>
              <TH>Order &amp; Vessel</TH>
              <TH>Customer &amp; Tipe</TH>
              <TH>Tujuan &amp; Deadline</TH>
              <TH>Posisi Terakhir</TH>
              <TH>Log Perpindahan Lokasi</TH>
              <TH>Status</TH>
            </tr>
          </THead>
          <TBody>
            {rkbmOrders.length === 0 ? (
              <EmptyState
                message="Belum ada log tracking lokasi untuk filter yang dipilih."
                icon={MapPin}
                colSpan={6}
              />
            ) : (
              rkbmOrders.map((order) => {
                const entries = getEntries(order);
                const latest = entries[entries.length - 1];
                const finished = isOrderFinished(order);
                return (
                  <TR key={order.id}>
                    <TD>
                      <span className="font-mono font-bold text-slate-900 block">
                        {order.id}
                      </span>
                      <span className="text-[11px] text-slate-500 flex items-center gap-1 mt-0.5">
                        <Ship className="w-3 h-3 text-slate-400" />
                        {order.vessel || order.bargeNomination || "-"}
                      </span>
                    </TD>
                    <TD>
                      <span className="font-semibold text-slate-800 block">
                        {order.customer}
                      </span>
                      <span className="text-[10.5px] font-mono text-amber-700">
                        RKBM {order.rkbmType || "Muat / Bongkar"}
                      </span>
                    </TD>
                    <TD>
                      <div className="space-y-1">
                        <div className="flex items-start gap-1.5 text-xs font-semibold text-slate-800">
                          <Navigation className="w-3.5 h-3.5 text-red-600 shrink-0 mt-0.5" />
                          <span>{order.pod || "-"}</span>
                        </div>
                        {(() => {
                          const deadline = getDeadlineInfo(
                            order.etaPod,
                            finished,
                          );
                          if (!deadline) {
                            return (
                              <span className="text-[11px] text-slate-400 italic flex items-center gap-1">
                                <Calendar className="w-3 h-3 shrink-0" />
                                ETA POD belum diisi
                              </span>
                            );
                          }
                          return (
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span className="text-[11px] font-mono text-slate-600 flex items-center gap-1">
                                <Calendar className="w-3 h-3 text-slate-400 shrink-0" />
                                {deadline.formattedDate}
                              </span>
                              {deadline.badgeText && (
                                <Badge variant={deadline.badgeVariant || "neutral"}>
                                  {deadline.badgeText}
                                </Badge>
                              )}
                            </div>
                          );
                        })()}
                      </div>
                    </TD>
                    <TD>
                      {latest ? (
                        <div>
                          <Badge variant="info" icon={MapPin}>
                            {latest.position}
                          </Badge>
                          <span className="text-[10px] font-mono text-slate-400 flex items-center gap-1 mt-1">
                            <Clock className="w-2.5 h-2.5" />
                            {latest.timestamp.replace("T", " ")}
                          </span>
                        </div>
                      ) : (
                        <span className="text-slate-400 italic text-xs">
                          Menunggu input lokasi
                        </span>
                      )}
                    </TD>
                    <TD>
                      {entries.length === 0 ? (
                        <span className="text-slate-400 italic text-xs">
                          Belum ada perpindahan tercatat
                        </span>
                      ) : (
                        <div className="flex flex-wrap items-center gap-1.5 max-w-xl">
                          {entries.map((entry, idx) => (
                            <div
                              key={`${order.id}-${entry.position}-${idx}`}
                              className="inline-flex items-center gap-1.5">
                              {idx > 0 && (
                                <ArrowRight className="w-3 h-3 text-slate-400 shrink-0" />
                              )}
                              <div
                                className={`px-2 py-1 rounded-lg border text-[11px] ${
                                  idx === entries.length - 1
                                    ? "bg-blue-50 border-blue-300 text-blue-900 font-semibold"
                                    : "bg-slate-50 border-slate-200 text-slate-700"
                                }`}
                                title={
                                  entry.notes
                                    ? `KET: ${entry.notes}${entry.updatedBy ? ` (${entry.updatedBy})` : ""}`
                                    : entry.updatedBy
                                }>
                                <span>{entry.position}</span>
                                <span className="ml-1 text-[9.5px] font-mono text-slate-500">
                                  {entry.timestamp.replace("T", " ")}
                                </span>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </TD>
                    <TD>
                      <Badge variant={finished ? "success" : "info"} dot>
                        {order.status}
                      </Badge>
                    </TD>
                  </TR>
                );
              })
            )}
          </TBody>
        </Table>
      </TableCard>
    </div>
  );
};
