import { useMemo, useState, type SubmitEvent } from "react";
import { AlertCircle, FileCheck2, Save } from "lucide-react";
import { Button, Modal } from "@/components/ui";
import { ApiError } from "@/lib/api-client";
import { uploadFile } from "@/lib/file-storage";
import { useOrderStore } from "@/types/stores/order-store";
import { toast } from "@/types/stores/toast-store";
import type { FleetPairData, OrderItem } from "@/types";
import type { UpdateDsrDocFleetPairPayload } from "@/types/Operational/operationalTypes";
import { getErrorMessage } from "@/utils/error";
import {
  formatIndonesianDecimalValue,
  resolveOrderFleetPairs,
} from "../utils/operational-utils";
import { DsrDocUploadControl } from "./molecules/DsrDocUploadControl";

interface UpdateDsrDocsModalProps {
  isOpen: boolean;
  order: OrderItem | null;
  onClose: () => void;
}

interface PairDocDraftState {
  newFile: File | null;
  markDeleted: boolean;
}

const DsrPairDocRow = ({
  index,
  pair,
  fallbackFinalDsr,
  rowState,
  disabled,
  onSelectFile,
  onMarkDelete,
  onUndoDelete,
}: {
  index: number;
  pair: FleetPairData;
  fallbackFinalDsr?: number;
  rowState: PairDocDraftState;
  disabled: boolean;
  onSelectFile: (idx: number, file: File | null) => void;
  onMarkDelete: (idx: number) => void;
  onUndoDelete: (idx: number) => void;
}) => {
  const hasStoredDoc = Boolean(pair.finalDsrDocUrl?.trim());
  const dsrValue = pair.finalDsr ?? fallbackFinalDsr;
  const formattedDsr = formatIndonesianDecimalValue(dsrValue);

  return (
    <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-2.5 text-xs">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="font-bold text-slate-900">
          #{index + 1} {pair.tugBoat || "-"} / {pair.barge || "-"}
        </span>
        <span
          className="px-2 py-0.5 bg-white border border-slate-200 rounded-lg font-mono font-bold text-slate-700 text-[11px]"
          title="Angka Final DSR bersifat read-only">
          Final DSR: {formattedDsr ? `${formattedDsr} MT` : "-"}
        </span>
      </div>

      {!hasStoredDoc && !rowState.markDeleted && (
        <p className="text-[11px] text-slate-500 italic">
          Belum ada dokumen DSR terlampir.
        </p>
      )}

      <DsrDocUploadControl
        index={index}
        tugBoat={pair.tugBoat}
        barge={pair.barge}
        existingDocUrl={pair.finalDsrDocUrl}
        existingDocName={pair.finalDsrDocName}
        newFile={rowState.newFile}
        markDeleted={rowState.markDeleted}
        disabled={disabled}
        onSelectFile={onSelectFile}
        onMarkDelete={onMarkDelete}
        onUndoDelete={onUndoDelete}
      />
    </div>
  );
};

