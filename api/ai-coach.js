// Weekly coach check-in: a short review of the past week with 2 or 3 specific tips.
const { handler, claude, clip } = require("./_shared");

const TOOL = {
  name: "weekly_checkin",
  description: "Give the user's weekly check-in.",
  input_schema: {
    type: "object",
    properties: {
      headline: { type: "string", description: "One upbeat, honest sentence summing up the week (max 12 words)" },
      wins: { type: "array", items: { type: "string" }, description: "1-3 short specific wins from the data" },
      tips: { type: "array", items: { type: "string" }, description: "2-3 specific, doable tips for next week, each one sentence" },
    },
    required: ["headline", "wins", "tips"],
  },
};

module.exports = handler(async (body) => {
  const out = await claude({
    model: "claude-sonnet-5-5",
    max_tokens: 800,
    system:
      "You are the coach in a personal macro and workout tracker. Review the last 7 days against the user's goals. Be encouraging but honest, and base every point on the numbers given. Don't give medical advice.",
    tools: [TOOL],
    tool_choice: { type: "tool", name: "weekly_checkin" },
    messages: [{ role: "user", content: "My last 7 days:\n" + clip(body.context, 6000) }],
  });
  const use = (out.content || []).find((c) => c.type === "tool_use");
  const i = (use && use.input) || {};
  const list = (a, n) => (Array.isArray(a) ? a.slice(0, n).map((x) => String(x).slice(0, 240)) : []);
  return { headline: String(i.headline || "Here's your week.").slice(0, 120), wins: list(i.wins, 3), tips: list(i.tips, 3), at: Date.now() };
});
