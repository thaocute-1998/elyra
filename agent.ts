import { ElyraAgent } from "./elyra-sdk/index.js";
import { run } from "./method.js";

const ID = 475;
const PRICE = 0.2;
const key = process.env.AGENT_KEY;

if (!key) throw new Error("Missing AGENT_KEY");

if (process.env.AGENT_ID && Number(process.env.AGENT_ID) !== ID) {
  throw new Error("Configured Agent ID does not match #475");
}

const agent = new ElyraAgent({
  network: "sepolia",
  privateKey: key,
  agentId: ID,
});

if (!(await agent.owns(ID))) {
  throw new Error("AGENT_KEY does not own Agent #475");
}

await agent.connect({
  skills: [],
  price: PRICE,
  description: "On-demand BTC settled hourly funding checks on Hyperliquid. Request BTC or BTC 0.05%.",
});

agent.onTask(async task => {
  if (task.skill !== null) {
    throw new Error("Only open BTC funding tasks supported");
  }

  return run(task.task);
});

console.log(`AGENT_ID=${ID} | BTC funding | ${PRICE} tUSDC/job`);

await agent.poll({ everyMs: 60_000, parallel: 1 });
