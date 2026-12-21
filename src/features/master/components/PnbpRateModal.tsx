import {
  Landmark,
  ShieldCheck,
  FileText,
  CheckCircle2,
  Truck,
} from "lucide-react";
import { Modal, Button } from "@/components/ui";
import { Input, Select, FileUpload } from "@/components/forms";
import type { PnbpRateModalProps } from "@/types/master/master-data";
import { MASTER_STATUS_OPTIONS } from "@/features/master/constants/master-constants";
import { AlatBeratTierEditor } from "@/features/master/components/AlatBeratTierEditor";

export const PnbpRateModal = ({
  isOpen,
  editingRate,
  ports,
  formData,
  onFormChange,
  onSave,
  onClose,
  isSaving = false,
  saveError,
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
      description="Konfigurasi tarif PNBP barang ekspor/domestik, pengawasan, Jasa PBM, dan alat berat sesuai ketentuan KSOP di pelabuhan terkait."
      maxWidth="3xl"
    >
      <form noValidate onSubmit={onSave} className="p-5 space-y-4">
        {saveError && (
          <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-xs font-medium text-red-700">
            {saveError}
          </div>
        )}
        {/* Section 1: Informasi Pelabuhan & Legalitas */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <Input
              label="Nama Pelabuhan / Wilayah STS"
              required
              list="pnbp-port-options"
              placeholder="Contoh: Muara Berau / Muara Jawa / Jetty CEP"
              value={formData.portName}
              onChange={(e) =>
                onFormChange({ ...formData, portName: e.target.value })
              }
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

        {/* Section 2: Tarif Jasa Barang */}
        <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl space-y-3">
          <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
            <Landmark className="w-3.5 h-3.5 text-blue-600" />
            Tarif Jasa Barang
          </h4>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Input
              type="number"
              step="any"
              label="Barang Ekspor (Rp / MT)"
              required
              placeholder="1400"
              helperText="Dipakai di layanan Jasa PBM (mis. 1400). RKBM memakai tarif tetap Rp 700/MT."
              value={formData.barangEksporPerTon ?? ""}
              onChange={(e) =>
                onFormChange({
                  ...formData,
                  barangEksporPerTon: e.target.value
                    ? Number(e.target.value)
                    : undefined,
                })
              }
            />

            <Input
              type="number"
              step="any"
              label="Barang Domestik (Rp / MT)"
              required
              placeholder="700"
              helperText="Dipakai di layanan Jasa PBM (mis. 700). RKBM memakai tarif tetap Rp 350/MT."
              value={formData.barangDomestikPerTon ?? ""}
              onChange={(e) =>
                onFormChange({
                  ...formData,
                  barangDomestikPerTon: e.target.value
                    ? Number(e.target.value)
                    : undefined,
                })
              }
            />
          </div>
        </div>

        {/* Section 3: PNBP Jasa PBM */}
        <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl space-y-3">
          <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
            <FileText className="w-3.5 h-3.5 text-blue-600" />
            PNBP Jasa PBM (Opsional)
          </h4>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Input
              type="number"
              step="any"
              label="Jasa PBM — Layanan PBM (Rp / MT)"
              placeholder="58.94"
              helperText="Tarif PNBP Jasa PBM per MT untuk layanan PBM (contoh: 58.94 dari 5.894 × 1%). Terpisah dari PNBP Jasa Alat Berat."
              value={formData.pbmPerTon ?? ""}
              onChange={(e) =>
                onFormChange({
                  ...formData,
                  pbmPerTon: e.target.value
                    ? Number(e.target.value)
                    : undefined,
                })
              }
            />
            <Input
              type="number"
              step="any"
              label="Jasa PBM Muatan — Layanan RKBM (Rp / MT)"
              placeholder={
                formData.pbmPerTon !== undefined
                  ? String(formData.pbmPerTon)
                  : "62.31"
              }
              helperText="Tarif PNBP Jasa PBM Muatan untuk layanan RKBM (contoh: 62.31 dari 6.231 × 1%). Kosongkan bila sama dengan tarif layanan PBM."
              value={formData.rkbmPbmPerTon ?? ""}
              onChange={(e) =>
                onFormChange({
                  ...formData,
                  rkbmPbmPerTon: e.target.value
                    ? Number(e.target.value)
                    : undefined,
                })
              }
            />
          </div>
        </div>

        {/* Section 3b: PNBP Jasa Alat Berat = tabel harga sewa × 20% (PBM, 8 Des 2026) */}
        <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl space-y-3">
          <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
            <Truck className="w-3.5 h-3.5 text-blue-600" />
            PNBP Jasa Alat Berat — Khusus PBM (Opsional)
          </h4>
          <AlatBeratTierEditor
            tiers={formData.alatBeratTiers}
            percent={formData.alatBeratPercent}
            onChange={({ tiers, percent }) =>
              onFormChange({
                ...formData,
                alatBeratTiers: tiers,
                alatBeratPercent: percent,
              })
            }
          />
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
              }
              options={MASTER_STATUS_OPTIONS}
            />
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

        {/* Section 5: Upload Dokumen SK / Surat Edaran PNBP (memakai FileUpload reusable) */}
        <div className="p-3.5 bg-blue-50/50 border border-blue-200/80 rounded-xl space-y-2">
          <FileUpload
            label="Dokumen SK KSOP / Surat Edaran Tarif PNBP (PDF / Gambar)"
            file={formData.pendingDocFile ?? null}
            existingFileName={formData.docName}
            existingFileUrl={formData.docUrl}
            placeholder="Pilih dokumen SK / Surat Edaran (PDF/Gambar)..."
            showClear={Boolean(formData.docName || formData.pendingDocFile)}
            onFileChange={(file) => {
              if (!file) {
                onFormChange({
                  ...formData,
                  docName: undefined,
                  docUrl: undefined,
                  pendingDocFile: null,
                });
                return;
              }
              onFormChange({
                ...formData,
                docName: file.name,
                pendingDocFile: file,
              });
            }}
          />
          <p className="text-[11px] text-slate-500">
            Unggah salinan dokumen resmi dari KSOP sebagai dasar penagihan
            reimbursement PNBP kepada customer.
          </p>
        </div>

        {/* Footer Actions */}
        <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-200">
          <Button
            type="button"
            variant="ghost"
            disabled={isSaving}
            onClick={onClose}
          >
            Batal
          </Button>
          <Button
            type="submit"
            variant="primary"
            leftIcon={CheckCircle2}
            isLoading={isSaving}
          >
            {editingRate ? "Simpan Perubahan" : "Tambahkan Tarif PNBP"}
          </Button>
        </div>
      </form>
    </Modal>
  );
};
