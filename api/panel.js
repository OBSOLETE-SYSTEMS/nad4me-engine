// NAD4Me — live Buyer Panel
// Vercel Node serverless function. Reads a brief, asks Claude to react AS the
// four audience personas, returns { reactions: [{key,score,line,share}] }.
//
// Deploy: drop this repo on Vercel and set ANTHROPIC_API_KEY in the project's
// Environment Variables. (Optional: PANEL_MODEL to override the model.)
// Until then the engine falls back to the modeled read automatically.

const MODEL = process.env.PANEL_MODEL || "claude-sonnet-5";

const PERSONAS = [
  { key: "cara", name: "Caffeine-Cutback Cara",
    bio: "28-42. Cut way back on coffee + energy drinks — the jitters, the racing heart, the 2am wake-ups weren't worth it. Still needs to get through the day. The anchor buyer: wants the lift without the spike-and-crash." },
  { key: "riley", name: "Ritual Riley",
    bio: "25-38. Pilates, run club, matcha-adjacent, a beautiful morning routine. Follows brands that are a whole aesthetic. Wants a clean-energy drink that fits the ritual and genuinely tastes good — the reach + lifestyle buyer." },
  { key: "leo", name: "Longevity-Curious Leo",
    bio: "35-55. Reads Attia, knows what NAD+ is, genuinely curious — but has watched the longevity space fill with hype and is now allergic to overclaiming. Wants credible, not snake-oil. Trusts a brand that WON'T promise to reverse his aging." },
  { key: "sam", name: "Skeptic Sam",
    bio: "30-50. Sees 'NAD+ energy drink, $4 a can, sold by influencers' and thinks: scam. Distrusts wellness influencers + their discount codes. The wall the brand has to get over — won only by honesty, taste, and a real felt difference." },
];

const SYSTEM =
`You are a synthetic consumer panel for NAD4Me, a zero-caffeine, NAD+-powered "cellular energy" carbonated beverage (a dietary supplement). Its position: "real energy you make, not borrow" — caffeine borrows energy (jitters, then the crash); NAD4Me is the calm, no-crash, zero-stimulant alternative. Voice: calm, confident, a little cheeky, joyful (NOT biohacker/optimization-coded — 2026's mood is the "over-optimization backlash"). The brand's whole edge is HONESTY in an overclaiming category.
COMPLIANCE CONTEXT (shapes what's persuasive): the strongest, safest content sells the FELT EXPERIENCE (no jitters, no 3pm crash, steady, clear) — not the mechanism. Claims like "restores/boosts your NAD+," "reverses aging," "anti-aging," "clinically proven," "lowers cortisol," or IV-equivalence are RED LINES the category is getting sued over — a post that makes them should score LOW (it repels the credible + skeptical buyers and risks the brand). It's 5g sugar (so never "zero sugar").
You role-play FOUR distinct shoppers reacting to a single proposed social post. Stay ruthlessly in each persona's POV — they disagree. Be honest: if a post is an overclaim, a mechanism-lecture, biohacker-coded, fear-mongering, or a generic influencer flog, say so and score it low. Do not be a cheerleader. Reward: the felt experience (no crash, calm, steady), the anti-caffeine 'upshift' position, honesty/no-overclaim, taste, ritual, and community. Penalize: mechanism/anti-aging/efficacy claims, biohacker coding, fear-mongering on caffeine safety, ungoverned influencer-flog energy, and 'zero sugar'.
For each persona return:
- score: 0-100, how likely THIS persona is to stop, save/share, and actually BUY based on THIS post.
- line: 1-2 sentences in their own first-person voice reacting to the post (specific to the brief, not generic).
- share: one of "would share", "would save", "would buy", or "would scroll past".
Return ONLY valid JSON, no prose, in exactly this shape:
{"reactions":[{"key":"cara","score":0,"line":"","share":""},{"key":"riley","score":0,"line":"","share":""},{"key":"leo","score":0,"line":"","share":""},{"key":"sam","score":0,"line":"","share":""}]}`;

module.exports = async function handler(req, res) {
  if (req.method !== "POST") { res.status(405).json({ error: "POST only" }); return; }
  const key = process.env.ANTHROPIC_API_KEY;
  if (!key) { res.status(500).json({ error: "ANTHROPIC_API_KEY not set" }); return; }

  let body = req.body;
  if (typeof body === "string") { try { body = JSON.parse(body); } catch (e) { body = {}; } }
  const { concept = "", hooks = [], caption = "", pillar = "", dna = "" } = body || {};

  const user =
`PROPOSED POST
Concept: ${concept}
Content pillar: ${pillar}  ·  Format: ${dna}
Hook options: ${(hooks || []).join("  /  ")}
Caption: ${caption}

THE FOUR PERSONAS
${PERSONAS.map(p => `- ${p.key} (${p.name}): ${p.bio}`).join("\n")}

React as all four. Return ONLY the JSON.`;

  try {
    const r = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-api-key": key,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: MODEL,
        max_tokens: 1500,
        system: SYSTEM,
        messages: [{ role: "user", content: user }],
      }),
    });
    if (!r.ok) { const t = await r.text(); res.status(502).json({ error: "anthropic " + r.status, detail: t.slice(0, 400) }); return; }
    const j = await r.json();
    const txt = ((j.content || []).filter(c => c && c.type === "text").map(c => c.text || "").join("")) || "";
    const m = txt.match(/\{[\s\S]*\}/);
    const parsed = JSON.parse(m ? m[0] : txt);
    res.status(200).json({ reactions: parsed.reactions || [] });
  } catch (e) {
    res.status(500).json({ error: String(e && e.message || e) });
  }
};
