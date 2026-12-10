// Format tanggal & waktu Indonesia untuk Dashboard (tabel monitoring & modal Detail Order)

const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "Mei",
  "Jun",
  "Jul",
  "Agu",
  "Sep",
  "Okt",
  "Nov",
  "Des",
];
const DAYS = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];
const pad = (n: number) => String(n).padStart(2, "0");

/** "YYYY-MM-DD" dibaca sebagai tanggal lokal (tanpa geser zona waktu); ISO datetime apa adanya */
export const parseDateValue = (value?: string | null): Date | null => {
  if (!value) {
    return null;
  }
  const dateOnly = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  const date = dateOnly
    ? new Date(
        Number(dateOnly[1]),
        Number(dateOnly[2]) - 1,
        Number(dateOnly[3]),
      )
    : new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
};

/** 07 Des */
export const formatDayMonth = (date: Date) =>
  `${pad(date.getDate())} ${MONTHS[date.getMonth()]}`;

/** 07 Des 2026 */
export const formatShortDate = (date: Date) =>
  `${formatDayMonth(date)} ${date.getFullYear()}`;

/** 09:14 */
export const formatClock = (date: Date) =>
  `${pad(date.getHours())}:${pad(date.getMinutes())}`;

export const formatDayName = (date: Date) => DAYS[date.getDay()];

/** 4 Des 2026, 10:20 */
export const formatDateTime = (value?: string | null): string => {
  const date = parseDateValue(value);
  return date
    ? `${date.getDate()} ${MONTHS[date.getMonth()]} ${date.getFullYear()}, ${formatClock(date)}`
    : "-";
};

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

/** "baru saja", "25 menit lalu", "3 jam lalu", "kemarin, 16:05", "4 hari lalu" */
export const formatRelativeTime = (
  value: string | null | undefined,
  now: number,
): string => {
  const date = parseDateValue(value);
  if (!date) {
    return "-";
  }
  const diff = Math.max(0, now - date.getTime());
  if (diff < MINUTE) {
    return "baru saja";
  }
  if (diff < HOUR) {
    return `${Math.floor(diff / MINUTE)} menit lalu`;
  }
  if (diff < DAY) {
    return `${Math.floor(diff / HOUR)} jam lalu`;
  }
  if (diff < 2 * DAY) {
    return `kemarin, ${formatClock(date)}`;
  }
  if (diff < 30 * DAY) {
    return `${Math.floor(diff / DAY)} hari lalu`;
  }
  return formatShortDate(date);
};

/** Lama berjalan: "25 menit", "18 jam", "3 hari" */
export const formatDuration = (
  value: string | null | undefined,
  now: number,
): string => {
  const date = parseDateValue(value);
  if (!date) {
    return "-";
  }
  const diff = Math.max(0, now - date.getTime());
  if (diff < HOUR) {
    return `${Math.max(1, Math.floor(diff / MINUTE))} menit`;
  }
  if (diff < DAY) {
    return `${Math.floor(diff / HOUR)} jam`;
  }
  return `${Math.floor(diff / DAY)} hari`;
};
