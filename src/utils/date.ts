/**
 * Format string tanggal YYYY-MM-DD ke format Indonesia (contoh: 06 Nov 2026)
 */
export const formatDateIndo = (dateStr?: string | null): string => {
  if (!dateStr) {return "-";}
  try {
    const date = new Date(dateStr);
    if (isNaN(date.getTime())) {return dateStr;}
    return new Intl.DateTimeFormat("id-ID", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    }).format(date);
  } catch {
    return dateStr;
  }
};

/**
 * Dapatkan tanggal hari ini dalam format YYYY-MM-DD
 */
export const getTodayString = (): string => {
  return new Date().toISOString().split("T")[0];
};

/** Tambah N hari ke tanggal YYYY-MM-DD (dihitung di UTC agar tidak bergeser zona waktu) */
export const addDaysToDate = (dateStr: string, days: number): string => {
  const date = new Date(`${dateStr}T00:00:00Z`);
  if (Number.isNaN(date.getTime())) {
    return "";
  }
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().split("T")[0];
};
