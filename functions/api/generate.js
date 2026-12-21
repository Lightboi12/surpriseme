export async function onRequestPost({ request, env }) {
  try {
    const body = await request.json();

    const occasions = {
      christmas: "Christmas",
      newyear: "New Year"
    };
    const tones = {
      warm: "warm and heartfelt",
      romantic: "romantic",
      funny: "funny and playful",
      prayerful: "prayerful and hopeful",
      professional: "professional and thoughtful"
    };

    if (!occasions[body.occasion] || !tones[body.tone]) {
      return Response.json({ error: "Please choose a valid occasion and style." }, { status: 400 });
    }
    if (!env.AI) {
      return Response.json({ error: "Workers AI binding named AI is missing." }, { status: 503 });
    }

    const safeName = value => String(value || "").replace(/[<>]/g, "").slice(0, 40);
    const prompt = `Write one original ${occasions[body.occasion]} greeting in a ${tones[body.tone]} tone.
Recipient: ${safeName(body.to) || "someone special"}.
Sender: ${safeName(body.from) || "a friend"}.
Relationship: ${safeName(body.relationship) || "Someone special"}.
Write naturally, make it personal but not overly long (60 to 100 words), and return only the greeting text.`;

    // Use a currently supported fast text-generation model.
    const result = await env.AI.run("@cf/meta/llama-3.3-70b-instruct-fp8-fast", {
      messages: [
        { role: "system", content: "You create original, polished greeting-card messages. Follow the user's requested occasion and tone." },
        { role: "user", content: prompt }
      ],
      max_tokens: 220
    });

    const message = result?.response?.trim();
    if (!message) {
      return Response.json({ error: "The AI returned an empty message. Please try again." }, { status: 502 });
    }

    return Response.json(
      { message },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (error) {
    return Response.json(
      { error: "AI generation failed. Please try again shortly." },
      { status: 500 }
    );
  }
}
