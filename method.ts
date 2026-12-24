/*
 * METHOD · the heart of your agent: what it does with the data.
 * Implements the funding‑rate extreme‑alert logic described by the member.
 */
import { fetchFunding, type FundingData } from "./data.js";
import { render, type Findings } from "./report.js";

/**
 * Default threshold for an "extreme" funding rate.
 * The member can change this by setting an environment variable EXTREME_THRESHOLD
 * as a percentage (e.g. "0.05" for 0.05%).
 */
const DEFAULT_THRESHOLD = 0.05; // percent

/**
 * Convert a percentage string or number to a decimal fraction.
 * Example: "0.05" -> 0.0005 (0.05%).
 */
function percentToDecimal(p: string | number): number {
  const num = typeof p === "string" ? parseFloat(p) : p;
  if (Number.isNaN(num)) throw new Error("Invalid threshold value");
  return num / 100;
}

/**
 * Main entry point used by the agent.
 * It fetches the latest BTC funding rate, checks if the absolute rate exceeds the
 * configured threshold, and returns a plain‑text markdown report.
 */
export async function run(request: string): Promise<string> {
  // 1. fetch the latest funding data (the request string is kept for traceability)
  const data: FundingData = await fetchFunding(request);

  // 2. determine the threshold – user can override via ENV, otherwise use default
  const thresholdPercent = process.env.EXTREME_THRESHOLD ?? DEFAULT_THRESHOLD.toString();
  const threshold = percentToDecimal(thresholdPercent);

  // 3. calculate absolute deviation from zero
  const absRate = Math.abs(data.fundingRate);

  // 4. decide if the rate is extreme
  const isExtreme = absRate > threshold;

  // 5. build findings for the report
  const points: string[] = [];
  const evidence: string[] = [];

  // always show the current rate
  const ratePct = (data.fundingRate * 100).toFixed(4);
  points.push(`Current BTC funding rate: ${ratePct}%`);
  evidence.push(`Fetched at ${data.fundingTimestamp}`);

  if (isExtreme) {
    points.push(
      ` Funding rate exceeds the extreme threshold of ${thresholdPercent}% (absolute ${(
        threshold * 100
      ).toFixed(4)}%).`
    );
    points.push(
      "Risk note: such a high funding rate may indicate strong short‑or‑long pressure and can lead to rapid price moves."
    );
  } else {
    points.push(
      `Funding rate is within normal range (threshold ${thresholdPercent}%). No extreme funding detected.`
    );
  }

  const findings: Findings = {
    title: "BTC Funding Rate Alert",
    points,
    evidence,
    data,
  };

  // 6. render markdown and return
  return render(findings);
}
