import assert from "node:assert/strict";
import { parseRequest, run } from "./method.js";
import { fetchFunding, SOURCE } from "./data.js";

const NOW = Date.UTC(2027, 0, 3, 0, 30);
const H = 3_600_000;

const row = (fundingRate: unknown, time = NOW - H / 2, coin = "BTC") =>
  ({ fundingRate, time, coin });

const mock = (rows: unknown, status = 200): typeof fetch =>
  async (url, options) => {
    assert.equal(url, SOURCE);
    assert.equal(options?.method, "POST");

    assert.deepEqual(JSON.parse(String(options?.body)), {
      type: "fundingHistory", coin: "BTC",
      startTime: NOW - 3 * H, endTime: NOW,
    });

    return new Response(JSON.stringify(rows), { status });
  };

let passed = 0;

async function test(name: string, fn: () => unknown) {
  await fn();
  passed++;
  console.log("PASS:", name);
}

await test("Default threshold", () =>
  assert.equal(parseRequest("BTC", "0.05"), 0.05));

await test("Client override", () =>
  assert.equal(parseRequest("btc 0.12%", "0.05"), 0.12));

await test("Unsupported assets", () =>
  assert.throws(() => parseRequest("ETH")));

await test("Invalid thresholds", () => {
  for (const x of [
    "BTC 0",
    "BTC 5",
    "BTC NaN",
    "BTC -1",
    "BTC 0.1junk"
  ]) {
    assert.throws(() => parseRequest(x));
  }
});

await test("Latest record in unsorted data", async () => {
  const d = await fetchFunding(
    mock([row("0.0006"), row("0.0001", NOW - H)]), NOW
  );

  assert.equal(d.fundingRate, 0.0006);
});

await test("Positive funding alert", async () => {
  const report = await run("BTC 0.05%", mock([row("0.0006")]), NOW);
  assert.match(report, /Threshold exceeded/);
  assert.match(report, /Longs pay shorts/);
  assert.match(report, /2027-01-03T00:00:00.000Z/);
});

await test("Negative funding alert", async () => {
  const report = await run("BTC 0.05%", mock([row("-0.0006")]), NOW);
  assert.match(report, /Threshold exceeded/);
  assert.match(report, /Shorts pay longs/);
});

await test("Boundary is not exceeded", async () => {
  assert.match(
    await run("BTC 0.05%", mock([row("0.0005")]), NOW),
    /Within configured threshold/
  );
});

await test("Zero funding", async () => {
  assert.match(
    await run("BTC 0.05%", mock([row("0")]), NOW),
    /Zero funding/
  );
});

await test("Empty data rejected", () =>
  assert.rejects(
    () => fetchFunding(mock([]), NOW), /Missing/
  ));

await test("Stale data rejected", () =>
  assert.rejects(
    () => fetchFunding(mock([row("0.001", NOW - 2.5 * H)]), NOW),
    /stale/
  ));

await test("Future timestamp rejected", () =>
  assert.rejects(
    () => fetchFunding(mock([row("0.001", NOW + 1)]), NOW),
    /Invalid/
  ));

await test("Malformed rates rejected", async () => {
  for (const value of ["", "0.001abc", null, "Infinity", 0.05]) {
    await assert.rejects(
      () => fetchFunding(mock([row(value)]), NOW),
      /Invalid/
    );
  }
});

await test("Wrong asset rejected", () =>
  assert.rejects(
    () => fetchFunding(mock([row("0.001", NOW, "ETH")]), NOW),
    /asset/
  ));

await test("HTTP 429 reported", () =>
  assert.rejects(
    () => fetchFunding(mock([], 429), NOW),
    /HTTP 429/
  ));

console.log(`${passed}/${passed} tests passed (mocked data)`);
