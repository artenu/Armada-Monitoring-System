import { useState, useMemo, Fragment } from "react";
import { CheckCircle2, DollarSign, MapPin, Layers } from "lucide-react";
import {
  TableCard,
  Table,
  THead,
  TBody,
  TR,
  TH,
  TD,
  EmptyState,
  Badge,
  SortableTH,
  TablePagination,
  RowNumberTH,
  RowNumberTD,
} from "@/components/ui";
import {
  formatContractAmount,
  formatLocationParts,
  groupContractRates,
} from "@/features/master/utils/master-contract-utils";
import { MasterRowActions } from "@/features/master/components/atoms/MasterRowActions";
import { ContractRateFilterBar } from "@/features/master/components/molecules/contract-table/ContractRateFilterBar";
import { ContractServiceRateCell } from "@/features/master/components/molecules/contract-table/ContractServiceRateCell";
import type {
  ContractRateGroup,
  ContractRateTableProps,
} from "@/types/master/master-data";
import type { CustomerContractRate } from "@/types/finance/financeTypes";
import {
  useTableControls,
  type SortValue,
} from "@/hooks/useTableControls";

const CONTRACT_SORTERS = {
  customer: (cr) => cr.customerName,
  service: (cr) => cr.service,
  location: (cr) => cr.location,
  status: (cr) => cr.status || "Aktif",
} satisfies Record<string, (cr: CustomerContractRate) => SortValue>;

const groupKeyOf = (service: string, location: string) =>
  `${service}__${location}`;

/** Kelompokkan baris di halaman aktif per layanan + lokasi (urutan baris tetap) */
const groupPageRows = (rows: CustomerContractRate[]): ContractRateGroup[] => {
  const groups = new Map<string, ContractRateGroup>();
  rows.forEach((cr) => {
    const service = cr.service || "LAYANAN PBM";
    const location = cr.location || "Muara Berau";
    const key = groupKeyOf(service, location);
    const group = groups.get(key);
    if (group) {
      group.items.push(cr);
    } else {
      groups.set(key, { service, location, items: [cr] });
    }
  });
  return Array.from(groups.values());
};

