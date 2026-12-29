import * as yup from "yup";
import {
  RETURN_REASON_MAX_LENGTH,
  RETURN_REASON_MIN_LENGTH,
} from "@/data/order-status";
import type { ReturnTarget } from "@/types";

export const RETURN_BOTH: ReturnTarget = "Sales & Operasional";

export const RETURN_TARGETS: readonly ReturnTarget[] = [
  "Operasional",
  "Sales",
  RETURN_BOTH,
];

export interface ReturnOrderFormValues {
  target: ReturnTarget | null;
  /** Alasan untuk tim tujuan; bila dua tim, ini bagian Sales */
  reason: string;
  /** Hanya untuk "Sales & Operasional": bagian Operasional */
  opsReason: string;
}

const REASON_MESSAGE = `Tulis apa yang salah (minimal ${RETURN_REASON_MIN_LENGTH} karakter)`;

const reasonRule = () =>
  yup
    .string()
    .trim()
    .required(REASON_MESSAGE)
    .min(RETURN_REASON_MIN_LENGTH, REASON_MESSAGE)
    .max(RETURN_REASON_MAX_LENGTH, `Maksimal ${RETURN_REASON_MAX_LENGTH} karakter`);

/** Sama dengan validasi backend (ReturnOrderDto): alasan 5–500 karakter per tim */
export const returnOrderSchema = yup.object({
  target: yup
    .mixed<ReturnTarget>()
    .oneOf([...RETURN_TARGETS], "Pilih tim yang harus memperbaiki")
    .required("Pilih tim yang harus memperbaiki"),
  reason: reasonRule(),
  opsReason: yup.string().when("target", {
    is: RETURN_BOTH,
    then: () => reasonRule(),
    otherwise: (schema) => schema.strip(),
  }),
});
