import { useState, useMemo, Fragment } from "react";
import {
  Pencil,
  Trash2,
  CheckCircle2,
  DollarSign,
  MapPin,
  Layers,
  Filter,
} from "lucide-react";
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
} from "@/components/ui";
import { formatRupiah } from "@/utils/formatters";
import type { CustomerContractRate } from "@/types/finance/financeTypes";
import type { ContractRateTableProps } from "../../../types/master/master-data";

const formatContractAmount = (
  val?: number | null,
  currency?: "IDR" | "USD",
): string => {
  if (val === undefined || val === null || isNaN(val)) {
    return currency === "USD" ? "$ 0" : "Rp 0";
  }
  if (currency === "USD") {
    return `$ ${val.toLocaleString("en-US", {
      minimumFractionDigits: val % 1 === 0 ? 0 : 2,
      maximumFractionDigits: 4,
    })}`;
  }
  return formatRupiah(val);
};

export const ContractRateTable = ({
  contracts,
  onEdit,
  onDelete,
}: ContractRateTableProps) => {
  // State Filter Kategori Layanan & Lokasi
  const [selectedService, setSelectedService] = useState<string>("ALL");
  const [selectedLocation, setSelectedLocation] = useState<string>("ALL");

  // Kelompokkan data per Kategori (Layanan & Lokasi Jetty)
  const groupedContracts = useMemo(() => {
    const filtered = contracts.filter((cr) => {
      const matchService =
        selectedService === "ALL" || cr.service === selectedService;
      const matchLocation =
        selectedLocation === "ALL" ||
        cr.location === selectedLocation ||
        Boolean(
          cr.locationRates?.some(
            (lr) => lr.location.toLowerCase() === selectedLocation.toLowerCase(),
          ),
        );
      return matchService && matchLocation;
    });

    const groups: Record<
      string,
      { service: string; location: string; items: CustomerContractRate[] }
    > = {};

    filtered.forEach((cr) => {
      const srv = cr.service || "LAYANAN PBM";
      const loc = cr.location || "Muara Berau";
      const key = `${srv}__${loc}`;

      if (!groups[key]) {
        groups[key] = {
          service: srv,
          location: loc,
          items: [],
        };
      }
      groups[key].items.push(cr);
    });

    return Object.values(groups);
  }, [contracts, selectedService, selectedLocation]);

  return (
    <div className="space-y-4">
      {/* Bar Filter Kategori Layanan & Lokasi */}
      <div className="p-3 bg-white border border-slate-200 rounded-xl flex flex-wrap items-center justify-between gap-3 shadow-2xs">
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-slate-500" />
          <span className="text-xs font-bold text-slate-800">
            Kategori Kontrak:
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Filter Layanan */}
          <div className="flex items-center gap-1.5">
            <span className="text-[11.5px] text-slate-500">Layanan:</span>
            <select
              value={selectedService}
              onChange={(e) => setSelectedService(e.target.value)}
              className="text-xs font-medium bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-slate-800 focus:outline-none focus:ring-1 focus:ring-red-500">
              <option value="ALL">Semua Layanan (4 Layanan)</option>
              <option value="LAYANAN PBM">LAYANAN PBM</option>
              <option value="LAYANAN RKBM MUAT/BONGKAR/MUAT & BONGKAR">
                LAYANAN RKBM MUAT/BONGKAR
              </option>
              <option value="LAYANAN JASA FENDER & MOORING">
                LAYANAN JASA FENDER & MOORING
              </option>
              <option value="JASA PENGAWASAN KEPABEANAN & COO">
                JASA PENGAWASAN KEPABEANAN & COO
              </option>
            </select>
          </div>

          {/* Filter Lokasi Jetty */}
          <div className="flex items-center gap-1.5">
            <span className="text-[11.5px] text-slate-500">Lokasi:</span>
            <select
              value={selectedLocation}
              onChange={(e) => setSelectedLocation(e.target.value)}
              className="text-xs font-medium bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-slate-800 focus:outline-none focus:ring-1 focus:ring-red-500">
              <option value="ALL">Semua Lokasi</option>
              <option value="Muara Berau">Muara Berau</option>
              <option value="Muara Jawa">Muara Jawa</option>
              <option value="Jetty CEP">Jetty CEP</option>
              <option value="Jetty ADP">Jetty ADP</option>
            </select>
          </div>
        </div>
      </div>

      {/* Tabel Utama Berdasarkan Grup Kategori */}
      <TableCard>
        <Table>
          <THead>
            <tr>
              <TH>Customer & ID</TH>
              <TH>Layanan</TH>
              <TH>Lokasi</TH>
              <TH>Tarif Jasa</TH>
              <TH>Status</TH>
              <TH className="text-right">Aksi</TH>
            </tr>
          </THead>
          <TBody>
            {groupedContracts.length === 0 ? (
              <EmptyState
                message="Tidak ada tarif kontrak yang cocok dengan filter kategori."
                icon={DollarSign}
                colSpan={6}
              />
            ) : (
              groupedContracts.map((group) => (
                <Fragment key={`${group.service}-${group.location}`}>
                  {/* Header Grup Kategori Layanan & Lokasi */}
                  <tr className="bg-slate-100/90 border-y border-slate-200">
                    <td colSpan={6} className="px-4 py-2">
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
                          {group.items.length} Customer
                        </span>
                      </div>
                    </td>
                  </tr>

                  {/* Baris Customer di dalam Kategori Ini */}
                  {group.items.map((cr) => {
                    const isPbm = cr.service?.includes("PBM");
                    const isRkbm = cr.service?.includes("RKBM");
                    const isCustoms =
                      cr.service?.includes("KEPABEANAN") ||
                      cr.service?.includes("COO");
                    const isFenderMooring =
                      cr.service?.includes("FENDER") ||
                      cr.service?.includes("MOORING");
                    const fmtMoney = (val?: number | null) =>
                      formatContractAmount(val, cr.currency);
                    return (
                      <TR key={cr.id || cr.customerId}>
                        <TD>
                          <div className="space-y-1">
                            <span className="font-bold text-slate-900 block">
                              {cr.customerName}
                            </span>
                            {cr.contractNo && (
                              <span className="inline-block px-1.5 py-0.5 rounded text-[10px] font-mono font-bold bg-slate-100 text-slate-800 border border-slate-200">
                                No: {cr.contractNo}
                              </span>
                            )}
                            {cr.endCustomer && (
                              <span className="inline-block px-1.5 py-0.5 rounded text-[10px] font-semibold bg-indigo-50 text-indigo-700 border border-indigo-200 ml-1">
                                End User: {cr.endCustomer}
                              </span>
                            )}
                            <span className="inline-block px-1.5 py-0.5 rounded text-[10px] font-mono font-semibold bg-amber-50 text-amber-800 border border-amber-200 ml-1">
                              Basis:{" "}
                              {cr.chargeUnit || cr.contractBasis || "/MT"}
                            </span>
                            {cr.currency && (
                              <span
                                className={`inline-block px-1.5 py-0.5 rounded text-[10px] font-mono font-bold border ml-1 ${
                                  cr.currency === "USD"
                                    ? "bg-blue-50 text-blue-700 border-blue-200"
                                    : "bg-emerald-50 text-emerald-700 border-emerald-200"
                                }`}>
                                {cr.currency}
                              </span>
                            )}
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
                            size="sm">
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
                                  const parts: string[] = [];
                                  if (isPbm) {
                                    if (lr.pbmRatePerTon !== undefined) {
                                      parts.push(
                                        `${fmtMoney(lr.pbmRatePerTon)}/MT`,
                                      );
                                    }
                                    if (lr.pbmRatePerDoc !== undefined) {
                                      parts.push(
                                        `${fmtMoney(lr.pbmRatePerDoc)}/Doc`,
                                      );
                                    }
                                    if (lr.pbmRateLumpsum !== undefined) {
                                      parts.push(
                                        `${fmtMoney(lr.pbmRateLumpsum)} LS`,
                                      );
                                    }
                                  } else if (isRkbm) {
                                    if (lr.rkbmMuatPerTon !== undefined) {
                                      parts.push(
                                        `M ${fmtMoney(lr.rkbmMuatPerTon)}/MT`,
                                      );
                                    } else if (
                                      lr.rkbmMuatPerDoc !== undefined
                                    ) {
                                      parts.push(
                                        `M ${fmtMoney(lr.rkbmMuatPerDoc)}/Doc`,
                                      );
                                    } else if (
                                      lr.rkbmMuatLumpsum !== undefined
                                    ) {
                                      parts.push(
                                        `M ${fmtMoney(lr.rkbmMuatLumpsum)} LS`,
                                      );
                                    }
                                    if (lr.rkbmBongkarPerTon !== undefined) {
                                      parts.push(
                                        `B ${fmtMoney(lr.rkbmBongkarPerTon)}/MT`,
                                      );
                                    } else if (
                                      lr.rkbmBongkarPerDoc !== undefined
                                    ) {
                                      parts.push(
                                        `B ${fmtMoney(lr.rkbmBongkarPerDoc)}/Doc`,
                                      );
                                    } else if (
                                      lr.rkbmBongkarLumpsum !== undefined
                                    ) {
                                      parts.push(
                                        `B ${fmtMoney(lr.rkbmBongkarLumpsum)} LS`,
                                      );
                                    }
                                  } else if (isCustoms) {
                                    if (lr.kepabeananPerTon !== undefined) {
                                      parts.push(
                                        `PPJK ${fmtMoney(lr.kepabeananPerTon)}/MT`,
                                      );
                                    } else if (lr.kepabeananFee !== undefined) {
                                      parts.push(
                                        `PPJK ${fmtMoney(lr.kepabeananFee)}/Doc`,
                                      );
                                    } else if (
                                      lr.kepabeananLumpsum !== undefined
                                    ) {
                                      parts.push(
                                        `PPJK ${fmtMoney(lr.kepabeananLumpsum)} LS`,
                                      );
                                    }
                                    if (lr.cooPerTon !== undefined) {
                                      parts.push(
                                        `COO ${fmtMoney(lr.cooPerTon)}/MT`,
                                      );
                                    } else if (lr.cooFee !== undefined) {
                                      parts.push(
                                        `COO ${fmtMoney(lr.cooFee)}/Doc`,
                                      );
                                    } else if (lr.cooLumpsum !== undefined) {
                                      parts.push(
                                        `COO ${fmtMoney(lr.cooLumpsum)} LS`,
                                      );
                                    }
                                  }
                                  return (
                                    <span
                                      key={lr.id}
                                      className="text-[10px] px-1.5 py-0.5 rounded bg-amber-50 text-amber-800 border border-amber-200 font-mono">
                                      {lr.location}
                                      {parts.length > 0
                                        ? `: ${parts.join(" • ")}`
                                        : ""}
                                    </span>
                                  );
                                })}
                              </div>
                            )}
                          </div>
                        </TD>
                        <TD className="font-mono text-xs">
                          {isPbm && (
                            <div>
                              {cr.pbmRatePerTon !== undefined &&
                              cr.pbmRatePerTon >= 0 ? (
                                <span className="font-bold text-slate-900">
                                  {fmtMoney(cr.pbmRatePerTon)}{" "}
                                  <span className="text-slate-500 font-sans text-[11px]">
                                    {cr.chargeUnit || "/ MT"}
                                  </span>
                                </span>
                              ) : (
                                <span className="text-amber-600 italic font-sans font-medium">
                                  (Belum diketahui)
                                </span>
                              )}
                            </div>
                          )}

                          {isRkbm && (
                            <div className="space-y-0.5 text-[11px]">
                              <div>
                                Bongkar:{" "}
                                <span className="font-semibold text-slate-900">
                                  {(() => {
                                    const val =
                                      cr.rkbmBongkarChargeUnit === "/MT"
                                        ? cr.rkbmBongkarPerTon
                                        : cr.rkbmBongkarChargeUnit === "/Lumpsum"
                                          ? cr.rkbmBongkarLumpsum
                                          : cr.rkbmBongkarPerDoc ?? cr.rkbmBongkarFee;
                                    return val !== undefined
                                      ? fmtMoney(val)
                                      : "-";
                                  })()}
                                </span>{" "}
                                <span className="text-slate-500 font-sans text-[10px]">
                                  {cr.rkbmBongkarChargeUnit || "/Document"}
                                </span>
                              </div>
                              <div>
                                Muat:{" "}
                                <span className="font-semibold text-slate-900">
                                  {(() => {
                                    const val =
                                      cr.rkbmMuatChargeUnit === "/MT"
                                        ? cr.rkbmMuatPerTon
                                        : cr.rkbmMuatChargeUnit === "/Lumpsum"
                                          ? cr.rkbmMuatLumpsum
                                          : cr.rkbmMuatPerDoc ?? cr.rkbmMuatPublicFee;
                                    return val !== undefined
                                      ? fmtMoney(val)
                                      : "-";
                                  })()}
                                </span>{" "}
                                <span className="text-slate-500 font-sans text-[10px]">
                                  {cr.rkbmMuatChargeUnit || "/Document"}
                                </span>
                              </div>
                            </div>
                          )}

                          {isFenderMooring && (
                            <div className="space-y-0.5 text-[11px]">
                              <div>
                                Fender:{" "}
                                <span className="font-semibold text-slate-900">
                                  {cr.fenderFee
                                    ? formatRupiah(cr.fenderFee)
                                    : "-"}
                                </span>
                              </div>
                              <div>
                                Mooring:{" "}
                                <span className="font-semibold text-slate-900">
                                  {cr.mooringFee
                                    ? formatRupiah(cr.mooringFee)
                                    : "-"}
                                </span>
                              </div>
                            </div>
                          )}

                          {isCustoms && (
                            <div className="space-y-0.5 text-[11px]">
                              <div>
                                Pabean:{" "}
                                <span className="font-semibold text-slate-900">
                                  {cr.kepabeananFee
                                    ? fmtMoney(cr.kepabeananFee)
                                    : "-"}
                                </span>{" "}
                                <span className="text-slate-500 font-sans text-[10px]">
                                  {cr.kepabeananChargeUnit || "/Document"}
                                </span>
                              </div>
                              <div>
                                COO:{" "}
                                <span className="font-semibold text-slate-900">
                                  {cr.cooFee ? fmtMoney(cr.cooFee) : "-"}
                                </span>{" "}
                                <span className="text-slate-500 font-sans text-[10px]">
                                  {cr.cooChargeUnit || "/Document"}
                                </span>
                              </div>
                            </div>
                          )}

                          {!isPbm &&
                            !isRkbm &&
                            !isFenderMooring &&
                            !isCustoms && (
                              <span className="text-slate-400">-</span>
                            )}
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
                        <TD className="text-right space-x-1">
                          <button
                            type="button"
                            onClick={() => onEdit(cr)}
                            className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
                            title="Edit Tarif">
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onDelete(cr.id)}
                            className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                            title="Hapus Tarif">
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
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
