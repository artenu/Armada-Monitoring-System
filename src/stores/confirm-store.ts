import { create } from "zustand";

export type ConfirmVariant = "danger" | "primary" | "warning";

export interface ConfirmOptions {
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: ConfirmVariant;
}

interface ConfirmState {
  isOpen: boolean;
  options: ConfirmOptions | null;
  resolver: ((accepted: boolean) => void) | null;
  ask: (options: ConfirmOptions) => Promise<boolean>;
  resolve: (accepted: boolean) => void;
}

export const useConfirmStore = create<ConfirmState>((set, get) => ({
  isOpen: false,
  options: null,
  resolver: null,
  ask: (options) => {
    const prevResolver = get().resolver;
    if (prevResolver) {
      prevResolver(false);
    }
    return new Promise<boolean>((resolve) => {
      set({ isOpen: true, options, resolver: resolve });
    });
  },
  resolve: (accepted) => {
    const resolver = get().resolver;
    set({ isOpen: false, options: null, resolver: null });
    resolver?.(accepted);
  },
}));

export const confirmDialog = (options: ConfirmOptions): Promise<boolean> =>
  useConfirmStore.getState().ask(options);