export const ContractRateTable = ({
  contracts,
  onEdit,
  onDelete,
}: ContractRateTableProps) => {
  const [selectedService, setSelectedService] = useState<string>("ALL");
  const [selectedLocation, setSelectedLocation] = useState<string>("ALL");

  const groupedContracts = useMemo(
    () => groupContractRates(contracts, selectedService, selectedLocation),
    [contracts, selectedService, selectedLocation],
  );
  // Pagination per baris tarif; header grup tetap menampilkan total customer grup itu
  const flatContracts = useMemo(
    () => groupedContracts.flatMap((group) => group.items),
    [groupedContracts],
  );
  const groupTotals = useMemo(
    () =>
      new Map(
        groupedContracts.map((group) => [
          groupKeyOf(group.service, group.location),
          group.items.length,
        ]),
      ),
    [groupedContracts],
  );
  const table = useTableControls(flatContracts, { sorters: CONTRACT_SORTERS });
  const pageGroups = groupPageRows(table.pageRows);
  const rowNumberOf = new Map(
    table.pageRows.map((cr, index) => [cr, table.startIndex + index + 1]),
  );

  return (
    <div className="space-y-4">
      <ContractRateFilterBar
        selectedService={selectedService}
        selectedLocation={selectedLocation}
        onServiceChange={setSelectedService}
        onLocationChange={setSelectedLocation}
      />

      <TableCard
        footer={<TablePagination controls={table} itemLabel="tarif" />}>
        <Table>
          <THead>
            <tr>
              <RowNumberTH />
              <SortableTH sortKey="customer" controls={table}>Customer &amp; ID</SortableTH>
              <SortableTH sortKey="service" controls={table}>Layanan</SortableTH>
              <SortableTH sortKey="location" controls={table}>Lokasi</SortableTH>
              <TH>Tarif Jasa</TH>
              <SortableTH sortKey="status" controls={table}>Status</SortableTH>
              <TH className="text-right">Aksi</TH>
            </tr>
          </THead>
          <TBody>
            {groupedContracts.length === 0 ? (
              <EmptyState
                message="Tidak ada tarif kontrak yang cocok dengan filter kategori."
                icon={DollarSign}
                colSpan={7}
              />
            ) : (
              pageGroups.map((group) => (
                <Fragment key={`${group.service}-${group.location}`}>
                  <tr className="bg-slate-100/90 border-y border-slate-200">
                    <td colSpan={7} className="px-4 py-2">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Layers className="w-3.5 h-3.5 text-slate-600" />
                          <span className="font-bold text-xs text-slate-800 uppercase tracking-wide">
                            {group.service}
                          </span>
                          <span className="text-slate-400">•</span>
                          <div className="flex items-center gap-1 text-[11px] font-semibold text-slate-700 bg-white px-2 py-0.5 rounded border border-slate-200">
                            <MapPin className="w-3 h-3 text-red-500" />
                            <span>{group.location}</span>
                          </div>
                        </div>
                        <span className="text-[11px] text-slate-500 font-medium font-mono">
                          {groupTotals.get(
                            groupKeyOf(group.service, group.location),
                          ) ?? group.items.length}{" "}
                          Customer
                        </span>
                      </div>
                    </td>
                  </tr>

                  {group.items.map((cr) => {
                    const isPbm = Boolean(cr.service?.includes("PBM"));
                    const isRkbm = Boolean(cr.service?.includes("RKBM"));
                    const isCustoms = Boolean(
                      cr.service?.includes("KEPABEANAN") ||
                      cr.service?.includes("COO"),
                    );
                    const isFenderMooring = Boolean(
                      cr.service?.includes("FENDER") ||
                      cr.service?.includes("MOORING"),
                    );
                    const fmtMoney = (val?: number | null) =>
                      formatContractAmount(val, cr.currency);

                    return (
                      <TR key={cr.id || cr.customerId}>
                        <RowNumberTD value={rowNumberOf.get(cr) ?? 0} />
                        <TD>
                          <div className="space-y-1">
                            <span className="font-bold text-slate-900 block">
                              {cr.customerName}
                            </span>
                            <div className="flex flex-wrap items-center gap-1">
                              {cr.contractNo && (
                                <Badge
                                  variant="neutral"
                                  size="sm"
                                  className="font-mono"
                                >
                                  No: {cr.contractNo}
                                </Badge>
                              )}
                              {cr.endCustomer && (
                                <Badge variant="purple" size="sm">
                                  End User: {cr.endCustomer}
                                </Badge>
                              )}
                              <Badge
                                variant="warning"
                                size="sm"
                                className="font-mono"
                              >
                                Basis:{" "}
                                {cr.chargeUnit || cr.contractBasis || "/MT"}
                              </Badge>
                              {cr.currency && (
                                <Badge
                                  variant={
                                    cr.currency === "USD" ? "info" : "success"
                                  }
                                  size="sm"
                                  className="font-mono"
                                >
                                  {cr.currency}
                                </Badge>
                              )}
                            </div>
                            <div className="text-[10px] text-slate-500">
                              Masa Berlaku:{" "}
                              <span className="font-medium text-slate-700">
                                {cr.startDate ? cr.startDate : "Awal"} s/d{" "}
                                {cr.isPermanent
                                  ? "Selamanya"
                                  : cr.endDate || "Selesai"}
                              </span>
                            </div>
                            <span className="text-[10px] font-mono text-slate-400 block">
                              ID: {cr.id || cr.customerId}
                              {cr.notes ? ` • ${cr.notes}` : ""}
                            </span>
                          </div>
                        </TD>

                        <TD>
                          <Badge
                            variant={
                              isPbm
                                ? "success"
                                : isRkbm
                                  ? "warning"
                                  : isCustoms
                                    ? "purple"
                                    : "info"
                            }
                            size="sm"
                          >
                            {cr.service || "LAYANAN PBM"}
                          </Badge>
                        </TD>

                        <TD>
                          <div className="space-y-1">
                            <div className="flex items-center gap-1 text-slate-700 font-medium text-xs">
                              <MapPin className="w-3.5 h-3.5 text-slate-400" />
                              <span>{cr.location || "Muara Berau"}</span>
                            </div>
                            {Boolean(cr.locationRates?.length) && (
                              <div className="flex flex-wrap gap-1">
                                {cr.locationRates?.map((lr) => {
                                  const parts = formatLocationParts(
                                    lr,
                                    { isPbm, isRkbm, isCustoms },
                                    fmtMoney,
                                  );
                                  return (
                                    <Badge
                                      key={lr.id}
                                      variant="warning"
                                      size="sm"
                                      className="font-mono"
                                    >
                                      {lr.location}
                                      {parts.length > 0
                                        ? `: ${parts.join(" • ")}`
                                        : ""}
                                    </Badge>
                                  );
                                })}
                              </div>
                            )}
                          </div>
                        </TD>

                        <TD className="font-mono text-xs">
                          <ContractServiceRateCell
                            rate={cr}
                            isPbm={isPbm}
                            isRkbm={isRkbm}
                            isFenderMooring={isFenderMooring}
                            isCustoms={isCustoms}
                          />
                        </TD>

                        <TD>
                          {cr.status !== "Nonaktif" ? (
                            <Badge variant="success" icon={CheckCircle2}>
                              {cr.status || "Aktif"}
                            </Badge>
                          ) : (
                            <Badge variant="neutral">
                              {cr.status || "Nonaktif"}
                            </Badge>
                          )}
                        </TD>

                        <TD className="text-right">
                          <MasterRowActions
                            onEdit={() => onEdit(cr)}
                            onDelete={() => onDelete(cr.id)}
                            editTitle="Edit Tarif"
                            deleteTitle="Hapus Tarif"
                          />
                        </TD>
                      </TR>
                    );
                  })}
                </Fragment>
              ))
            )}
          </TBody>
        </Table>
      </TableCard>
    </div>
  );
};
