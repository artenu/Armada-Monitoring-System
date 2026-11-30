import { useState, useEffect, type SubmitEvent } from "react";
import type { OrderItem, OrderStatus, OperationalUpdatePayload } from "@/types";
import {
  getMasterAgentList,
  getMasterLocationList,
} from "@/data/operational-data";
import { masterService } from "@/features/master/services/master-service";
import {
  isRkbmService,
  isFenderMooringService,
} from "@/data/service-constants";
import { uploadOrKeep } from "@/lib/file-storage";
import { useAuthStore } from "@/stores/auth-store";
import { isInBillingStage } from "../utils/operational-utils";

interface UseUpdateRkbmModalProps {
  order: OrderItem;
  onClose: () => void;
  onSave: (
    orderId: string,
    payload: OperationalUpdatePayload,
  ) => Promise<boolean> | boolean;
}

export const useUpdateRkbmModal = ({
  order,
  onClose,
  onSave,
}: UseUpdateRkbmModalProps) => {
  const [locationList, setLocationList] = useState<string[]>(() =>
    getMasterLocationList(),
  );
  const [agentList, setAgentList] = useState<string[]>(() =>
    getMasterAgentList(),
  );

  useEffect(() => {
    void masterService.preloadAllMasterData().then(() => {
      setLocationList(getMasterLocationList());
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
    order.agent || "PT DUTA LINTAS SAMUDERA",
  );
  const [agentPhone, setAgentPhone] = useState<string>(
    order.agentPhone || "",
  );
  const [mooringPic, setMooringPic] = useState<string>(
    order.mooringPic || "",
  );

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

  // Posisi & Jadwal Lapangan (default lokasi kosong sesuai MOM)
  const [position, setPosition] = useState<string>(order.position || "");
  const [positionUpdatedAt, setPositionUpdatedAt] = useState<string>(
    order.positionUpdatedAt || new Date().toISOString().slice(0, 16),
  );
  const [commencedDate, setCommencedDate] = useState<string>(
    order.commencedDate || order.loadingStartDate || order.startDate || "",
  );
  const [completedDate, setCompletedDate] = useState<string>(
    order.completedDate || order.vesselCompleteDate || "",
  );

  const [etaPol, setEtaPol] = useState<string>(
    order.etaPol || order.etaJetty || "",
  );
  const [etaPod, setEtaPod] = useState<string>(
    order.etaPod || order.etaVessel || "",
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
  const [hasDsr, setHasDsr] = useState<boolean>(Boolean(order.dsrFileName));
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
    hasDsr: { setter: setHasDsr, existing: order.dsrFileName },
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
  const [cooFile, setCooFile] = useState<File | null>(null);

  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  const handleSubmit = async (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isSaving) {
      return;
    }

    // Deteksi Tipe RKBM & Fender/Mooring berdasarkan dokumen
    let determinedRkbmType:
      | "Muat / Bongkar"
      | "Muat & Bongkar"
      | "Muat"
      | "Bongkar" = order.rkbmType || "Muat / Bongkar";

    let determinedFenderMooringType: "Fender" | "Mooring" | "Fender & Mooring" =
      order.fenderMooringType || "Fender & Mooring";

    if (isRkbm) {
      const targetType = order.rkbmType || "Muat / Bongkar";
      if (targetType === "Muat") {
        determinedRkbmType = "Muat";
      } else if (targetType === "Bongkar") {
        determinedRkbmType = "Bongkar";
      } else if (targetType === "Muat / Bongkar") {
        determinedRkbmType = "Muat / Bongkar";
      } else {
        determinedRkbmType = "Muat & Bongkar";
      }
    } else if (isFenderMooring) {
      const hasFender = Boolean(fenderFile || order.fenderDocName);
      const hasMooringReport = Boolean(
        mooringReportFile || order.mooringReportDocName || order.mooringDocName,
      );
      const hasMooringJobOrder = Boolean(
        mooringJobOrderFile || order.mooringJobOrderDocName,
      );
      const hasMooring = hasMooringReport || hasMooringJobOrder;

      if (hasFender && hasMooring) {
        determinedFenderMooringType = "Fender & Mooring";
      } else if (hasMooring && !hasFender) {
        determinedFenderMooringType = "Mooring";
      } else if (hasFender && !hasMooring) {
        determinedFenderMooringType = "Fender";
      }
    }
    // Simpan Update Ops tetap di tahap Operasional ("Proses Muat") hingga user klik Selesai Muat/Bongkar.
    const calculatedStatus: OrderStatus = isInBillingStage(order.status)
      ? order.status
      : "Proses Muat";

    // Catat log perpindahan lokasi selama pengerjaan (MOM 25 Nov Poin 7)
    const trimmedPosition = position.trim();
    const timestampValue =
      positionUpdatedAt || new Date().toISOString().slice(0, 16);
    const currentUser = useAuthStore.getState().user;
    const existingHistory = [...(order.positionHistory || [])];
    if (
      trimmedPosition &&
      existingHistory.length === 0 &&
      order.position &&
      order.position !== trimmedPosition
    ) {
      existingHistory.push({
        position: order.position,
        timestamp: order.positionUpdatedAt || order.startDate || timestampValue,
        notes: order.operationalNotes || undefined,
      });
    }
    const lastEntry = existingHistory[existingHistory.length - 1];
    const nextPositionHistory =
      trimmedPosition &&
      (!lastEntry ||
        lastEntry.position !== trimmedPosition ||
        lastEntry.timestamp !== timestampValue)
        ? [
            ...existingHistory,
            {
              position: trimmedPosition,
              timestamp: timestampValue,
              notes: operationalNotes.trim() || undefined,
              updatedBy: currentUser?.name,
            },
          ]
        : existingHistory;

    setIsSaving(true);
    setSaveError(null);

    let docs: Record<string, { name?: string; url?: string }>;
    try {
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
        coo,
        skabDoc,
        skbDoc,
        royaltyDoc,
        lhvDoc,
        boDoc,
        dsrDoc,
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
        uploadOrKeep(cooFile, order.cooDocName, order.cooDocUrl),
        uploadOrKeep(docFiles.hasSkab ?? null, order.skabFileName, order.skabFileUrl),
        uploadOrKeep(docFiles.hasSkb ?? null, order.skbFileName, order.skbFileUrl),
        uploadOrKeep(docFiles.hasRoyalty ?? null, order.royaltyFileName, order.royaltyFileUrl),
        uploadOrKeep(docFiles.hasLhv ?? null, order.lhvFileName, order.lhvFileUrl),
        uploadOrKeep(docFiles.hasBo ?? null, order.boFileName, order.boFileUrl),
        uploadOrKeep(docFiles.hasDsr ?? null, order.dsrFileName, order.dsrFileUrl),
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
        coo,
        skabDoc,
        skbDoc,
        royaltyDoc,
        lhvDoc,
        boDoc,
        dsrDoc,
      };
    } catch (err) {
      console.error("Gagal mengunggah berkas operasional:", err);
      setSaveError("Gagal mengunggah berkas. Silakan coba lagi.");
      setIsSaving(false);
      return;
    }

    try {
      const result = await onSave(
        order.id,
        {
          position: trimmedPosition,
          positionUpdatedAt: timestampValue,
          positionHistory: nextPositionHistory,
          commencedDate: commencedDate || undefined,
        completedDate: completedDate || undefined,
        etaPol: etaPol || undefined,
        etaPod: etaPod || undefined,
        loadingStartDate: loadingStartDate || undefined,
        loadingEndDate: loadingEndDate || undefined,
        dischargeStartDate: dischargeStartDate || undefined,
        dischargeEndDate: dischargeEndDate || undefined,
        loadingDate: loadingStartDate || undefined,
        vesselCompleteDate: order.vesselCompleteDate,
        operationalNotes: operationalNotes.trim(),
        hasSkab,
        hasSkb,
        hasRoyalty,
        hasLhv,
        hasBo,
        hasDsr,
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
        cooDocName: docs.coo.name,
        cooDocUrl: docs.coo.url,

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
        dsrFileName: docs.dsrDoc.name,
        dsrFileUrl: docs.dsrDoc.url,
        },
      );

      if (result !== false) {
        onClose();
      }
    } finally {
      setIsSaving(false);
    }
  };

  const agentOptions = [...agentList.map((ag) => ({ label: ag, value: ag }))];

  const positionOptions = [
    ...locationList.map((pos) => ({ label: pos, value: pos })),
    ...(position && !locationList.includes(position)
      ? [{ label: position, value: position }]
      : []),
  ];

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
    position,
    setPosition,
    positionUpdatedAt,
    setPositionUpdatedAt,
    commencedDate,
    setCommencedDate,
    completedDate,
    setCompletedDate,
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
    hasDsr,
    setHasDsr,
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
    cooFile,
    setCooFile,
    handleSubmit,
    agentOptions,
    positionOptions,
    mooringReportFile,
    setMooringReportFile,
    mooringJobOrderFile,
    setMooringJobOrderFile,
    mooringPic,
    setMooringPic,
  };
};

export type UseUpdateRkbmModalReturn = ReturnType<typeof useUpdateRkbmModal>;
