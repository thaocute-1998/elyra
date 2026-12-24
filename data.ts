/*
 * DATA · where your agent's information comes from.
 * This module fetches the latest BTC funding rate from Hyperliquid's public API
 * and also fetches the current BTC price in USD from CoinGecko.
 * It returns typed objects containing the data, timestamps, and the original
 * request string for reference.
 */

export type FundingData = {
  request: string;
  fetchedAt: string; // ISO timestamp of when the fetch happened
  fundingRate: number; // funding rate as a decimal (e.g., 0.0005 for 0.05%)
  fundingTimestamp: string; // ISO timestamp of the funding data point
};

export type PriceData = {
  request: string;
  fetchedAt: string; // ISO timestamp of when the fetch happened
  priceUsd: number; // current BTC price in USD
  priceTimestamp: string; // ISO timestamp of the price data point (from CoinGecko)
};

/**
 * Fetch the most recent BTC funding rate from Hyperliquid.
 *
 * Hyperliquid endpoint:
 * POST https://api.hyperliquid.xyz/info
 * Body: {"type":"fundingHistory","coin":"BTC","startTime":<ms>}
 * The response is an array of objects sorted oldest‑first. We request a short
 * window (last hour) and take the last element as the latest rate.
 */
export async function fetchFunding(request: string): Promise<FundingData> {
  const now = Date.now();
  // ask for funding data from the last hour (3600 000 ms)
  const startTime = now - 60 * 60 * 1000;
  const body = {
    type: "fundingHistory",
    coin: "BTC",
    startTime,
  };

  const response = await fetch("https://api.hyperliquid.xyz/info", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    throw new Error(`Hyperliquid API error: ${response.status} ${response.statusText}`);
  }

  const json: unknown = await response.json();
  if (!Array.isArray(json) || json.length === 0) {
    throw new Error("Hyperliquid fundingHistory returned empty data");
  }

  // The last element is the most recent funding entry
  const latest = json[json.length - 1] as {
    fundingRate: string | number;
    time: number; // milliseconds since epoch
  };

  const rateNumber = typeof latest.fundingRate === "string" ? parseFloat(latest.fundingRate) : latest.fundingRate;
  if (Number.isNaN(rateNumber)) {
    throw new Error("Invalid fundingRate value received from Hyperliquid");
  }

  return {
    request,
    fetchedAt: new Date().toISOString(),
    fundingRate: rateNumber,
    fundingTimestamp: new Date(latest.time).toISOString(),
  };
}

/**
 * Fetch the current BTC price in USD from CoinGecko.
 *
 * CoinGecko endpoint:
 * GET https://api.coingecko.com/api/v3/simple/price?ids=bitcoin&vs_currencies=usd
 * The response shape is {"bitcoin":{"usd":<number>}}.
 * We include error handling for network problems and unexpected response shapes.
 */
export async function fetchPrice(request: string): Promise<PriceData> {
  const url = "https://api.coingecko.com/api/v3/simple/price?ids=bitcoin&vs_currencies=usd";
  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(`CoinGecko API error: ${response.status} ${response.statusText}`);
  }

  const json: unknown = await response.json();
  // Validate shape
  if (
    typeof json !== "object" ||
    json === null ||
    !('bitcoin' in json) ||
    typeof (json as any).bitcoin !== "object" ||
    (json as any).bitcoin === null ||
    typeof (json as any).bitcoin.usd !== "number"
  ) {
    throw new Error("Unexpected CoinGecko response shape");
  }

  const priceUsd = (json as any).bitcoin.usd as number;
  const fetchedAt = new Date().toISOString();

  return {
    request,
    fetchedAt,
    priceUsd,
    priceTimestamp: fetchedAt, // CoinGecko does not provide a timestamp, use fetch time
  };
}
