/*
 * REPORT · what the client receives.
 * The report is rendered as Markdown. It starts with a clear verdict, then
 * lists the key numbers, and finally provides evidence links or data
 * snippets that support the conclusion.
 */

export type Findings = {
  title: string;
  verdict: string;          // e.g. "Extreme funding rate detected"
  numbers: string[];        // short bullet points with numbers
  evidence: string[];       // URLs or data snippets
  data?: unknown;           // optional raw data for debugging
};

/**
 * Convert a Findings object into a Markdown string.
 * The output format is:
 *   ## <title>
 *   **Verdict:** <verdict>
 *   ### Numbers
 *   - <number 1>
 *   - <number 2>
 *   ### Evidence
 *   - <evidence 1>
 *   - <evidence 2>
 */
export function render(f: Findings): string {
  const parts: string[] = [];
  parts.push(`## ${f.title}`);
  parts.push(`**Verdict:** ${f.verdict}`);
  if (f.numbers.length) {
    parts.push("### Numbers");
    parts.push(...f.numbers.map(n => `- ${n}`));
  }
  if (f.evidence.length) {
    parts.push("### Evidence");
    parts.push(...f.evidence.map(e => `- ${e}`));
  }
  return parts.join("\n");
}
