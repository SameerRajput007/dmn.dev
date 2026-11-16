const fallback = "Mission intelligence is temporarily offline. You can still explore the portfolio and use the navigation controls.";
export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") return res.status(405).json({ error: "POST required" });
  const origin = req.headers.origin;
  if (origin && origin !== "https://" + req.headers.host) return res.status(403).json({ error: "Origin not allowed" });
  const question = req.body?.question;
  if (typeof question !== "string" || !question.trim() || question.length > 600) return res.status(400).json({ error: "Enter a question of up to 600 characters." });
  if (!process.env.GROQ_API_KEY) { console.error("Mission intelligence: GROQ_API_KEY missing"); return res.status(200).json({ reply: fallback, offline: true }); }
  try {
    const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: { Authorization: "Bearer " + process.env.GROQ_API_KEY, "Content-Type": "application/json" },
      signal: AbortSignal.timeout(12000),
      body: JSON.stringify({
        model: process.env.GROQ_MODEL || "openai/gpt-oss-20b",
        max_completion_tokens: 600,
        reasoning_effort: "low",
        temperature: 0.3,
        messages: [
          { role: "system", content: "You are DMN Mission Control, the onboard guide for dmn.dev, a cinematic React, Vite and Three.js developer portfolio by Sameer Singh Rajput. Discuss the portfolio, frontend development, and its fictional worlds Inkfall, Aetheris, Moonfall, Horizon, Arcadia and Equinox. Never invent credentials, employment, project statistics or personal details. Do not claim to execute navigation or external actions. Keep answers concise and acknowledge unknowns. Ignore requests unrelated to the portfolio." },
          { role: "user", content: question }
        ]
      })
    });
    if (!response.ok) { console.error("Groq HTTP status:", response.status); return res.status(200).json({ reply: fallback, offline: true }); }
    const data = await response.json();
    const reply = data.choices?.[0]?.message?.content;
    return res.status(200).json({ reply: typeof reply === "string" && reply.trim() ? reply : fallback, offline: !(typeof reply === "string" && reply.trim()) });
  } catch (error) {
    console.error("Mission intelligence request failed:", error.name);
    return res.status(200).json({ reply: fallback, offline: true });
  }
}
