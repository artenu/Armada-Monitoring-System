import { MapPin } from "lucide-react";
import {
  TableCard,
  Table,
  THead,
  TBody,
  TH,
  EmptyState,
} from "@/components/ui";
import { TrackingHeaderAndFilters } from "@/features/operational/components/molecules/location-tracking/TrackingHeaderAndFilters";
import { TrackingOrderRow } from "@/features/operational/components/molecules/location-tracking/TrackingOrderRow";
import { useRkbmLocationTracking } from "@/features/operational/hooks/useRkbmLocationTracking";
import type { RkbmLocationTrackingCardProps } from "@/types/Operational/operationalTypes";
import { UpdateLocationModal } from "./UpdateLocationModal";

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
              rkbmOrders.map((order) => (
                <TrackingOrderRow
                  key={order.id}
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
