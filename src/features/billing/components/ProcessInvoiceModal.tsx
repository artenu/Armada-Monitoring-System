import { Receipt, Upload, ExternalLink, Clock, Calendar } from "lucide-react";
import { Modal, Button } from "@/components/ui";
import { Input, Checkbox } from "@/components/forms";
import { formatRupiah } from "@/utils/formatters";
import type { ProcessInvoiceModalProps } from "@/types";
import { useProcessInvoiceModal } from "../hooks/useProcessInvoiceModal";
import { useFileUrl } from "@/lib/file-storage";

export const ProcessInvoiceModal = (props: ProcessInvoiceModalProps) => {
  const {
    order,
    tonase,
    location,
    contract,
    customerInfo,
    isPbm,
    isPbmEkspor,
    kursFinalInput,
    setKursFinalInput,
    kursFinal,
    isLoadingLiveKurs,
    handleFetchLiveKurs,
    pbmUsdRatePerTon,
    isRkbm,
    isCustoms,
    isFenderMooring,
    fenderFee,
    mooringFee,
    fenderMooringFee,
    isPnbpGratis,
    isJettyCep,
    pph23Amount,
    totalJasaNetto,
    invoiceNo,
    invoiceDate,
    dueDate,
    invoiceTerms,
    invoiceDocUrl,
    invoiceDocName,
    handleFileChange,
    markAsPaidNow,
    setMarkAsPaidNow,
    paymentDate,
    setPaymentDate,
    paymentNotes,
    setPaymentNotes,
    ratePerTon,
    jasaPbm,
    rkbmFee,
    kepabeananFee,
    cooFee,
    subtotalJasa,
    ppn,
    pnbpCalc,
    totalPnbp,
    grandTotal,
    handleSubmit,
    isSaving,
    saveError,
    onClose,
  } = useProcessInvoiceModal(props);
  const invoiceHref = useFileUrl(invoiceDocUrl);

  return (
    <Modal
      isOpen={true}
      onClose={onClose}
      icon={Receipt}
      title="Upload & Verifikasi Invoice Resmi"
      description={`Order: ${order.id} • ${order.customer} (${order.vessel || "Tanpa Kapal"})`}
      maxWidth="2xl">
      <form onSubmit={(e) => void handleSubmit(e)} className="p-5 space-y-4">
        {/* 1. Ringkasan Kontrak, Customer & Administrasi Otomatis (Read-Only) */}
        <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl space-y-3 text-xs">
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            <div>
              <span className="text-slate-400 block text-[10.5px]">
                Customer (Tagihan):
              </span>
              <span className="font-bold text-slate-800">
                {customerInfo?.namaLengkap || order.customer}
              </span>
              {customerInfo?.alamat && (
                <span className="text-[10.5px] text-slate-500 block mt-0.5 line-clamp-2">
                  {customerInfo.alamat}
                </span>
              )}
              <span className="text-[10px] text-emerald-600 block font-semibold mt-0.5">
                ✓{" "}
                {order.contractNo || contract?.contractNo
                  ? `Kontrak: ${order.contractNo || contract?.contractNo}`
                  : contract?.service || order.service || "Kontrak Aktif"}
              </span>
            </div>
            <div>
              <span className="text-slate-400 block text-[10.5px]">
                Realisasi DSR:
              </span>
              <span className="font-bold text-emerald-700 font-mono">
                {tonase.toLocaleString("id-ID")} MT
              </span>
            </div>
            <div>
              <span className="text-slate-400 block text-[10.5px]">
                Lokasi / Pelabuhan:
              </span>
              <span className="font-semibold text-slate-800">
                {order.pol || "Muara Berau"} ({order.polJettyType || "Private"})
              </span>
            </div>
          </div>

          <div className="pt-2.5 border-t border-slate-200/80 grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px]">
            <div>
              <span className="text-slate-400 block text-[10px]">
                No. Invoice (Auto):
              </span>
              <span className="font-mono font-bold text-slate-800">
                {invoiceNo}
              </span>
            </div>
            <div>
              <span className="text-slate-400 block text-[10px]">
                Tanggal Terbit:
              </span>
              <span className="font-medium text-slate-700">{invoiceDate}</span>
            </div>
            <div>
              <span className="text-slate-400 block text-[10px]">
                Jatuh Tempo:
              </span>
              <span className="font-medium text-slate-700">{dueDate}</span>
            </div>
            <div>
              <span className="text-slate-400 block text-[10px]">Terms:</span>
              <span className="font-semibold text-slate-700">
                {invoiceTerms}
              </span>
            </div>
          </div>
        </div>

        {/* 2. Kurs Final (Hanya muncul untuk PBM Ekspor USD jika diisi) */}
        {isPbmEkspor && (
          <div className="p-3 bg-blue-50/70 border border-blue-200 rounded-xl grid grid-cols-1 sm:grid-cols-2 gap-3 items-end text-xs">
            <div className="flex items-end gap-2">
              <div className="flex-1">
                <Input
                  type="number"
                  step="any"
                  label={`Kurs Final BI / Kontrak (${pbmUsdRatePerTon} USD/MT • Opsional)`}
                  placeholder="Contoh: 17962 (kosongkan jika tarif IDR)"
                  value={kursFinalInput}
                  onChange={(e) => setKursFinalInput(e.target.value)}
                  className="font-mono"
                />
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={isLoadingLiveKurs}
                onClick={() => void handleFetchLiveKurs(true)}
                title="Ambil kurs USD → IDR real-time saat ini">
                {isLoadingLiveKurs ? "Memuat..." : "Kurs Live"}
              </Button>
            </div>
            <div className="p-2 bg-white border border-blue-200 rounded-lg text-[11px] text-slate-600 font-mono">
              {kursFinal > 0
                ? `${tonase.toLocaleString("id-ID")} MT × Rp ${kursFinal.toLocaleString("id-ID")} × $${pbmUsdRatePerTon} = ${formatRupiah(jasaPbm)}`
                : `Acuan default IDR: ${formatRupiah(ratePerTon)}/MT`}
            </div>
          </div>
        )}

        {/* 3. Upload Berkas Invoice Resmi (Fokus Utama Finance) */}
        <div className="p-3.5 bg-amber-50/60 border border-amber-200 rounded-xl space-y-2">
          <div className="flex items-center justify-between">
            <label className="block text-xs font-bold text-amber-900">
              Upload Dokumen Invoice Resmi (PDF / Gambar)
            </label>
            <span className="text-[10.5px] text-amber-700 font-medium">
              Wajib untuk merilis ke status Terkirim
            </span>
          </div>

          <div className="flex items-center gap-2">
            <label className="flex-1 flex items-center gap-2 px-3.5 py-2.5 border border-dashed border-amber-300 hover:border-amber-500 rounded-lg cursor-pointer bg-white transition-colors">
              <Upload className="w-4 h-4 text-amber-600 shrink-0" />
              <span className="text-xs text-slate-700 truncate">
                {invoiceDocName || "Pilih berkas invoice (PDF atau gambar)..."}
              </span>
              <input
                type="file"
                accept=".pdf,.jpg,.jpeg,.png,.webp"
                className="hidden"
                onChange={handleFileChange}
              />
            </label>

            {Boolean(invoiceHref) && (
              <a
                href={invoiceHref}
                target="_blank"
                rel="noreferrer"
                className="p-2 text-amber-800 hover:text-amber-900 bg-amber-100 rounded-lg cursor-pointer transition-colors"
                title="Lihat Pratinjau Dokumen">
                <ExternalLink className="w-4 h-4" />
              </a>
            )}
          </div>

          {/* Opsi Otomatis Catat Pembayaran / Lunas Saat Upload */}
          {order.status !== "Lunas" && (
            <div className="pt-2 border-t border-amber-200/80 space-y-2.5">
              <Checkbox
                card
                colorScheme="emerald"
                checked={markAsPaidNow}
                onChange={(e) => setMarkAsPaidNow(e.target.checked)}
                label={
                  <span className="text-xs font-bold text-emerald-950">
                    Otomatis Catat Dibayar &amp; Lunas Saat Upload
                  </span>
                }
                description="Centang jika pembayaran sudah diterima agar tanggal bayar & status Lunas langsung tercatat di tabel."
              />

              {markAsPaidNow && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3 bg-emerald-50/70 border border-emerald-200 rounded-xl">
                  <Input
                    type="date"
                    required
                    label="Tanggal Dibayar / Lunas"
                    startIcon={Calendar}
                    value={paymentDate}
                    onChange={(e) => setPaymentDate(e.target.value)}
                  />
                  <Input
                    label="Catatan Pembayaran / Rekening"
                    placeholder="Contoh: Transfer Bank Mandiri"
                    value={paymentNotes}
                    onChange={(e) => setPaymentNotes(e.target.value)}
                  />
                </div>
              )}
            </div>
          )}

          {/* Riwayat Status Invoice yang Sudah Tercatat */}
          {(order.sentDate ||
            order.receivedDate ||
            order.paymentDate ||
            order.paymentNotes) && (
            <div className="pt-2 border-t border-amber-200/80 space-y-1 text-[11px] text-slate-700">
              <span className="font-bold text-slate-800 flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-slate-500" />
                Catatan Riwayat Invoice:
              </span>
              <div className="pl-5 space-y-0.5 font-mono text-[10.5px]">
                {(order.sentDate || order.invoiceDate) && (
                  <div>
                    • Terbit / Upload: {order.sentDate || order.invoiceDate}
                  </div>
                )}
                {order.receivedDate && (
                  <div>• Diterima Customer: {order.receivedDate}</div>
                )}
                {order.paymentDate && (
                  <div className="text-emerald-700 font-bold">
                    • Dibayar / Lunas: {order.paymentDate}
                  </div>
                )}
                {order.paymentNotes && (
                  <div className="text-slate-600 font-sans italic">
                    Catatan: {order.paymentNotes}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* 4. Rincian Biaya & Tagihan Otomatis (Read-Only) */}
        <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl space-y-3 text-xs">
          {/* A. Tagihan Jasa Kena Pajak */}
          <div className="space-y-1.5 pb-2 border-b border-slate-200">
            <span className="font-bold text-slate-700 block text-[11px] uppercase tracking-wider">
              1. Rincian Tagihan Jasa (Otomatis)
            </span>

            {isPbm && (
              <div className="flex justify-between text-slate-600 pl-2">
                <span>
                  • Jasa PBM ({tonase.toLocaleString("id-ID")} MT ×{" "}
                  {kursFinal > 0
                    ? `$${pbmUsdRatePerTon} × Kurs ${kursFinal.toLocaleString("id-ID")}`
                    : formatRupiah(ratePerTon)}
                  ):
                </span>
                <span className="font-mono font-medium">
                  {formatRupiah(jasaPbm)}
                </span>
              </div>
            )}

            {isRkbm && (
              <div className="flex justify-between text-slate-600 pl-2">
                <span>• Fee Dokumen RKBM ({order.rkbmType || "Muat / Bongkar"}):</span>
                <span className="font-mono font-medium">
                  {formatRupiah(rkbmFee)}
                </span>
              </div>
            )}

            {isCustoms && (
              <>
                <div className="flex justify-between text-slate-600 pl-2">
                  <span>• Jasa Pengawasan Kepabeanan:</span>
                  <span className="font-mono font-medium">
                    {formatRupiah(kepabeananFee)}
                  </span>
                </div>
                {Boolean(cooFee) && (
                  <div className="flex justify-between text-slate-600 pl-2">
                    <span>• Fee Penerbitan COO:</span>
                    <span className="font-mono font-medium">
                      {formatRupiah(cooFee)}
                    </span>
                  </div>
                )}
              </>
            )}

            {isFenderMooring && (
              <>
                {fenderFee > 0 && (
                  <div className="flex justify-between text-slate-600 pl-2">
                    <span>• Jasa Fender:</span>
                    <span className="font-mono font-medium">
                      {formatRupiah(fenderFee)}
                    </span>
                  </div>
                )}
                {mooringFee > 0 && (
                  <div className="flex justify-between text-slate-600 pl-2">
                    <span>• Jasa Mooring:</span>
                    <span className="font-mono font-medium">
                      {formatRupiah(mooringFee)}
                    </span>
                  </div>
                )}
                {fenderFee === 0 && mooringFee === 0 && (
                  <div className="flex justify-between text-slate-600 pl-2">
                    <span>• Jasa Fender & Mooring (Paket):</span>
                    <span className="font-mono font-medium">
                      {formatRupiah(fenderMooringFee)}
                    </span>
                  </div>
                )}
              </>
            )}

            <div className="flex justify-between text-slate-800 font-semibold pt-1 border-t border-dashed border-slate-200">
              <span>Subtotal Tagihan Jasa (DPP):</span>
              <span className="font-mono">{formatRupiah(subtotalJasa)}</span>
            </div>

            <div className="flex justify-between text-slate-600 pl-2">
              <span>PPN 11% (Otomatis):</span>
              <span className="font-mono font-medium text-emerald-700">
                +{formatRupiah(ppn)}
              </span>
            </div>

            <div className="flex justify-between text-slate-600 pl-2">
              <span>PPh 23 2% (Otomatis):</span>
              <span className="font-mono font-medium text-red-600">
                -{formatRupiah(pph23Amount)}
              </span>
            </div>

            <div className="flex justify-between text-slate-800 font-bold pl-2 pt-1 border-t border-dotted border-slate-200">
              <span>Total Invoice Jasa (Netto):</span>
              <span className="font-mono">{formatRupiah(totalJasaNetto)}</span>
            </div>
          </div>

          {/* B. Reimbursement PNBP (Hanya tampil jika PBM) */}
          {isPbm && (
            <div className="space-y-1.5 pb-2 border-b border-slate-200">
              <div className="flex items-center justify-between gap-2">
                <span className="font-bold text-blue-900 block text-[11px] uppercase tracking-wider">
                  2. Reimbursement PNBP ({location} • Non PPN)
                </span>
                {isPnbpGratis && (
                  <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800">
                    GRATIS (Kontrak Khusus)
                  </span>
                )}
              </div>

              {isPnbpGratis ? (
                <div className="text-slate-500 italic pl-2 text-[11px]">
                  PNBP Jasa Barang & Pengawasan dibebaskan (Rp 0).
                </div>
              ) : (
                <>
                  <div className="flex justify-between text-slate-600 pl-2">
                    <span>
                      • PNBP Barang ({order.activityType || "Domestik"} @ Rp{" "}
                      {pnbpCalc.rateBarang.toLocaleString("id-ID")}/MT):
                    </span>
                    <span className="font-mono font-medium text-blue-700">
                      {formatRupiah(pnbpCalc.pnbpBarang)}
                    </span>
                  </div>
                  <div className="flex justify-between text-slate-600 pl-2">
                    <span>
                      • PNBP Pengawasan (
                      {order.shipmentType?.toLowerCase().includes("batu split")
                        ? "Batu Split "
                        : ""}
                      @ Rp {pnbpCalc.ratePengawasan.toLocaleString("id-ID")}/MT):
                    </span>
                    <span className="font-mono font-medium text-blue-700">
                      {formatRupiah(pnbpCalc.pnbpPengawasan)}
                    </span>
                  </div>
                  <div className="flex justify-between text-slate-600 pl-2">
                    <span>
                      • PNBP Jasa PBM (
                      {isJettyCep
                        ? "Terkecuali Jetty CEP = Rp 0"
                        : `@ Rp ${pnbpCalc.ratePbm.toLocaleString("id-ID")}/MT`}
                      ):
                    </span>
                    <span className="font-mono font-medium text-blue-700">
                      {formatRupiah(pnbpCalc.pnbpJasaPbm)}
                    </span>
                  </div>
                </>
              )}

              <div className="flex justify-between text-blue-900 font-semibold pt-1 border-t border-dashed border-blue-200">
                <span>Total PNBP:</span>
                <span className="font-mono">{formatRupiah(totalPnbp)}</span>
              </div>
            </div>
          )}

          {/* C. Total Keseluruhan */}
          <div className="flex justify-between items-center pt-1 text-sm font-black text-slate-900">
            <span>TOTAL TAGIHAN:</span>
            <span className="font-mono text-base text-red-600 font-bold">
              {formatRupiah(grandTotal)}
            </span>
          </div>
        </div>

        {/* 5. Footer Actions */}
        <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
          {saveError && (
            <span className="mr-auto text-xs font-semibold text-red-600">
              {saveError}
            </span>
          )}
          <Button
            variant="outline"
            type="button"
            onClick={onClose}
            disabled={isSaving}>
            Batal
          </Button>
          <Button
            variant={markAsPaidNow && order.status !== "Lunas" ? "success" : "primary"}
            type="submit"
            leftIcon={Upload}
            isLoading={isSaving}>
            {markAsPaidNow && order.status !== "Lunas"
              ? "Upload & Tandai Lunas"
              : order.invoiceNo
                ? "Simpan Perubahan"
                : "Upload Invoice"}
          </Button>
        </div>
      </form>
    </Modal>
  );
};
