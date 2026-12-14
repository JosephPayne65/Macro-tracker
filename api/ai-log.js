// Turns a typed/spoken description or a meal photo into food entries with estimated macros.
const { handler, claude, clip } = require("./_shared");

const TOOL = {
  name: "log_foods",
  description: "Record each distinct food or drink with an estimated serving and its macros for that serving.",
  input_schema: {
    type: "object",
    properties: {
      items: {
        type: "array",
        items: {
          type: "object",
          properties: {
            name: { type: "string", description: "Short food name, with brand or restaurant if known" },
            serving: { type: "string", description: "Estimated amount, e.g. '1 bowl', '6 oz', '1 can (12 oz)'" },
            calories: { type: "number" },
            protein: { type: "number", description: "grams" },
            carbs: { type: "number", description: "grams" },
            fat: { type: "number", description: "grams" },
            confidence: { type: "string", enum: ["high", "medium", "low"] },
          },
          required: ["name", "serving", "calories", "protein", "carbs", "fat", "confidence"],
        },
      },
      note: { type: "string", description: "One short sentence on anything uncertain, or empty" },
    },
    required: ["items"],
  },
};

module.exports = handler(async (body) => {
  const text = clip(body.text || "", 1000).trim();
  const image = typeof body.image === "string" && body.image.startsWith("data:image/") ? body.image : null;
  if (!text && !image) throw Object.assign(new Error("Describe or photograph what you ate"), { status: 400 });
  const content = [];
  if (image) {
    const [, mediaType, data] = image.match(/^data:(image\/(?:jpeg|png|webp));base64,(.+)$/) || [];
    if (!data) throw Object.assign(new Error("Unsupported photo format"), { status: 400 });
    content.push({ type: "image", source: { type: "base64", media_type: mediaType, data } });
  }
  content.push({
    type: "text",
    text: (image ? "Identify the foods in this photo and estimate portions." : "Log this meal.") + (text ? "\nWhat I said: " + text : ""),
  });
  const out = await claude({
    model: image ? "claude-sonnet-5-5" : "claude-haiku-5-5",
    max_tokens: 1200,
    system:
      "You are the food logger in a macro tracking app. Split meals into separate items. Use US nutrition data, known restaurant and brand menus when named, and realistic portions when amounts aren't given. Round calories to the nearest 5 and grams to whole numbers. Never invent foods that aren't described or visible.",
    tools: [TOOL],
    tool_choice: { type: "tool", name: "log_foods" },
    messages: [{ role: "user", content }],
  });
  const use = (out.content || []).find((c) => c.type === "tool_use");
  const items = ((use && use.input && use.input.items) || []).slice(0, 15).map((it) => ({
    name: String(it.name || "Food").slice(0, 80),
    serving: String(it.serving || "").slice(0, 40),
    calories: Math.max(0, Math.round(+it.calories || 0)),
    protein: Math.max(0, Math.round(+it.protein || 0)),
    carbs: Math.max(0, Math.round(+it.carbs || 0)),
    fat: Math.max(0, Math.round(+it.fat || 0)),
    confidence: ["high", "medium", "low"].includes(it.confidence) ? it.confidence : "medium",
  }));
  return { items, note: (use && use.input && use.input.note) || "" };
});
