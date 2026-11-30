import { CheckCircle2, Database } from "lucide-react";
import {
  TableCard,
  Table,
  THead,
  TBody,
  TR,
  TH,
  TD,
  EmptyState,
  Badge,
} from "@/components/ui";
import { MasterRowActions } from "@/features/master/components/atoms/MasterRowActions";
import type { MasterItemTableProps } from "@/types/master/master-data";

export const MasterItemTable = ({
  items,
  activeTab,
  currentConfig,
  onEdit,
  onDelete,
}: MasterItemTableProps) => (
  <TableCard>
    <Table>
      <THead>
        <tr>
          <TH>Kode</TH>
          <TH>Nama {currentConfig.label}</TH>
          <TH>{currentConfig.subDetailLabel}</TH>
          <TH>Kontak</TH>
          {activeTab === "customer" && <TH>PIC &amp; Kontak</TH>}
          <TH>Status</TH>
          <TH className="text-right">Aksi</TH>
        </tr>
      </THead>
      <TBody>
        {items.length === 0 ? (
          <EmptyState
            message={`Tidak ada data ${currentConfig.label} yang ditemukan.`}
            icon={Database}
            colSpan={activeTab === "customer" ? 7 : 6}
          />
        ) : (
          items.map((item) => (
            <TR key={item.id}>
              <TD className="font-mono text-slate-500 font-medium">
                {item.kode}
              </TD>
              <TD>
                <div className="space-y-0.5">
                  <span className="font-bold text-slate-900 block">
                    {item.namaLengkap || item.nama}
                  </span>

                  {item.namaLengkap &&
                    item.nama &&
                    item.namaLengkap !== item.nama && (
                      <span className="text-[11px] text-slate-500 font-mono block">
                        Singkatan: {item.nama}
                      </span>
                    )}

                  {item.bidangUsaha && (
                    <span
                      className="text-[10px] text-slate-400 block line-clamp-1 italic"
                      title={item.bidangUsaha}>
                      {item.bidangUsaha}
                    </span>
                  )}
                  {activeTab === "customer" && item.alamat && (
                    <span
                      className="text-[10.5px] text-slate-500 block line-clamp-1"
                      title={item.alamat}>
                      Alamat: {item.alamat}
                    </span>
                  )}
                </div>
              </TD>
              <TD className="text-slate-600">{item.subDetail || "-"}</TD>
              <TD className="text-slate-600">{item.kontak || "-"}</TD>
              {activeTab === "customer" && (
                <TD className="text-slate-600">{item.picName || "-"}</TD>
              )}
              <TD>
                {item.status === "Aktif" ? (
                  <Badge variant="success" icon={CheckCircle2}>
                    {item.status}
                  </Badge>
                ) : (
                  <Badge variant="neutral">{item.status}</Badge>
                )}
              </TD>
              <TD className="text-right">
                <MasterRowActions
                  onEdit={() => onEdit(item)}
                  onDelete={() => onDelete(item.id)}
                />
              </TD>
            </TR>
          ))
        )}
      </TBody>
    </Table>
  </TableCard>
);
