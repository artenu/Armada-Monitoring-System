import { MapPin } from "lucide-react";
import {
  TableCard,
  Table,
  THead,
  TBody,
  TH,
  RowNumberTH,
  EmptyState,
  SortableTH,
  TablePagination,
} from "@/components/ui";
import { TrackingHeaderAndFilters } from "@/features/location-tracking/components/molecules/TrackingHeaderAndFilters";
import { TrackingOrderRow } from "@/features/location-tracking/components/molecules/TrackingOrderRow";
import { useRkbmLocationTracking } from "@/features/location-tracking/hooks/useRkbmLocationTracking";
import type { RkbmLocationTrackingCardProps } from "@/types/Operational/operationalTypes";
import type { OrderItem } from "@/types";
import {
  dateSortValue,
  useTableControls,
  type SortValue,
} from "@/hooks/useTableControls";
import {
  getLatestTrackingTime,
  isTrackingOrderFinished,
} from "@/features/location-tracking/utils/location-tracking-utils";
import { UpdateLocationModal } from "./UpdateLocationModal";

const TRACKING_SORTERS = {
  order: (o) => o.id,
  customer: (o) => o.customer,
  position: (o) => dateSortValue(getLatestTrackingTime(o)),
  status: (o) => (isTrackingOrderFinished(o) ? 1 : 0),
} satisfies Record<string, (o: OrderItem) => SortValue>;

export const RkbmLocationTrackingCard = ({
  orders,
  title = "Live Tracking Lokasi Pekerjaan RKBM",
  showSearch = false,
  maxRows,
  onRefresh,
  isLive = true,
  lastSyncedAt,
}: RkbmLocationTrackingCardProps) => {
  const {
    canUpdatePosition,
    selectedOrderForLocation,
    setSelectedOrderForLocation,
    query,
    setQuery,
    phaseFilter,
    setPhaseFilter,
    locationFilter,
    setLocationFilter,
    totalCount,
    inProgressCount,
    completedCount,
    availableLocations,
    rkbmOrders,
  } = useRkbmLocationTracking(orders, maxRows);
  const table = useTableControls(rkbmOrders, {
    sorters: TRACKING_SORTERS,
    // Widget dashboard (maxRows) sudah dibatasi; tampilkan semua barisnya
    pageSize: maxRows ?? 10,
  });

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
        totalCount={totalCount}
        inProgressCount={inProgressCount}
        completedCount={completedCount}
        availableLocations={availableLocations}
      />

      <TableCard
        footer={
          maxRows ? undefined : (
            <TablePagination controls={table} itemLabel="order" />
          )
        }>
        <Table>
          <THead>
            <tr>
              <RowNumberTH />
              <SortableTH sortKey="order" controls={table}>Order &amp; Vessel</SortableTH>
              <SortableTH sortKey="customer" controls={table}>Customer &amp; Tipe</SortableTH>
              <TH>Tujuan &amp; Deadline</TH>
              <TH>Tug Boat / Tongkang</TH>
              <SortableTH sortKey="position" controls={table}>Posisi Terakhir</SortableTH>
              <TH>Log Perpindahan Lokasi</TH>
              <SortableTH sortKey="status" controls={table}>
                {canUpdatePosition ? "Status & Aksi" : "Status"}
              </SortableTH>
            </tr>
          </THead>
          <TBody>
            {rkbmOrders.length === 0 ? (
              <EmptyState
                message="Belum ada log tracking lokasi untuk filter yang dipilih."
                icon={MapPin}
                colSpan={8}
              />
            ) : (
              table.pageRows.map((order, index) => (
                <TrackingOrderRow
                  key={order.id}
                  rowNumber={table.startIndex + index + 1}
                  order={order}
                  canUpdatePosition={canUpdatePosition}
                  onSelectOrder={setSelectedOrderForLocation}
                />
              ))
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
