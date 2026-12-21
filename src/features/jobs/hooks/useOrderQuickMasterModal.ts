import { useState, type FormEvent } from "react";
import type { UseFormSetValue } from "react-hook-form";
import type { OrderFormData } from "@/features/jobs/schema/order-schema";
import { useQuickAddMasterItemMutation } from "@/features/master/hooks/useMasterQueries";
import { toast } from "@/types/stores/toast-store";
import type {
  MasterFormData,
  MasterResourceKey,
  NpwpPreviewData,
} from "@/types/master/master-data";

const INITIAL_QUICK_MASTER_FORM: MasterFormData = {
  nama: "",
  subDetail: "",
  kontak: "",
  picName: "",
  npwpDocName: "",
  npwpDocUrl: "",
  status: "Aktif",
};

/** Mengelola state dan submit modal Quick Add Master Data dari dropdown form order. */
export const useOrderQuickMasterModal = (
  setValue: UseFormSetValue<OrderFormData>,
) => {
  const quickAddMasterMutation = useQuickAddMasterItemMutation();

  const [isQuickMasterOpen, setIsQuickMasterOpen] = useState(false);
  const [quickMasterResource, setQuickMasterResource] =
    useState<MasterResourceKey>("customer");
  const [quickMasterFieldName, setQuickMasterFieldName] =
    useState<keyof OrderFormData>("customer");
  const [onMasterCreatedCallback, setOnMasterCreatedCallback] = useState<
    ((createdName: string) => void) | null
  >(null);
  const [previewNpwp, setPreviewNpwp] = useState<NpwpPreviewData | null>(null);
  const [quickMasterFormData, setQuickMasterFormData] =
    useState<MasterFormData>(INITIAL_QUICK_MASTER_FORM);

  const handleOpenAddNewMaster = (
    resource: MasterResourceKey,
    initialName = "",
    targetField?: keyof OrderFormData,
    onCreated?: (createdName: string) => void,
  ) => {
    setQuickMasterResource(resource);
    setQuickMasterFieldName(targetField || "customer");
    setOnMasterCreatedCallback(() => (onCreated ? onCreated : null));
    setQuickMasterFormData({
      ...INITIAL_QUICK_MASTER_FORM,
      nama: initialName || "",
    });
    setIsQuickMasterOpen(true);
  };

  const handleCloseQuickMaster = () => {
    setIsQuickMasterOpen(false);
    setOnMasterCreatedCallback(null);
  };

  const handleSaveQuickMaster = async (e: FormEvent) => {
    e.preventDefault();
    if (!quickMasterFormData.nama.trim()) {
      toast.error("Nama wajib diisi!");
      return;
    }
    try {
      const createdItem = await quickAddMasterMutation.mutateAsync({
        resource: quickMasterResource,
        name: quickMasterFormData.nama.trim(),
        extra: {
          subDetail: quickMasterFormData.subDetail.trim() || undefined,
          kontak: quickMasterFormData.kontak.trim() || undefined,
          picName: quickMasterFormData.picName.trim() || undefined,
          npwpDocName: quickMasterFormData.npwpDocName,
          npwpDocUrl: quickMasterFormData.npwpDocUrl,
          status: quickMasterFormData.status,
        },
      });

      if (onMasterCreatedCallback) {
        onMasterCreatedCallback(createdItem.nama);
      } else if (quickMasterFieldName) {
        setValue(quickMasterFieldName, createdItem.nama, {
          shouldValidate: true,
        });
        if (
          quickMasterResource === "customer" &&
          quickMasterFieldName === "customer"
        ) {
          setValue("customerPic", createdItem.picName || "", {
            shouldValidate: Boolean(createdItem.picName),
          });
        }
      }

      setIsQuickMasterOpen(false);
      setOnMasterCreatedCallback(null);
    } catch (err) {
      console.error("Gagal menyimpan data master:", err);
      toast.error("Gagal menyimpan data master ke server. Silakan coba lagi.");
    }
  };

  return {
    isQuickMasterOpen,
    quickMasterResource,
    quickMasterFormData,
    setQuickMasterFormData,
    handleAddNewMaster: handleOpenAddNewMaster,
    handleSaveQuickMaster,
    handleCloseQuickMaster,
    previewNpwp,
    setPreviewNpwp,
  };
};
