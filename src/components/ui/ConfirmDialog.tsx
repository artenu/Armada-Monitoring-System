import { useEffect } from "react";
import { AlertTriangle, HelpCircle } from "lucide-react";
import { Modal } from "./Modal";
import { Button } from "./Button";
import { useConfirmStore } from "@/stores/confirm-store";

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
      maxWidth="sm">
      <div className="p-5 space-y-5">
        <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
          {options.message}
        </p>

        <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
          <Button variant="outline" type="button" onClick={() => resolve(false)}>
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
