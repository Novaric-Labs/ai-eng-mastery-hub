---
name: ai-eng-course
description: Recurring error classes, house rules and review history for the AI Engineering course (content/content.json, 21 modules on main)
metadata:
  type: project
---

**Recurring errors, check these first:**
- **Answers named by letter.** The app shuffles options, so a bare "B" in an explanation is wrong about 75% of the time. `{{B}}` is correct and is replaced on screen. `validate-quizzes.mjs` catches bare letters.
- **Wrong quiz keys pass the checker.** `validate-quizzes.mjs` does not compare the key with the explanation. If the explanation calls the keyed option secondary or wrong, suspect the key.
- **Code damaged by the original HTML extraction.** `\n` became real line breaks inside strings, and regexes lost their backslashes, so injection and PII screens silently matched nothing. Test regexes against an example that should match.
- **Units and direction.** Words per token, $ per 1K against per 1M, latency = time to first token + output tokens / tokens per second. Streaming hides decode time, not time to first token.
- **Statistics credited to the wrong thing.** Check the model, benchmark and comparison: the CORE-Bench harness result and Anthropic's 4x and 15x token multiples have both been misquoted.
- **API parameters that newer models reject.** Sampling settings, forced `tool_choice`, prefill and thinking budgets have changed between Claude generations. Check the current docs per model.
- **Old standards numbering.** OWASP LLM Top 10 IDs change by edition; OpenTelemetry renamed `gen_ai.system` to `gen_ai.provider.name`.
- **Prose, code, quiz and cards drifting apart** after only one of them is edited.

**House rules:** volatile names and prices belong in `llm` and `landscape`, with "as of" dates only there. No em dashes in this file. Only the DEPTH keys mech, trade, scale, sec and interview are shown to learners.

**Where to start on currency:** platform.claude.com/docs/en/release-notes/overview.md and its model deprecations page, then the same pages for OpenAI and Google. Claude Haiku 5.5 launched five days after the October 2026 review finished.

**History:** full review 2026-12-24 (code read, not run); error fixes and model updates merged the same day and released 2026-12-26. An October 2026 review sits unmerged, see [[coverage-map]].

`llm` was reviewed in full on 2026-12-26 (code read, not run).

Related: [[vendor-doc-urls]], [[review-environment]].
