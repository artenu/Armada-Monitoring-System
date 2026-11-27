import { Pencil, Trash2, Landmark, ShieldCheck, FileText, ExternalLink } from "lucide-react";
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
import { useFileUrl } from "@/lib/file-storage";
import type { PnbpPortRate, PnbpRateTableProps } from "@/types/master/master-data";
import { toast } from "@/stores/toast-store";

const PnbpDocLink = ({ rate }: { rate: PnbpPortRate }) => {
  const hasRealUrl = Boolean(rate.docUrl && rate.docUrl !== "#");
  const resolvedUrl = useFileUrl(hasRealUrl ? rate.docUrl : undefined);

  if (!rate.docName) {
    return null;
  }

  return (
    <div className="mt-1">
      <a
        href={resolvedUrl || "#"}
        target="_blank"
        rel="noreferrer"
        onClick={(e) => {
          if (!resolvedUrl) {
            e.preventDefault();
            toast.info(
              `Dokumen "${rate.docName}" belum memiliki file fisik terunggah. Silakan edit tarif PNBP untuk mengunggah PDF/gambar.`,
            );
          }
        }}
        className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-blue-50 text-blue-700 hover:bg-blue-100 text-[10.5px] font-medium transition-colors border border-blue-200">
        <FileText className="w-3 h-3 text-blue-600 shrink-0" />
        <span className="truncate max-w-[150px]">{rate.docName}</span>
        {resolvedUrl && <ExternalLink className="w-2.5 h-2.5 shrink-0" />}
      </a>
    </div>
  );
};

export const PnbpRateTable = ({
  rates,
  onEdit,
  onDelete,
}: PnbpRateTableProps) => {
  return (
    <div className="space-y-4">
      {/* Banner Informasi Master Tarif PNBP */}
      <div className="p-3.5 bg-blue-50/70 border border-blue-200 rounded-xl flex items-center justify-between gap-3 text-xs text-blue-900 shadow-2xs">
        <div className="flex items-center gap-2">
          <Landmark className="w-4 h-4 text-blue-600 shrink-0" />
          <div>
            <span className="font-bold">
              Tarif Resmi PNBP Berdasarkan Pelabuhan & Wilayah Kerja
            </span>
            <p className="text-[11.5px] text-blue-700 mt-0.5">
              3 Lokasi PNBP resmi: Muara Berau (BUP PTB - PBM), Muara Jawa (CEP &amp; AMP - PBM), dan Jetty CEP (KS).
            </p>
          </div>
        </div>
        <Badge variant="info">
          {rates.length} Wilayah Pelabuhan
        </Badge>
      </div>

      <TableCard>
        <Table>
          <THead>
            <TR>
              <TH>Pelabuhan / Wilayah</TH>
              <TH className="text-right">Jasa Barang Ekspor</TH>
              <TH className="text-right">Jasa Barang Domestik</TH>
              <TH className="text-right">Pengawasan STS</TH>
              <TH className="text-right">Jasa PBM</TH>
              <TH className="text-right">Alat Berat</TH>
              <TH className="text-center">Status</TH>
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
              rates.map((rate) => (
                <TR key={rate.id} className="hover:bg-slate-50/80 transition-colors">
                  {/* Pelabuhan & Acuan Hukum */}
                  <TD>
                    <div className="flex items-start gap-2.5">
                      <div className="p-2 bg-blue-50 text-blue-600 rounded-lg mt-0.5 shrink-0">
                        <Landmark className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <div className="font-bold text-slate-900 text-xs sm:text-sm flex items-center gap-2">
                          <span>{rate.portName}</span>
                          <span className="text-[10px] font-mono px-1.5 py-0.5 bg-slate-100 text-slate-600 rounded font-normal">
                            {rate.id}
                          </span>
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
                            <span className="truncate max-w-xs">{rate.notes}</span>
                          </div>
                        )}
                        <PnbpDocLink rate={rate} />
                      </div>
                    </div>
                  </TD>

                  {/* Barang Ekspor */}
                  <TD className="text-right">
                    <span className="font-mono font-bold text-slate-900 text-xs">
                      {formatRupiah(rate.barangEksporPerTon)}
                    </span>
                    <span className="text-[10.5px] text-slate-500 block">/ MT</span>
                  </TD>

                  {/* Barang Domestik */}
                  <TD className="text-right">
                    <span className="font-mono font-bold text-slate-900 text-xs">
                      {formatRupiah(rate.barangDomestikPerTon)}
                    </span>
                    <span className="text-[10.5px] text-slate-500 block">/ MT</span>
                  </TD>

                  {/* Pengawasan STS */}
                  <TD className="text-right">
                    <span className="font-mono font-bold text-blue-700 text-xs">
                      Rp {rate.pengawasanPerTon.toLocaleString("id-ID", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </span>
                    <span className="text-[10.5px] text-slate-500 block">/ MT</span>
                  </TD>

                  {/* Jasa PBM */}
                  <TD className="text-right">
                    {rate.pbmPerTon ? (
                      <>
                        <span className="font-mono font-bold text-slate-800 text-xs">
                          Rp {rate.pbmPerTon.toLocaleString("id-ID", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        </span>
                        <span className="text-[10.5px] text-slate-500 block">/ MT</span>
                      </>
                    ) : (
                      <span className="text-slate-400 text-xs">-</span>
                    )}
                  </TD>

                  {/* Alat Berat */}
                  <TD className="text-right">
                    {rate.alatBeratLumpsum ? (
                      <>
                        <span className="font-mono font-bold text-slate-800 text-xs">
                          {formatRupiah(rate.alatBeratLumpsum)}
                        </span>
                        <span className="text-[10.5px] text-slate-500 block">Flat</span>
                      </>
                    ) : (
                      <span className="text-slate-400 text-xs">-</span>
                    )}
                  </TD>

                  {/* Status */}
                  <TD className="text-center">
                    <Badge variant={rate.status === "Aktif" ? "success" : "neutral"}>
                      {rate.status}
                    </Badge>
                  </TD>

                  {/* Aksi */}
                  <TD className="text-right">
                    <div className="flex items-center justify-end gap-1">
                      <button
                        type="button"
                        onClick={() => onEdit(rate)}
                        title="Edit Tarif PNBP"
                        className="p-1.5 text-slate-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors cursor-pointer">
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDelete(rate.id)}
                        title="Hapus Tarif PNBP"
                        className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors cursor-pointer">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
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
