export const SOURCE = "https://api.hyperliquid.xyz/info";
const HOUR = 3_600_000;

export type FundingData = {
  fundingRate: number;
  fundingTimestamp: string;
  observedAt: string;
};

export async function fetchFunding(
  get: typeof fetch = fetch,
  now = Date.now(),
): Promise<FundingData> {
  const response = await get(SOURCE, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      type: "fundingHistory", coin: "BTC",
      startTime: now - 3 * HOUR, endTime: now,
    }),
    signal: AbortSignal.timeout(15_000),
  });

  if (!response.ok) {
    throw new Error(`Hyperliquid HTTP ${response.status}`);
  }

  const rows: unknown = await response.json();

  if (!Array.isArray(rows) || !rows.length) {
    throw new Error("Missing BTC funding history");
  }

  let latest: { rate: number; time: number } | undefined;

  for (const row of rows) {
    if (!row || row.coin !== "BTC") {
      throw new Error("Unexpected funding asset");
    }

    const raw = row.fundingRate;
    const rate = typeof raw === "number" ? raw :
      typeof raw === "string" && /^[+-]?\d+(\.\d+)?$/.test(raw)
        ? Number(raw) : NaN;

    if (!Number.isFinite(rate) || Math.abs(rate) > 0.04 ||
        !Number.isSafeInteger(row.time) ||
        row.time < now - 3 * HOUR || row.time > now) {
      throw new Error("Invalid funding record");
    }

    if (!latest || row.time > latest.time) {
      latest = { rate, time: row.time };
    } else if (row.time === latest.time && rate !== latest.rate) {
      throw new Error("Conflicting funding records");
    }
  }

  if (!latest || now - latest.time > 2 * HOUR) {
    throw new Error("Funding data is stale");
  }

  return {
    fundingRate: latest.rate,
    fundingTimestamp: new Date(latest.time).toISOString(),
    observedAt: new Date(now).toISOString(),
  };
}
