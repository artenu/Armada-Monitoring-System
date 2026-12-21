import { useState } from "react";
import { Eye, FileCheck2, FileX2 } from "lucide-react";
import { Button, DocumentPreviewModal } from "@/components/ui";
import {
  getOrderDocumentGroups,
  type OrderDocument,
} from "@/features/operational/utils/order-documents";
import type { OrderItem } from "@/types";
import { cn } from "@/utils/cn";

const fileNameOf = (doc: OrderDocument) =>
  doc.name || doc.url?.split("/").pop() || doc.label;

/** Daftar dokumen Operasional sebuah order, hanya baca (lihat & unduh) */
export const OrderDocumentsList = ({ order }: { order: OrderItem }) => {
  const [preview, setPreview] = useState<OrderDocument | null>(null);
  const groups = getOrderDocumentGroups(order);

  if (groups.length === 0) {
    return (
      <p className="py-8 text-center text-xs text-slate-500">
        Tidak ada dokumen operasional untuk layanan ini.
      </p>
    );
  }

  return (
    <div className="space-y-4">
      {groups.map((group) => (
        <section key={group.title}>
          <h4 className="mb-1.5 text-xs font-bold text-slate-700">
            {group.title}
          </h4>
          <ul className="divide-y divide-slate-100 rounded-xl border border-slate-200">
            {group.docs.map((doc, index) => {
              const Icon = doc.url ? FileCheck2 : FileX2;
              return (
                <li
                  key={`${doc.label}-${index}`}
                  className="flex items-center gap-3 px-3 py-2.5">
                  <Icon
                    className={cn(
                      "h-4 w-4 shrink-0",
                      doc.url ? "text-emerald-600" : "text-slate-300",
                    )}
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-semibold text-slate-800">
                      {doc.label}
                    </p>
                    <p
                      className="truncate text-[11px] text-slate-500"
                      title={doc.url ? fileNameOf(doc) : undefined}>
                      {doc.url
                        ? fileNameOf(doc)
                        : `Belum diunggah${doc.note ? ` (${doc.note})` : ""}`}
                    </p>
                  </div>
                  {doc.url && (
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      leftIcon={Eye}
                      aria-label={`Lihat ${doc.label}`}
                      onClick={() => setPreview(doc)}>
                      Lihat
                    </Button>
                  )}
                </li>
              );
            })}
          </ul>
        </section>
      ))}

      {preview?.url && (
        <DocumentPreviewModal
          url={preview.url}
          fileName={fileNameOf(preview)}
          title={preview.label}
          onClose={() => setPreview(null)}
        />
      )}
    </div>
  );
};
