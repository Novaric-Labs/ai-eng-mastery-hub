// Public outline of each course for the marketing pages: block names, and each
// module's title and length in minutes. Mirrors BLOCKS and MODULES in
// content/*.json; update it when a module is added, renamed or re-timed.

export type SyllabusBlock = { name: string; modules: [title: string, minutes: number][] };

export const SYLLABUS: Record<string, SyllabusBlock[]> = {
  "ai-foundations": [
    {
      name: "Getting Started",
      modules: [
        ["What AI Actually Is", 30],
        ["Tokens & How Models Read Text", 35],
        ["The Context Window", 30],
        ["Talking to the Model: Prompting Basics", 30],
        ["How Chat Works", 35],
      ],
    },
    {
      name: "Working With Models",
      modules: [
        ["What Models Get Wrong", 30],
        ["Beyond Text", 35],
        ["When AI Takes Action", 35],
        ["Using AI Responsibly", 35],
        ["Putting It Together", 35],
      ],
    },
  ],
  "ai-eng": [
    {
      name: "Foundations",
      modules: [
        ["LLM Fundamentals", 40],
        ["Prompt Engineering", 35],
        ["Context Engineering", 35],
        ["2026 Model Landscape", 30],
      ],
    },
    {
      name: "RAG & Knowledge",
      modules: [
        ["RAG Systems & Pipelines", 45],
        ["Embeddings", 30],
        ["Vector Databases", 30],
        ["Memory Systems", 30],
      ],
    },
    {
      name: "Agents & Harnesses",
      modules: [
        ["AI Agents", 40],
        ["Tool / Function Calling", 40],
        ["Agent Harnesses", 45],
        ["Working with Coding Agents", 40],
        ["Computer-Use & Browser Agents", 35],
        ["Multi-Agent Systems", 35],
      ],
    },
    {
      name: "Production & Leadership",
      modules: [
        ["AI System Design", 40],
        ["Evaluation & Eval Harnesses", 45],
        ["Hallucination & Guardrails", 35],
        ["Leadership Playbook", 40],
      ],
    },
    {
      name: "Advanced Engineering",
      modules: [
        ["Fine-Tuning & Alignment Mechanics", 55],
        ["Serving & Self-Hosting Open Models", 45],
        ["AI Security & Adversarial Robustness", 55],
        ["AI Observability & Production Reliability", 50],
        ["Data Engineering for AI Systems", 50],
        ["Multimodal Systems & Document Intelligence", 45],
        ["Voice & Realtime Agents", 40],
      ],
    },
  ],
  "ai-architect": [
    {
      name: "From Requirements to Architecture",
      modules: [
        ["From Requirements to Constraints", 45],
        ["Cost, Latency & Reliability Budgets", 50],
        ["System Shapes: Picking the Architecture", 45],
      ],
    },
    {
      name: "Designing for Failure",
      modules: [
        ["Failure-Mode Architecture", 45],
        ["Blast Radius & Autonomy Tiers", 45],
        ["Capacity, Saturation & the Degradation Ladder", 55],
        ["Long-Running Runs: Checkpoints, Gates & Resumability", 50],
      ],
    },
    {
      name: "Architecture That Survives Change",
      modules: [
        ["Seams, Substitution & the Real Cost of Buying", 45],
        ["State, Truth & Freshness Architecture", 50],
        ["Migration & Rollout Architecture", 45],
      ],
    },
    {
      name: "Governing the System",
      modules: [
        ["Quality as an Architectural Property", 45],
        ["Conway's Law for AI Platforms", 40],
        ["Compliance as Architecture: Residency, Retention & Evidence", 45],
        ["The Architecture Review", 50],
      ],
    },
  ],
};
