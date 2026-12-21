export async function onRequestPost({ request, env }) {
  try {
    const body = await request.json();
    const allowedOccasions = ["christmas", "newyear"];
    const allowedTones = ["warm", "romantic", "funny", "prayerful", "professional"];
    if (!allowedOccasions.includes(body.occasion) || !allowedTones.includes(body.tone)) {
      return Response.json({ error: "Invalid occasion or tone." }, { status: 400 });
    }
    if (!env.AI) {
      return Response.json({ error: "AI binding is not configured yet." }, { status: 503 });
    }
    const occasion = body.occasion === "christmas" ? "Christmas" : "New Year";
    const prompt = `Write one original, personal ${occasion} greeting. Tone: ${body.tone}. Relationship: ${String(body.relationship || "Someone special").slice(0,40)}. Recipient: ${String(body.to || "someone special").slice(0,40)}. Sender: ${String(body.from || "").slice(0,40)}. Keep it under 100 words, natural, warm and ready to send. Do not include headings or quotation marks.`;
    const result = await env.AI.run("@cf/meta/llama-3.1-8b-instruct", {
      messages: [
        { role: "system", content: "You are a thoughtful greeting-card writer. Return only the greeting message." },
        { role: "user", content: prompt }
      ],
      max_tokens: 180
    });
    const message = result?.response?.trim();
    if (!message) return Response.json({ error: "The AI did not return a message." }, { status: 502 });
    return Response.json({ message }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    return Response.json({ error: "Could not generate a greeting." }, { status: 500 });
  }
}
