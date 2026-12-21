import { useState, type SubmitEvent } from "react";
import { CheckCircle2, Scale, AlertCircle } from "lucide-react";
import { Modal, Button } from "@/components/ui";
import { confirmDialog } from "@/types/stores/confirm-store";
import { DateInput, Input } from "@/components/forms";
import {
  getServiceDisplayLabel,
  isCustomsService,
  isFenderMooringService,
  isRkbmService,
} from "@/data/service-constants";
import { RevisionNotice } from "@/components/shared/RevisionNotice";
import { isInRevision } from "@/data/order-status";
import { uploadFile } from "@/lib/file-storage";
import {
  formatIndonesianDecimalValue,
  getMissingRequiredDocs,
  parseIndonesianDecimalInput,
  resolveOperationalActionMeta,
  resolveOrderFleetPairs,
} from "@/features/operational/utils/operational-utils";
import type {
  CompleteLoadingFormProps,
  CompleteLoadingModalProps,
  CompleteOperationFleetPairInput,
} from "@/types/Operational/operationalTypes";
import { DsrDocUploadControl } from "./molecules/DsrDocUploadControl";
import {
  buildCompleteConfirm,
  completionDateError,
  completionDateOf,
} from "@/features/operational/utils/complete-confirm";

interface PairDocDraft {
  newFile: File | null;
  markDeleted: boolean;
}

