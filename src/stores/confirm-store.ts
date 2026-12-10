import { create } from "zustand";

export type ConfirmVariant = "danger" | "primary" | "warning";

/** Satu baris ringkasan data yang dicek ulang user sebelum konfirmasi */
export interface ConfirmDetail {
  label: string;
  value: string;
  /** Tandai baris yang perlu perhatian (mis. selisih DSR besar) */
  highlight?: boolean;
}

export interface ConfirmOptions {
  title: string;
  message: string;
  /** Ringkasan data (label: nilai) di bawah pesan */
  details?: ConfirmDetail[];
  /** Peringatan yang tidak memblokir, ditampilkan di kotak kuning */
  warnings?: string[];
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
