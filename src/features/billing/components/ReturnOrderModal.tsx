import { useState, type FormEvent } from "react";
import { Undo2 } from "lucide-react";
import { Button, Modal } from "@/components/ui";
import {
  RETURN_REASON_MAX_LENGTH,
  RETURN_REASON_MIN_LENGTH,
} from "@/data/order-status";
import type { OrderItem, ReturnOrderPayload, ReturnTarget } from "@/types";
import { cn } from "@/utils/cn";

interface ReturnOrderModalProps {
  order: OrderItem;
  onClose: () => void;
  /** true bila berhasil; string = pesan error */
  onConfirm: (
    orderId: string,
    payload: ReturnOrderPayload,
  ) => Promise<true | string>;
}

const TARGETS: Array<{ value: ReturnTarget; hint: string }> = [
  {
    value: "Operasional",
    hint: "Dokumen, Final DSR, tanggal selesai, atau salah layanan",
  },
  {
    value: "Sales",
    hint: "Customer, End User, armada, rute, tonase, atau tarif",
  },
  {
    value: "Sales & Operasional",
    hint: "Keduanya salah: Sales memperbaiki dulu, lalu otomatis ke Operasional",
  },
];

interface ReasonFieldProps {
  id: string;
  label: string;
  placeholder: string;
  value: string;
  error?: string;
  onChange: (value: string) => void;
}

const ReasonField = ({
  id,
  label,
  placeholder,
  value,
  error,
  onChange,
}: ReasonFieldProps) => (
  <div>
    <label
      htmlFor={id}
      className="mb-1.5 block text-xs font-semibold text-slate-700">
      {label} <span className="text-red-600">*</span>
    </label>
    <textarea
      id={id}
      rows={3}
      maxLength={RETURN_REASON_MAX_LENGTH}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      aria-invalid={Boolean(error)}
      className={cn(
        "w-full rounded-lg border bg-white px-3 py-2 text-xs sm:text-sm font-medium text-slate-900 focus:outline-none focus:ring-2",
        error
          ? "border-red-400 focus:ring-red-200"
          : "border-slate-300 focus:ring-blue-500",
      )}
    />
    {error && <p className="mt-1 text-[11px] text-red-600">{error}</p>}
  </div>
);

const SALES_EXAMPLE = "Contoh: Tarif di order Rp 250, di kontrak Rp 300 per MT.";
const OPS_EXAMPLE =
  "Contoh: Final DSR di sistem 7.300 MT, di dokumen DSR 7.030 MT.";

const reasonError = (value: string) =>
  value.trim().length < RETURN_REASON_MIN_LENGTH
    ? `Tulis apa yang salah (minimal ${RETURN_REASON_MIN_LENGTH} karakter)`
    : undefined;

/** Finance mengembalikan order yang datanya salah: pilih tim tujuan + alasan wajib */
export const ReturnOrderModal = ({
  order,
  onClose,
  onConfirm,
}: ReturnOrderModalProps) => {
  const [target, setTarget] = useState<ReturnTarget | null>(null);
  const [reason, setReason] = useState("");
  const [opsReason, setOpsReason] = useState("");
  const [errors, setErrors] = useState<{
    target?: string;
    reason?: string;
    opsReason?: string;
  }>({});
  const isBoth = target === "Sales & Operasional";
  const [submitError, setSubmitError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const nextErrors = {
      target: target ? undefined : "Pilih tim yang harus memperbaiki",
      reason: reasonError(reason),
      opsReason: isBoth ? reasonError(opsReason) : undefined,
    };
    setErrors(nextErrors);
    if (!target || nextErrors.reason || nextErrors.opsReason) {
      return;
    }
    setIsSubmitting(true);
    setSubmitError("");
    const result = await onConfirm(order.id, {
      target,
      reason: reason.trim(),
      ...(isBoth ? { opsReason: opsReason.trim() } : {}),
    });
    setIsSubmitting(false);
    if (result === true) {
      onClose();
    } else {
      setSubmitError(result);
    }
  };

  return (
    <Modal
      isOpen
      onClose={onClose}
      icon={Undo2}
      title={`Kembalikan ${order.id} untuk Revisi`}
      description={`${order.customer} • ${order.vessel || order.bargeNomination || "-"}`}
      maxWidth="lg">
      <form
        noValidate
        onSubmit={(e) => void handleSubmit(e)}
        className="space-y-4 overflow-y-auto p-5">
        <p className="text-xs leading-relaxed text-slate-600">
          Order tidak bisa ditagih sampai datanya diperbaiki dan dikirim kembali.
          Dokumen yang sudah diunggah tetap tersimpan.
        </p>

        <fieldset>
          <legend className="mb-1.5 text-xs font-semibold text-slate-700">
            Siapa yang harus memperbaiki?{" "}
            <span className="text-red-600">*</span>
          </legend>
          <div className="grid gap-2 sm:grid-cols-2">
            {TARGETS.map(({ value, hint }) => (
              <label
                key={value}
                className={cn(
                  "last:sm:col-span-2 flex cursor-pointer items-start gap-2.5 rounded-xl border p-3 transition-colors",
                  target === value
                    ? "border-red-500 bg-red-50"
                    : "border-slate-200 hover:bg-slate-50",
                )}>
                <input
                  type="radio"
                  name="revision-target"
                  value={value}
                  checked={target === value}
                  onChange={() => {
                    setTarget(value);
                    setErrors((prev) => ({ ...prev, target: undefined }));
                  }}
                  className="mt-0.5 accent-red-600"
                />
                <span>
                  <span className="block text-xs font-bold text-slate-900">
                    {value}
                  </span>
                  <span className="block text-[11px] text-slate-500">
                    {hint}
                  </span>
                </span>
              </label>
            ))}
          </div>
          {errors.target && (
            <p className="mt-1 text-[11px] text-red-600">{errors.target}</p>
          )}
        </fieldset>

        <ReasonField
          id="return-order-reason"
          label={isBoth ? "Yang harus diperbaiki Sales" : "Apa yang salah?"}
          placeholder={target === "Operasional" ? OPS_EXAMPLE : SALES_EXAMPLE}
          value={reason}
          error={errors.reason}
          onChange={(value) => {
            setReason(value);
            setErrors((prev) => ({ ...prev, reason: undefined }));
          }}
        />
        {isBoth && (
          <ReasonField
            id="return-order-ops-reason"
            label="Yang harus diperbaiki Operasional"
            placeholder={OPS_EXAMPLE}
            value={opsReason}
            error={errors.opsReason}
            onChange={(value) => {
              setOpsReason(value);
              setErrors((prev) => ({ ...prev, opsReason: undefined }));
            }}
          />
        )}

        {submitError && (
          <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
            {submitError}
          </p>
        )}

        <div className="flex items-center justify-end gap-2 border-t border-slate-100 pt-3">
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
            disabled={isSubmitting}>
            Batal
          </Button>
          <Button
            type="submit"
            variant="danger"
            leftIcon={Undo2}
            isLoading={isSubmitting}>
            Kembalikan Order
          </Button>
        </div>
      </form>
    </Modal>
  );
};
