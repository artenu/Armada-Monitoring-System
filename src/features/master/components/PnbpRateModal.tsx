import { Landmark, ShieldCheck, FileText, CheckCircle2, Upload, X } from "lucide-react";
import { Modal, Button } from "@/components/ui";
import { Input, Select } from "@/components/forms";
import type { PnbpRateModalProps } from "@/types/master/master-data";

export const PnbpRateModal = ({
  isOpen,
  editingRate,
  ports,
  formData,
  onFormChange,
  onSave,
  onClose,
}: PnbpRateModalProps) => {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      icon={Landmark}
      title={
        editingRate
          ? `Edit Tarif PNBP: ${editingRate.portName}`
          : "Tambah Tarif PNBP Pelabuhan Baru"
      }
      description="Konfigurasi tarif PNBP barang ekspor/domestik dan pengawasan STS sesuai ketentuan KSOP di pelabuhan terkait."
      maxWidth="3xl">
      <form onSubmit={onSave} className="p-5 space-y-4">
        {/* Section 1: Informasi Pelabuhan & Legalitas */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Nama Pelabuhan / Wilayah STS <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              list="pnbp-port-options"
              required
              placeholder="Contoh: Muara Berau / Muara Jawa / Jetty CEP"
              value={formData.portName}
              onChange={(e) =>
                onFormChange({ ...formData, portName: e.target.value })
              }
              className="w-full text-xs sm:text-sm px-3 py-2 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium text-slate-900 bg-white"
            />
            <datalist id="pnbp-port-options">
              {ports.map((p) => (
                <option key={p} value={p} />
              ))}
            </datalist>
          </div>

          <Input
            label="Dasar Hukum / SK Acuan"
            startIcon={ShieldCheck}
            placeholder="Contoh: PP No. 15 Tahun 2016 / KSOP..."
            value={formData.skRef || ""}
            onChange={(e) =>
              onFormChange({ ...formData, skRef: e.target.value })
            }
          />
        </div>

        {/* Section 2: Tarif Jasa Barang & Pengawasan STS */}
        <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl space-y-3">
          <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
            <Landmark className="w-3.5 h-3.5 text-blue-600" />
            Tarif Jasa Barang & Pengawasan STS
          </h4>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <Input
              type="number"
              step="any"
              label="Barang Ekspor (Rp / MT)"
              required
              placeholder="1400"
              value={formData.barangEksporPerTon ?? ""}
              onChange={(e) =>
                onFormChange({
                  ...formData,
                  barangEksporPerTon: e.target.value ? Number(e.target.value) : undefined,
                })
              }
            />

            <Input
              type="number"
              step="any"
              label="Barang Domestik (Rp / MT)"
              required
              placeholder="700"
              value={formData.barangDomestikPerTon ?? ""}
              onChange={(e) =>
                onFormChange({
                  ...formData,
                  barangDomestikPerTon: e.target.value ? Number(e.target.value) : undefined,
                })
              }
            />

            <Input
              type="number"
              step="any"
              label="Pengawasan STS 1% (Rp / MT)"
              required
              placeholder="58.94"
              value={formData.pengawasanPerTon ?? ""}
              onChange={(e) =>
                onFormChange({
                  ...formData,
                  pengawasanPerTon: e.target.value ? Number(e.target.value) : undefined,
                })
              }
            />
          </div>
        </div>

        {/* Section 3: PNBP Jasa PBM & Alat Berat (Opsional) */}
        <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl space-y-3">
          <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
            <FileText className="w-3.5 h-3.5 text-blue-600" />
            PNBP Jasa PBM & Alat Berat (Opsional)
          </h4>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Input
              type="number"
              step="any"
              label="Jasa PBM (Rp / MT)"
              placeholder="62.31"
              value={formData.pbmPerTon ?? ""}
              onChange={(e) =>
                onFormChange({
                  ...formData,
                  pbmPerTon: e.target.value ? Number(e.target.value) : undefined,
                })
              }
            />

            <Input
              type="number"
              step="any"
              label="PNBP Alat Berat (Rp / Flat)"
              placeholder="35000000"
              value={formData.alatBeratLumpsum ?? ""}
              onChange={(e) =>
                onFormChange({
                  ...formData,
                  alatBeratLumpsum: e.target.value ? Number(e.target.value) : undefined,
                })
              }
            />
          </div>
        </div>

        {/* Section 4: Status & Catatan */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <Select
              label="Status Tarif"
              value={formData.status}
              onChange={(e) =>
                onFormChange({
                  ...formData,
                  status: e.target.value as "Aktif" | "Nonaktif",
                })
              }>
              <option value="Aktif">Aktif</option>
              <option value="Nonaktif">Nonaktif</option>
            </Select>
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Catatan / Keterangan Pelabuhan
            </label>
            <textarea
              rows={2}
              placeholder="Contoh: Muara Berau STS area, pengawasan 58.94/MT..."
              value={formData.notes || ""}
              onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) =>
                onFormChange({ ...formData, notes: e.target.value })
              }
              className="w-full text-xs sm:text-sm px-3 py-2 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium text-slate-900 bg-white"
            />
          </div>
        </div>

        {/* Section 5: Upload Dokumen SK / Surat Edaran PNBP (MOM 24 Nov 2026 Poin 9) */}
        <div className="p-3.5 bg-blue-50/50 border border-blue-200/80 rounded-xl space-y-2">
          <label className="block text-xs font-semibold text-slate-800">
            Dokumen SK KSOP / Surat Edaran Tarif PNBP (PDF / Gambar)
          </label>
          <div className="flex items-center gap-2">
            <label className="flex-1 flex items-center gap-2 px-3 py-2 border border-dashed border-blue-300 hover:border-blue-500 rounded-lg cursor-pointer bg-white transition-colors">
              <Upload className="w-4 h-4 text-blue-600 shrink-0" />
              <span className="text-xs text-slate-700 truncate">
                {formData.docName || "Pilih dokumen SK / Surat Edaran (PDF/Gambar)..."}
              </span>
              <input
                type="file"
                accept=".pdf,.jpg,.jpeg,.png,.webp"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) {
                    onFormChange({
                      ...formData,
                      docName: file.name,
                      docUrl: URL.createObjectURL(file),
                      pendingDocFile: file,
                    });
                  }
                }}
              />
            </label>
            {formData.docName && (
              <button
                type="button"
                onClick={() =>
                  onFormChange({
                    ...formData,
                    docName: undefined,
                    docUrl: undefined,
                    pendingDocFile: null,
                  })
                }
                title="Hapus Dokumen"
                className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
          <p className="text-[11px] text-slate-500">
            Unggah salinan dokumen resmi dari KSOP sebagai dasar penagihan reimbursement PNBP kepada customer.
          </p>
        </div>

        {/* Footer Actions */}
        <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-200">
          <Button type="button" variant="ghost" onClick={onClose}>
            Batal
          </Button>
          <Button type="submit" variant="primary" leftIcon={CheckCircle2}>
            {editingRate ? "Simpan Perubahan" : "Tambahkan Tarif PNBP"}
          </Button>
        </div>
      </form>
    </Modal>
  );
};
