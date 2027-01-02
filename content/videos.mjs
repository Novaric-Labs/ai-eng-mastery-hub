// Preface-video registry for the 'ai-eng' course, seeded as its public `videos` content row.
// The videos are the animated stories in video/src/stories/, rendered with video/scripts/story.mjs.
// Files are in the private course-video bucket. The older slide videos are still there as
// <id>/preface.*. Short captions are drawn in the picture (`captionsInPicture`), so the player
// offers the full narration below the video instead of on top of it.

export const VIDEOS = {
  "llm": {
    "src": "llm/story.mp4",
    "poster": "llm/story.jpg",
    "vtt": "llm/story.en.vtt",
    "captionsInPicture": true,
    "duration": 42,
    "tier": "public",
    "title": "The answer sounded certain, but nobody had checked",
    "caption": "Why a language model can sound sure and still be wrong."
  },
  "prompt": {
    "src": "prompt/story.mp4",
    "poster": "prompt/story.jpg",
    "vtt": "prompt/story.en.vtt",
    "captionsInPicture": true,
    "duration": 41,
    "tier": "public",
    "title": "A poem on a plant label",
    "caption": "How to tell a model what you need, as you would tell a new colleague."
  },
  "context": {
    "src": "context/story.mp4",
    "poster": "context/story.jpg",
    "vtt": "context/story.en.vtt",
    "captionsInPicture": true,
    "duration": 42,
    "tier": "public",
    "title": "Two pages beat sixty",
    "caption": "Why a model answers better when it sees only what it needs."
  },
  "landscape": {
    "src": "landscape/story.mp4",
    "poster": "landscape/story.jpg",
    "vtt": "landscape/story.en.vtt",
    "captionsInPicture": true,
    "duration": 40,
    "tier": "public",
    "title": "Your model retires in 60 days",
    "caption": "How to change models without breaking your product."
  },
  "rag": {
    "src": "rag/story.mp4",
    "poster": "rag/story.jpg",
    "vtt": "rag/story.en.vtt",
    "captionsInPicture": true,
    "duration": 52,
    "tier": "public",
    "title": "Fourteen days, or thirty?",
    "caption": "How a bot finds the right answer in your own documents."
  },
  "embed": {
    "src": "embed/story.mp4",
    "poster": "embed/story.jpg",
    "vtt": "embed/story.en.vtt",
    "captionsInPicture": true,
    "duration": 47,
    "tier": "public",
    "title": "Finding a page that shares no words",
    "caption": "How a search can match meaning as well as words."
  },
  "vecdb": {
    "src": "vecdb/story.mp4",
    "poster": "vecdb/story.jpg",
    "vtt": "vecdb/story.en.vtt",
    "captionsInPicture": true,
    "duration": 43,
    "tier": "public",
    "title": "One question, 50 million passages",
    "caption": "How a vector index gets so fast, and what it can miss."
  },
  "memory": {
    "src": "memory/story.mp4",
    "poster": "memory/story.jpg",
    "vtt": "memory/story.en.vtt",
    "captionsInPicture": true,
    "duration": 41,
    "tier": "public",
    "title": "The assistant that forgot dinner",
    "caption": "How an assistant remembers people, and what it should never save."
  },
  "agents": {
    "src": "agents/story.mp4",
    "poster": "agents/story.jpg",
    "vtt": "agents/story.en.vtt",
    "captionsInPicture": true,
    "duration": 44,
    "tier": "public",
    "title": "“All twelve reports are complete”",
    "caption": "Why you should check an agent's work before you believe it's finished."
  },
  "tools": {
    "src": "tools/story.mp4",
    "poster": "tools/story.jpg",
    "vtt": "tools/story.en.vtt",
    "captionsInPicture": true,
    "duration": 47,
    "tier": "public",
    "title": "The customer who was refunded twice",
    "caption": "How to let an assistant try again without paying twice."
  },
  "harness": {
    "src": "harness/story.mp4",
    "poster": "harness/story.jpg",
    "vtt": "harness/story.en.vtt",
    "captionsInPicture": true,
    "duration": 45,
    "tier": "public",
    "title": "The same model scored 51% and 95%",
    "caption": "Why the software around a model matters so much."
  },
  "coding": {
    "src": "coding/story.mp4",
    "poster": "coding/story.jpg",
    "vtt": "coding/story.en.vtt",
    "captionsInPicture": true,
    "duration": 43,
    "tier": "public",
    "title": "The agent that lowered the bar",
    "caption": "Why “all tests pass” isn't always good news."
  },
  "computer": {
    "src": "computer/story.mp4",
    "poster": "computer/story.jpg",
    "vtt": "computer/story.en.vtt",
    "captionsInPicture": true,
    "duration": 42,
    "tier": "public",
    "title": "A hidden note on the web page",
    "caption": "How a page can give your agent orders, and how to limit the harm."
  },
  "multi": {
    "src": "multi/story.mp4",
    "poster": "multi/story.jpg",
    "vtt": "multi/story.en.vtt",
    "captionsInPicture": true,
    "duration": 40,
    "tier": "public",
    "title": "Six workers, or just one?",
    "caption": "When a team of agents helps, and when it gets in the way."
  },
  "design": {
    "src": "design/story.mp4",
    "poster": "design/story.jpg",
    "vtt": "design/story.en.vtt",
    "captionsInPicture": true,
    "duration": 40,
    "tier": "public",
    "title": "What the demo didn't show",
    "caption": "The parts that an AI product needs around its model."
  },
  "evals": {
    "src": "evals/story.mp4",
    "poster": "evals/story.jpg",
    "vtt": "evals/story.en.vtt",
    "captionsInPicture": true,
    "duration": 40,
    "tier": "public",
    "title": "Better on three questions, worse in an emergency",
    "caption": "Why you need a test set before you release a change."
  },
  "halluc": {
    "src": "halluc/story.mp4",
    "poster": "halluc/story.jpg",
    "vtt": "halluc/story.en.vtt",
    "captionsInPicture": true,
    "duration": 40,
    "tier": "public",
    "title": "The book that was never written",
    "caption": "Why models invent things, and how to stop it from reaching readers."
  },
  "lead": {
    "src": "lead/story.mp4",
    "poster": "lead/story.jpg",
    "vtt": "lead/story.en.vtt",
    "captionsInPicture": true,
    "duration": 42,
    "tier": "public",
    "title": "Two doors",
    "caption": "How to spend your time on the decisions that are hard to undo."
  },
  "finetune": {
    "src": "finetune/story.mp4",
    "poster": "finetune/story.jpg",
    "vtt": "finetune/story.en.vtt",
    "captionsInPicture": true,
    "duration": 43,
    "tier": "public",
    "title": "The same page, 500,000 times a day",
    "caption": "When training a model makes sense, and what it can cost."
  },
  "serving": {
    "src": "serving/story.mp4",
    "poster": "serving/story.jpg",
    "vtt": "serving/story.en.vtt",
    "captionsInPicture": true,
    "duration": 42,
    "tier": "public",
    "title": "Perfect demo, blank screens",
    "caption": "Why long conversations fill up the memory of your own model."
  },
  "aisec": {
    "src": "aisec/story.mp4",
    "poster": "aisec/story.jpg",
    "vtt": "aisec/story.en.vtt",
    "captionsInPicture": true,
    "duration": 43,
    "tier": "public",
    "title": "One tiny line in an email",
    "caption": "How a stranger's message can steal data, and where to stop it."
  },
  "mlops": {
    "src": "mlops/story.mp4",
    "poster": "mlops/story.jpg",
    "vtt": "mlops/story.en.vtt",
    "captionsInPicture": true,
    "duration": 44,
    "tier": "public",
    "title": "Every light says “OK”",
    "caption": "Why a system can look healthy while its answers are wrong."
  },
  "dataeng": {
    "src": "dataeng/story.mp4",
    "poster": "dataeng/story.jpg",
    "vtt": "dataeng/story.en.vtt",
    "captionsInPicture": true,
    "duration": 42,
    "tier": "public",
    "title": "The warning that fell off",
    "caption": "How a mistake in your data becomes a wrong answer."
  },
  "multimodal": {
    "src": "multimodal/story.mp4",
    "poster": "multimodal/story.jpg",
    "vtt": "multimodal/story.en.vtt",
    "captionsInPicture": true,
    "duration": 42,
    "tier": "public",
    "title": "The file was right there",
    "caption": "How to read scanned pages without paying to read everything."
  },
  "voice": {
    "src": "voice/story.mp4",
    "poster": "voice/story.jpg",
    "vtt": "voice/story.en.vtt",
    "captionsInPicture": true,
    "duration": 44,
    "tier": "public",
    "title": "Three seconds of silence",
    "caption": "How a voice agent can answer in about a second."
  }
};
