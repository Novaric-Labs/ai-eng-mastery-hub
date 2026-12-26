---
name: review-environment
description: What works where when running reviews (Python, blocked hosts, search limits) and first-party fallbacks
metadata:
  type: reference
---

- **Local Windows machine (2026-12-26):** Python is not installed, so `check-content.mjs` skips the syntax check. Say so in the report. Workaround used once: the `pyodide` npm package in a temporary folder, to parse samples without installing Python.
- **Cloud sessions (Oct 2026):** many hosts were blocked, including OpenAI docs, ai.google.dev, OWASP, modelcontextprotocol.io, arXiv and EU sites. A blocked page is not a dead link; list it for a browser check.
- **Search limits are shared between agents** in a session. Research shared facts once, early, and pass the results to the other reviewers.
- **First-party fallbacks:** spec repositories on GitHub (`modelcontextprotocol/modelcontextprotocol`, `GenAI-Security-Project/GenAI-LLM-Top10`, `open-telemetry/semantic-conventions-genai`, `mitre-atlas/atlas-data`) and SDK packages on PyPI or npm for real signatures.
- Many docs pages return clean Markdown if you add `.md`. Fetch tools that summarise can change numbers, so read raw text for exact values.

Related: [[vendor-doc-urls]], [[ai-eng-course]].
