import { Modal, Button } from "@/components/ui";
import { Input, Select, FileUpload } from "@/components/forms";
import type { MasterItemModalProps } from "@/types/master/master-data";
import { MASTER_STATUS_OPTIONS } from "@/features/master/constants/master-constants";
import { uploadFile } from "@/lib/file-storage";
import { toast } from "@/stores/toast-store";
import { getErrorMessage } from "@/utils/error";

export const MasterItemModal = ({
  isOpen,
  editingItem,
  activeTab,
  currentConfig,
  formData,
  onFormDataChange,
  onSave,
  onClose,
  onPreviewNpwp,
  isSaving = false,
  nameError,
  saveError,
}: MasterItemModalProps) => {
  if (!isOpen) {
    return null;
  }

  return (
    <Modal
      isOpen={true}
      onClose={onClose}
      title={
        editingItem
          ? `Edit ${currentConfig.label}`
          : `Tambah ${currentConfig.label}`
      }
      maxWidth="md"
    >
      <form noValidate onSubmit={onSave} className="p-5 space-y-4">
        {saveError && (
          <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-xs font-medium text-red-700">
            {saveError}
          </div>
        )}
        <Input
          required
          label={`Nama ${currentConfig.label}`}
          placeholder={`Masukkan nama ${currentConfig.label}`}
          value={formData.nama}
          error={nameError || undefined}
          onChange={(e) =>
            onFormDataChange({ ...formData, nama: e.target.value })
          }
        />

        {activeTab === "customer" && (
          <>
            <Input
              label="Nama Lengkap Resmi Perusahaan"
              placeholder="Contoh: PT Alfara Delta Persada"
              value={formData.namaLengkap ?? ""}
              onChange={(e) =>
                onFormDataChange({ ...formData, namaLengkap: e.target.value })
              }
            />
          </>
        )}

        <Input
          label={currentConfig.subDetailLabel}
          placeholder={currentConfig.subDetailPlaceholder}
          value={formData.subDetail}
          onChange={(e) =>
            onFormDataChange({ ...formData, subDetail: e.target.value })
          }
        />

        {/* Upload Berkas NPWP Khusus Customer (memakai FileUpload reusable) */}
        {activeTab === "customer" && (
          <FileUpload
            label="Berkas Dokumen NPWP (PDF / Gambar)"
            existingFileName={formData.npwpDocName || undefined}
            existingFileUrl={formData.npwpDocUrl || undefined}
            placeholder="Upload Berkas NPWP..."
            showClear={Boolean(formData.npwpDocName)}
            onFileChange={(file) => {
              if (!file) {
                onFormDataChange((prev) => ({
                  ...prev,
                  npwpDocName: "",
                  npwpDocUrl: "",
                }));
                return;
              }
              uploadFile(file)
                .then((url) =>
                  onFormDataChange((prev) => ({
                    ...prev,
                    npwpDocName: file.name,
                    npwpDocUrl: url,
                  })),
                )
                .catch((err: unknown) => {
                  console.error("Gagal mengunggah NPWP:", err);
                  toast.error(
                    getErrorMessage(
                      err,
                      "Gagal mengunggah berkas NPWP. Silakan coba lagi.",
                    ),
                  );
                });
            }}
          />
        )}

        {activeTab === "customer" && formData.npwpDocName && (
          <div className="flex justify-end -mt-2">
            <Button
              type="button"
              size="xs"
              variant="outline"
              onClick={() =>
                onPreviewNpwp({
                  customerName: formData.nama || "Customer",
                  docName: formData.npwpDocName,
                  docUrl: formData.npwpDocUrl || "/sample-sp.pdf",
                })
              }
            >
              Pratinjau NPWP dalam Modal
            </Button>
          </div>
        )}

        {activeTab === "customer" && (
          <>
            <Input
              label="Nama PIC Customer"
              placeholder="Contoh: Bpk. Hendra Gunawan"
              value={formData.picName}
              onChange={(e) =>
                onFormDataChange({ ...formData, picName: e.target.value })
              }
            />
            <Input
              label="Kontak PIC (No. HP / WA)"
              placeholder="Contoh: 0812-3456-7890"
              value={formData.kontak}
              onChange={(e) =>
                onFormDataChange({ ...formData, kontak: e.target.value })
              }
            />
          </>
        )}

        <Select
          label="Status"
          value={formData.status}
          onChange={(e) =>
            onFormDataChange({
              ...formData,
              status: e.target.value as "Aktif" | "Nonaktif",
            })
          }
          options={MASTER_STATUS_OPTIONS}
        />

        <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
          <Button
            variant="outline"
            type="button"
            disabled={isSaving}
            onClick={onClose}
          >
            Batal
          </Button>
          <Button variant="primary" type="submit" isLoading={isSaving}>
            Simpan
          </Button>
        </div>
      </form>
    </Modal>
  );
};
