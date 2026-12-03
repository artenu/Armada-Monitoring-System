import { useState, useMemo } from "react";
import {
  MapPin,
  Clock,
  ArrowRight,
  Ship,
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
import { TrackingHeaderAndFilters } from "@/features/operational/components/molecules/location-tracking/TrackingHeaderAndFilters";
import { useAuthStore } from "@/stores/auth-store";
import type { LocationHistoryEntry, OrderItem } from "@/types";
import { UpdateLocationModal } from "./UpdateLocationModal";
import type {
  RkbmLocationTrackingCardProps,
  RkbmPhaseFilter,
} from "@/types/Operational/operationalTypes";
import {
  extractUniqueTrackingLocations,
  filterRkbmTrackingOrders,
  getBaseRkbmTrackingOrders,
  getLocationDeadlineInfo,
  getLocationHistoryEntries,
  getPairPositionHistories,
  isTrackingOrderFinished,
} from "../utils/location-tracking-utils";

const LocationTrailBadges = ({
  orderId,
  prefixKey,
  entries,
}: {
  orderId: string;
  prefixKey: string;
  entries: LocationHistoryEntry[];
}) => {
  if (entries.length === 0) {
    return (
      <span className="text-slate-400 italic text-xs">
        Belum ada perpindahan tercatat
      </span>
    );
  }
  return (
    <div className="flex flex-wrap items-center gap-1.5 max-w-xl">
      {entries.map((entry, idx) => (
        <div
          key={`${orderId}-${prefixKey}-${entry.position}-${idx}`}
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
                ? `KET: ${entry.notes}${
                    entry.updatedBy ? ` (${entry.updatedBy})` : ""
                  }`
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
  );
};

const ALLOWED_POSITION_ROLES = new Set([
  "operasional",
  "sales_ops",
  "admin",
  "direktur",
]);

export const RkbmLocationTrackingCard = ({
  orders,
  title = "Live Tracking Lokasi Pekerjaan RKBM",
  showSearch = false,
  maxRows,
  onRefresh,
  isLive = true,
  lastSyncedAt,
}: RkbmLocationTrackingCardProps) => {
  const user = useAuthStore((state) => state.user);
  const canUpdatePosition = Boolean(
    user && ALLOWED_POSITION_ROLES.has(user.role),
  );
  const [selectedOrderForLocation, setSelectedOrderForLocation] =
    useState<OrderItem | null>(null);
  const [query, setQuery] = useState("");
  const [phaseFilter, setPhaseFilter] = useState<RkbmPhaseFilter>("all");
  const [locationFilter, setLocationFilter] = useState<string>("ALL");

  const baseOrders = useMemo(
    () => getBaseRkbmTrackingOrders(orders),
    [orders],
  );

  const availableLocations = useMemo(
    () => extractUniqueTrackingLocations(baseOrders),
    [baseOrders],
  );

  const inProgressCount = useMemo(
    () => baseOrders.filter((o) => !isTrackingOrderFinished(o)).length,
    [baseOrders],
  );
  const completedCount = baseOrders.length - inProgressCount;

  const rkbmOrders = useMemo(
    () =>
      filterRkbmTrackingOrders(
        baseOrders,
        phaseFilter,
        locationFilter,
        query,
        maxRows,
      ),
    [baseOrders, phaseFilter, locationFilter, query, maxRows],
  );

  return (
    <div className="space-y-3">
      <TrackingHeaderAndFilters
        title={title}
        isLive={isLive}
        lastSyncedAt={lastSyncedAt}
        onRefresh={onRefresh}
        showSearch={showSearch}
        query={query}
        onQueryChange={setQuery}
        phaseFilter={phaseFilter}
        onPhaseFilterChange={setPhaseFilter}
        locationFilter={locationFilter}
        onLocationFilterChange={setLocationFilter}
        totalCount={baseOrders.length}
        inProgressCount={inProgressCount}
        completedCount={completedCount}
        availableLocations={availableLocations}
      />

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
              {canUpdatePosition && <TH className="text-center">Aksi</TH>}
            </tr>
          </THead>
          <TBody>
            {rkbmOrders.length === 0 ? (
              <EmptyState
                message="Belum ada log tracking lokasi untuk filter yang dipilih."
                icon={MapPin}
                colSpan={canUpdatePosition ? 7 : 6}
              />
            ) : (
              rkbmOrders.map((order) => {
                const pairGroups = getPairPositionHistories(order);
                const entries = getLocationHistoryEntries(order);
                const latest = entries[entries.length - 1];
                const finished = isTrackingOrderFinished(order);
                const deadline = getLocationDeadlineInfo(order.etaPod, finished);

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
                        {!deadline ? (
                          <span className="text-[11px] text-slate-400 italic flex items-center gap-1">
                            <Calendar className="w-3 h-3 shrink-0" />
                            ETA POD belum diisi
                          </span>
                        ) : (
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="text-[11px] font-mono text-slate-600 flex items-center gap-1">
                              <Calendar className="w-3 h-3 text-slate-400 shrink-0" />
                              {deadline.formattedDate}
                            </span>
                            {deadline.badgeText && (
                              <Badge
                                variant={deadline.badgeVariant || "neutral"}>
                                {deadline.badgeText}
                              </Badge>
                            )}
                          </div>
                        )}
                      </div>
                    </TD>

                    <TD>
                      {pairGroups.length > 0 ? (
                        <div className="space-y-2">
                          {pairGroups.map((group) => (
                            <div
                              key={`${order.id}-latest-${group.index}`}
                              className="text-[11px]">
                              <span className="font-semibold text-slate-700 block mb-0.5">
                                {group.label}
                              </span>
                              {group.latest ? (
                                <div className="flex flex-wrap items-center gap-1.5">
                                  <Badge variant="info" icon={MapPin} size="sm">
                                    {group.latest.position}
                                  </Badge>
                                  <span className="text-[10px] font-mono text-slate-400 flex items-center gap-1">
                                    <Clock className="w-2.5 h-2.5" />
                                    {group.latest.timestamp.replace("T", " ")}
                                  </span>
                                </div>
                              ) : (
                                <span className="text-slate-400 italic">
                                  Menunggu input lokasi
                                </span>
                              )}
                            </div>
                          ))}
                        </div>
                      ) : latest ? (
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
                      {pairGroups.length > 0 ? (
                        <div className="space-y-2">
                          {pairGroups.map((group) => (
                            <div
                              key={`${order.id}-log-${group.index}`}
                              className="space-y-1">
                              <span className="text-[10.5px] font-bold text-slate-600 block">
                                {group.label}
                              </span>
                              <LocationTrailBadges
                                orderId={order.id}
                                prefixKey={`pair-${group.index}`}
                                entries={group.entries}
                              />
                            </div>
                          ))}
                        </div>
                      ) : (
                        <LocationTrailBadges
                          orderId={order.id}
                          prefixKey="order"
                          entries={entries}
                        />
                      )}
                    </TD>

                    <TD>
                      <Badge variant={finished ? "success" : "info"} dot>
                        {order.status}
                      </Badge>
                    </TD>

                    {canUpdatePosition && (
                      <TD className="text-center">
                        {!finished ? (
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            leftIcon={MapPin}
                            onClick={() => setSelectedOrderForLocation(order)}>
                            Update Lokasi
                          </Button>
                        ) : (
                          <span className="text-[11px] text-slate-400 italic">
                            Selesai
                          </span>
                        )}
                      </TD>
                    )}
                  </TR>
                );
              })
            )}
          </TBody>
        </Table>
      </TableCard>

      <UpdateLocationModal
        isOpen={Boolean(selectedOrderForLocation)}
        order={selectedOrderForLocation}
        onClose={() => setSelectedOrderForLocation(null)}
        onUpdated={onRefresh}
      />
    </div>
  );
};
