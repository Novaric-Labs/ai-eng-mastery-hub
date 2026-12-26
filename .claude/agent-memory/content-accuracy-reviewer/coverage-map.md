---
name: coverage-map
description: Topics the three courses should cover for AI engineering as of December 2026, what main covers today, and ranked gaps
metadata:
  type: project
---

AI Engineering statuses come from a coverage review on 2026-12-26 that read the lessons (six modules nearly in full, the rest in part). Foundations and Architect statuses come from the December 2026 reviews and a keyword count, so read those lessons before reporting a gap. Re-check the field before using this list; add or retire rows with a source and date.

**Why:** the courses promise current practice, and accuracy checks alone never reveal a missing topic.
**How to apply:** Foundations explains what a thing is and how to use it well. AI Engineering teaches building and running it. AI Architect only places, sizes, budgets, sequences or authorizes it, and cites AI Engineering for definitions.

## Benchmarks to test against
- DeepLearning.AI, AI Engineering Skills Map (2026-08-14; read 2026-12-26): four skill areas, namely building and deploying AI applications (evals and error analysis singled out), software engineering fundamentals, using coding agents, and shaping the build. https://www.deeplearning.ai/the-batch/the-ai-engineering-skills-map
- LangChain, State of Agent Engineering (1,106 responses, 2026-11-03 to 12-07): 87% run evals but 12% are very confident of catching regressions; security is the top blocker at 33%. https://langchain.com/state-of-agent-engineering
- Datadog, State of AI Engineering (2026): https://datadoghq.com/state-of-ai-engineering/
- Both are vendor surveys, read through a summarising tool on 2026-12-26. Confirm figures in the raw page before quoting them in a lesson.

## AI Engineering (`ai-eng`, 21 modules)
| Topic | Status | Where it belongs |
|---|---|---|
| LLM basics, prompting, context engineering, model choice | Covered | llm, prompt, context, landscape |
| RAG, embeddings, vector stores, data pipelines | Covered | rag, embed, vecdb, dataeng |
| Tools, agents, harnesses, multi-agent, memory | Covered | tools, agents, harness, multi, memory |
| Evals, guardrails, observability, reliability | Covered | evals, halluc, mlops, design |
| Caching, compaction, tool-result clearing | Covered | context |
| Approval gates | Covered | agents, aisec |
| Synthetic data | Covered | dataeng |
| Effort and thinking | Covered, minor gap: no quiz or effort comparison | llm |
| Error analysis; repeated trials for agent evals | Thin | evals |
| Coding agents as daily practice: specs, context files, verifiers, diff review | Thin | harness, or a new module |
| Agentic security: OWASP agentic list, poisoned tool descriptions, network egress | Thin | aisec |
| Agent identity and acting for a user (OAuth) | Thin | aisec, tools |
| MCP beyond basics: current spec, authorization, building a server | Thin | tools |
| Durable execution: replay, long waits, safe retries | Thin | agents |
| Agent Skills | Thin | harness |
| Serving open models: memory sizing, load tests, cost per token | Thin | new module |
| Agentic search and deep-research loops | Thin | rag |
| Compliance engineering: disclosure, content marking, logging, provider or deployer role | Thin | lead, aisec |
| Computer-use and browser agents | Missing | new module |
| Voice and realtime agents | Missing | new module |
| Distillation and reinforcement fine-tuning | Missing | finetune |
| AGENTS.md | Missing | harness |
| A2A | Watch: a paragraph is enough until usage figures exist | tools |
| Image and video generation | Out of scope; content marking sits under compliance | none |

**Ranked by learner impact:** agent security and identity; error analysis and agent evals; coding agents; MCP update; durable execution; then computer use, serving, voice, compliance, agentic search code and distillation. No reliable demand figures were found for computer use, serving or voice.

## AI Foundations (`ai-foundations`, 8 modules)
Missing or thin: assistants that act for you and how to approve their actions; thinking modes; deep research and checking its citations; privacy and training settings; over-reliance and flattery; bias; copyright; deepfakes and scams; everyday work use (projects, connectors).

## AI Architect (`ai-architect`, 12 modules)
Missing or thin: regulation turned into requirements; whose credentials an agent acts with; API against self-hosted placement; effort as a budget line; long-running run state; supply-chain approval for models, MCP servers and skills; whether human review really catches errors; caching and long context as architecture choices.

## Unmerged October 2026 work
Branch `claude/eloquent-fermi-2o5wi8` adds modules for many of these gaps (`computer`, `serving`, `voice`; `actions`, `safely`; `runs`, `regarch`) and conflicts with later fixes on main. Check whether it has merged before proposing new modules. Its `docs/course-review-2026-10/` fact sheets are useful starting points, dated 2026-10-01. The branch left main on 2026-08-30 and its last commit is 2026-10-15. Port and re-verify its text before writing anything new.

## Hype watch
Do not add for its own sake: agent payments, "self-improving" agents, llms.txt as a ranking trick, "RAG is dead", "multi-agent is always better".

Related: [[ai-eng-course]], [[ai-foundations-course]], [[ai-architect-course]].
