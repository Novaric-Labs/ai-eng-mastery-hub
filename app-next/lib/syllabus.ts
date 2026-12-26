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
        ["LLM Fundamentals", 35],
        ["Prompt Engineering", 30],
        ["Context Engineering", 30],
        ["2026 Model Landscape", 25],
      ],
    },
    {
      name: "RAG & Knowledge",
      modules: [
        ["RAG Systems & Pipelines", 40],
        ["Embeddings", 30],
        ["Vector Databases", 30],
        ["Memory Systems", 30],
      ],
    },
    {
      name: "Agents & Harnesses",
      modules: [
        ["AI Agents", 35],
        ["Tool / Function Calling", 30],
        ["Agent Harnesses", 40],
        ["Multi-Agent Systems", 30],
      ],
    },
    {
      name: "Production & Leadership",
      modules: [
        ["AI System Design", 40],
        ["Evaluation & Eval Harnesses", 40],
        ["Hallucination & Guardrails", 35],
        ["Leadership Playbook", 35],
      ],
    },
    {
      name: "Advanced Engineering",
      modules: [
        ["Fine-Tuning & Alignment Mechanics", 50],
        ["AI Security & Adversarial Robustness", 45],
        ["AI Observability & Production Reliability", 45],
        ["Data Engineering for AI Systems", 45],
        ["Multimodal Systems & Document Intelligence", 40],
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
        ["Capacity, Saturation & the Degradation Ladder", 50],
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
        ["The Architecture Review", 50],
      ],
    },
  ],
};
