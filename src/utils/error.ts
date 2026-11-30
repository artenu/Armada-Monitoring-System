/**
 * Ekstrak pesan error yang aman dibaca user dari error tidak bertipe (`unknown`).
 */
export const getErrorMessage = (err: unknown, fallback: string): string =>
  err instanceof Error && err.message ? err.message : fallback;
