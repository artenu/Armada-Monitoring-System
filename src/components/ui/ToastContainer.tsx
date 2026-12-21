import { CheckCircle2, AlertCircle, Info, X } from "lucide-react";
import { useToastStore, type ToastVariant } from "@/types/stores/toast-store";

const VARIANT_STYLES: Record<
  ToastVariant,
  {
    container: string;
    iconWrap: string;
    Icon: typeof CheckCircle2;
    defaultTitle: string;
  }
> = {
  success: {
    container: "bg-white border-emerald-200 text-slate-800 shadow-lg",
    iconWrap: "bg-emerald-50 text-emerald-600",
    Icon: CheckCircle2,
    defaultTitle: "Berhasil",
  },
  error: {
    container: "bg-white border-red-200 text-slate-800 shadow-lg",
    iconWrap: "bg-red-50 text-red-600",
    Icon: AlertCircle,
    defaultTitle: "Terjadi Kesalahan",
  },
  info: {
    container: "bg-white border-blue-200 text-slate-800 shadow-lg",
    iconWrap: "bg-blue-50 text-blue-600",
    Icon: Info,
    defaultTitle: "Informasi",
  },
};

export const ToastContainer = () => {
  const { toasts, dismiss } = useToastStore();

  if (toasts.length === 0) {
    return null;
  }

  return (
    <div
      aria-live="polite"
      className="fixed top-4 right-4 z-[100] flex flex-col gap-2.5 w-full max-w-sm pointer-events-none px-4 sm:px-0">
      {toasts.map((item) => {
        const style = VARIANT_STYLES[item.variant];
        const Icon = style.Icon;
        return (
          <div
            key={item.id}
            role="status"
            className={`pointer-events-auto flex items-start gap-3 p-3.5 rounded-xl border animate-in fade-in slide-in-from-right-4 duration-200 ${style.container}`}>
            <div className={`p-1.5 rounded-lg shrink-0 ${style.iconWrap}`}>
              <Icon className="w-4 h-4" />
            </div>
            <div className="flex-1 min-w-0 text-xs">
              <p className="font-bold text-slate-900">
                {item.title || style.defaultTitle}
              </p>
              <p className="text-slate-600 mt-0.5 leading-relaxed break-words">
                {item.message}
              </p>
            </div>
            <button
              type="button"
              onClick={() => dismiss(item.id)}
              className="p-1 text-slate-400 hover:text-slate-700 rounded-md transition-colors cursor-pointer shrink-0"
              aria-label="Tutup notifikasi">
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
};
