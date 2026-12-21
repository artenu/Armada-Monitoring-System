import { FileUpload } from "@/components/forms";
import type { OrderItem } from "@/types";
import type { ReactNode } from "react";

export const PbmFinanceTriggerBlock = ({
  order,
  sofFile,
  setSofFile,
  staleweightFile,
  setStaleweightFile,
  finalDsrFile,
  setFinalDsrFile,
  noDamageFile,
  setNoDamageFile,
  dateField,
}: {
  order: OrderItem;
  sofFile: File | null;
  setSofFile: (f: File | null) => void;
  staleweightFile: File | null;
  setStaleweightFile: (f: File | null) => void;
  finalDsrFile: File | null;
  setFinalDsrFile: (f: File | null) => void;
  noDamageFile: File | null;
  setNoDamageFile: (f: File | null) => void;
  dateField: ReactNode;
}) => {
  const fields = [
    {
      label: "1. Statement of Fact (SOF)",
      file: sofFile,
      onChange: setSofFile,
      docName: order.sofDocName,
      docUrl: order.sofDocUrl,
    },
    {
      label: "2. Stowage Plan",
      file: staleweightFile,
      onChange: setStaleweightFile,
      docName: order.staleweightDocName,
      docUrl: order.staleweightDocUrl,
    },
    {
      label: "3. Final DSR (Dokumen Fisik)",
      file: finalDsrFile,
      onChange: setFinalDsrFile,
      docName: order.finalDsrDocName,
      docUrl: order.finalDsrDocUrl,
    },
    {
      label: "4. No Damage Report",
      file: noDamageFile,
      onChange: setNoDamageFile,
      docName: order.noDamageDocName,
      docUrl: order.noDamageDocUrl,
    },
  ];

  return (
    <div className="grid grid-cols-1 xl:grid-cols-2 gap-3.5">
      {fields.map((item) => (
        <FileUpload
          key={item.label}
          required
          label={item.label}
          file={item.file}
          existingFileName={item.docName}
          existingFileUrl={item.docUrl}
          placeholder="Unggah dokumen PDF..."
          onFileChange={item.onChange}
        />
      ))}
      {dateField}
    </div>
  );
};
