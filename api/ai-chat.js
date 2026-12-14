// "Ask Claude": a short chat that knows the user's recent logs, goals and plan.
const { handler, claude, clip } = require("./_shared");

module.exports = handler(async (body) => {
  const msgs = Array.isArray(body.messages) ? body.messages.slice(-12) : [];
  const messages = msgs
    .filter((m) => (m.role === "user" || m.role === "assistant") && typeof m.content === "string" && m.content.trim())
    .map((m) => ({ role: m.role, content: m.content.slice(0, 2000) }));
  if (!messages.length || messages[messages.length - 1].role !== "user") throw Object.assign(new Error("Ask a question"), { status: 400 });
  const out = await claude({
    model: "claude-sonnet-5-5",
    max_tokens: 700,
    system:
      "You are the built-in coach in a personal macro and workout tracker. The user's data is below. Answer in plain, friendly language for a phone screen: short paragraphs or a short list, no tables, no headings. Be specific to their numbers. You're not a doctor: for pain that is sharp, worsening or lasting, or anything medical, say to check with a professional. Today's data:\n" +
      clip(body.context, 6000),
    messages,
  });
  const reply = (out.content || []).filter((c) => c.type === "text").map((c) => c.text).join("\n").trim();
  return { reply: reply || "I couldn't come up with an answer. Try asking another way." };
});
