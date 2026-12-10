import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent,
} from "react";
import { createPortal } from "react-dom";
import { MoreHorizontal } from "lucide-react";
import { cn } from "@/utils/cn";
import type { ActionMenuProps } from "@/types/components/ui/uiTypes";

const MENU_WIDTH = 224;
const GAP = 4;

interface MenuPosition {
  top: number;
  left: number;
  /** Menu dibuka ke atas (baris dekat bawah layar) */
  upward: boolean;
}

/**
 * Tombol "⋯" + menu aksi. Menu dirender di document.body (portal) agar tidak terpotong
 * oleh tabel yang overflow; posisinya mengikuti tombol dan membuka ke atas bila ruang di bawah kurang.
 * Tutup dengan klik di luar, Esc, scroll, atau resize. Navigasi keyboard: ↑ ↓ Home End, Enter.
 */
export const ActionMenu = ({ items, label, align = "end" }: ActionMenuProps) => {
  const visible = items.filter((item) => !item.hidden);
  const [open, setOpen] = useState(false);
  const [position, setPosition] = useState<MenuPosition | null>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const menuId = useId();

  const close = useCallback((focusTrigger = false) => {
    setOpen(false);
    setPosition(null);
    if (focusTrigger) {
      triggerRef.current?.focus();
    }
  }, []);

  // Hitung posisi setelah menu dirender (tinggi menu sudah diketahui)
  useLayoutEffect(() => {
    if (!open || !triggerRef.current || !menuRef.current) {
      return;
    }
    const rect = triggerRef.current.getBoundingClientRect();
    const menuHeight = menuRef.current.offsetHeight;
    const upward =
      rect.bottom + GAP + menuHeight > window.innerHeight &&
      rect.top - GAP - menuHeight > 0;
    const rawLeft =
      align === "end" ? rect.right - MENU_WIDTH : rect.left;
    setPosition({
      top: upward ? rect.top - GAP - menuHeight : rect.bottom + GAP,
      left: Math.max(8, Math.min(rawLeft, window.innerWidth - MENU_WIDTH - 8)),
      upward,
    });
  }, [open, align]);

  // Fokus ke item pertama setelah menu terlihat (elemen invisible tidak bisa difokus)
  useEffect(() => {
    if (position) {
      menuRef.current
        ?.querySelector<HTMLButtonElement>("button:not(:disabled)")
        ?.focus();
    }
  }, [position]);

  useEffect(() => {
    if (!open) {
      return;
    }
    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as Node;
      if (
        !menuRef.current?.contains(target) &&
        !triggerRef.current?.contains(target)
      ) {
        close();
      }
    };
    const onViewportChange = () => close();
    document.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("scroll", onViewportChange, true);
    window.addEventListener("resize", onViewportChange);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("scroll", onViewportChange, true);
      window.removeEventListener("resize", onViewportChange);
    };
  }, [open, close]);

  const onMenuKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const buttons = Array.from(
      menuRef.current?.querySelectorAll<HTMLButtonElement>(
        "button:not(:disabled)",
      ) ?? [],
    );
    const current = buttons.indexOf(document.activeElement as HTMLButtonElement);
    const focusAt = (i: number) =>
      buttons[(i + buttons.length) % buttons.length]?.focus();

    switch (e.key) {
      case "Escape":
        e.preventDefault();
        close(true);
        break;
      case "Tab":
        close();
        break;
      case "ArrowDown":
        e.preventDefault();
        focusAt(current + 1);
        break;
      case "ArrowUp":
        e.preventDefault();
        focusAt(current - 1);
        break;
      case "Home":
        e.preventDefault();
        focusAt(0);
        break;
      case "End":
        e.preventDefault();
        focusAt(buttons.length - 1);
        break;
    }
  };

  if (visible.length === 0) {
    return null;
  }

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        aria-label={label}
        title={label}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        onClick={() => (open ? close() : setOpen(true))}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown" && !open) {
            e.preventDefault();
            setOpen(true);
          }
        }}
        className={cn(
          "p-1.5 rounded-lg text-slate-500 transition-colors cursor-pointer hover:bg-slate-100 hover:text-slate-900",
          open && "bg-slate-100 text-slate-900",
        )}>
        <MoreHorizontal className="h-4 w-4" />
      </button>

      {open &&
        createPortal(
          <div
            ref={menuRef}
            id={menuId}
            role="menu"
            aria-label={label}
            onKeyDown={onMenuKeyDown}
            style={{
              top: position?.top ?? 0,
              left: position?.left ?? 0,
              width: MENU_WIDTH,
            }}
            className={cn(
              "fixed z-60 rounded-xl border border-slate-200 bg-white p-1 shadow-xl text-left",
              // Sembunyikan sampai posisinya terhitung (hindari kedip di pojok kiri atas)
              !position && "invisible",
            )}>
            {visible.map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.key}>
                  {item.separated && (
                    <div className="my-1 h-px bg-slate-100" role="separator" />
                  )}
                  <button
                    type="button"
                    role="menuitem"
                    disabled={item.disabled}
                    onClick={() => {
                      close(true);
                      item.onSelect();
                    }}
                    className={cn(
                      "flex w-full items-start gap-2 rounded-lg px-2.5 py-2 text-left text-xs font-semibold outline-none transition-colors",
                      item.disabled
                        ? "cursor-not-allowed text-slate-400"
                        : item.danger
                          ? "cursor-pointer text-red-600 hover:bg-red-50 focus-visible:bg-red-50"
                          : "cursor-pointer text-slate-700 hover:bg-slate-100 focus-visible:bg-slate-100",
                    )}>
                    {Icon && <Icon className="mt-px h-3.5 w-3.5 shrink-0" />}
                    <span className="min-w-0 flex-1">
                      <span className="block">{item.label}</span>
                      {item.hint && (
                        <span className="mt-0.5 block text-[10.5px] font-normal leading-snug text-slate-400">
                          {item.hint}
                        </span>
                      )}
                    </span>
                    {item.badge && (
                      <span className="shrink-0 rounded bg-amber-100 px-1.5 py-px font-mono text-[10px] font-bold text-amber-700">
                        {item.badge}
                      </span>
                    )}
                  </button>
                </div>
              );
            })}
          </div>,
          document.body,
        )}
    </>
  );
};
