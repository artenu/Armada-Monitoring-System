import { useState, useEffect, type SubmitEvent } from "react";
import type { OrderStatus } from "@/types";
import { getMasterAgentList } from "@/data/operational-data";
import { masterService } from "@/features/master/services/master-service";
import {
  isRkbmService,
  isFenderMooringService,
} from "@/data/service-constants";
import { uploadOrKeep } from "@/lib/file-storage";
import { DEFAULT_OPERATIONAL_AGENT } from "@/features/operational/constants/operational-constants";
import { getPbmPnbpDocs } from "@/features/operational/constants/pbm-pnbp-docs";
import type {
  OperationalUpdatePayload,
  PbmPnbpDocUrlKey,
  PbmPnbpFiles,
  UseUpdateRkbmModalProps,
} from "@/types/Operational/operationalTypes";
import {
  determineFenderMooringType,
  getMissingRequiredDocs,
  isInBillingStage,
} from "../utils/operational-utils";
import {
  completionDateError,
  completionDateOf,
} from "../utils/complete-confirm";
import { useQuickAddMasterItemMutation } from "@/features/master/hooks/useMasterQueries";
import { toast } from "@/types/stores/toast-store";
import type { MasterFormData } from "@/types/master/master-data";

export const useUpdateRkbmModal = ({
  order,
  onClose,
  onSave,
}: UseUpdateRkbmModalProps) => {
  const [agentList, setAgentList] = useState<string[]>(() =>
    getMasterAgentList(),
  );

  useEffect(() => {
    void masterService.preloadAllMasterData().then(() => {
      setAgentList(getMasterAgentList());
    });
  }, []);

  const isRkbm = isRkbmService(order.service);
  const isFenderMooring = isFenderMooringService(order.service);

  // Koordinasi Lapangan
  const [captainPhone, setCaptainPhone] = useState<string>(
    order.captainPhone || "",
  );
  const [agent, setAgent] = useState<string>(
    order.agent || DEFAULT_OPERATIONAL_AGENT,
  );
  const [agentPhone, setAgentPhone] = useState<string>(order.agentPhone || "");
  const [mooringPic, setMooringPic] = useState<string>(order.mooringPic || "");

  const quickAddMasterMutation = useQuickAddMasterItemMutation();
  const [isQuickAgentOpen, setIsQuickAgentOpen] = useState(false);
  const [quickAgentFormData, setQuickAgentFormData] = useState<MasterFormData>({
    nama: "",
    subDetail: "",
    kontak: "",
    picName: "",
    npwpDocName: "",
    npwpDocUrl: "",
    status: "Aktif",
  });

  const handleOpenAddAgent = (initialName = "") => {
    setQuickAgentFormData({
      nama: initialName.trim(),
      subDetail: "",
      kontak: "",
      picName: "",
      npwpDocName: "",
      npwpDocUrl: "",
      status: "Aktif",
    });
    setIsQuickAgentOpen(true);
  };

  const handleCloseQuickAgent = () => setIsQuickAgentOpen(false);

  const handleSaveQuickAgent = async (e: SubmitEvent) => {
    e.preventDefault();
    if (!quickAgentFormData.nama.trim()) {
      toast.error("Nama agen kapal wajib diisi!");
      return;
    }
    try {
      const created = await quickAddMasterMutation.mutateAsync({
        resource: "agen",
        name: quickAgentFormData.nama.trim(),
        extra: {
          subDetail: quickAgentFormData.subDetail.trim() || undefined,
          status: quickAgentFormData.status,
        },
      });
      setAgentList(getMasterAgentList());
      setAgent(created.nama);
      setIsQuickAgentOpen(false);
      toast.success(
        `Agen "${created.nama}" berhasil ditambahkan ke Master Data.`,
      );
    } catch (err) {
      console.error("Gagal menyimpan agen kapal:", err);
      toast.error("Gagal menyimpan agen kapal ke server. Silakan coba lagi.");
    }
  };

  // Logika adaptif berdasarkan pilihan Sales
  const showMuat =
    !isRkbm ||
    order.rkbmType === "Muat" ||
    order.rkbmType === "Muat / Bongkar" ||
    order.rkbmType === "Muat & Bongkar" ||
    !order.rkbmType;

  const showBongkar =
    !isRkbm ||
    order.rkbmType === "Bongkar" ||
    order.rkbmType === "Muat / Bongkar" ||
    order.rkbmType === "Muat & Bongkar" ||
    !order.rkbmType;

  const [commencedDate, setCommencedDate] = useState<string>(
    // "" = sengaja dikosongkan, jangan diisi ulang dari tanggal order
    order.commencedDate ?? (order.loadingStartDate || order.startDate || ""),
  );
  const [completedDate, setCompletedDate] = useState<string>(
    order.completedDate || "",
  );

  const [etaPol, setEtaPol] = useState<string>(
    order.etaPol ?? order.etaJetty ?? "",
  );
  const [etaPod, setEtaPod] = useState<string>(
    order.etaPod ?? order.etaVessel ?? "",
  );

  // Siklus Muat (Loading di POL)
  const [loadingStartDate, setLoadingStartDate] = useState<string>(
    order.loadingStartDate || order.loadingDate || "",
  );
  const [loadingEndDate, setLoadingEndDate] = useState<string>(
    order.loadingEndDate || "",
  );

  // Siklus Bongkar (Discharge di POD)
  const [dischargeStartDate, setDischargeStartDate] = useState<string>(
    order.dischargeStartDate || "",
  );
  const [dischargeEndDate, setDischargeEndDate] = useState<string>(
    order.dischargeEndDate || order.vesselCompleteDate || "",
  );

  const [operationalNotes, setOperationalNotes] = useState<string>(
    order.operationalNotes || "",
  );

  // Dokumen Operasional: Checklist otomatis berdasarkan file yang diunggah
  const [hasSkab, setHasSkab] = useState<boolean>(Boolean(order.skabFileName));
  const [hasSkb, setHasSkb] = useState<boolean>(Boolean(order.skbFileName));
  const [hasRoyalty, setHasRoyalty] = useState<boolean>(
    Boolean(order.royaltyFileName),
  );
  const [hasLhv, setHasLhv] = useState<boolean>(Boolean(order.lhvFileName));
  const [hasBo, setHasBo] = useState<boolean>(Boolean(order.boFileName));
  const [docFiles, setDocFiles] = useState<Record<string, File | null>>({});

  const docCheckSetters: Record<
    string,
    { setter: (value: boolean) => void; existing?: string }
  > = {
    hasSkab: { setter: setHasSkab, existing: order.skabFileName },
    hasSkb: { setter: setHasSkb, existing: order.skbFileName },
    hasRoyalty: { setter: setHasRoyalty, existing: order.royaltyFileName },
    hasLhv: { setter: setHasLhv, existing: order.lhvFileName },
    hasBo: { setter: setHasBo, existing: order.boFileName },
  };

  const handleDocFileChange = (key: string, file: File | null) => {
    setDocFiles((prev) => ({ ...prev, [key]: file }));
    const target = docCheckSetters[key];
    if (target) {
      target.setter(Boolean(file || target.existing));
    }
  };

  // Berkas Trigger Finance (MOM Part 2)
  // RKBM
  const [rkbmMuatFile, setRkbmMuatFile] = useState<File | null>(null);
  const [rkbmBongkarFile, setRkbmBongkarFile] = useState<File | null>(null);
  // PBM (5 Dokumen Wajib)
  const [sofFile, setSofFile] = useState<File | null>(null);
  const [fenderFile, setFenderFile] = useState<File | null>(null);
  const [mooringReportFile, setMooringReportFile] = useState<File | null>(null);
  const [mooringJobOrderFile, setMooringJobOrderFile] = useState<File | null>(
    null,
  );
  const [staleweightFile, setStaleweightFile] = useState<File | null>(null);
  const [finalDsrFile, setFinalDsrFile] = useState<File | null>(null);
  const [noDamageFile, setNoDamageFile] = useState<File | null>(null);
  // Kepabeanan & COO
  const [pebFile, setPebFile] = useState<File | null>(null);
  const [npeFile, setNpeFile] = useState<File | null>(null);
  const [cooFile, setCooFile] = useState<File | null>(null);
  // Dokumen PNBP RKBM (opsional)
  const [pnbpBarangFile, setPnbpBarangFile] = useState<File | null>(null);
  const [pnbpPbmFile, setPnbpPbmFile] = useState<File | null>(null);
  // Dokumen PNBP PBM menurut pelabuhan (opsional)
  const pbmPnbpDocs = getPbmPnbpDocs(order);
  const [pbmPnbpFiles, setPbmPnbpFiles] = useState<PbmPnbpFiles>({});
  const handlePbmPnbpFileChange = (key: PbmPnbpDocUrlKey, file: File | null) =>
    setPbmPnbpFiles((prev) => ({ ...prev, [key]: file }));

  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [actualDateError, setActualDateError] = useState<string>();

  // Tanggal Selesai Aktual: terbuka setelah dokumen wajib ada, termasuk berkas yang baru dipilih
  // dan akan diunggah di simpan yang sama. Order lama terisi tanggal selesai yang tersimpan.
  const savedActualDate = completionDateOf(order);
  const isFinished = Boolean(order.vesselCompleteDate);
  const [actualDateInput, setActualDateInput] =
    useState<string>(savedActualDate);
  const pickedUrl = (file: File | null, url?: string) =>
    file ? "picked" : url;
  const missingDocs = getMissingRequiredDocs({
    ...order,
    rkbmMuatDocUrl: pickedUrl(rkbmMuatFile, order.rkbmMuatDocUrl),
    rkbmBongkarDocUrl: pickedUrl(rkbmBongkarFile, order.rkbmBongkarDocUrl),
    sofDocUrl: pickedUrl(sofFile, order.sofDocUrl),
    staleweightDocUrl: pickedUrl(staleweightFile, order.staleweightDocUrl),
    finalDsrDocUrl: pickedUrl(finalDsrFile, order.finalDsrDocUrl),
    noDamageDocUrl: pickedUrl(noDamageFile, order.noDamageDocUrl),
    pebDocUrl: pickedUrl(pebFile, order.pebDocUrl),
    npeDocUrl: pickedUrl(npeFile, order.npeDocUrl),
    cooDocUrl: pickedUrl(cooFile, order.cooDocUrl),
    fenderDocUrl: pickedUrl(fenderFile, order.fenderDocUrl),
    mooringReportDocUrl: pickedUrl(
      mooringReportFile,
      order.mooringReportDocUrl,
    ),
    mooringJobOrderDocUrl: pickedUrl(
      mooringJobOrderFile,
      order.mooringJobOrderDocUrl,
    ),
  });
  // Berkas yang batal dipilih mengunci lagi tanggalnya: kembali ke nilai tersimpan
  const actualCompleteDate =
    missingDocs.length > 0 ? savedActualDate : actualDateInput;
  const now = new Date();
  const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
  const getActualDateError = (): string | undefined => {
    if (!actualCompleteDate) {
      if (isFinished) {
        return "Tidak boleh dikosongkan karena pekerjaan sudah selesai.";
      }
      return missingDocs.length === 0
        ? "Tanggal Selesai Aktual wajib diisi karena dokumen sudah lengkap."
        : undefined;
    }
    if (actualCompleteDate === savedActualDate) {
      return undefined;
    }
    if (actualCompleteDate > today) {
      return "Tanggal Selesai Aktual tidak boleh di masa depan.";
    }
    return (
      completionDateError(
        { ...order, commencedDate },
        actualCompleteDate,
        "Tanggal Selesai Aktual",
      ) ?? undefined
    );
  };

  const handleSubmit = async (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isSaving) {
      return;
    }
    const nextActualDateError = getActualDateError();
    setActualDateError(nextActualDateError);
    if (nextActualDateError) {
      setSaveError("Periksa Tanggal Selesai Aktual sebelum menyimpan.");
      return;
    }
    // Tanggal Completed tidak boleh lebih awal dari Commenced (keduanya diisi Operasional)
    if (
      !isRkbm &&
      commencedDate &&
      completedDate &&
      completedDate.slice(0, 10) < commencedDate.slice(0, 10)
    ) {
      setSaveError(
        "Tanggal Completed tidak boleh lebih awal dari Tanggal Mulai Commenced.",
      );
      return;
    }

    const determinedRkbmType:
      | "Muat / Bongkar"
      | "Muat & Bongkar"
      | "Muat"
      | "Bongkar" = order.rkbmType || "Muat / Bongkar";

    const determinedFenderMooringType = isFenderMooring
      ? determineFenderMooringType({
          fallbackType: order.fenderMooringType,
          hasFenderFile: Boolean(fenderFile),
          hasFenderExisting: Boolean(order.fenderDocName),
          hasMooringReportFile: Boolean(mooringReportFile),
          hasMooringReportExisting: Boolean(
            order.mooringReportDocName || order.mooringDocName,
          ),
          hasMooringJobOrderFile: Boolean(mooringJobOrderFile),
          hasMooringJobOrderExisting: Boolean(order.mooringJobOrderDocName),
        })
      : order.fenderMooringType || "Fender & Mooring";
    // Simpan Update Ops tetap di tahap Operasional ("Proses Muat") hingga user klik Selesai Muat/Bongkar.
    const calculatedStatus: OrderStatus = isInBillingStage(order.status)
      ? order.status
      : "Proses Muat";

    setIsSaving(true);
    setSaveError(null);

    let docs: Record<
      | "rkbmMuat"
      | "rkbmBongkar"
      | "sof"
      | "fender"
      | "mooringReport"
      | "mooringJobOrder"
      | "staleweight"
      | "finalDsrDoc"
      | "noDamage"
      | "peb"
      | "npe"
      | "coo"
      | "pnbpBarang"
      | "pnbpPbm"
      | "skabDoc"
      | "skbDoc"
      | "royaltyDoc"
      | "lhvDoc"
      | "boDoc",
      { name?: string; url?: string }
    >;
    const pbmPnbpPayload: Partial<OperationalUpdatePayload> = {};
    try {
      // Hanya dokumen pelabuhan order ini yang dikirim; dokumen lain di order tidak tersentuh
      await Promise.all(
        (pbmPnbpDocs?.docs ?? []).map(async ({ nameKey, urlKey }) => {
          const doc = await uploadOrKeep(
            pbmPnbpFiles[urlKey],
            order[nameKey],
            order[urlKey],
          );
          pbmPnbpPayload[nameKey] = doc.name;
          pbmPnbpPayload[urlKey] = doc.url;
        }),
      );
      const [
        rkbmMuat,
        rkbmBongkar,
        sof,
        fender,
        mooringReport,
        mooringJobOrder,
        staleweight,
        finalDsrDoc,
        noDamage,
        peb,
        npe,
        coo,
        pnbpBarang,
        pnbpPbm,
        skabDoc,
        skbDoc,
        royaltyDoc,
        lhvDoc,
        boDoc,
      ] = await Promise.all([
        uploadOrKeep(
          rkbmMuatFile,
          order.rkbmMuatDocName || order.rkbmDocName,
          order.rkbmMuatDocUrl || order.rkbmDocUrl,
        ),
        uploadOrKeep(
          rkbmBongkarFile,
          order.rkbmBongkarDocName,
          order.rkbmBongkarDocUrl,
        ),
        uploadOrKeep(sofFile, order.sofDocName, order.sofDocUrl),
        uploadOrKeep(fenderFile, order.fenderDocName, order.fenderDocUrl),
        uploadOrKeep(
          mooringReportFile,
          order.mooringReportDocName || order.mooringDocName,
          order.mooringReportDocUrl || order.mooringDocUrl,
        ),
        uploadOrKeep(
          mooringJobOrderFile,
          order.mooringJobOrderDocName,
          order.mooringJobOrderDocUrl,
        ),
        uploadOrKeep(
          staleweightFile,
          order.staleweightDocName,
          order.staleweightDocUrl,
        ),
        uploadOrKeep(finalDsrFile, order.finalDsrDocName, order.finalDsrDocUrl),
        uploadOrKeep(noDamageFile, order.noDamageDocName, order.noDamageDocUrl),
        uploadOrKeep(pebFile, order.pebDocName, order.pebDocUrl),
        uploadOrKeep(npeFile, order.npeDocName, order.npeDocUrl),
        uploadOrKeep(cooFile, order.cooDocName, order.cooDocUrl),
        uploadOrKeep(
          pnbpBarangFile,
          order.pnbpBarangDocName,
          order.pnbpBarangDocUrl,
        ),
        uploadOrKeep(pnbpPbmFile, order.pnbpPbmDocName, order.pnbpPbmDocUrl),
        uploadOrKeep(
          docFiles.hasSkab ?? null,
          order.skabFileName,
          order.skabFileUrl,
        ),
        uploadOrKeep(
          docFiles.hasSkb ?? null,
          order.skbFileName,
          order.skbFileUrl,
        ),
        uploadOrKeep(
          docFiles.hasRoyalty ?? null,
          order.royaltyFileName,
          order.royaltyFileUrl,
        ),
        uploadOrKeep(
          docFiles.hasLhv ?? null,
          order.lhvFileName,
          order.lhvFileUrl,
        ),
        uploadOrKeep(docFiles.hasBo ?? null, order.boFileName, order.boFileUrl),
      ]);
      docs = {
        rkbmMuat,
        rkbmBongkar,
        sof,
        fender,
        mooringReport,
        mooringJobOrder,
        staleweight,
        finalDsrDoc,
        noDamage,
        peb,
        npe,
        coo,
        pnbpBarang,
        pnbpPbm,
        skabDoc,
        skbDoc,
        royaltyDoc,
        lhvDoc,
        boDoc,
      };
    } catch (err) {
      console.error("Gagal mengunggah berkas operasional:", err);
      setSaveError("Gagal mengunggah berkas. Silakan coba lagi.");
      setIsSaving(false);
      return;
    }

    try {
      const result = await onSave(order.id, {
        // Jadwal opsional: "" ikut dikirim supaya tanggal tersimpan bisa dikosongkan
        commencedDate,
        completedDate,
        actualCompleteDate,
        etaPol,
        etaPod,
        loadingStartDate: loadingStartDate || undefined,
        loadingEndDate: loadingEndDate || undefined,
        dischargeStartDate: dischargeStartDate || undefined,
        dischargeEndDate: dischargeEndDate || undefined,
        loadingDate: loadingStartDate || undefined,
        operationalNotes: operationalNotes.trim(),
        hasSkab,
        hasSkb,
        hasRoyalty,
        hasLhv,
        hasBo,
        captainPhone: captainPhone.trim(),
        agent: agent.trim(),
        agentPhone: agentPhone.trim(),
        bargeNomination: order.bargeNomination,
        shipmentType: order.shipmentType,
        status: calculatedStatus,
        rkbmType: isRkbm ? determinedRkbmType : order.rkbmType,
        fenderMooringType: isFenderMooring
          ? determinedFenderMooringType
          : order.fenderMooringType,
        mooringPic: mooringPic.trim(),
        fenderDocName: docs.fender.name,
        fenderDocUrl: docs.fender.url,
        mooringReportDocName: docs.mooringReport.name,
        mooringReportDocUrl: docs.mooringReport.url,
        mooringJobOrderDocName: docs.mooringJobOrder.name,
        mooringJobOrderDocUrl: docs.mooringJobOrder.url,
        mooringDocName: docs.mooringReport.name || docs.mooringJobOrder.name,
        mooringDocUrl: docs.mooringReport.url || docs.mooringJobOrder.url,

        // Dokumen Trigger RKBM
        rkbmMuatDocName: docs.rkbmMuat.name,
        rkbmMuatDocUrl: docs.rkbmMuat.url,
        rkbmBongkarDocName: docs.rkbmBongkar.name,
        rkbmBongkarDocUrl: docs.rkbmBongkar.url,

        // Dokumen Trigger PBM
        sofDocName: docs.sof.name,
        sofDocUrl: docs.sof.url,
        staleweightDocName: docs.staleweight.name,
        staleweightDocUrl: docs.staleweight.url,
        finalDsrDocName: docs.finalDsrDoc.name,
        finalDsrDocUrl: docs.finalDsrDoc.url,
        noDamageDocName: docs.noDamage.name,
        noDamageDocUrl: docs.noDamage.url,

        // Dokumen Trigger Kepabeanan & COO
        pebDocName: docs.peb.name,
        pebDocUrl: docs.peb.url,
        npeDocName: docs.npe.name,
        npeDocUrl: docs.npe.url,
        cooDocName: docs.coo.name,
        cooDocUrl: docs.coo.url,

        // Dokumen PNBP RKBM (opsional)
        pnbpBarangDocName: docs.pnbpBarang.name,
        pnbpBarangDocUrl: docs.pnbpBarang.url,
        pnbpPbmDocName: docs.pnbpPbm.name,
        pnbpPbmDocUrl: docs.pnbpPbm.url,

        // Dokumen PNBP PBM (opsional)
        ...pbmPnbpPayload,

        // Checklist Dokumen Opsional RKBM
        skabFileName: docs.skabDoc.name,
        skabFileUrl: docs.skabDoc.url,
        skbFileName: docs.skbDoc.name,
        skbFileUrl: docs.skbDoc.url,
        royaltyFileName: docs.royaltyDoc.name,
        royaltyFileUrl: docs.royaltyDoc.url,
        lhvFileName: docs.lhvDoc.name,
        lhvFileUrl: docs.lhvDoc.url,
        boFileName: docs.boDoc.name,
        boFileUrl: docs.boDoc.url,
      });

      if (typeof result === "string") {
        setSaveError(result);
        return;
      }
      if (result !== false) {
        onClose();
      }
    } catch (err) {
      console.error("Gagal menyimpan update operasional:", err);
      setSaveError("Gagal menyimpan update operasional. Silakan coba lagi.");
    } finally {
      setIsSaving(false);
    }
  };

  const agentOptions = [...agentList.map((ag) => ({ label: ag, value: ag }))];

  return {
    isSaving,
    saveError,
    captainPhone,
    setCaptainPhone,
    agent,
    setAgent,
    agentPhone,
    setAgentPhone,
    showMuat,
    showBongkar,
    commencedDate,
    setCommencedDate,
    completedDate,
    setCompletedDate,
    actualCompleteDateField: {
      value: actualCompleteDate,
      onChange: (val: string) => {
        setActualDateInput(val);
        setActualDateError(undefined);
      },
      missingDocs,
      min: isRkbm ? undefined : commencedDate.slice(0, 10) || undefined,
      max: today,
      error: actualDateError,
    },
    etaPol,
    setEtaPol,
    etaPod,
    setEtaPod,
    loadingStartDate,
    setLoadingStartDate,
    loadingEndDate,
    setLoadingEndDate,
    dischargeStartDate,
    setDischargeStartDate,
    dischargeEndDate,
    setDischargeEndDate,
    operationalNotes,
    setOperationalNotes,
    hasSkab,
    setHasSkab,
    hasSkb,
    setHasSkb,
    hasRoyalty,
    setHasRoyalty,
    hasLhv,
    setHasLhv,
    hasBo,
    setHasBo,
    docFiles,
    handleDocFileChange,
    // File Triggers
    rkbmMuatFile,
    setRkbmMuatFile,
    rkbmBongkarFile,
    setRkbmBongkarFile,
    sofFile,
    setSofFile,
    fenderFile,
    setFenderFile,
    staleweightFile,
    setStaleweightFile,
    finalDsrFile,
    setFinalDsrFile,
    noDamageFile,
    setNoDamageFile,
    pebFile,
    setPebFile,
    npeFile,
    setNpeFile,
    cooFile,
    setCooFile,
    pnbpBarangFile,
    setPnbpBarangFile,
    pnbpPbmFile,
    setPnbpPbmFile,
    pbmPnbpDocs,
    pbmPnbpFiles,
    handlePbmPnbpFileChange,
    handleSubmit,
    agentOptions,
    mooringReportFile,
    setMooringReportFile,
    mooringJobOrderFile,
    setMooringJobOrderFile,
    mooringPic,
    setMooringPic,
    isQuickAgentOpen,
    quickAgentFormData,
    setQuickAgentFormData,
    handleOpenAddAgent,
    handleCloseQuickAgent,
    handleSaveQuickAgent,
    isSavingQuickAgent: quickAddMasterMutation.isPending,
  };
};

export type UseUpdateRkbmModalReturn = ReturnType<typeof useUpdateRkbmModal>;
