// Comic Draft brain dump. 4 index cards (Character, Scene, Joke, Idea), each a
// Link that opens Comic Draft's quick-capture screen in that category. The
// widget only opens the app: it never reads or changes any idea's text.
const APP = "https://comic-draft.vercel.app/?capture=";
const FULL = { maxWidth: "infinity", maxHeight: "infinity" };
const GROUND = "#1B1912", WELL = "#2C2919", INK = "#F4EEDD", GRAY = "#F4EEDDB3", MUTED = "#F4EEDD8C";
const CATS = [
  { id: "character", label: "Character", hint: "Who's their deal", icon: "mask-happy", color: "#FF5C8A", ink: "#2A0614" },
  { id: "scene", label: "Scene", hint: "A place, a mess", icon: "film-slate", color: "#3FB7FF", ink: "#04203A" },
  { id: "joke", label: "Joke", hint: "Setup + punch", icon: "smiley", color: "#FFC93C", ink: "#2E2200" },
  { id: "general", label: "Idea", hint: "Anything at all", icon: "lightbulb", color: "#7CE38B", ink: "#062A10" },
];
const CAT = Object.fromEntries(CATS.map(c => [c.id, c]));
// Sparks: optional nudges, shown as the capture box's placeholder only.
const SPARKS = [
  ["character", "Someone way too confident about one tiny skill"],
  ["scene", "A job interview where the boss is more nervous"],
  ["joke", "Something your parents still get wrong with tech"],
  ["general", "What annoyed you today? Push it further"],
  ["character", "A villain whose evil plan is weirdly polite"],
  ["scene", "Two exes stuck in the same escape room"],
  ["joke", "The worst thing to say in a wedding toast"],
  ["general", "A thing everyone pretends to enjoy"],
  ["character", "The friend who narrates their life out loud"],
  ["scene", "A group chat that goes wrong in real time"],
  ["joke", "A rule you follow that makes zero sense"],
  ["general", "Your strangest belief as a kid"],
];
const linkOf = (id, spark) => APP + id + (spark ? "&spark=" + encodeURIComponent(spark) : "");
const t = (s, font, weight, o = {}) => Text(String(s), { font, weight, color: INK, lineLimit: 1, ...o });

// An index card: the category's color, its icon, its name and a hint.
function card(c, w, h, kind) {
  const label = "New " + c.label.toLowerCase();
  const face = kind === "icon"
    ? Icon(c.icon, { font: kind === "icon" && h > 90 ? 34 : 28, style: "fill", color: c.ink, label })
    : kind === "row"
      ? HStack({ spacing: 8, padding: { horizontal: 12 }, ...FULL, frameAlign: "leading" },
          Icon(c.icon, { font: 28, style: "fill", color: c.ink }), t(c.label, 15, "semibold", { color: c.ink }))
      : VStack({ align: "leading", spacing: 0, padding: 12, ...FULL, frameAlign: "topLeading" },
          Icon(c.icon, { font: 28, style: "fill", color: c.ink }),
          Spacer({ minLength: 4 }),
          t(c.label, 15, "semibold", { color: c.ink }));
  return Link(linkOf(c.id), ZStack({ width: w, height: h, label },
    RoundedRectangle({ fill: c.color, radius: 14 }), face));
}

// 1 row of 4 icon cards, each as tall as the room.
function strip(w, h) {
  const cw = (w - 24) / 4;
  return HStack({ spacing: 8 }, CATS.map(c => card(c, cw, h, "icon")));
}

function deck(w, h, kind) {
  const cw = (w - 8) / 2, ch = (h - 8) / 2;
  const pair = (a, b) => HStack({ spacing: 8 }, card(a, cw, ch, kind), card(b, cw, ch, kind));
  return VStack({ spacing: 8 }, pair(CATS[0], CATS[1]), pair(CATS[2], CATS[3]));
}

const shuffle = () => Button({ action: "shuffle" },
  Icon("shuffle", { font: 17, color: GRAY, width: 32, height: 32, label: "Another spark" }));

// One spark: its category's icon in its color, the prompt; opens capture there.
function sparkRow(i, h) {
  const [id, text] = SPARKS[((i % SPARKS.length) + SPARKS.length) % SPARKS.length], c = CAT[id];
  return Link(linkOf(id, text), HStack({ spacing: 10, height: h, maxWidth: "infinity" },
    Icon(c.icon, { font: 17, style: "fill", color: c.color, label: c.label }),
    t(text, 15, "regular", { lineLimit: 2, maxWidth: "infinity", frameAlign: "leading" })));
}

// All sparks, starting at the current one, as 1 List with the shuffle in its corner.
function sparkList(s, h) {
  const n = Math.max(1, Math.min(5, Math.floor((h - 32) / 52))), rowH = Math.floor((h - 32) / n);
  return ZStack({ align: "topTrailing", maxWidth: "infinity" },
    List({ id: "sparks", spacing: 0 },
      Header({ height: 32, padding: { trailing: 32 } }, t("Sparks", 17, "semibold", { minScale: 0.8, maxWidth: "infinity", frameAlign: "leading" })),
      SPARKS.map((_, k) => sparkRow(s + k, rowH))),
    shuffle());
}

widget = {
  layout: 2,
  initialState: { spark: 0 },
  actions: {
    shuffle(ctx) { ctx.state.spark = ((ctx.state.spark ?? 0) + 1) % SPARKS.length; },
  },
  leftOut: { small: ["shuffle"], medium: ["shuffle"] },
  extraWide: ctx => widget.render(ctx),
  render(ctx) {
    const f = ctx.family, W = ctx.width - 32, H = ctx.height - 32, s = ctx.state.spark ?? 0;
    const root = { containerBackground: { linear: [GROUND, GROUND] }, tint: CATS[0].color, color: INK, lineGap: 3, padding: 0, ...FULL };
    const title = (font = 20) => t("Brain Dump", font, "bold", { height: font === 20 ? 28 : 20, padding: { leading: 4 }, maxWidth: "infinity", frameAlign: "leading", accentable: true });

    if (f === "small") return VStack({ ...root, spacing: 4 }, title(17), deck(W, H - 24, "icon"));
    if (f === "medium") return VStack(root, strip(W, H));

    if (f === "extraWide") {
      const colW = (W - 32) / 2;
      return HStack({ ...root, spacing: 32, align: "top" },
        VStack({ spacing: 8, width: colW }, title(), deck(colW, H - 36, "card")),
        VStack({ width: colW, maxHeight: "infinity", padding: { horizontal: 4 } }, sparkList(s, H)));
    }
    if (f === "extraLarge") return VStack({ ...root, spacing: 8 },
      title(), deck(W, 176, "card"),
      VStack({ maxWidth: "infinity", padding: { horizontal: 4 } }, sparkList(s, H - 28 - 176 - 16)));

    // large: the deck, then 1 spark with its shuffle.
    const [id, text] = SPARKS[s % SPARKS.length], c = CAT[id];
    const spark = HStack({ spacing: 8, padding: { leading: 12, trailing: 4, vertical: 10 }, background: WELL, cornerRadius: "concentric", maxWidth: "infinity", height: 84, align: "top" },
      Link(linkOf(id, text), VStack({ align: "leading", spacing: 6, ...FULL, frameAlign: "topLeading" },
        t("Spark · " + c.label, 13, "semibold", { color: c.color }),
        t(text, 13, "regular", { lineLimit: 2 }))),
      VStack({ maxHeight: "infinity" }, shuffle(), Spacer({ minLength: 0 })));
    return VStack({ ...root, spacing: 8 }, title(), deck(W, H - 28 - 16 - 84, "card"), spark);
  },
};
