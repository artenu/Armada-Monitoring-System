import type {
  OrderItem,
  RkbmPreviewTab,
  ReplacementDocEntry,
} from "@/types/jobs/jobTypes";

export interface RkbmTabConfig {
  key: RkbmPreviewTab;
  label: string;
  url?: string;
  isOperational?: boolean;
}

export const getInitialRkbmPreviewTab = (
  order?: OrderItem | null,
): RkbmPreviewTab => {
  if (order?.rkbmSuratPenunjukanDocUrl) {
    return "penunjukan";
  }
  if (order?.rkbmSuratPermohonanDocUrl) {
    return "permohonan";
  }
  if (order?.rkbmSuratPernyataanDocUrl) {
    return "pernyataan";
  }
  if (order?.rkbmMuatDocUrl || order?.rkbmDocUrl) {
    return "rkbmMuat";
  }
  if (order?.rkbmBongkarDocUrl) {
    return "rkbmBongkar";
  }
  return "penunjukan";
};

export const buildRkbmPreviewTabs = (order: OrderItem): RkbmTabConfig[] => {
  const salesTabs: RkbmTabConfig[] = [
    {
      key: "penunjukan",
      label: "1. Penunjukan",
      url: order.rkbmSuratPenunjukanDocUrl,
    },
    {
      key: "permohonan",
      label: "2. Permohonan",
      url: order.rkbmSuratPermohonanDocUrl,
    },
    {
      key: "pernyataan",
      label: "3. Pernyataan",
      url: order.rkbmSuratPernyataanDocUrl,
    },
  ];

  const operationalCandidates: RkbmTabConfig[] = [
    {
      key: "rkbmMuat",
      label: "SK RKBM Muat",
      url: order.rkbmMuatDocUrl || order.rkbmDocUrl,
      isOperational: true,
    },
    {
      key: "rkbmBongkar",
      label: "SK RKBM Bongkar",
      url: order.rkbmBongkarDocUrl,
      isOperational: true,
    },
    { key: "skab", label: "SKAB", url: order.skabFileUrl, isOperational: true },
    { key: "skb", label: "SKB", url: order.skbFileUrl, isOperational: true },
    {
      key: "royalty",
      label: "Royalty",
      url: order.royaltyFileUrl,
      isOperational: true,
    },
    { key: "lhv", label: "LHV", url: order.lhvFileUrl, isOperational: true },
    { key: "bo", label: "BO BUP", url: order.boFileUrl, isOperational: true },
    { key: "dsr", label: "DSR", url: order.dsrFileUrl, isOperational: true },
  ];
  const operationalTabs = operationalCandidates.filter((tab) => Boolean(tab.url));

  return [...salesTabs, ...operationalTabs];
};

export const resolveEditJobPreviewDoc = ({
  order,
  isRkbm,
  activeRkbmTab,
  replacementDocs,
  fallbackUrl,
  fallbackName,
}: {
  order: OrderItem;
  isRkbm: boolean;
  activeRkbmTab: RkbmPreviewTab;
  replacementDocs: Record<string, ReplacementDocEntry>;
  fallbackUrl: string;
  fallbackName: string;
}): {
  activeDocKey: string;
  currentUrl: string;
  currentName: string;
  hasReplacement: boolean;
} => {
  const activeDocKey = isRkbm ? activeRkbmTab : "spDoc";
  const pendingReplacement = replacementDocs[activeDocKey];
  if (pendingReplacement) {
    return {
      activeDocKey,
      currentUrl: pendingReplacement.previewUrl,
      currentName: pendingReplacement.previewName,
      hasReplacement: true,
    };
  }

  if (!isRkbm) {
    return {
      activeDocKey,
      currentUrl: fallbackUrl,
      currentName: fallbackName,
      hasReplacement: false,
    };
  }

  const rkbmDocMap: Record<RkbmPreviewTab, { url?: string; name?: string; fallback: string }> = {
    penunjukan: {
      url: order.rkbmSuratPenunjukanDocUrl || fallbackUrl,
      name: order.rkbmSuratPenunjukanDocName,
      fallback: "1_Surat_Penunjukan.pdf",
    },
    permohonan: {
      url: order.rkbmSuratPermohonanDocUrl,
      name: order.rkbmSuratPermohonanDocName,
      fallback: "2_Surat_Permohonan.pdf",
    },
    pernyataan: {
      url: order.rkbmSuratPernyataanDocUrl,
      name: order.rkbmSuratPernyataanDocName,
      fallback: "3_Surat_Pernyataan.pdf",
    },
    rkbmMuat: {
      url: order.rkbmMuatDocUrl || order.rkbmDocUrl,
      name: order.rkbmMuatDocName || order.rkbmDocName,
      fallback: "SK_RKBM_Muat.pdf",
    },
    rkbmBongkar: {
      url: order.rkbmBongkarDocUrl,
      name: order.rkbmBongkarDocName,
      fallback: "SK_RKBM_Bongkar.pdf",
    },
    skab: { url: order.skabFileUrl, name: order.skabFileName, fallback: "SKAB.pdf" },
    skb: { url: order.skbFileUrl, name: order.skbFileName, fallback: "SKB.pdf" },
    royalty: {
      url: order.royaltyFileUrl,
      name: order.royaltyFileName,
      fallback: "Royalty_ESDM.pdf",
    },
    lhv: { url: order.lhvFileUrl, name: order.lhvFileName, fallback: "LHV.pdf" },
    bo: {
      url: order.boFileUrl,
      name: order.boFileName,
      fallback: "Booking_Order_BUP.pdf",
    },
    dsr: { url: order.dsrFileUrl, name: order.dsrFileName, fallback: "DSR.pdf" },
  };

  const entry = rkbmDocMap[activeRkbmTab];
  return {
    activeDocKey,
    currentUrl: entry.url || "",
    currentName: entry.name || entry.fallback,
    hasReplacement: false,
  };
};
