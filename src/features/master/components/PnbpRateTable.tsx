import { Landmark, ShieldCheck, FileText } from "lucide-react";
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
import { formatRupiah } from "@/utils/formatters";
import { PnbpDocLink } from "@/features/master/components/atoms/PnbpDocLink";
import { MasterRowActions } from "@/features/master/components/atoms/MasterRowActions";
import type { PnbpRateTableProps } from "@/types/master/master-data";
import {
  useTableControls,
  type SortValue,
} from "@/hooks/useTableControls";

type PnbpRow = PnbpRateTableProps["rates"][number];

const PNBP_SORTERS = {
  port: (r) => r.portName,
  ekspor: (r) => r.barangEksporPerTon,
  domestik: (r) => r.barangDomestikPerTon,
  pbm: (r) => r.pbmPerTon,
  status: (r) => r.status,
} satisfies Record<string, (r: PnbpRow) => SortValue>;

export const PnbpRateTable = ({
  rates,
  onEdit,
  onDelete,
}: PnbpRateTableProps) => {
  const table = useTableControls(rates, { sorters: PNBP_SORTERS });
  return (
    <div className="space-y-4">
      <div className="p-3.5 bg-blue-50/70 border border-blue-200 rounded-xl flex items-center justify-between gap-3 text-xs text-blue-900 shadow-2xs">
        <div className="flex items-center gap-2">
          <Landmark className="w-4 h-4 text-blue-600 shrink-0" />
          <div>
            <span className="font-bold">
              Tarif Resmi PNBP Berdasarkan Pelabuhan &amp; Wilayah Kerja
            </span>
            <p className="text-[11.5px] text-blue-700 mt-0.5">
              Tarif PNBP resmi pelabuhan/jetty publik (seperti Muara Berau, Muara
              Jawa, Jetty BET, dan Jetty CEP). Lokasi yang belum terdaftar di sini
              otomatis bernilai Rp 0 di Job Sales &amp; Billing.
            </p>
          </div>
        </div>
        <Badge variant="info">{rates.length} Wilayah Pelabuhan</Badge>
      </div>

      <TableCard
        footer={<TablePagination controls={table} itemLabel="pelabuhan" />}>
        <Table>
          <THead>
            <TR>
              <RowNumberTH />
              <SortableTH sortKey="port" controls={table}>Pelabuhan / Wilayah</SortableTH>
              <SortableTH sortKey="ekspor" controls={table} className="text-right">PNBP Jasa Barang Ekspor</SortableTH>
              <SortableTH sortKey="domestik" controls={table} className="text-right">PNBP Jasa Barang Domestik</SortableTH>
              <SortableTH sortKey="pbm" controls={table} className="text-right">PNBP Jasa PBM</SortableTH>
              <TH className="text-right">PNBP Jasa Alat Berat</TH>
              <SortableTH sortKey="status" controls={table} className="text-center">Status</SortableTH>
              <TH className="text-right">Aksi</TH>
            </TR>
          </THead>
          <TBody>
            {rates.length === 0 ? (
              <EmptyState
                message="Belum ada data tarif PNBP pelabuhan. Tambahkan tarif seperti Muara Berau, Muara Jawa, Balikpapan, atau Samarinda."
                icon={Landmark}
                colSpan={8}
              />
            ) : (
              table.pageRows.map((rate, index) => (
                <TR
                  key={rate.id}
                  className="hover:bg-slate-50/80 transition-colors"
                >
                  <RowNumberTD value={table.startIndex + index + 1} />
                  <TD>
                    <div className="flex items-start gap-2.5">
                      <div className="p-2 bg-blue-50 text-blue-600 rounded-lg mt-0.5 shrink-0">
                        <Landmark className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <div className="font-bold text-slate-900 text-xs sm:text-sm flex items-center gap-2">
                          <span>{rate.portName}</span>
                          <Badge
                            variant="neutral"
                            size="sm"
                            className="font-mono font-normal border-transparent"
                          >
                            {rate.id}
                          </Badge>
                        </div>
                        {rate.skRef && (
                          <div className="flex items-center gap-1 text-[11px] text-blue-700 font-medium mt-0.5">
                            <ShieldCheck className="w-3 h-3 text-blue-500 shrink-0" />
                            <span className="truncate">{rate.skRef}</span>
                          </div>
                        )}
                        {rate.notes && (
                          <div className="flex items-center gap-1 text-[11px] text-slate-500 mt-0.5">
                            <FileText className="w-3 h-3 text-slate-400 shrink-0" />
                            <span className="truncate max-w-xs">
                              {rate.notes}
                            </span>
                          </div>
                        )}
                        <PnbpDocLink rate={rate} />
                      </div>
                    </div>
                  </TD>

                  <TD className="text-right">
                    <span className="font-mono font-bold text-slate-900 text-xs">
                      {formatRupiah(rate.barangEksporPerTon)}
                    </span>
                    <span className="text-[10.5px] text-slate-500 block">
                      / MT
                    </span>
                  </TD>

                  <TD className="text-right">
                    <span className="font-mono font-bold text-slate-900 text-xs">
                      {formatRupiah(rate.barangDomestikPerTon)}
                    </span>
                    <span className="text-[10.5px] text-slate-500 block">
                      / MT
                    </span>
                  </TD>

                  <TD className="text-right">
                    {rate.pbmPerTon ? (
                      <>
                        <span className="font-mono font-bold text-slate-800 text-xs">
                          Rp{" "}
                          {rate.pbmPerTon.toLocaleString("id-ID", {
                            minimumFractionDigits: 2,
                            maximumFractionDigits: 2,
                          })}
                        </span>
                        <span className="text-[10.5px] text-slate-500 block">
                          / MT
                        </span>
                        {typeof rate.rkbmPbmPerTon === "number" &&
                          rate.rkbmPbmPerTon !== rate.pbmPerTon && (
                            <span className="text-[10.5px] text-amber-700 font-medium block">
                              RKBM: Rp{" "}
                              {rate.rkbmPbmPerTon.toLocaleString("id-ID", {
                                minimumFractionDigits: 2,
                                maximumFractionDigits: 2,
                              })}{" "}
                              / MT
                            </span>
                          )}
                      </>
                    ) : (
                      <span className="text-slate-400 text-xs">-</span>
                    )}
                  </TD>

                  <TD className="text-right">
                    {rate.alatBeratTiers?.length ? (
                      <>
                        <span className="font-mono font-bold text-slate-800 text-xs">
                          {rate.alatBeratPercent ?? 20}% × harga sewa
                        </span>
                        <span className="text-[10.5px] text-slate-500 block">
                          {rate.alatBeratTiers.length} tier tonase · khusus PBM
                        </span>
                      </>
                    ) : (
                      <span className="text-slate-400 text-xs">-</span>
                    )}
                  </TD>

                  <TD className="text-center">
                    <Badge
                      variant={rate.status === "Aktif" ? "success" : "neutral"}
                    >
                      {rate.status}
                    </Badge>
                  </TD>

                  <TD className="text-right">
                    <MasterRowActions
                      onEdit={() => onEdit(rate)}
                      onDelete={() => onDelete(rate.id)}
                      editTitle="Edit Tarif PNBP"
                      deleteTitle="Hapus Tarif PNBP"
                      editClassName="text-slate-500 hover:text-blue-600 hover:bg-blue-50"
                    />
                  </TD>
                </TR>
              ))
            )}
          </TBody>
        </Table>
      </TableCard>
    </div>
  );
};
