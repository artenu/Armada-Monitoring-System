import { useState } from "react";
import { useForm, useWatch, type Resolver } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import {
  RETURN_BOTH,
  returnOrderSchema,
  type ReturnOrderFormValues,
} from "@/features/billing/schema/return-order-schema";
import type { OrderItem, ReturnOrderPayload } from "@/types";

export interface UseReturnOrderFormOptions {
  order: OrderItem;
  onClose: () => void;
  /** true bila berhasil; string = pesan error dari server */
  onConfirm: (
    orderId: string,
    payload: ReturnOrderPayload,
  ) => Promise<true | string>;
}

const DEFAULT_VALUES: ReturnOrderFormValues = {
  target: null,
  reason: "",
  opsReason: "",
};

/** State & validasi form "Kembalikan untuk Revisi"; modal hanya menampilkan */
export const useReturnOrderForm = ({
  order,
  onClose,
  onConfirm,
}: UseReturnOrderFormOptions) => {
  const [submitError, setSubmitError] = useState("");
  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ReturnOrderFormValues>({
    resolver: yupResolver(returnOrderSchema) as Resolver<ReturnOrderFormValues>,
    defaultValues: DEFAULT_VALUES,
  });

  const target = useWatch({ control, name: "target" });
  const isBoth = target === RETURN_BOTH;

  const submit = handleSubmit(async (values) => {
    if (!values.target) {
      return;
    }
    setSubmitError("");
    const result = await onConfirm(order.id, {
      target: values.target,
      reason: values.reason.trim(),
      ...(values.target === RETURN_BOTH
        ? { opsReason: values.opsReason.trim() }
        : {}),
    });
    if (result === true) {
      onClose();
    } else {
      setSubmitError(result);
    }
  });

  return {
    register,
    errors,
    target,
    isBoth,
    isSubmitting,
    submitError,
    submit,
  };
};

export type ReturnOrderFormState = ReturnType<typeof useReturnOrderForm>;
