import { Table, TBody, TD, TH, THead, TR } from "@/components/ui";
import { cn } from "@/utils/cn";
import type { RevenueGroup, RevenueMonth } from "@/types";
import {
  formatFullRupiah,
  formatPercent,
  MONTH_NAMES,
} from "@/features/analytics/utils/analytics-format";

const NUM = "text-right tabular-nums";

export const MonthlyRevenueTable = ({
  year,
  months,
  selectedMonth,
}: {
  year: number;
  months: RevenueMonth[];
  selectedMonth: number | null;
}) => {
  const total = months.reduce(
    (acc, m) => ({
      billed: acc.billed + m.billed,
      collected: acc.collected + m.collected,
      previous: acc.previous + m.previousYearBilled,
      orders: acc.orders + m.orderCount,
    }),
    { billed: 0, collected: 0, previous: 0, orders: 0 },
  );
  return (
    <div className="overflow-x-auto rounded-xl border border-slate-200">
      <Table>
        <THead>
          <tr>
            <TH>Bulan</TH>
            <TH className="text-right">Nilai Jasa</TH>
            <TH className="text-right">Diterima</TH>
            <TH className="text-right">Nilai Jasa {year - 1}</TH>
            <TH className="text-right">Job Selesai</TH>
          </tr>
        </THead>
        <TBody>
          {months.map((m) => (
            <TR key={m.month} className={cn(selectedMonth === m.month && "bg-red-50/60")}>
              <TD className="font-semibold text-slate-800">{MONTH_NAMES[m.month - 1]}</TD>
              <TD className={NUM}>{formatFullRupiah(m.billed)}</TD>
              <TD className={NUM}>{formatFullRupiah(m.collected)}</TD>
              <TD className={cn(NUM, "text-slate-500")}>{formatFullRupiah(m.previousYearBilled)}</TD>
              <TD className={NUM}>{m.orderCount}</TD>
            </TR>
          ))}
          <tr className="bg-slate-50 font-bold text-slate-900">
            <TD>Total {year}</TD>
            <TD className={NUM}>{formatFullRupiah(total.billed)}</TD>
            <TD className={NUM}>{formatFullRupiah(total.collected)}</TD>
            <TD className={NUM}>{formatFullRupiah(total.previous)}</TD>
            <TD className={NUM}>{total.orders}</TD>
          </tr>
        </TBody>
      </Table>
    </div>
  );
};

export const GroupRevenueTable = ({
  groups,
  nameLabel,
}: {
  groups: RevenueGroup[];
  nameLabel: string;
}) => {
  const sum = (key: "billed" | "collected" | "outstanding" | "invoiceCount" | "orderCount") =>
    groups.reduce((acc, g) => acc + g[key], 0);
  return (
    <div className="overflow-x-auto rounded-xl border border-slate-200">
      <Table>
        <THead>
          <tr>
            <TH className="w-10">#</TH>
            <TH>{nameLabel}</TH>
            <TH className="text-right">Nilai Jasa</TH>
            <TH className="text-right">Diterima</TH>
            <TH className="text-right">Belum Lunas</TH>
            <TH className="text-right">Invoice</TH>
            <TH className="text-right">Job Selesai</TH>
            <TH className="text-right">Kontribusi</TH>
          </tr>
        </THead>
        <TBody>
          {groups.map((g, i) => (
            <TR key={g.key}>
              <TD className="font-mono text-[11px] text-slate-400">{i + 1}</TD>
              <TD className="max-w-72 truncate font-semibold text-slate-800" title={g.label}>
                {g.label}
              </TD>
              <TD className={NUM}>{formatFullRupiah(g.billed)}</TD>
              <TD className={NUM}>{formatFullRupiah(g.collected)}</TD>
              <TD className={NUM}>{formatFullRupiah(g.outstanding)}</TD>
              <TD className={NUM}>{g.invoiceCount}</TD>
              <TD className={NUM}>{g.orderCount}</TD>
              <TD className={NUM}>{formatPercent(g.sharePct)}</TD>
            </TR>
          ))}
          <tr className="bg-slate-50 font-bold text-slate-900">
            <TD />
            <TD>Total</TD>
            <TD className={NUM}>{formatFullRupiah(sum("billed"))}</TD>
            <TD className={NUM}>{formatFullRupiah(sum("collected"))}</TD>
            <TD className={NUM}>{formatFullRupiah(sum("outstanding"))}</TD>
            <TD className={NUM}>{sum("invoiceCount")}</TD>
            <TD className={NUM}>{sum("orderCount")}</TD>
            <TD className={NUM}>{sum("billed") > 0 ? "100%" : "—"}</TD>
          </tr>
        </TBody>
      </Table>
    </div>
  );
};
