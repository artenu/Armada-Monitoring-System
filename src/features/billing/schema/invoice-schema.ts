import * as yup from "yup";

export const MAX_INVOICE_FILE_BYTES = 25 * 1024 * 1024; // 25 MB
const ALLOWED_INVOICE_MIME = new Set([
  "application/pdf",
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
]);
const ALLOWED_INVOICE_EXT = /\.(pdf|jpe?g|png|webp|gif)$/i;

export interface InvoiceValidationContext {
  hasExistingDoc?: boolean;
  invoiceNoCheck?: {
    available: boolean;
    message: string;
    checking?: boolean;
  } | null;
}

const getContext = (testCtx: yup.TestContext): InvoiceValidationContext =>
  (testCtx.options.context as InvoiceValidationContext | undefined) ?? {};

export const invoiceSchema = yup.object({
  invoiceNo: yup
    .string()
    .transform((v) => (typeof v === "string" ? v.trim() : v))
    .required("Nomor invoice wajib diisi")
    .max(100, "Nomor invoice maksimal 100 karakter")
    .test("invoice-no-available", "Nomor invoice sudah digunakan.", function (val) {
      if (!val) {
        return true;
      }
      const check = getContext(this).invoiceNoCheck;
      if (!check || check.checking || check.available) {
        return true;
      }
      return this.createError({
        message: check.message || "Nomor invoice sudah digunakan.",
      });
    }),

  billTo: yup
    .string()
    .transform((v) => (typeof v === "string" ? v.trim() : v))
    .required("Nama pihak tertagih (Bill To) wajib diisi")
    .max(200, "Bill To maksimal 200 karakter"),

  invoiceDate: yup.string().required("Tanggal terbit invoice wajib diisi"),

  dueDate: yup
    .string()
    .optional()
    .test(
      "due-after-invoice",
      "Tanggal jatuh tempo tidak boleh sebelum tanggal terbit",
      function (val) {
        const invoiceDate = (this.parent as { invoiceDate?: string })
          .invoiceDate;
        if (!val || !invoiceDate) {
          return true;
        }
        return val >= invoiceDate;
      },
    ),

  customSubtotalInput: yup
    .string()
    .optional()
    .test("valid-subtotal", "Nominal jasa minimal Rp 0", (val) => {
      if (!val || !val.trim()) {
        return true;
      }
      const num = Number(val);
      return Number.isFinite(num) && num >= 0;
    }),

  invoiceFile: yup
    .mixed<File>()
    .nullable()
    .optional()
    .test(
      "invoice-doc-required",
      "Dokumen invoice wajib diunggah (PDF atau gambar)",
      function (val) {
        if (val instanceof File) {
          return true;
        }
        return Boolean(getContext(this).hasExistingDoc);
      },
    )
    .test(
      "invoice-doc-type",
      "Format berkas harus berupa PDF atau gambar (JPG, PNG, WEBP, GIF)",
      (val) => {
        if (!(val instanceof File)) {
          return true;
        }
        return (
          ALLOWED_INVOICE_MIME.has(val.type) ||
          ALLOWED_INVOICE_EXT.test(val.name)
        );
      },
    )
    .test(
      "invoice-doc-size",
      "Ukuran berkas invoice maksimal 25 MB",
      (val) => {
        if (!(val instanceof File)) {
          return true;
        }
        return val.size <= MAX_INVOICE_FILE_BYTES;
      },
    ),

  markAsPaidNow: yup.boolean().default(false),

  paymentDate: yup.string().when("markAsPaidNow", {
    is: true,
    then: (schema) => schema.required("Tanggal dibayar / lunas wajib diisi"),
    otherwise: (schema) => schema.optional(),
  }),

  paymentNotes: yup.string().optional(),
});

export type InvoiceFormData = yup.InferType<typeof invoiceSchema>;
