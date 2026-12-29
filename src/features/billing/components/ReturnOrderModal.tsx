import { Undo2 } from "lucide-react";
import { Button, Modal } from "@/components/ui";
import {
  useReturnOrderForm,
  type UseReturnOrderFormOptions,
} from "@/features/billing/hooks/useReturnOrderForm";
import { ReturnTargetPicker } from "@/features/billing/components/molecules/return-order/ReturnTargetPicker";
import { ReturnReasonField } from "@/features/billing/components/molecules/return-order/ReturnReasonField";

const SALES_EXAMPLE = "Contoh: Tarif di order Rp 250, di kontrak Rp 300 per MT.";
const OPS_EXAMPLE =
  "Contoh: Final DSR di sistem 7.300 MT, di dokumen DSR 7.030 MT.";

/** Finance mengembalikan order yang datanya salah: pilih tim tujuan + alasan wajib */
export const ReturnOrderModal = (props: UseReturnOrderFormOptions) => {
  const { order, onClose } = props;
  const { register, errors, target, isBoth, isSubmitting, submitError, submit } =
    useReturnOrderForm(props);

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
        onSubmit={(e) => void submit(e)}
        className="space-y-4 overflow-y-auto p-5">
        <p className="text-xs leading-relaxed text-slate-600">
          Order tidak bisa ditagih sampai datanya diperbaiki dan dikirim kembali.
          Dokumen yang sudah diunggah tetap tersimpan.
        </p>

        <ReturnTargetPicker
          selected={target}
          error={errors.target?.message}
          registration={register("target")}
        />

        <ReturnReasonField
          id="return-order-reason"
          label={isBoth ? "Yang harus diperbaiki Sales" : "Apa yang salah?"}
          placeholder={target === "Operasional" ? OPS_EXAMPLE : SALES_EXAMPLE}
          error={errors.reason?.message}
          registration={register("reason")}
        />
        {isBoth && (
          <ReturnReasonField
            id="return-order-ops-reason"
            label="Yang harus diperbaiki Operasional"
            placeholder={OPS_EXAMPLE}
            error={errors.opsReason?.message}
            registration={register("opsReason")}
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