const CompleteLoadingForm = ({
  order,
  onClose,
  onComplete,
}: CompleteLoadingFormProps) => {
  const isRevision = isInRevision(order);
  const isRkbm = isRkbmService(order.service);
  const isCustoms = isCustomsService(order.service);
  const isFenderMooring = isFenderMooringService(order.service);
  const isPairMode =
    isRkbm || (isCustoms && order.customsTransportMode !== "Vessel");
  const resolvedPairs = isPairMode ? resolveOrderFleetPairs(order) : [];
  const showPairInputs = isPairMode && resolvedPairs.length > 0;
  // RKBM: Final DSR tidak wajib (PNBP & tagihan memakai estimasi tonase bila kosong)
  const isDsrOptional = isRkbm;
  const actionMeta = resolveOperationalActionMeta(order);
  const serviceLabel = isRkbm
    ? getServiceDisplayLabel(order.service, order.rkbmType)
    : order.service;

  // Tidak diinput di sini: diambil dari Tanggal Selesai Aktual di Update Ops
  const completeDate = completionDateOf(order);
  const isCompleteDateMissing = !completeDate;
  const [finalDsr, setFinalDsr] = useState<string>(() => {
    if (order.finalDsr !== undefined && order.finalDsr !== null) {
      return formatIndonesianDecimalValue(order.finalDsr);
    }
    return isFenderMooring ? "0" : "";
  });
  const [pairDsrInputs, setPairDsrInputs] = useState<string[]>(() =>
    resolvedPairs.map((pair, idx) => {
      const existing =
        pair.finalDsr ??
        (resolvedPairs.length === 1 && idx === 0 ? order.finalDsr : undefined);
      return existing !== undefined && existing !== null
        ? formatIndonesianDecimalValue(existing)
        : "";
    }),
  );
  const [pairDocDrafts, setPairDocDrafts] = useState<PairDocDraft[]>(() =>
    resolvedPairs.map(() => ({ newFile: null, markDeleted: false })),
  );
  const [rowErrors, setRowErrors] = useState<Record<number, string>>({});
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const missingDocs = getMissingRequiredDocs(order);
  const hasMissingDocs = missingDocs.length > 0;

  const pairEstimatedSum = resolvedPairs.reduce(
    (sum, pair) =>
      sum +
      (typeof pair.tonnage === "number" &&
      Number.isFinite(pair.tonnage) &&
      pair.tonnage > 0
        ? pair.tonnage
        : 0),
    0,
  );
  const totalEstimatedTonnage =
    pairEstimatedSum > 0 ? pairEstimatedSum : order.estimatedTonnage || 0;

  const parsedPairValues = pairDsrInputs.map((val) =>
    parseIndonesianDecimalInput(val),
  );
  const isPairRowValid = (num: number, idx: number) =>
    (Number.isFinite(num) && num >= 0) ||
    (isDsrOptional && !pairDsrInputs[idx]?.trim());
  const allPairRowsValid =
    resolvedPairs.length > 0 && parsedPairValues.every(isPairRowValid);
  const hasAnyPairDsr = parsedPairValues.some(
    (num) => Number.isFinite(num) && num >= 0,
  );
  const totalPairDsr = parsedPairValues.reduce(
    (sum, num) => sum + (Number.isFinite(num) && num >= 0 ? num : 0),
    0,
  );
  const isPairSubmitDisabled =
    showPairInputs &&
    (!allPairRowsValid || (!isDsrOptional && totalPairDsr <= 0));

  const handleSelectPairFile = (idx: number, file: File | null) => {
    setPairDocDrafts((prev) =>
      prev.map((row, i) =>
        i === idx
          ? { newFile: file, markDeleted: file ? false : row.markDeleted }
          : row,
      ),
    );
    if (errorMessage) {
      setErrorMessage(null);
    }
  };

  const handleMarkPairDocDelete = (idx: number) => {
    setPairDocDrafts((prev) =>
      prev.map((row, i) =>
        i === idx ? { newFile: null, markDeleted: true } : row,
      ),
    );
    if (errorMessage) {
      setErrorMessage(null);
    }
  };

  const handleUndoPairDocDelete = (idx: number) => {
    setPairDocDrafts((prev) =>
      prev.map((row, i) => (i === idx ? { ...row, markDeleted: false } : row)),
    );
    if (errorMessage) {
      setErrorMessage(null);
    }
  };

  const handleCompleteResponse = (
    result: Awaited<ReturnType<typeof onComplete>>,
  ) => {
    if (result === true || result === undefined) {
      onClose();
      return;
    }
    if (typeof result === "string") {
      setErrorMessage(result);
      return;
    }
    if (result && typeof result === "object") {
      const nextRowErrors: Record<number, string> = {};
      result.fieldErrors?.forEach((fe) => {
        const match = /^fleetPairs\.(\d+)\.finalDsr$/.exec(fe.field || "");
        if (match) {
          nextRowErrors[Number(match[1])] = fe.message;
        }
      });
      if (Object.keys(nextRowErrors).length > 0) {
        setRowErrors(nextRowErrors);
      }
      setErrorMessage(result.errorMessage);
    }
  };

  /** Konfirmasi terakhir sebelum order diteruskan ke Finance: ringkasan + peringatan */
  const confirmCompletion = (finalDsrValue: number | undefined) =>
    confirmDialog(
      buildCompleteConfirm({
        order,
        actionTerm: actionMeta.actionTerm,
        dateLabel: actionMeta.dateLabel,
        completeDate,
        totalFinalDsr: finalDsrValue,
        totalEstimate: totalEstimatedTonnage,
        pairs: showPairInputs
          ? resolvedPairs.map((pair, idx) => ({
              label:
                [pair.tugBoat, pair.barge].filter(Boolean).join(" / ") ||
                `Armada ${idx + 1}`,
              finalDsr: Number.isFinite(parsedPairValues[idx])
                ? parsedPairValues[idx]
                : null,
              estimate: pair.tonnage,
            }))
          : [],
        compareWithEstimate: !isFenderMooring,
      }),
    );

  const handleSubmit = async (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isSubmitting) {
      return;
    }
    if (hasMissingDocs) {
      setErrorMessage(
        `Dokumen wajib yang belum diunggah: ${missingDocs.join(", ")}. Unggah lewat "Update Ops" terlebih dahulu.`,
      );
      return;
    }
    if (isCompleteDateMissing) {
      setErrorMessage(
        'Tanggal Selesai Aktual belum diisi. Isi lewat "Update Ops" terlebih dahulu.',
      );
      return;
    }
    const dateError = completionDateError(
      order,
      completeDate,
      actionMeta.dateLabel,
    );
    if (dateError) {
      setErrorMessage(dateError);
      return;
    }

    if (showPairInputs) {
      const nextRowErrors: Record<number, string> = {};
      parsedPairValues.forEach((val, idx) => {
        if (!isPairRowValid(val, idx)) {
          nextRowErrors[idx] = "Masukkan angka tonase valid (minimal 0).";
        }
      });
      if (Object.keys(nextRowErrors).length > 0) {
        setRowErrors(nextRowErrors);
        setErrorMessage(
          isDsrOptional
            ? "Periksa kembali Final DSR yang diisi (angka minimal 0, atau kosongkan)."
            : "Lengkapi Final DSR pada semua pasangan armada.",
        );
        return;
      }
      if (!isDsrOptional && totalPairDsr <= 0) {
        setErrorMessage(
          "Total Final DSR seluruh pasangan harus lebih dari 0 MT.",
        );
        return;
      }
      setRowErrors({});
      setErrorMessage(null);
      if (
        !(await confirmCompletion(hasAnyPairDsr ? totalPairDsr : undefined))
      ) {
        return;
      }

      setIsSubmitting(true);
      const pairFinalDsrOf = (idx: number) =>
        Number.isFinite(parsedPairValues[idx]) ? parsedPairValues[idx] : null;
      try {
        const fleetPairsPayload: CompleteOperationFleetPairInput[] =
          await Promise.all(
            resolvedPairs.map(async (pair, idx) => {
              const docDraft = pairDocDrafts[idx];
              if (docDraft?.newFile) {
                const uploadedUrl = await uploadFile(docDraft.newFile);
                return {
                  barge: pair.barge,
                  tugBoat: pair.tugBoat,
                  finalDsr: pairFinalDsrOf(idx),
                  finalDsrDocUrl: uploadedUrl,
                  finalDsrDocName: docDraft.newFile.name,
                };
              }
              if (docDraft?.markDeleted) {
                return {
                  barge: pair.barge,
                  tugBoat: pair.tugBoat,
                  finalDsr: pairFinalDsrOf(idx),
                  finalDsrDocUrl: "",
                  finalDsrDocName: "",
                };
              }
              return {
                barge: pair.barge,
                tugBoat: pair.tugBoat,
                finalDsr: pairFinalDsrOf(idx),
              };
            }),
          );

        const result = await onComplete(
          order.id,
          completeDate,
          hasAnyPairDsr ? totalPairDsr : undefined,
          fleetPairsPayload,
        );
        handleCompleteResponse(result);
      } catch (err) {
        console.error("Gagal mengunggah dokumen DSR:", err);
        setErrorMessage(
          "Gagal mengunggah dokumen DSR. Pastikan format PDF/JPG/PNG dan coba lagi.",
        );
      } finally {
        setIsSubmitting(false);
      }
      return;
    }

    const parsedDsr = parseIndonesianDecimalInput(finalDsr);
    const isEmptyOptionalDsr = isDsrOptional && !finalDsr.trim();
    if (
      !isEmptyOptionalDsr &&
      (!Number.isFinite(parsedDsr) ||
        (isFenderMooring || isDsrOptional ? parsedDsr < 0 : parsedDsr <= 0))
    ) {
      setErrorMessage(
        isFenderMooring || isDsrOptional
          ? "Masukkan angka Final DSR yang valid (minimal 0)."
          : "Masukkan tonase realisasi Final DSR yang valid (angka lebih dari 0).",
      );
      return;
    }
    setRowErrors({});
    setErrorMessage(null);
    if (
      !(await confirmCompletion(isEmptyOptionalDsr ? undefined : parsedDsr))
    ) {
      return;
    }

    setIsSubmitting(true);
    try {
      const result = await onComplete(
        order.id,
        completeDate,
        isEmptyOptionalDsr ? undefined : parsedDsr,
      );
      handleCompleteResponse(result);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={true}
      onClose={onClose}
      icon={CheckCircle2}
      title={isRevision ? "Selesaikan Revisi" : actionMeta.modalTitle}
      description={`Order: ${order.id} • ${order.vessel || order.bargeNomination || "-"} (${serviceLabel})`}
      maxWidth={showPairInputs ? "2xl" : "md"}>
      <form
        noValidate
        onSubmit={(e) => void handleSubmit(e)}
        className="p-5 space-y-4">
        {/* Banner Info */}
        <RevisionNotice order={order} />
        <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-900 flex items-start gap-2.5">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
          <div className="leading-relaxed">
            {isRevision ? (
              <>
                Koreksi Final DSR di sini bila salah; dokumen dan tanggal lewat{" "}
                <strong>Update Ops</strong>. Setelah disimpan, order kembali ke{" "}
                <strong>Finance (Siap Ditagihkan)</strong>.
              </>
            ) : (
              <>
                {actionMeta.bannerLead} akan mengunci status operasional dan
                meneruskan order ke bagian{" "}
                <strong>Finance (Siap Ditagihkan)</strong>.
              </>
            )}
          </div>
        </div>

        {hasMissingDocs && (
          <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl flex items-start gap-2 text-xs text-amber-900">
            <AlertCircle className="w-4 h-4 shrink-0 text-amber-600 mt-0.5" />
            <div className="leading-relaxed">
              <strong>Belum bisa diteruskan ke Finance.</strong> Dokumen wajib
              yang belum diunggah: <strong>{missingDocs.join(", ")}</strong>.
              Silakan unggah lewat tombol <strong>Update Ops</strong> terlebih
              dahulu.
            </div>
          </div>
        )}

        {errorMessage && (
          <div className="p-3 bg-red-50 border border-red-200 rounded-xl flex items-center gap-2 text-xs text-red-700">
            <AlertCircle className="w-4 h-4 shrink-0 text-red-600" />
            <span>{errorMessage}</span>
          </div>
        )}

        {/* Tanggal Selesai: otomatis dari Update Ops, tidak diinput ulang */}
        {isCompleteDateMissing ? (
          <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl flex items-start gap-2 text-xs text-amber-900">
            <AlertCircle className="w-4 h-4 shrink-0 text-amber-600 mt-0.5" />
            <div className="leading-relaxed">
              <strong>Tanggal Selesai Aktual belum diisi.</strong> Isi lewat
              tombol <strong>Update Ops</strong>, di samping dokumen yang
              diunggah.
            </div>
          </div>
        ) : (
          <DateInput
            label={actionMeta.dateLabel}
            value={completeDate}
            disabled
            readOnly
            helperText="Dari Tanggal Selesai Aktual. Ubah lewat Update Ops."
          />
        )}

        {/* Final DSR & Dokumen DSR (Mode Pasangan Armada 1 atau >1 Set vs Layanan Non-Pasangan) */}
        {showPairInputs ? (
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="text-xs font-bold text-slate-800">
                Final DSR &amp; Dokumen DSR per Pasangan Armada (
                {resolvedPairs.length} Set){" "}
                {isDsrOptional ? (
                  <span className="font-normal text-slate-400">(opsional)</span>
                ) : (
                  <span className="text-red-500">*</span>
                )}
              </label>
              <span className="text-[11px] text-slate-500 font-mono">
                Estimasi Total:{" "}
                {totalEstimatedTonnage.toLocaleString("id-ID", {
                  maximumFractionDigits: 4,
                })}{" "}
                MT
              </span>
            </div>

            <div className="space-y-2.5 max-h-80 overflow-y-auto pr-0.5">
              {resolvedPairs.map((pair, idx) => (
                <div
                  key={`${pair.tugBoat}-${pair.barge}-${idx}`}
                  className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-bold text-slate-800">
                      #{idx + 1} {pair.tugBoat || "-"} / {pair.barge || "-"}
                    </span>
                    <span className="text-[11px] text-slate-500 font-mono">
                      Estimasi:{" "}
                      {pair.tonnage
                        ? `${pair.tonnage.toLocaleString("id-ID")} MT`
                        : "-"}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-start">
                    <div className="sm:col-span-5">
                      <Input
                        type="text"
                        required={!isDsrOptional}
                        label={
                          isDsrOptional
                            ? "Final DSR (MT, opsional)"
                            : "Final DSR (MT)"
                        }
                        badgeText="MT"
                        placeholder="Contoh: 7.300,83"
                        className="font-mono font-bold"
                        value={pairDsrInputs[idx] ?? ""}
                        error={rowErrors[idx]}
                        onChange={(e) => {
                          const val = e.target.value;
                          setPairDsrInputs((prev) =>
                            prev.map((item, i) => (i === idx ? val : item)),
                          );
                          if (rowErrors[idx]) {
                            setRowErrors((prev) =>
                              Object.fromEntries(
                                Object.entries(prev).filter(
                                  ([key]) => Number(key) !== idx,
                                ),
                              ),
                            );
                          }
                          if (errorMessage) {
                            setErrorMessage(null);
                          }
                        }}
                      />
                    </div>
                    <div className="sm:col-span-7">
                      <DsrDocUploadControl
                        index={idx}
                        tugBoat={pair.tugBoat}
                        barge={pair.barge}
                        existingDocUrl={pair.finalDsrDocUrl}
                        existingDocName={pair.finalDsrDocName}
                        newFile={pairDocDrafts[idx]?.newFile ?? null}
                        markDeleted={pairDocDrafts[idx]?.markDeleted ?? false}
                        disabled={isSubmitting}
                        label="Dokumen DSR (opsional)"
                        placeholder="Unggah Dokumen DSR (PDF/JPG/PNG)..."
                        onSelectFile={handleSelectPairFile}
                        onMarkDelete={handleMarkPairDocDelete}
                        onUndoDelete={handleUndoPairDocDelete}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="p-2.5 bg-emerald-50/70 border border-emerald-200 rounded-xl space-y-1.5 text-xs">
              <div className="flex items-center justify-between text-slate-700">
                <span className="font-medium">
                  Total Estimasi Tonase Muatan ({resolvedPairs.length} Set):
                </span>
                <span className="font-mono font-bold text-slate-900">
                  {totalEstimatedTonnage.toLocaleString("id-ID", {
                    maximumFractionDigits: 4,
                  })}{" "}
                  MT
                </span>
              </div>
              <div className="pt-1.5 border-t border-emerald-200/80 flex items-center justify-between">
                <span className="font-semibold text-emerald-950">
                  Total Final DSR (Otomatis):
                </span>
                <span className="font-mono font-bold text-sm text-emerald-800">
                  {isDsrOptional && !hasAnyPairDsr
                    ? "Belum diisi"
                    : `${totalPairDsr.toLocaleString("id-ID", {
                        maximumFractionDigits: 4,
                      })} MT`}
                </span>
              </div>
              {isDsrOptional && !hasAnyPairDsr && (
                <p className="text-[11px] text-slate-500 leading-relaxed">
                  Final DSR boleh dikosongkan. PNBP &amp; tagihan memakai
                  estimasi tonase sampai Final DSR diisi.
                </p>
              )}
            </div>
          </div>
        ) : (
          <Input
            type="text"
            required={!isDsrOptional}
            label={
              isDsrOptional
                ? "Final DSR / Realisasi Tonase (MT, opsional)"
                : "Final DSR / Realisasi Tonase (MT)"
            }
            startIcon={Scale}
            placeholder="Contoh: 7.300,83"
            value={finalDsr}
            onChange={(e) => {
              setFinalDsr(e.target.value);
              if (errorMessage) {
                setErrorMessage(null);
              }
            }}
            helperText={`Total Estimasi Tonase Muatan (Sales): ${totalEstimatedTonnage.toLocaleString("id-ID", { maximumFractionDigits: 4 })} MT`}
          />
        )}

        {/* Footer Tombol */}
        <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
            disabled={isSubmitting}>
            Batal
          </Button>
          <Button
            type="submit"
            variant="success"
            leftIcon={CheckCircle2}
            disabled={
              hasMissingDocs || isPairSubmitDisabled || isCompleteDateMissing
            }
            isLoading={isSubmitting}>
            {isRevision
              ? "Kirim Kembali ke Finance"
              : `Selesai ${actionMeta.submitLabel} & Lanjutkan ke Finance`}
          </Button>
        </div>
      </form>
    </Modal>
  );
};

export const CompleteLoadingModal = ({
  isOpen,
  order,
  onClose,
  onComplete,
}: CompleteLoadingModalProps) => {
  if (!isOpen || !order) {
    return null;
  }

  return (
    <CompleteLoadingForm
      key={order.id}
      order={order}
      onClose={onClose}
      onComplete={onComplete}
    />
  );
};
