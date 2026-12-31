import { createPortal } from "react-dom";
import type { ReactNode } from "react";

/**
 * Salinan konten khusus cetak, dipasang langsung di <body>.
 * Tersembunyi di layar; saat window.print() hanya isi ini yang tercetak,
 * tanpa modal, tombol, atau batas tinggi/scroll modal yang memotong halaman.
 */
export const PrintPortal = ({
  children,
  orientation = "portrait",
}: {
  children: ReactNode;
  /** Kertas A4 tegak (default) atau mendatar untuk tabel lebar */
  orientation?: "portrait" | "landscape";
}) =>
  createPortal(
    <div
      className={
        orientation === "landscape" ? "print-root print-landscape" : "print-root"
      }>
      {children}
    </div>,
    document.body,
  );
