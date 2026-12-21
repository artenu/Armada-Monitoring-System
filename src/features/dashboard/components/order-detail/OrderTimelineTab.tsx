import { AlertCircle } from "lucide-react";
import { Spinner } from "@/components/ui";
import { cn } from "@/utils/cn";
import { formatDateTime } from "@/features/dashboard/utils/date-format";
import { getOrderStepIndex } from "@/features/dashboard/utils/order-stage";
import type { OrderItem } from "@/types";
import type { OrderTimelineEntry } from "@/types/dashboard/dashboardTypes";

type ItemState = "done" | "current" | "next";

interface TimelineItem {
  key: string;
  title: string;
  meta?: string;
  note?: string;
  state: ItemState;
}

/** Tahap yang belum terjadi (abu-abu), sesuai stepper */
const upcomingItems = (order: OrderItem): TimelineItem[] => {
  if (order.status === "Dibatalkan") {
    return [];
  }
  const current = getOrderStepIndex(order.status);
  const upcoming: Array<[number, string, string]> = [
    [1, "Dikirim ke Operasional", "Menunggu Sales mengirim order"],
    [
      2,
      "Selesai Muat/Bongkar",
      "Menunggu dokumen wajib & konfirmasi dari Operasional",
    ],
    [3, "Ditagihkan ke customer", "Dikerjakan Finance setelah Selesai Muat"],
    [4, "Lunas", "Pembayaran customer dikonfirmasi Finance"],
  ];
  return upcoming
    .filter(([step]) => step > current)
    .map(([step, title, note]) => ({
      key: `next-${step}`,
      title,
      note,
      state: "next",
    }));
};

const toItems = (entries: OrderTimelineEntry[]): TimelineItem[] =>
  entries.map((e, i) => ({
    key: e.id,
    title: e.title,
    note: e.note,
    meta: [
      formatDateTime(e.at),
      e.actor ? `${e.actor}${e.division ? ` (${e.division})` : ""}` : undefined,
    ]
      .filter(Boolean)
      .join(" · "),
    state: i === entries.length - 1 ? "current" : "done",
  }));

const Dot = ({ state }: { state: ItemState }) => (
  <span
    className={cn(
      "relative z-10 mt-0.5 flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-full",
      state === "done" && "bg-emerald-500",
      state === "current" && "bg-red-600",
      state === "next" && "border-2 border-slate-300 bg-white",
    )}>
    {state === "current" && <span className="h-1.5 w-1.5 rounded-full bg-white" />}
  </span>
);

export const OrderTimelineTab = ({
  order,
  entries,
  isLoading,
  error,
}: {
  order: OrderItem;
  entries: OrderTimelineEntry[];
  isLoading: boolean;
  error: string | null;
}) => {
  if (isLoading) {
    return (
      <div className="flex justify-center py-10">
        <Spinner label="Memuat timeline…" />
      </div>
    );
  }
  const items = [...toItems(entries), ...upcomingItems(order)];

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
        <span className="font-semibold text-slate-600">
          Riwayat aktivitas · urut dari awal
        </span>
        <span className="flex items-center gap-3 text-slate-500">
          <span className="flex items-center gap-1">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            Selesai
          </span>
          <span className="flex items-center gap-1">
            <span className="h-2 w-2 rounded-full bg-red-600" />
            Sekarang
          </span>
          <span className="flex items-center gap-1">
            <span className="h-2 w-2 rounded-full border border-slate-300" />
            Berikutnya
          </span>
        </span>
      </div>

      {error && (
        <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-2.5 text-xs text-red-700">
          <AlertCircle className="h-4 w-4 shrink-0" />
          {error}
        </div>
      )}

      <ol>
        {items.map((item, i) => {
          const isLast = i === items.length - 1;
          return (
            <li key={item.key} className="relative flex gap-3 pb-4 last:pb-0">
              {!isLast && (
                <span
                  aria-hidden
                  className={cn(
                    "absolute left-[6px] top-4 bottom-0 w-0.5",
                    item.state === "done" ? "bg-emerald-500" : "bg-slate-200",
                  )}
                />
              )}
              <Dot state={item.state} />
              <div className="min-w-0 flex-1">
                <p
                  className={cn(
                    "text-[13px] font-semibold leading-tight",
                    item.state === "next" ? "text-slate-400" : "text-slate-900",
                  )}>
                  {item.title}
                </p>
                {item.meta && (
                  <p className="mt-0.5 text-[11px] text-slate-500">
                    {item.meta}
                  </p>
                )}
                {item.note && (
                  <p
                    className={cn(
                      "mt-1.5 whitespace-pre-line break-words rounded-lg px-2.5 py-1.5 text-xs",
                      item.state === "next"
                        ? "text-slate-400"
                        : "border border-slate-200 bg-slate-50 text-slate-700",
                    )}>
                    {item.note}
                  </p>
                )}
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
};
