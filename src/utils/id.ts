/**
 * Buat ID berurutan berdasarkan nomor terbesar yang sudah ada,
 * bukan berdasarkan jumlah data (agar tidak dobel setelah ada data yang dihapus).
 *
 * Contoh: nextSequentialId(["JOB-2026-001", "JOB-2026-004"], "JOB-2026-") => "JOB-2026-005"
 */
export const nextSequentialId = (
  existingIds: Array<string | undefined>,
  prefix: string,
  padLength = 3,
): string => {
  const maxNumber = existingIds.reduce((max, id) => {
    if (!id || !id.startsWith(prefix)) {
      return max;
    }
    const num = Number(id.slice(prefix.length));
    return Number.isInteger(num) && num > max ? num : max;
  }, 0);

  return `${prefix}${String(maxNumber + 1).padStart(padLength, "0")}`;
};
