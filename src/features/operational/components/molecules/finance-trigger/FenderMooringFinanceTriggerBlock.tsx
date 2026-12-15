import { Badge } from "@/components/ui";
import { FileUpload } from "@/components/forms";
import { resolveFenderMooringDetection } from "@/features/operational/utils/operational-utils";
import type { OrderItem } from "@/types";
import type { ReactNode } from "react";

export const FenderMooringFinanceTriggerBlock = ({
  order,
  fenderFile,
  setFenderFile,
  mooringReportFile,
  setMooringReportFile,
  mooringJobOrderFile,
  setMooringJobOrderFile,
  dateField,
}: {
  order: OrderItem;
  fenderFile: File | null;
  setFenderFile: (f: File | null) => void;
  mooringReportFile: File | null;
  setMooringReportFile: (f: File | null) => void;
  mooringJobOrderFile: File | null;
  setMooringJobOrderFile: (f: File | null) => void;
  dateField: ReactNode;
}) => {
  const detection = resolveFenderMooringDetection({
    order,
    fenderFile,
    mooringReportFile,
    mooringJobOrderFile,
  });

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between p-2.5 bg-cyan-50/80 border border-cyan-200 rounded-lg text-xs">
        <span className="text-cyan-900 font-medium">
          Tipe Layanan Terdeteksi:{" "}
          <strong className="text-slate-900">{detection.detectedText}</strong>
        </span>
        <Badge variant="neutral" size="sm" className="bg-white font-mono">
          {detection.badgeText}
        </Badge>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        <FileUpload
          label="1. Form Mooring Report"
          file={mooringReportFile}
          existingFileName={order.mooringReportDocName || order.mooringDocName}
          existingFileUrl={order.mooringReportDocUrl || order.mooringDocUrl}
          placeholder="Unggah dokumen PDF..."
          onFileChange={setMooringReportFile}
        />

        <FileUpload
          label="2. Form Mooring Job Order"
          file={mooringJobOrderFile}
          existingFileName={order.mooringJobOrderDocName}
          existingFileUrl={order.mooringJobOrderDocUrl}
          placeholder="Unggah dokumen PDF..."
          onFileChange={setMooringJobOrderFile}
        />

        <FileUpload
          label="3. Form Proof of Service for Fender Usage"
          file={fenderFile}
          existingFileName={order.fenderDocName}
          existingFileUrl={order.fenderDocUrl}
          placeholder="Unggah dokumen PDF..."
          onFileChange={setFenderFile}
        />
        {dateField}
      </div>
    </div>
  );
};
