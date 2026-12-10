import { useState, type FormEvent } from "react";
import { AlertTriangle, XCircle } from "lucide-react";
import { Button, Modal } from "@/components/ui";
import { Select } from "@/components/forms";
import { SERVICE_SHORT_LABELS, getServiceCategory } from "@/data/service-constants";
import {
  CANCEL_REASON_CATEGORIES,
  CANCEL_REASON_MAX_LENGTH,
  CANCEL_REASON_MIN_LENGTH,
} from "@/data/order-status";
import { cn } from "@/utils/cn";
import type { CancelOrderModalProps, OrderItem } from "@/types";

type CancelOrderFormProps = Omit<CancelOrderModalProps, "isOpen" | "order"> & {
  order: OrderItem;
};

const CancelOrderForm = ({ order, onClose, onConfirm }: CancelOrderFormProps) => {
  const [category, setCategory] = useState("");
  const [reason, setReason] = useState("");
  const [errors, setErrors] = useState<{ category?: string; reason?: string }>(
    {},
  );
  const [submitError, setSubmitError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const trimmedReason = reason.trim();
  const armada =
    [order.tugBoat, order.bargeNomination].filter(Boolean).join(" / ") ||
    order.vessel ||
    "-";

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const nextErrors: typeof errors = {};
    if (!category) {
      nextErrors.category = "Pilih kategori alasan pembatalan";
    }
    if (trimmedReason.length < CANCEL_REASON_MIN_LENGTH) {
      nextErrors.reason = `Tulis keterangan pembatalan (minimal ${CANCEL_REASON_MIN_LENGTH} karakter)`;
    }
    setErrors(nextErrors);
    if (nextErrors.category || nextErrors.reason) {
      return;
    }

    setIsSubmitting(true);
    setSubmitError("");
    const result = await onConfirm(order.id, {
      category,
      reason: trimmedReason,
    });
    setIsSubmitting(false);
    if (result === true) {
      onClose();
    } else {
      setSubmitError(result);
    }
  };

  return (
    <form
      noValidate
      onSubmit={(e) => void handleSubmit(e)}
      className="p-5 space-y-4">
      {/* Ringkasan order yang akan dibatalkan */}
      <dl className="grid grid-cols-2 gap-x-4 gap-y-2 rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs">
        <div>
          <dt className="text-slate-500">Customer</dt>
          <dd className="font-semibold text-slate-900">{order.customer || "-"}</dd>
        </div>
        <div>
          <dt className="text-slate-500">Layanan</dt>
          <dd className="font-semibold text-slate-900">
            {SERVICE_SHORT_LABELS[getServiceCategory(order.service)]}
          </dd>
        </div>
        <div>
          <dt className="text-slate-500">Armada / Kapal</dt>
          <dd className="font-semibold text-slate-900">{armada}</dd>
        </div>
        <div>
          <dt className="text-slate-500">Status sekarang</dt>
          <dd className="font-semibold text-slate-900">{order.status}</dd>
        </div>
      </dl>

      {/* Peringatan dampak */}
      <div className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-3 text-xs leading-relaxed text-red-900">
        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
        <p>
          Order yang dibatalkan <strong>tidak bisa diproses lagi</strong> dan
          tidak akan diteruskan ke Finance. Data, dokumen, dan riwayatnya tetap
          tersimpan dan bisa dilihat di tab <strong>Dibatalkan</strong>.
        </p>
      </div>

      <Select
        label="Kategori alasan"
        required
        value={category}
        onValueChange={(value) => {
          setCategory(value);
          setErrors((prev) => ({ ...prev, category: undefined }));
        }}
        options={[...CANCEL_REASON_CATEGORIES]}
        placeholder="Pilih kategori"
        error={errors.category}
      />

      <div>
        <label
          htmlFor="cancel-order-reason"
          className="mb-1.5 block text-xs font-semibold text-slate-700">
          Keterangan pembatalan <span className="text-red-600">*</span>
        </label>
        <textarea
          id="cancel-order-reason"
          rows={3}
          maxLength={CANCEL_REASON_MAX_LENGTH}
          value={reason}
          onChange={(e) => {
            setReason(e.target.value);
            setErrors((prev) => ({ ...prev, reason: undefined }));
          }}
          placeholder="Contoh: Customer membatalkan muatan karena kapal dialihkan ke pelabuhan lain (konfirmasi via email 10 Des)."
          aria-invalid={Boolean(errors.reason)}
          className={cn(
            "w-full rounded-lg border bg-white px-3 py-2 text-xs sm:text-sm font-medium text-slate-900 focus:outline-none focus:ring-2",
            errors.reason
              ? "border-red-400 focus:ring-red-200"
              : "border-slate-300 focus:ring-blue-500",
          )}
        />
        <div className="mt-1 flex items-start justify-between gap-2 text-[11px]">
          <span className={errors.reason ? "text-red-600" : "text-slate-500"}>
            {errors.reason ??
              "Tulis sejelas mungkin: siapa yang meminta, kapan, dan sebabnya."}
          </span>
          <span className="shrink-0 text-slate-400">
            {reason.length}/{CANCEL_REASON_MAX_LENGTH}
          </span>
        </div>
      </div>

      {submitError && (
        <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
          {submitError}
        </p>
      )}

      <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
        <Button
          type="button"
          variant="outline"
          onClick={onClose}
          disabled={isSubmitting}>
          Kembali
        </Button>
        <Button
          type="submit"
          variant="danger"
          leftIcon={XCircle}
          isLoading={isSubmitting}>
          Batalkan Order
        </Button>
      </div>
    </form>
  );
};

/** Batalkan order dari Operasional: kategori alasan + keterangan wajib */
export const CancelOrderModal = ({
  isOpen,
  order,
  onClose,
  onConfirm,
}: CancelOrderModalProps) => {
  if (!isOpen || !order) {
    return null;
  }
  return (
    <Modal
      isOpen
      onClose={onClose}
      icon={XCircle}
      title={`Batalkan Order ${order.id}?`}
      description="Pembatalan dicatat di riwayat order beserta alasannya."
      maxWidth="lg">
      <CancelOrderForm
        key={order.id}
        order={order}
        onClose={onClose}
        onConfirm={onConfirm}
      />
    </Modal>
  );
};
