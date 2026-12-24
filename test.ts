/*
 * TEST · runs your method on a real example, without Elyra.
 * Run it with: npm test
 * This script calls the agent's main logic with a few realistic requests
 * and prints the plain‑text markdown that would be sent to a client.
 */
import { run } from "./method.js";

async function main() {
  const requests = [
    "BTC next day",   // short‑term funding check for Bitcoin
    "ETH next week",  // medium‑term funding check for Ethereum
    "SOL next month", // longer horizon for Solana
  ];

  for (const req of requests) {
    console.log(`\n=== Request: ${req} ===`);
    try {
      const result = await run(req);
      console.log(result);
    } catch (e) {
      console.error("Error processing request:", e);
    }
  }
}

main();