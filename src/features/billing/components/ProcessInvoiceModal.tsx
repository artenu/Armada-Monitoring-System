import { Receipt, Upload, Clock, CheckCircle2, AlertCircle, Loader2 } from "lucide-react";
import { Modal, Button } from "@/components/ui";
import { Input, Checkbox, DateInput, FileUpload } from "@/components/forms";
import type { ProcessInvoiceModalProps } from "@/types";
import { useProcessInvoiceModal } from "@/features/billing/hooks/useProcessInvoiceModal";
import { ProcessInvoiceSummaryBanner } from "@/features/billing/components/molecules/process-invoice/ProcessInvoiceSummaryBanner";
import { ProcessInvoiceKursSection } from "@/features/billing/components/molecules/process-invoice/ProcessInvoiceKursSection";
import { ProcessInvoiceFeeBreakdown } from "@/features/billing/components/molecules/process-invoice/ProcessInvoiceFeeBreakdown";
import { OrderInvoicesListCard } from "@/features/billing/components/molecules/process-invoice/OrderInvoicesListCard";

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
    includePph23,
    setIncludePph23,
    includePnbp,
    setIncludePnbp,
    customSubtotalInput,
    setCustomSubtotalInput,
    autoSubtotalJasa,
    pph23Amount,
    totalJasaNetto,
    billTo,
    setBillTo,
    suggestedInvoiceNo,
    invoiceNo,
    setInvoiceNo,
    invoiceNoError,
    invoiceNoCheck,
    invoiceDate,
    setInvoiceDate,
    dueDate,
    setDueDate,
    invoiceTerms,
    orderInvoices,
    isLoadingInvoices,
    invoiceActionId,
    handleInvoiceReceived,
    handleInvoicePaid,
    handleCancelInvoice,
    invoiceFile,
    invoiceFileError,
    invoiceDocUrl,
    invoiceDocName,
    handleInvoiceFileChange,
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
    customsDocQty,
    customsUnit,
    customsCooUnit,
    isCustomsContractMissing,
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

  return (
    <Modal
      isOpen={true}
      onClose={onClose}
      icon={Receipt}
      title="Upload & Verifikasi Invoice Resmi"
      description={`Order: ${order.id} • ${order.customer} (${order.vessel || "Tanpa Kapal"})`}
      maxWidth="2xl">
      <form noValidate onSubmit={(e) => void handleSubmit(e)} className="p-5 space-y-4">
        <ProcessInvoiceSummaryBanner
          order={order}
          tonase={tonase}
          contract={contract}
          customerInfo={customerInfo}
          invoiceNo={invoiceNo}
          invoiceDate={invoiceDate}
          dueDate={dueDate}
          invoiceTerms={invoiceTerms}
        />

        <OrderInvoicesListCard
          invoices={orderInvoices}
          isLoading={isLoadingInvoices}
          actionInvoiceId={invoiceActionId}
          onMarkReceived={handleInvoiceReceived}
          onMarkPaid={handleInvoicePaid}
          onCancelInvoice={handleCancelInvoice}
        />

        <div className="p-3.5 bg-white border border-slate-200 rounded-xl space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-800">
              Terbitkan Invoice Baru {orderInvoices.length > 0 ? "(Multi-Pihak)" : ""}
            </span>
            <span className="text-[10.5px] text-slate-500">
              PPN/PPh 23 dihitung &amp; dikunci oleh server
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <Input
                label="No. Invoice (Manual)"
                required
                placeholder={`Contoh: ${suggestedInvoiceNo}`}
                value={invoiceNo}
                onChange={(e) => setInvoiceNo(e.target.value)}
                error={invoiceNoError || undefined}
                className="font-mono font-semibold"
              />
              {!invoiceNoError && invoiceNoCheck && (
                <div className="mt-1 flex items-center gap-1 text-[11px]">
                  {invoiceNoCheck.checking ? (
                    <>
                      <Loader2 className="w-3 h-3 animate-spin text-slate-400" />
                      <span className="text-slate-500">
                        {invoiceNoCheck.message}
                      </span>
                    </>
                  ) : invoiceNoCheck.available ? (
                    <>
                      <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                      <span className="text-emerald-700 font-medium">
                        {invoiceNoCheck.message}
                      </span>
                    </>
                  ) : (
                    <>
                      <AlertCircle className="w-3 h-3 text-red-600" />
                      <span className="text-red-600 font-medium">
                        {invoiceNoCheck.message}
                      </span>
                    </>
                  )}
                </div>
              )}
            </div>

            <Input
              label="Ditagihkan Kepada (Bill To)"
              required
              placeholder="Nama perusahaan / pihak tertagih"
              value={billTo}
              onChange={(e) => setBillTo(e.target.value)}
            />

            <DateInput
              label="Tanggal Terbit Invoice"
              required
              value={invoiceDate}
              onChange={(e) => setInvoiceDate(e.target.value)}
            />

            <DateInput
              label="Tanggal Jatuh Tempo"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
            />

            <Input
              type="number"
              min="0"
              step="1"
              label="Nominal Jasa Invoice Ini (Rp)"
              placeholder={`Default otomatis: ${autoSubtotalJasa.toLocaleString("id-ID")}`}
              value={customSubtotalInput}
              onChange={(e) => setCustomSubtotalInput(e.target.value)}
              helperText="Kosongkan untuk pakai nominal otomatis penuh; isi jika tagihan dibagi ke beberapa pihak."
              className="font-mono"
            />

            <div className="flex flex-col justify-center gap-2 pt-1">
              <Checkbox
                checked={includePph23}
                onChange={(e) => setIncludePph23(e.target.checked)}
                label={
                  <span className="text-xs font-semibold text-slate-700">
                    Potong PPh 23 (2%)
                  </span>
                }
              />
              {pnbpCalc.totalPnbp > 0 && (
                <Checkbox
                  checked={includePnbp}
                  onChange={(e) => setIncludePnbp(e.target.checked)}
                  label={
                    <span className="text-xs font-semibold text-slate-700">
                      Sertakan Reimbursement PNBP
                    </span>
                  }
                />
              )}
            </div>
          </div>
        </div>

        {isPbmEkspor && (
          <ProcessInvoiceKursSection
            pbmUsdRatePerTon={pbmUsdRatePerTon}
            kursFinalInput={kursFinalInput}
            setKursFinalInput={setKursFinalInput}
            kursFinal={kursFinal}
            isLoadingLiveKurs={isLoadingLiveKurs}
            onRefreshLiveKurs={() => void handleFetchLiveKurs(true)}
            jasaPbm={jasaPbm}
            ratePerTon={ratePerTon}
            tonase={tonase}
          />
        )}

        <div className="p-3.5 bg-amber-50/60 border border-amber-200 rounded-xl space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="block text-xs font-bold text-amber-900">
              Upload Dokumen Invoice Resmi (PDF / Gambar)
            </span>
            <span className="text-[10.5px] text-amber-700 font-medium">
              Wajib untuk merilis ke status Terkirim
            </span>
          </div>

          <FileUpload
            file={invoiceFile}
            existingFileName={invoiceDocName}
            existingFileUrl={invoiceDocUrl}
            previewTitle={`Pratinjau Invoice - ${invoiceNo}`}
            placeholder="Pilih berkas invoice (PDF atau gambar)..."
            error={invoiceFileError ?? undefined}
            onFileChange={handleInvoiceFileChange}
          />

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
                  <DateInput
                    required
                    label="Tanggal Dibayar / Lunas"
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

        <ProcessInvoiceFeeBreakdown
          order={order}
          tonase={tonase}
          location={location}
          isPbm={isPbm}
          isRkbm={isRkbm}
          isCustoms={isCustoms}
          isFenderMooring={isFenderMooring}
          kursFinal={kursFinal}
          pbmUsdRatePerTon={pbmUsdRatePerTon}
          ratePerTon={ratePerTon}
          jasaPbm={jasaPbm}
          rkbmFee={rkbmFee}
          kepabeananFee={kepabeananFee}
          cooFee={cooFee}
          customsDocQty={customsDocQty}
          customsUnit={customsUnit}
          customsCooUnit={customsCooUnit}
          isCustomsContractMissing={isCustomsContractMissing}
          fenderFee={fenderFee}
          mooringFee={mooringFee}
          fenderMooringFee={fenderMooringFee}
          subtotalJasa={subtotalJasa}
          ppn={ppn}
          pph23Amount={pph23Amount}
          totalJasaNetto={totalJasaNetto}
          isPnbpGratis={isPnbpGratis}
          isJettyCep={isJettyCep}
          pnbpCalc={pnbpCalc}
          totalPnbp={totalPnbp}
          grandTotal={grandTotal}
        />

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
            variant={
              markAsPaidNow && order.status !== "Lunas" ? "success" : "primary"
            }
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
