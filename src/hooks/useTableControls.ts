import { useMemo, useState } from "react";

export type SortDirection = "asc" | "desc";

export interface SortState<K extends string = string> {
  key: K;
  direction: SortDirection;
}

/** Nilai pembanding untuk satu kolom; kosong (null/undefined/"") selalu di akhir */
export type SortValue = string | number | null | undefined;

export interface UseTableControlsOptions<T, K extends string> {
  /**
   * Cara mengambil nilai urut per kolom, mis. { customer: (o) => o.customer }.
   * Definisikan di luar komponen (konstanta modul) supaya tidak dihitung ulang tiap render.
   */
  sorters: Record<K, (row: T) => SortValue>;
  /** Urutan awal; null = ikuti urutan data dari server */
  initialSort?: SortState<K> | null;
  /** Default 10 baris per halaman */
  pageSize?: number;
}

export const PAGE_SIZE_OPTIONS = [10, 25, 50, 100];

/** Tanggal "YYYY-MM-DD" / ISO menjadi angka agar bisa diurutkan; tidak valid = kosong */
export const dateSortValue = (value?: string | null): number | undefined => {
  if (!value) {
    return undefined;
  }
  const time = Date.parse(value);
  return Number.isNaN(time) ? undefined : time;
};

const isEmpty = (v: SortValue) => v === null || v === undefined || v === "";

const compareValues = (a: SortValue, b: SortValue): number => {
  if (typeof a === "number" && typeof b === "number") {
    return a - b;
  }
  return String(a).localeCompare(String(b), "id", {
    numeric: true,
    sensitivity: "base",
  });
};

/**
 * Urutkan per kolom + pagination di sisi browser untuk tabel yang datanya sudah dimuat semua.
 * Klik kolom: naik -> turun -> kembali ke urutan awal. Ganti urutan/ukuran halaman atau
 * jumlah data berubah (filter/pencarian) = kembali ke halaman 1.
 */
export const useTableControls = <T, K extends string>(
  rows: readonly T[],
  { sorters, initialSort = null, pageSize: initialPageSize = 10 }: UseTableControlsOptions<T, K>,
) => {
  const [sort, setSort] = useState<SortState<K> | null>(initialSort);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSizeState] = useState(initialPageSize);

  // Hasil filter berubah -> mulai lagi dari halaman 1 (pola "adjust state saat render")
  const [prevTotal, setPrevTotal] = useState(rows.length);
  if (prevTotal !== rows.length) {
    setPrevTotal(rows.length);
    setPage(1);
  }

  const sorted = useMemo(() => {
    if (!sort) {
      return rows;
    }
    const getValue = sorters[sort.key];
    const factor = sort.direction === "asc" ? 1 : -1;
    return rows
      .map((row, index) => ({ row, index, value: getValue(row) }))
      .sort((a, b) => {
        const aEmpty = isEmpty(a.value);
        const bEmpty = isEmpty(b.value);
        if (aEmpty || bEmpty) {
          return aEmpty === bEmpty ? a.index - b.index : aEmpty ? 1 : -1;
        }
        return compareValues(a.value, b.value) * factor || a.index - b.index;
      })
      .map((entry) => entry.row);
  }, [rows, sort, sorters]);

  const total = rows.length;
  const pageCount = Math.max(1, Math.ceil(total / pageSize));
  const currentPage = Math.min(page, pageCount);
  const startIndex = (currentPage - 1) * pageSize;
  const pageRows = sorted.slice(startIndex, startIndex + pageSize);

  const toggleSort = (key: K) => {
    setPage(1);
    setSort((current) => {
      if (!current || current.key !== key) {
        return { key, direction: "asc" };
      }
      if (current.direction === "asc") {
        return { key, direction: "desc" };
      }
      // Kolom urutan awal (mis. tanggal terbaru): bolak-balik turun <-> naik
      return initialSort?.key === key ? { key, direction: "asc" } : initialSort;
    });
  };

  /** Pilih urutan langsung (mis. dropdown "Urutkan") */
  const changeSort = (next: SortState<K> | null) => {
    setPage(1);
    setSort(next);
  };

  const setPageSize = (size: number) => {
    setPageSizeState(size);
    setPage(1);
  };

  return {
    pageRows,
    sort,
    toggleSort,
    setSort: changeSort,
    page: currentPage,
    setPage,
    pageSize,
    setPageSize,
    pageCount,
    total,
    /** Indeks baris pertama di halaman ini (untuk nomor urut) */
    startIndex,
  };
};

export type TableControls<K extends string = string> = Pick<
  ReturnType<typeof useTableControls<unknown, K>>,
  | "sort"
  | "toggleSort"
  | "page"
  | "setPage"
  | "pageSize"
  | "setPageSize"
  | "pageCount"
  | "total"
  | "startIndex"
>;
