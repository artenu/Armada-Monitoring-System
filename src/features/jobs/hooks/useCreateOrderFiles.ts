import { useState } from "react";
import type { CreateOrderModalFiles, OrderItem } from "@/types";
import type { OrderFormData } from "@/features/jobs/schema/order-schema";
import { validateOrderFiles } from "@/features/jobs/schema/order-validation";
import { buildOrderFilesPayload } from "@/features/jobs/utils/create-order-modal-utils";
import { toast } from "@/types/stores/toast-store";
import { ORDER_FILE_UPLOAD_SECTION_ID } from "@/features/jobs/constants/order-form-constants";

/** Mengelola state berkas lampiran pada modal pembuatan/duplikasi order sales. */
export const useCreateOrderFiles = (initialData?: OrderItem | null) => {
  const [spFile, setSpFile] = useState<File | null>(null);
  const [rkbmFile, setRkbmFile] = useState<File | null>(null);
  const [rkbmBongkarFile, setRkbmBongkarFile] = useState<File | null>(null);
  const [suratPenunjukanFile, setSuratPenunjukanFile] = useState<File | null>(
    null,
  );
  const [suratPermohonanFile, setSuratPermohonanFile] = useState<File | null>(
    null,
  );
  const [suratPernyataanFile, setSuratPernyataanFile] = useState<File | null>(
    null,
  );
  const [fileError, setFileError] = useState<string | null>(null);

  const resetFiles = () => {
    setSpFile(null);
    setRkbmFile(null);
    setRkbmBongkarFile(null);
    setSuratPenunjukanFile(null);
    setSuratPermohonanFile(null);
    setSuratPernyataanFile(null);
    setFileError(null);
  };

  const prepareFilesForSubmit = async (
    data: OrderFormData,
  ): Promise<CreateOrderModalFiles | null> => {
    const errorMsg = validateOrderFiles({
      data,
      spFile,
      rkbmFile,
      suratPenunjukanFile,
      suratPermohonanFile,
      suratPernyataanFile,
      isEdit: Boolean(initialData),
    });

    if (errorMsg) {
      setFileError(errorMsg);
      toast.error(errorMsg);
      window.setTimeout(() => {
        document
          .getElementById(ORDER_FILE_UPLOAD_SECTION_ID)
          ?.scrollIntoView({ behavior: "smooth", block: "center" });
      }, 50);
      return null;
    }

    setFileError(null);
    try {
      return await buildOrderFilesPayload({
        spFile,
        rkbmFile,
        rkbmBongkarFile,
        suratPenunjukanFile,
        suratPermohonanFile,
        suratPernyataanFile,
        initialData,
      });
    } catch (err) {
      console.error("Gagal mengunggah berkas order:", err);
      setFileError("Gagal mengunggah berkas. Silakan coba lagi.");
      return null;
    }
  };

  return {
    spFile,
    setSpFile,
    rkbmFile,
    setRkbmFile,
    rkbmBongkarFile,
    setRkbmBongkarFile,
    suratPenunjukanFile,
    setSuratPenunjukanFile,
    suratPermohonanFile,
    setSuratPermohonanFile,
    suratPernyataanFile,
    setSuratPernyataanFile,
    fileError,
    resetFiles,
    prepareFilesForSubmit,
  };
};
