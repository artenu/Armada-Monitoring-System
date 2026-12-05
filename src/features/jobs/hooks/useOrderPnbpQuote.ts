import { useEffect, useMemo, useState } from "react";
import { isPbmService, isRkbmService } from "@/data/service-constants";
import { usePnbpQuoteQuery } from "@/features/billing/hooks/useBillingQueries";
import { parseTonnageInput } from "@/features/jobs/utils/create-order-modal-utils";
import type { PnbpQuoteRequest } from "@/types/finance/financeTypes";

interface UseOrderPnbpQuoteParams {
  selectedService?: string;
  selectedActivity?: string;
  rawTonnage?: string;
  selectedPod?: string;
  selectedPol?: string;
  contractLocation?: string;
  selectedKegiatanLokasi?: string;
  selectedCustomer?: string;
  selectedEndUser?: string;
  isAutoPrivate: boolean;
  selectedPolJettyType?: string;
  selectedShipmentType?: string;
}

/** Mengelola debounce request estimasi PNBP dari Master Data Tarif PNBP untuk PBM & RKBM. */
export const useOrderPnbpQuote = ({
  selectedService,
  selectedActivity,
  rawTonnage,
  selectedPod,
  selectedPol,
  contractLocation,
  selectedKegiatanLokasi,
  selectedCustomer,
  selectedEndUser,
  isAutoPrivate,
  selectedPolJettyType,
  selectedShipmentType,
}: UseOrderPnbpQuoteParams) => {
  const quoteTonnage = parseTonnageInput(rawTonnage);
  const shouldQuotePnbp =
    (isPbmService(selectedService) || isRkbmService(selectedService)) &&
    quoteTonnage > 0 &&
    Boolean(selectedCustomer?.trim());

  const pnbpQuotePayload: PnbpQuoteRequest = useMemo(
    () => ({
      service: selectedService || "",
      activityType: selectedActivity || "Domestik",
      tonnage: quoteTonnage,
      pod: selectedPod?.trim() || undefined,
      pol: selectedPol?.trim() || undefined,
      kegiatanLokasi: contractLocation || selectedKegiatanLokasi?.trim() || undefined,
      customer: selectedCustomer?.trim() || "",
      endUser: selectedEndUser?.trim() || undefined,
      polJettyType: isAutoPrivate
        ? "Private"
        : selectedPolJettyType || undefined,
      shipmentType: selectedShipmentType || undefined,
    }),
    [
      selectedService,
      selectedActivity,
      quoteTonnage,
      selectedPod,
      selectedPol,
      contractLocation,
      selectedKegiatanLokasi,
      selectedCustomer,
      selectedEndUser,
      isAutoPrivate,
      selectedPolJettyType,
      selectedShipmentType,
    ],
  );

  const quotePayloadKey = useMemo(
    () => JSON.stringify(pnbpQuotePayload),
    [pnbpQuotePayload],
  );

  const [debouncedQuote, setDebouncedQuote] = useState<{
    key: string;
    payload: PnbpQuoteRequest | null;
  }>({ key: "", payload: null });

  useEffect(() => {
    if (!shouldQuotePnbp) {
      return;
    }
    const timer = window.setTimeout(() => {
      setDebouncedQuote({ key: quotePayloadKey, payload: pnbpQuotePayload });
    }, 400);
    return () => {
      window.clearTimeout(timer);
    };
  }, [shouldQuotePnbp, quotePayloadKey, pnbpQuotePayload]);

  const pnbpQuoteQuery = usePnbpQuoteQuery(
    debouncedQuote.payload,
    debouncedQuote.key,
    Boolean(shouldQuotePnbp && debouncedQuote.payload),
  );

  return {
    pnbpPreview: shouldQuotePnbp ? (pnbpQuoteQuery.data ?? null) : null,
    pnbpLoading:
      shouldQuotePnbp &&
      (debouncedQuote.key !== quotePayloadKey || pnbpQuoteQuery.isFetching),
    pnbpError:
      shouldQuotePnbp &&
      debouncedQuote.key === quotePayloadKey &&
      pnbpQuoteQuery.isError,
  };
};
