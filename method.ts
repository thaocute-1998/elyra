import { fetchFunding, SOURCE } from "./data.js";
import { render } from "./report.js";

export function parseRequest(
  request: string,
  fallback = process.env.EXTREME_THRESHOLD ?? "0.05",
): number {
  const match = /^BTC(?:\s+(\d+(?:\.\d+)?)%?)?$/i.exec(request.trim());

  if (!match) throw new Error("Use BTC or BTC 0.05%");

  const raw = match[1] ?? fallback;

  if (!/^\d+(\.\d+)?$/.test(raw)) {
    throw new Error("Invalid funding threshold");
  }

  const threshold = Number(raw);

  if (!Number.isFinite(threshold) || threshold <= 0 || threshold > 4) {
    throw new Error("Threshold must be above 0 and at most 4 percent");
  }

  return threshold;
}

export async function run(
  request: string,
  get: typeof fetch = fetch,
  now = Date.now(),
  fallback = process.env.EXTREME_THRESHOLD ?? "0.05",
): Promise<string> {
  const threshold = parseRequest(request, fallback);
  const data = await fetchFunding(get, now);
  const rate = data.fundingRate;
  const extreme = Math.abs(rate) > threshold / 100;

  const direction = rate > 0 ? "Longs pay shorts" :
    rate < 0 ? "Shorts pay longs" : "Zero funding";

  return render({
    title: "BTC settled funding check",
    verdict: extreme ? "Threshold exceeded" : "Within configured threshold",
    numbers: [
      `Hourly funding: ${(rate * 100).toPrecision(8)}%`,
      `Absolute threshold: ${threshold}%`,
      `Payment direction: ${direction}`,
    ],
    evidence: [
      `Funding timestamp (UTC): ${data.fundingTimestamp}`,
      `Request timestamp (UTC): ${data.observedAt}`,
      `Source: Hyperliquid fundingHistory — ${SOURCE}`,
      "Historical settlement, not a prediction or trade recommendation.",
    ],
    data,
  });
}
