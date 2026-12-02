import { useState, type SubmitEvent } from "react";
import { CheckCircle2, Scale, AlertCircle } from "lucide-react";
import { Modal, Button } from "@/components/ui";
import { DateInput, Input } from "@/components/forms";
import { isFenderMooringService, isRkbmService } from "@/data/service-constants";
import { getMissingRequiredDocs } from "@/features/operational/utils/operational-utils";
import type {
  CompleteLoadingFormProps,
  CompleteLoadingModalProps,
} from "@/types/Operational/operationalTypes";

const CompleteLoadingForm = ({
  order,
  onClose,
  onComplete,
}: CompleteLoadingFormProps) => {
  const isRkbm = isRkbmService(order.service);
  const isFenderMooring = isFenderMooringService(order.service);
  const isBongkarOnly = isRkbm && order.rkbmType === "Bongkar";
  const actionTerm = isBongkarOnly ? "Bongkar" : "Muat";
  const serviceLabel = isRkbm
    ? `RKBM ${order.rkbmType || "Muat / Bongkar"}`
    : order.service;

  const [completeDate, setCompleteDate] = useState<string>(
    order.vesselCompleteDate ||
      (isBongkarOnly ? order.dischargeEndDate : order.loadingEndDate) ||
      new Date().toISOString().split("T")[0],
  );
  const [finalDsr, setFinalDsr] = useState<string>(
    order.finalDsr
      ? String(order.finalDsr)
      : isFenderMooring
        ? "0"
        : "",
  );
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const missingDocs = getMissingRequiredDocs(order);
  const hasMissingDocs = missingDocs.length > 0;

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
    const cleanNumber = finalDsr.replace(/\./g, "").replace(",", ".");
    const parsedDsr = parseFloat(cleanNumber);

    if (
      isNaN(parsedDsr) ||
      (isFenderMooring ? parsedDsr < 0 : parsedDsr <= 0)
    ) {
      setErrorMessage(
        isFenderMooring
          ? "Masukkan angka Final DSR yang valid (minimal 0)."
          : "Masukkan tonase realisasi Final DSR yang valid (angka lebih dari 0).",
      );
      return;
    }

    if (!completeDate) {
      setErrorMessage(
        `Tanggal selesai ${actionTerm.toLowerCase()} wajib diisi.`,
      );
      return;
    }

    setErrorMessage(null);
    setIsSubmitting(true);
    try {
      const result = await onComplete(order.id, completeDate, parsedDsr);
      if (typeof result === "string") {
        setErrorMessage(result);
        return;
      }
      if (result !== false) {
        onClose();
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={true}
      onClose={onClose}
      icon={CheckCircle2}
      title={`Konfirmasi Selesai ${actionTerm}`}
      description={`Order: ${order.id} • ${order.vessel || order.bargeNomination || "-"} (${serviceLabel})`}
      maxWidth="md">
      <form noValidate onSubmit={(e) => void handleSubmit(e)} className="p-5 space-y-4">
        {/* Banner Info */}
        <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-900 flex items-start gap-2.5">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
          <div className="leading-relaxed">
            Menyelesaikan {actionTerm.toLowerCase()} akan mengunci status
            operasional kapal dan meneruskan order ke bagian{" "}
            <strong>Finance (Siap Ditagihkan)</strong>.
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

        {/* Tanggal Selesai */}
        <DateInput
          required
          label={`Tanggal Selesai ${actionTerm}`}
          value={completeDate}
          onChange={(e) => {
            setCompleteDate(e.target.value);
            if (errorMessage) {setErrorMessage(null);}
          }}
        />

        {/* Final DSR (Realisasi Tonase) */}
        <Input
          type="text"
          required
          label="Final DSR / Realisasi Tonase (MT)"
          startIcon={Scale}
          placeholder="Contoh: 7502"
          value={finalDsr}
          onChange={(e) => {
            setFinalDsr(e.target.value);
            if (errorMessage) {setErrorMessage(null);}
          }}
          helperText={`Estimasi awal dari Sales: ${(order.estimatedTonnage || 0).toLocaleString("id-ID")} MT`}
        />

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
            disabled={hasMissingDocs}
            isLoading={isSubmitting}>
            Selesai {actionTerm} & Lanjutkan ke Finance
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
  if (!isOpen || !order) {return null;}

  return (
    <CompleteLoadingForm
      key={order.id}
      order={order}
      onClose={onClose}
      onComplete={onComplete}
    />
  );
};
