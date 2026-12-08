export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  const model = process.env.GEMINI_MODEL;

  if (!apiKey || !model) {
    return res.status(503).json({
      error: "Online AI is not configured yet. Local JARVIS commands remain available."
    });
  }

  const message = typeof req.body?.message === "string" ? req.body.message.trim() : "";
  if (!message || message.length > 4000) {
    return res.status(400).json({ error: "Message must be between 1 and 4000 characters." });
  }

  try {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;
    const upstream = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": apiKey
      },
      body: JSON.stringify({
        systemInstruction: {
          parts: [{
            text: "You are JARVIS, a composed, professional personal assistant. Address the user as Sir. Be concise, accurate and helpful. You can explain and plan, but do not claim to have performed phone actions, sent messages, changed settings, accessed files, or created reminders unless a connected tool explicitly confirms it. Ask for confirmation before consequential actions. Protect privacy and never request passwords or verification codes."
          }]
        },
        contents: [{ role: "user", parts: [{ text: message }] }],
        generationConfig: { temperature: 0.7, maxOutputTokens: 700 }
      })
    });

    const data = await upstream.json();
    if (!upstream.ok) {
      return res.status(502).json({ error: "The AI provider returned an error." });
    }

    const reply = data.candidates?.[0]?.content?.parts
      ?.map(part => part.text || "")
      .join("")
      .trim();

    if (!reply) return res.status(502).json({ error: "The AI returned an empty response." });
    return res.status(200).json({ reply });
  } catch {
    return res.status(500).json({ error: "Unable to contact the AI provider." });
  }
}