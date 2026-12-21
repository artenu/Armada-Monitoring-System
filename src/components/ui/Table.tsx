import {
  useEffect,
  useRef,
  useState,
  type HTMLAttributes,
  type ReactNode,
  type TdHTMLAttributes,
  type ThHTMLAttributes,
} from "react";
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  Ship,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/utils/cn";
import {
  PAGE_SIZE_OPTIONS,
  type TableControls,
} from "@/hooks/useTableControls";

/** Padding kanan sel (px-4): sisa geser sekecil ini belum menutupi isi kolom */
const CELL_PADDING = 16;

/** true selama masih ada kolom yang tersembunyi di sisi kanan area scroll */
const useHasHiddenRight = () => {
  const ref = useRef<HTMLDivElement>(null);
  const [hasHiddenRight, setHasHiddenRight] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) {
      return;
    }
    const update = () =>
      setHasHiddenRight(
        el.scrollWidth - el.clientWidth - el.scrollLeft > CELL_PADDING,
      );
    // Ukuran berubah saat layar, sidebar, atau isi tabel berubah
    const observer = new ResizeObserver(update);
    observer.observe(el);
    if (el.firstElementChild) {
      observer.observe(el.firstElementChild);
    }
    el.addEventListener("scroll", update, { passive: true });
    return () => {
      observer.disconnect();
      el.removeEventListener("scroll", update);
    };
  }, []);

  return { ref, hasHiddenRight };
};

export const TableCard = ({
  children,
  className,
  footer,
}: HTMLAttributes<HTMLDivElement> & {
  /** Di luar area scroll horizontal, mis. <TablePagination /> */
  footer?: ReactNode;
}) => {
  const { ref, hasHiddenRight } = useHasHiddenRight();
  return (
    <div
      className={cn(
        "bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs",
        className,
      )}>
      <div
        ref={ref}
        data-hidden-right={hasHiddenRight}
        className="group/scroll overflow-x-auto">
        {children}
      </div>
      {footer}
    </div>
  );
};

export const Table = ({
  children,
  className,
}: HTMLAttributes<HTMLTableElement>) => (
  <table className={cn("w-full text-left border-collapse text-xs", className)}>
    {children}
  </table>
);

export const THead = ({
  children,
  className,
}: HTMLAttributes<HTMLTableSectionElement>) => (
  <thead
    className={cn(
      "bg-slate-50/80 border-b border-slate-200 text-slate-500 font-bold uppercase tracking-wider text-[10.5px]",
      className,
    )}>
    {children}
  </thead>
);

export const TBody = ({
  children,
  className,
}: HTMLAttributes<HTMLTableSectionElement>) => (
  <tbody className={cn("divide-y divide-slate-100", className)}>
    {children}
  </tbody>
);

export const TR = ({
  children,
  className,
  ...props
}: HTMLAttributes<HTMLTableRowElement>) => (
  <tr
    className={cn(
      "group/row hover:bg-slate-50/60 transition-[background-color]",
      className,
    )}
    {...props}>
    {children}
  </tr>
);

export const TH = ({
  children,
  className,
  ...props
}: ThHTMLAttributes<HTMLTableCellElement>) => (
  <th className={cn("py-3 px-4", className)} {...props}>
    {children}
  </th>
);

/** Header kolom yang bisa diklik untuk mengurutkan (pakai bersama useTableControls) */
export const SortableTH = <K extends string>({
  children,
  className,
  sortKey,
  controls,
  ...props
}: ThHTMLAttributes<HTMLTableCellElement> & {
  sortKey: K;
  controls: Pick<TableControls<K>, "sort" | "toggleSort">;
}) => {
  const active = controls.sort?.key === sortKey ? controls.sort : null;
  const Icon = !active
    ? ArrowUpDown
    : active.direction === "asc"
      ? ArrowUp
      : ArrowDown;
  return (
    <th
      className={cn("py-3 px-4", className)}
      aria-sort={
        active
          ? active.direction === "asc"
            ? "ascending"
            : "descending"
          : "none"
      }
      {...props}>
      <button
        type="button"
        onClick={() => controls.toggleSort(sortKey)}
        title="Urutkan kolom ini"
        className={cn(
          "inline-flex items-center gap-1 uppercase tracking-wider font-bold cursor-pointer hover:text-slate-800 transition-colors",
          active && "text-red-700",
        )}>
        <span>{children}</span>
        <Icon
          className={cn("w-3 h-3 shrink-0", !active && "opacity-40")}
          aria-hidden
        />
      </button>
    </th>
  );
};

/** Nomor halaman ringkas: 1 … 4 5 6 … 12 */
const pageItems = (page: number, pageCount: number): (number | "gap")[] => {
  if (pageCount <= 7) {
    return Array.from({ length: pageCount }, (_, i) => i + 1);
  }
  const middle = [page - 1, page, page + 1].filter(
    (p) => p > 1 && p < pageCount,
  );
  const items: (number | "gap")[] = [1];
  if (middle[0] > 2) {
    items.push("gap");
  }
  items.push(...middle);
  if (middle[middle.length - 1] < pageCount - 1) {
    items.push("gap");
  }
  items.push(pageCount);
  return items;
};

