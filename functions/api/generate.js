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
  return Response.json(
    { error: "Please choose a valid occasion and style." },
    { status: 400 }
  );
}

if (!env.AI) {
  return Response.json(
    { error: "Workers AI binding named AI is missing." },
    { status: 503 }
  );
}

const safeName = value =>
  String(value || "").replace(/[<>]/g, "").slice(0, 40);

const previous = Array.isArray(body.previous)
  ? body.previous.slice(-5).map(safeName).join("\n")
  : "";

const prompt = `

Create ONE completely original ${occasions[body.occasion]} greeting.

Tone: ${tones[body.tone]}
Recipient: ${safeName(body.to) || "someone special"}
Sender: ${safeName(body.from) || "a friend"}
Relationship: ${safeName(body.relationship) || "Someone special"}

IMPORTANT:

- Create a fresh and unique greeting.
- Do not reuse common greeting-card wording.
- Avoid repeating previous messages.
- Change the opening, sentence structure and expressions.
- Make the greeting personal and natural.
- Write between 60 and 100 words.
- Return only the greeting, without a title.

Previously generated messages to avoid:
${previous || "None"}
`;

const result = await env.AI.run(
  "@cf/meta/llama-3.3-70b-instruct-fp8-fast",
  {
    messages: [
      {
        role: "system",
        content: "You are a creative greeting-card writer. Every greeting must be original and different."
      },
      {
        role: "user",
        content: prompt
      }
    ],
    max_tokens: 250,
    temperature: 0.95,
    top_p: 0.95,
    top_k: 50,
    repetition_penalty: 1.15,
    presence_penalty: 0.5
  }
);

const message = result?.response?.trim();

if (!message) {
  return Response.json(
    { error: "The AI returned an empty message. Please try again." },
    { status: 502 }
  );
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
