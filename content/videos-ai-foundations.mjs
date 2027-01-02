// Preface-video registry for the 'ai-foundations' course, seeded as its public `videos` content row.
// The videos are the animated stories in video/src/stories/af-*, rendered with video/scripts/story.mjs.
// Files are in the private course-video bucket, under af-<id>/ because ids repeat across courses.
// The older slide videos are still there as af-<id>/preface.*. Short captions are drawn in the
// picture (`captionsInPicture`), so the player offers the full narration below the video.

export const VIDEOS = {
  "whatai": {
    "src": "af-whatai/story.mp4",
    "poster": "af-whatai/story.jpg",
    "vtt": "af-whatai/story.en.vtt",
    "captionsInPicture": true,
    "duration": 43,
    "tier": "public",
    "title": "The wedding story that never happened",
    "caption": "Why an AI app can write so well and still get your facts wrong."
  },
  "tokens": {
    "src": "af-tokens/story.mp4",
    "poster": "af-tokens/story.jpg",
    "vtt": "af-tokens/story.en.vtt",
    "captionsInPicture": true,
    "duration": 42,
    "tier": "public",
    "title": "How many E's are on the sign?",
    "caption": "Why a model that reads so much can still miscount letters."
  },
  "context": {
    "src": "af-context/story.mp4",
    "poster": "af-context/story.jpg",
    "vtt": "af-context/story.en.vtt",
    "captionsInPicture": true,
    "duration": 43,
    "tier": "public",
    "title": "The chat forgot about Theo",
    "caption": "Why long chats lose early details, and how to bring them back."
  },
  "prompting": {
    "src": "af-prompting/story.mp4",
    "poster": "af-prompting/story.jpg",
    "vtt": "af-prompting/story.en.vtt",
    "captionsInPicture": true,
    "duration": 42,
    "tier": "public",
    "title": "A cover letter for anybody",
    "caption": "How a few real facts turn a bland answer into yours."
  },
  "chat": {
    "src": "af-chat/story.mp4",
    "poster": "af-chat/story.jpg",
    "vtt": "af-chat/story.en.vtt",
    "captionsInPicture": true,
    "duration": 42,
    "tier": "public",
    "title": "How does it know Mina's name?",
    "caption": "What an app sends to the model each time you write a message."
  },
  "limits": {
    "src": "af-limits/story.mp4",
    "poster": "af-limits/story.jpg",
    "vtt": "af-limits/story.en.vtt",
    "captionsInPicture": true,
    "duration": 44,
    "tier": "public",
    "title": "A quote tied to nothing",
    "caption": "Why a made-up answer looks just like a true one, and how to check."
  },
  "tools": {
    "src": "af-tools/story.mp4",
    "poster": "af-tools/story.jpg",
    "vtt": "af-tools/story.en.vtt",
    "captionsInPicture": true,
    "duration": 47,
    "tier": "public",
    "title": "One app opened the file, the other couldn't",
    "caption": "Why two AI apps can act so differently, and what to do about it."
  },
  "actions": {
    "src": "af-actions/story.mp4",
    "poster": "af-actions/story.jpg",
    "vtt": "af-actions/story.en.vtt",
    "captionsInPicture": true,
    "duration": 46,
    "tier": "public",
    "title": "Forty-two invitations, one wrong date",
    "caption": "Why an AI that can act should stop and ask you first."
  },
  "safely": {
    "src": "af-safely/story.mp4",
    "poster": "af-safely/story.jpg",
    "vtt": "af-safely/story.en.vtt",
    "captionsInPicture": true,
    "duration": 46,
    "tier": "public",
    "title": "It sounded exactly like Ellie",
    "caption": "How to check an urgent call when a voice can be copied."
  },
  "using": {
    "src": "af-using/story.mp4",
    "poster": "af-using/story.jpg",
    "vtt": "af-using/story.en.vtt",
    "captionsInPicture": true,
    "duration": 42,
    "tier": "public",
    "title": "A fire truck for one small flower",
    "caption": "How to match the effort to the job."
  }
};
