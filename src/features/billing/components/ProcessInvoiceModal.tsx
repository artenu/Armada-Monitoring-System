import { Receipt, Upload, Clock, CheckCircle2, AlertCircle, Loader2 } from "lucide-react";
import { Modal, Button } from "@/components/ui";
import { Input, Checkbox, DateInput, FileUpload } from "@/components/forms";
import type { ProcessInvoiceModalProps } from "@/types";
import { useProcessInvoiceModal } from "@/features/billing/hooks/useProcessInvoiceModal";
import { ProcessInvoiceSummaryBanner } from "@/features/billing/components/molecules/process-invoice/ProcessInvoiceSummaryBanner";
import { ProcessInvoiceKursSection } from "@/features/billing/components/molecules/process-invoice/ProcessInvoiceKursSection";
import { ProcessInvoiceFeeBreakdown } from "@/features/billing/components/molecules/process-invoice/ProcessInvoiceFeeBreakdown";
import { OrderInvoicesListCard } from "@/features/billing/components/molecules/process-invoice/OrderInvoicesListCard";
import {
  CombinedInvoiceBreakdown,
  CombinedInvoiceModeSwitch,
  CombinedOrderPicker,
} from "@/features/billing/components/molecules/process-invoice/CombinedInvoiceSection";

export const ProcessInvoiceModal = (props: ProcessInvoiceModalProps) => {
  const {
    register,
    errors,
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
    includePnbp,
    setIncludePnbp,
    existingPnbpInvoiceNo,
    totalJasaNetto,
    suggestedInvoiceNo,
    invoiceNo,
    invoiceNoError,
    invoiceNoCheck,
    invoiceDate,
    dueDate,
    invoiceTerms,
    orderInvoices,
    activeInvoice,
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
    pnbpQuote,
    pnbpLoading,
    pnbpError,
    totalPnbp,
    grandTotal,
    combined,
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

        {activeInvoice ? (
          <div className="flex items-start gap-2.5 p-3.5 rounded-xl border border-amber-200 bg-amber-50 text-xs text-amber-900">
            <AlertCircle className="w-4 h-4 mt-0.5 shrink-0 text-amber-600" />
            <p>
              Order ini sudah punya invoice{" "}
              <span className="font-mono font-bold">{activeInvoice.invoiceNo}</span>{" "}
              ({activeInvoice.status}). Satu order hanya satu invoice aktif. Untuk
              menerbitkan ulang, batalkan invoice tersebut di daftar di atas.
            </p>
          </div>
        ) : (
          <>
          {combined.eligible && (
            <CombinedInvoiceModeSwitch combined={combined} orderNo={order.id} />
          )}
          {combined.isCombined && (
            <CombinedOrderPicker combined={combined} customer={order.customer} />
          )}
          <div className="p-3.5 bg-white border border-slate-200 rounded-xl space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-800">
                {combined.isCombined
                  ? "Terbitkan Invoice Gabungan"
                  : "Terbitkan Invoice"}
              </span>
              <span className="text-[10.5px] text-slate-500">
                PPN dihitung &amp; dikunci oleh server
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div id="invoice-field-invoiceNo">
                <Input
                  label="No. Invoice (Manual)"
                  required
                  placeholder={`Contoh: ${suggestedInvoiceNo}`}
                  error={invoiceNoError || undefined}
                  className="font-mono font-semibold"
                  {...register("invoiceNo")}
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

              <div id="invoice-field-billTo">
                <Input
                  label="Ditagihkan Kepada (Bill To)"
                  required
                  placeholder="Nama perusahaan / pihak tertagih"
                  error={errors.billTo?.message}
                  {...register("billTo")}
                />
              </div>

              <div id="invoice-field-invoiceDate">
                <DateInput
                  label="Tanggal Terbit Invoice"
                  required
                  error={errors.invoiceDate?.message}
                  {...register("invoiceDate")}
                />
              </div>

              <div id="invoice-field-dueDate">
                <DateInput
                  label="Tanggal Jatuh Tempo"
                  error={errors.dueDate?.message}
                  {...register("dueDate")}
                />
              </div>

              {combined.isCombined ? (
                combined.hasPnbp && (
                  <div className="flex flex-col justify-center gap-0.5 pt-1 sm:col-span-2">
                    <Checkbox
                      checked={combined.includePnbp}
                      disabled={combined.hasBilledPnbp}
                      onChange={(e) => combined.setIncludePnbp(e.target.checked)}
                      label={
                        <span className="text-xs font-semibold text-slate-700">
                          Sertakan Reimbursement PNBP (dijumlahkan dari semua
                          order terpilih)
                        </span>
                      }
                    />
                    {combined.hasBilledPnbp && (
                      <p className="text-[11px] text-amber-700 font-medium pl-6">
                        PNBP{" "}
                        {combined.pnbpBilledRows
                          .map((r) => `${r.orderNo} (${r.pnbpBilledIn})`)
                          .join(", ")}{" "}
                        sudah ditagihkan, jadi PNBP tidak disertakan.
                      </p>
                    )}
                  </div>
                )
              ) : pnbpQuote.applicable &&
                !pnbpQuote.free &&
                (pnbpQuote.total > 0 || Boolean(existingPnbpInvoiceNo)) && (
                  <div className="flex flex-col justify-center gap-0.5 pt-1">
                    <Checkbox
                      checked={includePnbp}
                      disabled={Boolean(existingPnbpInvoiceNo)}
                      onChange={(e) => setIncludePnbp(e.target.checked)}
                      label={
                        <span className="text-xs font-semibold text-slate-700">
                          Sertakan Reimbursement PNBP
                        </span>
                      }
                    />
                    {existingPnbpInvoiceNo && (
                      <p className="text-[11px] text-amber-700 font-medium pl-6">
                        PNBP sudah ditagihkan di invoice {existingPnbpInvoiceNo}
                      </p>
                    )}
                  </div>
                )}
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

          <div
            id="invoice-field-invoiceFile"
            tabIndex={-1}
            className="p-3.5 bg-amber-50/60 border border-amber-200 rounded-xl space-y-2.5 outline-none focus:ring-2 focus:ring-red-400/50">
            <div className="flex items-center justify-between">
              <span className="block text-xs font-bold text-amber-900">
                Upload Dokumen Invoice Resmi (PDF / Gambar){" "}
                {!order.invoiceDocUrl && <span className="text-red-500">*</span>}
              </span>
              <span className="text-[10.5px] text-amber-700 font-medium">
                {combined.isCombined
                  ? "Satu dokumen untuk semua order"
                  : "Wajib untuk merilis ke status Terkirim"}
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
                  {...register("markAsPaidNow")}
                  label={
                    <span className="text-xs font-bold text-emerald-950">
                      Otomatis Catat Dibayar &amp; Lunas Saat Upload
                    </span>
                  }
                  description="Centang jika pembayaran sudah diterima agar tanggal bayar & status Lunas langsung tercatat di tabel."
                />

                {markAsPaidNow && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3 bg-emerald-50/70 border border-emerald-200 rounded-xl">
                    <div id="invoice-field-paymentDate">
                      <DateInput
                        required
                        label="Tanggal Dibayar / Lunas"
                        error={errors.paymentDate?.message}
                        {...register("paymentDate")}
                      />
                    </div>
                    <Input
                      label="Catatan Pembayaran / Rekening"
                      placeholder="Contoh: Transfer Bank Mandiri"
                      {...register("paymentNotes")}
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

          {combined.isCombined ? (
            <CombinedInvoiceBreakdown combined={combined} />
          ) : (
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
            totalJasaNetto={totalJasaNetto}
            pnbpQuote={pnbpQuote}
            pnbpLoading={pnbpLoading}
            pnbpError={pnbpError}
            includePnbp={includePnbp}
            existingPnbpInvoiceNo={existingPnbpInvoiceNo}
            totalPnbp={totalPnbp}
            grandTotal={grandTotal}
          />
          )}
          </>
        )}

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
            {activeInvoice ? "Tutup" : "Batal"}
          </Button>
          {!activeInvoice && (
          <Button
            variant={
              markAsPaidNow && order.status !== "Lunas" ? "success" : "primary"
            }
            type="submit"
            leftIcon={Upload}
            isLoading={isSaving}>
            {combined.isCombined
              ? `Terbitkan Invoice Gabungan (${combined.selectedRows.length} order)`
              : markAsPaidNow && order.status !== "Lunas"
              ? "Upload & Tandai Lunas"
              : order.invoiceNo
                ? "Simpan Perubahan"
                : "Upload Invoice"}
          </Button>
          )}
        </div>
      </form>
    </Modal>
  );
};
