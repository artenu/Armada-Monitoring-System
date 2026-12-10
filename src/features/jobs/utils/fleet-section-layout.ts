/** Moda transportasi Kepabeanan */
export type CustomsTransportMode = "Tongkang" | "Vessel";

export interface FleetSectionFlags {
  isPbm: boolean;
  isCustoms: boolean;
  isRkbm: boolean;
  isFenderMooring: boolean;
  transportMode: CustomsTransportMode;
}

export interface FleetSectionLayout {
  /** Teks badge di header seksi */
  badge?: string;
  /** Kelas grid baris field utama */
  gridClass: string;
  /** Mother Vessel (semua layanan kecuali Kepabeanan by Tongkang) */
  showVessel: boolean;
  /** Mother Vessel wajib (RKBM opsional) */
  vesselRequired: boolean;
  /** Tug Boat + Barge tunggal (layanan lain di luar 4 layanan utama) */
  showSingleTugBarge: boolean;
  /** Estimasi tonase di baris utama (RKBM & Tongkang: per pasangan armada) */
  showTonnage: boolean;
  /** Satu field POL/POD (PBM & Kepabeanan by Vessel) */
  showCombinedPolPod: boolean;
  /** POL & POD terpisah (RKBM & layanan lain) */
  showPolPodPair: boolean;
  /** Pasangan Tongkang + Tug Boat Kepabeanan */
  showCustomsPairs: boolean;
  /** Pasangan armada RKBM */
  showRkbmPairs: boolean;
}

/** Field mana yang tampil di seksi "2. Plotting Armada Kapal & Rute" untuk tiap layanan */
export const resolveFleetSectionLayout = ({
  isPbm,
  isCustoms,
  isRkbm,
  isFenderMooring,
  transportMode,
}: FleetSectionFlags): FleetSectionLayout => {
  const isCustomsVessel = isCustoms && transportMode === "Vessel";
  const isCustomsTongkang = isCustoms && transportMode === "Tongkang";

  const badge = isPbm
    ? "Mother Vessel & POL/POD"
    : isCustoms
      ? isCustomsVessel
        ? "By Vessel (Mother Vessel & POL/POD)"
        : "By Tongkang (Tongkang, Tug Boat & Estimasi Volume)"
      : isRkbm
        ? "Mother Vessel, POL/POD, Tongkang & Tug Boat"
        : isFenderMooring
          ? "Mother Vessel & Lokasi Kerja STS"
          : undefined;

  const columns = isCustomsTongkang
    ? "sm:grid-cols-1 max-w-md"
    : isRkbm
      ? "sm:grid-cols-2"
      : "sm:grid-cols-3";

  return {
    badge,
    gridClass: `grid grid-cols-1 ${columns} gap-3.5`,
    showVessel: !isCustoms || isCustomsVessel,
    vesselRequired: !isRkbm,
    showSingleTugBarge: !isPbm && !isCustoms && !isFenderMooring && !isRkbm,
    showTonnage: isPbm || isFenderMooring || isCustomsVessel,
    showCombinedPolPod: isPbm || isCustomsVessel,
    showPolPodPair: !isFenderMooring && !isCustoms && !isPbm,
    showCustomsPairs: isCustomsTongkang,
    showRkbmPairs: isRkbm,
  };
};

/** Gabungkan daftar nama tanpa duplikat (abaikan huruf besar/kecil & spasi, buang yang kosong) */
export const uniqueNames = (...lists: string[][]): string[] => {
  const seen = new Set<string>();
  return lists.flat().filter((name) => {
    const key = name.trim().toLowerCase();
    if (!key || seen.has(key)) {
      return false;
    }
    seen.add(key);
    return true;
  });
};
