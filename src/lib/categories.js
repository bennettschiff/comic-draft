// Brain-dump categories. An idea's category lives in its own field
// (`idea.category`) and is the ONLY thing sorting ever changes: the idea's
// text is never rewritten by sorting, the widget or anything automatic.

export const CATS = {
  character: { label: "Character", emoji: "🎭", color: "#ff5c8a", ink: "#2a0614", hint: "Who are they? What's their deal?" },
  scene:     { label: "Scene",     emoji: "🎬", color: "#3fb7ff", ink: "#04203a", hint: "Where are we? What's going wrong?" },
  joke:      { label: "Joke",      emoji: "😂", color: "#ffc93c", ink: "#2e2200", hint: "Setup, punchline, tag, a line you overheard…" },
  general:   { label: "Idea",      emoji: "💡", color: "#7ce38b", ink: "#062a10", hint: "Anything at all. Dump it here." },
};

export const CAT_IDS = Object.keys(CATS);

// Ideas saved before categories existed have none: treat them as general
// for display, without writing anything back.
export const catOf = idea => (CATS[idea?.category] ? idea.category : "general");

export const isCat = id => Object.prototype.hasOwnProperty.call(CATS, id);
