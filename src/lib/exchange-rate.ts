export const DEFAULT_USD_IDR_RATE = 16000;

export interface LiveExchangeRateResult {
  rate: number;
  source: string;
  updatedAt?: string;
  isLive: boolean;
}

const CACHE_TTL_MS = 5 * 60 * 1000;
let cachedRate: { fetchedAt: number; data: LiveExchangeRateResult } | null =
  null;

interface RateProvider {
  name: string;
  url: string;
  parse: (json: unknown) => { rate: number; updatedAt?: string } | null;
}

const PROVIDERS: RateProvider[] = [
  {
    name: "open.er-api.com",
    url: "https://open.er-api.com/v6/latest/USD",
    parse: (json) => {
      const obj = json as {
        rates?: { IDR?: number };
        time_last_update_utc?: string;
      };
      const rate = Number(obj?.rates?.IDR);
      return Number.isFinite(rate) && rate > 0
        ? { rate, updatedAt: obj.time_last_update_utc }
        : null;
    },
  },
  {
    name: "frankfurter.app",
    url: "https://api.frankfurter.app/latest?from=USD&to=IDR",
    parse: (json) => {
      const obj = json as { rates?: { IDR?: number }; date?: string };
      const rate = Number(obj?.rates?.IDR);
      return Number.isFinite(rate) && rate > 0
        ? { rate, updatedAt: obj.date }
        : null;
    },
  },
  {
    name: "currency-api (jsdelivr)",
    url: "https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies/usd.json",
    parse: (json) => {
      const obj = json as { usd?: { idr?: number }; date?: string };
      const rate = Number(obj?.usd?.idr);
      return Number.isFinite(rate) && rate > 0
        ? { rate, updatedAt: obj.date }
        : null;
    },
  },
];

/**
 * Mengambil kurs USD -> IDR real-time dari API publik tanpa API key (CORS-enabled).
 * Fallback berantai antar provider dan kembali ke acuan default jika offline.
 */
export async function fetchLiveUsdToIdr(
  forceRefresh = false,
): Promise<LiveExchangeRateResult> {
  if (
    !forceRefresh &&
    cachedRate &&
    Date.now() - cachedRate.fetchedAt < CACHE_TTL_MS
  ) {
    return cachedRate.data;
  }

  for (const provider of PROVIDERS) {
    try {
      const signal =
        typeof AbortSignal !== "undefined" && "timeout" in AbortSignal
          ? AbortSignal.timeout(4500)
          : undefined;
      const res = await fetch(provider.url, { signal });
      if (!res.ok) {
        continue;
      }
      const json: unknown = await res.json();
      const parsed = provider.parse(json);
      if (parsed) {
        const result: LiveExchangeRateResult = {
          rate: Math.round(parsed.rate),
          source: provider.name,
          updatedAt: parsed.updatedAt,
          isLive: true,
        };
        cachedRate = { fetchedAt: Date.now(), data: result };
        return result;
      }
    } catch {
      // Lanjut ke provider cadangan berikutnya
    }
  }

  return {
    rate: DEFAULT_USD_IDR_RATE,
    source: "Acuan Manual (Offline)",
    isLive: false,
  };
}
