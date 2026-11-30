import { Pencil, Trash2 } from "lucide-react";
import { Button } from "@/components/ui";
import type { MasterRowActionsProps } from "@/types/master/master-data";

export const MasterRowActions = ({
  onEdit,
  onDelete,
  editTitle = "Edit",
  deleteTitle = "Hapus",
  editClassName = "text-slate-400 hover:text-slate-700",
}: MasterRowActionsProps) => (
  <div className="flex items-center justify-end gap-1">
    <Button
      type="button"
      variant="ghost"
      size="sm"
      leftIcon={Pencil}
      onClick={onEdit}
      title={editTitle}
      className={`p-1.5 ${editClassName}`}
    />
    <Button
      type="button"
      variant="ghost"
      size="sm"
      leftIcon={Trash2}
      onClick={onDelete}
      title={deleteTitle}
      className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50"
    />
  </div>
);
