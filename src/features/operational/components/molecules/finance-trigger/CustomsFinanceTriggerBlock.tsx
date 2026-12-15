import { FileUpload } from "@/components/forms";
import type { OrderItem } from "@/types";
import type { ReactNode } from "react";

export const CustomsFinanceTriggerBlock = ({
  order,
  pebFile,
  setPebFile,
  npeFile,
  setNpeFile,
  cooFile,
  setCooFile,
  dateField,
}: {
  order: OrderItem;
  pebFile: File | null;
  setPebFile: (f: File | null) => void;
  npeFile: File | null;
  setNpeFile: (f: File | null) => void;
  cooFile: File | null;
  setCooFile: (f: File | null) => void;
  dateField: ReactNode;
}) => (
  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
    <FileUpload
      required
      label="Dokumen PEB (Pemberitahuan Ekspor)"
      file={pebFile}
      existingFileName={order.pebDocName}
      existingFileUrl={order.pebDocUrl}
      placeholder="Unggah dokumen PDF..."
      onFileChange={setPebFile}
    />
    <FileUpload
      required
      label="Dokumen NPE (Nota Pelayanan Ekspor)"
      file={npeFile}
      existingFileName={order.npeDocName}
      existingFileUrl={order.npeDocUrl}
      placeholder="Unggah dokumen PDF..."
      onFileChange={setNpeFile}
    />
    {order.includeCoo && (
      <FileUpload
        required
        label="Dokumen COO (Certificate of Origin)"
        file={cooFile}
        existingFileName={order.cooDocName}
        existingFileUrl={order.cooDocUrl}
        placeholder="Unggah dokumen PDF..."
        onFileChange={setCooFile}
      />
    )}
    {dateField}
  </div>
);
