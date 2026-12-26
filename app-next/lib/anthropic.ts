import Anthropic from "@anthropic-ai/sdk";

// Cheap, fast model for grading + tutoring. Guardrails (entitled-only, tight
// max_tokens, input truncation, per-user cooldown) keep cost bounded.
export const HAIKU = "claude-haiku-5-5";

// Haiku 5.5 thinks by default and thinking counts toward max_tokens, so these
// short-form routes turn it off to keep the whole budget for the answer. The
// routes' max_tokens also allow for its tokenizer counting ~30% more tokens
// than Haiku 4.5's for the same text.
export const NO_THINKING = { type: "disabled" } as const;

let client: Anthropic | null = null;

/** Returns the Anthropic client, or null if ANTHROPIC_API_KEY isn't configured. */
export function anthropic(): Anthropic | null {
  const key = process.env.ANTHROPIC_API_KEY;
  if (!key || /placeholder/i.test(key)) return null;
  if (!client) client = new Anthropic({ apiKey: key });
  return client;
}

// Best-effort per-user cooldown (per serverless instance — not a hard global
// limit, but enough to stop a single user spamming requests). The hard cost
// levers are entitled-only access + small max_tokens on every call.
const lastCall = new Map<string, number>();
export function tooSoon(userId: string, ms = 1500): boolean {
  const now = Date.now();
  if (now - (lastCall.get(userId) ?? 0) < ms) return true;
  lastCall.set(userId, now);
  return false;
}

/**
 * True when a safety classifier declined the request (HTTP 200, little or no
 * text). Harmless questions about attacks can trigger it, and retrying the same
 * request usually declines again.
 */
export function declined(message: Anthropic.Message): boolean {
  return message.stop_reason === "refusal";
}

/** Concatenate the model's text output blocks into a single string. */
export function textOf(message: Anthropic.Message): string {
  return message.content
    .filter((b): b is Anthropic.TextBlock => b.type === "text")
    .map((b) => b.text)
    .join("")
    .trim();
}
