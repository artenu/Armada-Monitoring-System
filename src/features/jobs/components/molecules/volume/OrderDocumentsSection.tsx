import { FileUpload } from "@/components/forms";
import type { OrderDocumentsSectionProps } from "@/types/jobs/jobTypes";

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
}: OrderDocumentsSectionProps) => {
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
    <>
      {isPbm && (
        <div className="pt-2 border-t border-slate-100">
          <FileUpload
            label="Surat Penunjukan / SI (PDF)"
            required
            file={spFile}
            placeholder="Unggah Surat Penunjukan (PDF)..."
            onFileChange={setSpFile}
          />
        </div>
      )}

      {isRkbm && (
        <div className="pt-2 border-t border-slate-100 space-y-2">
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
          <p className="text-[11px] text-slate-400 italic">
            * SK RKBM Resmi nantinya akan diunggah oleh tim Operasional setelah
            perizinan disetujui KSOP.
          </p>
        </div>
      )}

      {isCustoms && (
        <div className="pt-2 border-t border-slate-100 space-y-1">
          <FileUpload
            label="Dokumen SI (Shipment Instructions) (PDF)"
            required
            file={spFile}
            placeholder="Unggah Dokumen SI / Shipment Instructions (PDF)..."
            onFileChange={setSpFile}
          />
          <p className="text-[11px] text-slate-400 italic">
            * Dokumen SI (Shipment Instructions) wajib diunggah sebagai acuan
            data muatan dan perizinan kepabeanan.
          </p>
        </div>
      )}
    </>
  );
};
