import { FileUpload } from "@/components/forms";
import { ORDER_FILE_UPLOAD_SECTION_ID } from "@/features/jobs/constants/order-form-constants";
import type { OrderDocumentsSectionProps } from "@/types/jobs/jobTypes";

const FileErrorNote = ({ message }: { message?: string | null }) =>
  message ? (
    <p className="text-xs font-semibold text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
      {message}
    </p>
  ) : null;

const FootNote = ({ children }: { children: string }) => (
  <p className="text-[11px] text-slate-400 italic">{children}</p>
);

/** Berkas persyaratan Sales per layanan: SI (PBM & Kepabeanan) atau 3 berkas KSOP (RKBM) */
export const OrderDocumentsSection = ({
  isPbm,
  isRkbm,
  isCustoms,
  spFile,
  setSpFile,
  suratPenunjukanFile,
  setSuratPenunjukanFile,
  suratPermohonanFile,
  setSuratPermohonanFile,
  suratPernyataanFile,
  setSuratPernyataanFile,
  fileError,
}: OrderDocumentsSectionProps) => {
  if (!isPbm && !isRkbm && !isCustoms) {
    return null;
  }

  const rkbmFields = [
    {
      label: "1. Surat Penunjukan",
      file: suratPenunjukanFile,
      onChange: setSuratPenunjukanFile,
      placeholder: "Pilih PDF Surat Penunjukan...",
    },
    {
      label: "2. Surat Permohonan",
      file: suratPermohonanFile,
      onChange: setSuratPermohonanFile,
      placeholder: "Pilih PDF Surat Permohonan...",
    },
    {
      label: "3. Surat Pernyataan",
      file: suratPernyataanFile,
      onChange: setSuratPernyataanFile,
      placeholder: "Pilih PDF Surat Pernyataan...",
    },
  ];

  return (
    <div
      id={ORDER_FILE_UPLOAD_SECTION_ID}
      className={`pt-2 border-t border-slate-100 ${isCustoms ? "space-y-1.5" : "space-y-2"}`}>
      <FileErrorNote message={fileError} />

      {isPbm && (
        <FileUpload
          label="Surat Penunjukan / SI (PDF)"
          required
          file={spFile}
          placeholder="Unggah Surat Penunjukan (PDF)..."
          onFileChange={setSpFile}
        />
      )}

      {isRkbm && (
        <>
          <span className="text-xs font-bold text-slate-800 block">
            Unggah 3 Berkas Permohonan KSOP (PDF):
          </span>
          <div className="grid grid-cols-1 gap-3">
            {rkbmFields.map((item) => (
              <FileUpload
                key={item.label}
                label={item.label}
                required
                file={item.file}
                placeholder={item.placeholder}
                onFileChange={item.onChange}
              />
            ))}
          </div>
          <FootNote>
            * SK RKBM Resmi nantinya akan diunggah oleh tim Operasional setelah
            perizinan disetujui KSOP.
          </FootNote>
        </>
      )}

      {isCustoms && (
        <>
          <FileUpload
            label="Dokumen SI (Shipment Instructions) (PDF)"
            required
            file={spFile}
            placeholder="Unggah Dokumen SI / Shipment Instructions (PDF)..."
            onFileChange={setSpFile}
          />
          <FootNote>
            * Dokumen SI (Shipment Instructions) wajib diunggah sebagai acuan
            data muatan dan perizinan kepabeanan.
          </FootNote>
        </>
      )}
    </div>
  );
};
