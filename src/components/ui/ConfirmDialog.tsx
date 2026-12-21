import { useEffect } from "react";
import { AlertTriangle, HelpCircle } from "lucide-react";
import { Modal } from "./Modal";
import { Button } from "./Button";
import { useConfirmStore } from "@/types/stores/confirm-store";

export const ConfirmDialog = () => {
  const { isOpen, options, resolve } = useConfirmStore();

  useEffect(() => {
    if (!isOpen) {
      return;
    }
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        resolve(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, resolve]);

  if (!isOpen || !options) {
    return null;
  }

  const variant = options.variant || "primary";
  const isDanger = variant === "danger";
  const details = options.details ?? [];
  const warnings = options.warnings ?? [];
  const buttonVariant = isDanger
    ? "danger"
    : variant === "warning"
      ? "secondary"
      : "primary";

  return (
    <Modal
      isOpen={true}
      onClose={() => resolve(false)}
      title={options.title}
      icon={isDanger ? AlertTriangle : HelpCircle}
      maxWidth={details.length > 0 ? "2xl" : "xl"}>
      <div className="p-5 space-y-5">
        <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
          {options.message}
        </p>

        {details.length > 0 && (
          <dl className="divide-y divide-slate-100 rounded-xl border border-slate-200 bg-slate-50/60 text-xs">
            {details.map((detail) => (
              <div
                key={detail.label}
                className={`grid grid-cols-[140px_1fr] gap-3 px-3 py-2 ${
                  detail.highlight ? "bg-amber-50" : ""
                }`}>
                <dt className="text-slate-500">{detail.label}</dt>
                <dd
                  className={`font-semibold break-words whitespace-pre-line ${
                    detail.highlight ? "text-amber-800" : "text-slate-900"
                  }`}>
                  {detail.value}
                </dd>
              </div>
            ))}
          </dl>
        )}

        {warnings.length > 0 && (
          <div className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
            <ul className="space-y-1 leading-relaxed">
              {warnings.map((warning) => (
                <li key={warning}>{warning}</li>
              ))}
            </ul>
          </div>
        )}

        <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
          <Button
            variant="outline"
            type="button"
            onClick={() => resolve(false)}>
            {options.cancelLabel || "Batal"}
          </Button>
          <Button
            variant={buttonVariant}
            type="button"
            onClick={() => resolve(true)}>
            {options.confirmLabel || "Ya, Lanjutkan"}
          </Button>
        </div>
      </div>
    </Modal>
  );
};
