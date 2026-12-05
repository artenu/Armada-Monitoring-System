import { useEffect, useRef, useState } from "react";
import { uploadFile } from "@/lib/file-storage";
import type { OrderItem } from "@/types";
import type { ReplacementDocEntry } from "@/types/jobs/jobTypes";

const REPLACEMENT_DOC_SLOT_MAP: Record<
  string,
  { nameKeys: string[]; urlKeys: string[] }
> = {
  penunjukan: {
    nameKeys: ["rkbmSuratPenunjukanDocName"],
    urlKeys: ["rkbmSuratPenunjukanDocUrl"],
  },
  permohonan: {
    nameKeys: ["rkbmSuratPermohonanDocName"],
    urlKeys: ["rkbmSuratPermohonanDocUrl"],
  },
  pernyataan: {
    nameKeys: ["rkbmSuratPernyataanDocName"],
    urlKeys: ["rkbmSuratPernyataanDocUrl"],
  },
  rkbmMuat: {
    nameKeys: ["rkbmMuatDocName", "rkbmDocName"],
    urlKeys: ["rkbmMuatDocUrl", "rkbmDocUrl"],
  },
  rkbmBongkar: {
    nameKeys: ["rkbmBongkarDocName"],
    urlKeys: ["rkbmBongkarDocUrl"],
  },
  spDoc: {
    nameKeys: ["spDocName", "siDocName"],
    urlKeys: ["spDocUrl", "siDocUrl"],
  },
};

/** Mengelola state pratinjau & unggah berkas pengganti pada halaman edit job order. */
export const useEditJobDocs = (order?: OrderItem) => {
  const initialDocUrl =
    order?.spDocUrl ||
    order?.siDocUrl ||
    order?.rkbmSuratPenunjukanDocUrl ||
    order?.rkbmSuratPermohonanDocUrl ||
    order?.rkbmSuratPernyataanDocUrl ||
    "";
  const initialDocName =
    order?.spDocName ||
    order?.siDocName ||
    order?.rkbmSuratPenunjukanDocName ||
    order?.rkbmSuratPermohonanDocName ||
    order?.rkbmSuratPernyataanDocName ||
    (initialDocUrl ? "Dokumen_Order.pdf" : "Belum ada berkas terlampir");

  const [previewUrl, setPreviewUrl] = useState<string>(initialDocUrl);
  const [previewName, setPreviewName] = useState<string>(initialDocName);
  const [replacementDocs, setReplacementDocs] = useState<
    Record<string, ReplacementDocEntry>
  >({});
  const objectUrlsRef = useRef<string[]>([]);

  useEffect(() => {
    const urls = objectUrlsRef.current;
    return () => {
      urls.forEach((u) => URL.revokeObjectURL(u));
    };
  }, []);

  const handleFileChange = (
    e: React.ChangeEvent<HTMLInputElement>,
    docKey = "spDoc",
  ) => {
    const file = e.target.files?.[0];
    if (!file) {
      return;
    }
    const objUrl = URL.createObjectURL(file);
    objectUrlsRef.current.push(objUrl);
    setReplacementDocs((prev) => {
      const prevEntry = prev[docKey];
      if (prevEntry?.previewUrl.startsWith("blob:")) {
        URL.revokeObjectURL(prevEntry.previewUrl);
      }
      return {
        ...prev,
        [docKey]: {
          file,
          previewUrl: objUrl,
          previewName: file.name,
        },
      };
    });
    if (docKey === "spDoc") {
      setPreviewName(file.name);
      setPreviewUrl(objUrl);
    }
  };

  const uploadReplacementDocs = async (): Promise<Record<string, string>> => {
    const uploadedDocFields: Record<string, string> = {};
    for (const [docKey, entry] of Object.entries(replacementDocs)) {
      const uploadedUrl = await uploadFile(entry.file);
      const slot =
        REPLACEMENT_DOC_SLOT_MAP[docKey] ?? REPLACEMENT_DOC_SLOT_MAP.spDoc;
      for (const key of slot.nameKeys) {
        uploadedDocFields[key] = entry.previewName;
      }
      for (const key of slot.urlKeys) {
        uploadedDocFields[key] = uploadedUrl;
      }
    }
    return uploadedDocFields;
  };

  return {
    previewUrl,
    previewName,
    replacementDocs,
    handleFileChange,
    uploadReplacementDocs,
  };
};