const UpdateDsrDocsForm = ({
  order,
  onClose,
}: {
  order: OrderItem;
  onClose: () => void;
}) => {
  const { updateDsrDocs, fetchOrders } = useOrderStore();
  const resolvedPairs = useMemo(() => resolveOrderFleetPairs(order), [order]);
  const [drafts, setDrafts] = useState<PairDocDraftState[]>(() =>
    resolvedPairs.map(() => ({ newFile: null, markDeleted: false })),
  );
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const hasChanges = drafts.some((d) => Boolean(d.newFile) || d.markDeleted);

  const handleSelectFile = (idx: number, file: File | null) => {
    setDrafts((prev) =>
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

  const handleMarkDelete = (idx: number) => {
    setDrafts((prev) =>
      prev.map((row, i) =>
        i === idx ? { newFile: null, markDeleted: true } : row,
      ),
    );
    if (errorMessage) {
      setErrorMessage(null);
    }
  };

  const handleUndoDelete = (idx: number) => {
    setDrafts((prev) =>
      prev.map((row, i) => (i === idx ? { ...row, markDeleted: false } : row)),
    );
    if (errorMessage) {
      setErrorMessage(null);
    }
  };

  const handleSubmit = async (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isSubmitting) {
      return;
    }
    if (!hasChanges) {
      onClose();
      return;
    }

    setErrorMessage(null);
    setIsSubmitting(true);
    try {
      const fleetPairs: UpdateDsrDocFleetPairPayload[] = await Promise.all(
        resolvedPairs.map(async (pair, idx) => {
          const row = drafts[idx];
          if (row?.newFile) {
            const uploadedUrl = await uploadFile(row.newFile);
            return {
              barge: pair.barge,
              tugBoat: pair.tugBoat,
              finalDsrDocUrl: uploadedUrl,
              finalDsrDocName: row.newFile.name,
            };
          }
          if (row?.markDeleted) {
            return {
              barge: pair.barge,
              tugBoat: pair.tugBoat,
              finalDsrDocUrl: "",
              finalDsrDocName: "",
            };
          }
          return {
            barge: pair.barge,
            tugBoat: pair.tugBoat,
          };
        }),
      );

      await updateDsrDocs(order.id, { fleetPairs });
      toast.success(`Dokumen DSR order ${order.id} berhasil diperbarui.`);
      onClose();
    } catch (err) {
      console.error("Gagal memperbarui dokumen DSR:", err);
      if (err instanceof ApiError && err.status === 409) {
        void fetchOrders();
      }
      const errMsg = getErrorMessage(
        err,
        "Gagal memperbarui dokumen DSR. Silakan coba lagi.",
      );
      setErrorMessage(errMsg);
      toast.error(errMsg);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={true}
      onClose={onClose}
      icon={FileCheck2}
      title="Lengkapi Dokumen DSR"
      description={`Order: ${order.id} • ${order.vessel || order.bargeNomination || "-"} (${order.customer})`}
      maxWidth="lg">
      <form
        noValidate
        onSubmit={(e) => void handleSubmit(e)}
        className="p-5 space-y-4">
        <div className="p-3 bg-blue-50/70 border border-blue-200 rounded-xl flex items-start gap-2.5 text-xs text-blue-900">
          <FileCheck2 className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
          <span className="leading-relaxed">
            Unggah, ganti, atau hapus <strong>Dokumen DSR</strong> per pasangan
            armada. Angka Final DSR dan status order tidak berubah.
          </span>
        </div>

        {errorMessage && (
          <div className="p-3 bg-red-50 border border-red-200 rounded-xl flex items-center gap-2 text-xs text-red-700">
            <AlertCircle className="w-4 h-4 shrink-0 text-red-600" />
            <span>{errorMessage}</span>
          </div>
        )}

        <div className="space-y-2.5 max-h-80 overflow-y-auto pr-0.5">
          {resolvedPairs.map((pair, idx) => (
            <DsrPairDocRow
              key={`${pair.tugBoat}-${pair.barge}-${idx}`}
              index={idx}
              pair={pair}
              fallbackFinalDsr={
                resolvedPairs.length === 1 ? order.finalDsr : undefined
              }
              rowState={drafts[idx] ?? { newFile: null, markDeleted: false }}
              disabled={isSubmitting}
              onSelectFile={handleSelectFile}
              onMarkDelete={handleMarkDelete}
              onUndoDelete={handleUndoDelete}
            />
          ))}
        </div>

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
            variant="primary"
            leftIcon={Save}
            disabled={!hasChanges}
            isLoading={isSubmitting}>
            Simpan Dokumen DSR
          </Button>
        </div>
      </form>
    </Modal>
  );
};

export const UpdateDsrDocsModal = ({
  isOpen,
  order,
  onClose,
}: UpdateDsrDocsModalProps) => {
  if (!isOpen || !order) {
    return null;
  }

  return <UpdateDsrDocsForm key={order.id} order={order} onClose={onClose} />;
};