/** Footer tabel: info jumlah data, baris per halaman, dan navigasi halaman */
export const TablePagination = ({
  controls,
  itemLabel = "data",
}: {
  controls: Omit<TableControls, "sort" | "toggleSort">;
  /** Contoh: "order", "tarif" */
  itemLabel?: string;
}) => {
  const { page, pageCount, pageSize, total, startIndex, setPage, setPageSize } =
    controls;
  if (total === 0) {
    return null;
  }
  const from = startIndex + 1;
  const to = Math.min(startIndex + pageSize, total);
  const navButton =
    "min-w-7 h-7 px-1.5 inline-flex items-center justify-center rounded-lg text-xs font-semibold border transition-colors cursor-pointer disabled:cursor-not-allowed disabled:opacity-40";

  return (
    <div className="flex flex-col sm:flex-row items-center justify-between gap-2.5 px-4 py-3 border-t border-slate-200 bg-slate-50/60 text-xs text-slate-600">
      <div className="flex items-center gap-1">
        <span>
          Menampilkan{" "}
          <b className="text-slate-900 px-1">
            {from.toLocaleString("id-ID")}–{to.toLocaleString("id-ID")}
          </b>{" "}
          dari{" "}
          <b className="text-slate-900 px-1">{total.toLocaleString("id-ID")}</b>{" "}
          {itemLabel}
        </span>
        <label className="inline-flex items-center gap-1.5 text-slate-500">
          <span className="hidden sm:inline">Baris</span>
          <select
            value={pageSize}
            onChange={(e) => setPageSize(Number(e.target.value))}
            aria-label="Jumlah baris per halaman"
            className="h-7 px-1.5 bg-white border border-slate-300 rounded-lg text-xs font-semibold text-slate-700 cursor-pointer focus:border-red-600 outline-none">
            {PAGE_SIZE_OPTIONS.map((size) => (
              <option key={size} value={size}>
                {size}
              </option>
            ))}
          </select>
        </label>
      </div>

      {pageCount > 1 && (
        <nav aria-label="Navigasi halaman" className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setPage(page - 1)}
            disabled={page <= 1}
            aria-label="Halaman sebelumnya"
            className={cn(
              navButton,
              "bg-white border-slate-200 text-slate-600 hover:bg-slate-100",
            )}>
            <ChevronLeft className="w-3.5 h-3.5" />
          </button>
          {pageItems(page, pageCount).map((item, i) =>
            item === "gap" ? (
              <span key={`gap-${i}`} className="px-1 text-slate-400">
                …
              </span>
            ) : (
              <button
                key={item}
                type="button"
                onClick={() => setPage(item)}
                aria-current={item === page ? "page" : undefined}
                className={cn(
                  navButton,
                  item === page
                    ? "bg-red-600 border-red-600 text-white"
                    : "bg-white border-slate-200 text-slate-700 hover:bg-slate-100",
                )}>
                {item}
              </button>
            ),
          )}
          <button
            type="button"
            onClick={() => setPage(page + 1)}
            disabled={page >= pageCount}
            aria-label="Halaman berikutnya"
            className={cn(
              navButton,
              "bg-white border-slate-200 text-slate-600 hover:bg-slate-100",
            )}>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </nav>
      )}
    </div>
  );
};

export const TD = ({
  children,
  className,
  ...props
}: TdHTMLAttributes<HTMLTableCellElement>) => (
  <td className={cn("py-3 px-4 whitespace-nowrap", className)} {...props}>
    {children}
  </td>
);

/**
 * Kolom aksi menempel di kanan (mulai layar md) supaya tombol selalu terlihat saat tabel digeser.
 * Garis kiri hanya tampil selama kolom ini menutupi kolom lain. Harus di dalam TableCard.
 * Latar harus solid agar isi kolom di bawahnya tidak tembus.
 */
const STICKY_ACTION =
  "text-center md:sticky md:right-0 md:z-1 before:pointer-events-none before:absolute before:inset-y-0 before:left-0 before:hidden before:w-px before:bg-slate-200 md:group-data-[hidden-right=true]/scroll:before:block";

export const ActionTH = ({
  children,
  className,
  ...props
}: ThHTMLAttributes<HTMLTableCellElement>) => (
  <TH
    className={cn(
      STICKY_ACTION,
      "bg-[color-mix(in_srgb,var(--color-slate-50)_80%,white)]",
      className,
    )}
    {...props}>
    {children}
  </TH>
);

export const ActionTD = ({
  children,
  className,
  ...props
}: TdHTMLAttributes<HTMLTableCellElement>) => (
  <TD
    className={cn(
      STICKY_ACTION,
      "bg-white transition-[background-color] group-hover/row:bg-[color-mix(in_srgb,var(--color-slate-50)_60%,white)]",
      className,
    )}
    {...props}>
    {children}
  </TD>
);

/** Header kolom nomor urut (No.) */
export const RowNumberTH = () => (
  <th className="py-3 pl-4 pr-2 w-12 text-center">No.</th>
);

/** Nomor urut baris; lanjut antarhalaman (pakai table.startIndex + index + 1) */
export const RowNumberTD = ({
  value,
  rowSpan,
}: {
  value: number;
  rowSpan?: number;
}) => (
  <td
    rowSpan={rowSpan}
    className="py-3 pl-4 pr-2 w-12 text-center font-mono text-[11px] font-semibold text-slate-400 align-top">
    {value.toLocaleString("id-ID")}
  </td>
);

export const EmptyState = ({
  message = "Tidak ada data yang ditemukan.",
  icon: Icon = Ship,
  colSpan = 10,
}: {
  message?: string;
  icon?: LucideIcon;
  colSpan?: number;
  action?: ReactNode;
}) => (
  <tr>
    <td colSpan={colSpan} className="py-12 text-center text-slate-400">
      <Icon className="w-8 h-8 mx-auto mb-2 opacity-30" />
      <p className="font-medium text-xs">{message}</p>
    </td>
  </tr>
);
