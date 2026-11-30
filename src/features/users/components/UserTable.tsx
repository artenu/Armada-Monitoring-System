import { Users, Pencil, Trash2, Mail, Phone } from "lucide-react";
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
  Button,
} from "@/components/ui";
import type { UserTableProps } from "@/types/users/user";
import { USER_ROLE_BADGE_MAP, getUserInitials } from "../utils/user-utils";

export const UserTable = ({
  users,
  onEdit,
  onDelete,
  onToggleStatus,
}: UserTableProps) => {
  return (
    <TableCard>
      <Table>
        <THead>
          <tr>
            <TH>Nama & Email</TH>
            <TH>Peran (Role)</TH>
            <TH>Departemen / Divisi</TH>
            <TH>Kontak HP</TH>
            <TH>Status</TH>
            <TH>Terakhir Login</TH>
            <TH className="text-center">Aksi</TH>
          </tr>
        </THead>
        <TBody>
          {users.length === 0 ? (
            <EmptyState
              message="Tidak ada data pengguna yang sesuai dengan filter."
              icon={Users}
              colSpan={7}
            />
          ) : (
            users.map((u) => {
              const isUserActive = u.status === "Aktif";
              const initials = getUserInitials(u.name);
              const roleBadge = USER_ROLE_BADGE_MAP[u.role];

              return (
                <TR key={u.id}>
                  {/* Nama & Email */}
                  <TD>
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-slate-100 text-slate-700 border border-slate-200 flex items-center justify-center font-bold text-xs shrink-0">
                        {initials}
                      </div>
                      <div>
                        <span className="font-semibold text-slate-900 block">
                          {u.name}
                        </span>
                        <span className="text-[11px] text-slate-400 font-mono flex items-center gap-1">
                          <Mail className="w-3 h-3" />
                          {u.email}
                        </span>
                      </div>
                    </div>
                  </TD>

                  {/* Peran / Role */}
                  <TD>
                    <Badge variant={roleBadge.variant}>{roleBadge.label}</Badge>
                  </TD>

                  {/* Divisi */}
                  <TD className="text-slate-700 font-medium">{u.department}</TD>

                  {/* No Kontak */}
                  <TD className="font-mono text-slate-600">
                    <span className="flex items-center gap-1">
                      <Phone className="w-3 h-3 text-slate-400" />
                      <span>{u.phone}</span>
                    </span>
                  </TD>

                  {/* Status */}
                  <TD>
                    <button
                      type="button"
                      onClick={() => onToggleStatus(u.id)}
                      title="Klik untuk mengubah status akun"
                      className="cursor-pointer transition-opacity hover:opacity-80">
                      <Badge variant={isUserActive ? "success" : "neutral"} dot>
                        {u.status}
                      </Badge>
                    </button>
                  </TD>

                  {/* Terakhir Login */}
                  <TD className="text-[11px] text-slate-400 font-mono">
                    {u.lastLogin || "Belum Login"}
                  </TD>

                  {/* Aksi */}
                  <TD className="text-center">
                    <div className="flex items-center justify-center gap-1">
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        leftIcon={Pencil}
                        onClick={() => onEdit(u)}
                        className="p-1.5 text-slate-500 hover:text-slate-900"
                        title="Edit data pengguna"
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        leftIcon={Trash2}
                        onClick={() => onDelete(u.id, u.name)}
                        className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50"
                        title="Hapus akun"
                      />
                    </div>
                  </TD>
                </TR>
              );
            })
          )}
        </TBody>
      </Table>
    </TableCard>
  );
};
