import { useState, useEffect, useRef, useCallback } from "react";
import {
  fetchLiveUsdToIdr,
  type LiveExchangeRateResult,
} from "@/lib/exchange-rate";
import type { ContractRateFormData } from "@/types/master/master-data";
import type { CustomerContractRate } from "@/types/finance/financeTypes";

export const useLiveUsdRateSync = ({
  isOpen,
  editingContract,
  contractForm,
  onFormChange,
}: {
  isOpen: boolean;
  editingContract: CustomerContractRate | null;
  contractForm: ContractRateFormData;
  onFormChange: (data: ContractRateFormData) => void;
}) => {
  const [liveRateInfo, setLiveRateInfo] =
    useState<LiveExchangeRateResult | null>(null);
  const [isLoadingLiveRate, setIsLoadingLiveRate] = useState(false);

  const latestFormRef = useRef(contractForm);
  const latestOnChangeRef = useRef(onFormChange);
  useEffect(() => {
    latestFormRef.current = contractForm;
    latestOnChangeRef.current = onFormChange;
  }, [contractForm, onFormChange]);

  const syncLiveRate = useCallback(
    async (forceRefresh = false, applyToForm = true) => {
      setIsLoadingLiveRate(true);
      try {
        const res = await fetchLiveUsdToIdr(forceRefresh);
        setLiveRateInfo(res);
        if (applyToForm && res.isLive) {
          latestOnChangeRef.current({
            ...latestFormRef.current,
            usdExchangeRate: res.rate,
          });
        }
      } finally {
        setIsLoadingLiveRate(false);
      }
    },
    [],
  );

  useEffect(() => {
    if (!isOpen) {
      return;
    }
    let active = true;
    const shouldAutoApply =
      !editingContract || !editingContract.usdExchangeRate;
    void fetchLiveUsdToIdr(false).then((res) => {
      if (!active) {
        return;
      }
      setLiveRateInfo(res);
      if (shouldAutoApply && res.isLive) {
        latestOnChangeRef.current({
          ...latestFormRef.current,
          usdExchangeRate: res.rate,
        });
      }
    });
    return () => {
      active = false;
    };
  }, [isOpen, editingContract]);

  return { liveRateInfo, isLoadingLiveRate, syncLiveRate };
};
