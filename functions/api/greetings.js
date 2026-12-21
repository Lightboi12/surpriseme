export async function onRequestPost({ request, env }) {
  if (!env.GREETINGS) return new Response(JSON.stringify({ error: "Storage is not configured" }), { status: 503, headers: { "content-type": "application/json" } });
  try {
    const data = await request.json();
    if (!["christmas", "newyear"].includes(data.o) || typeof data.m !== "string" || !data.m.trim() || data.m.length > 900) {
      return new Response(JSON.stringify({ error: "Invalid greeting" }), { status: 400, headers: { "content-type": "application/json" } });
    }
    const id = crypto.randomUUID().replace(/-/g, "").slice(0, 10);
    const greeting = { o: data.o, t: ["holly", "gold", "berry", "snow"].includes(data.t) ? data.t : "holly", f: String(data.f || "").slice(0, 40), n: String(data.n || "").slice(0, 40), r: String(data.r || "special").slice(0, 20), m: data.m.trim(), createdAt: new Date().toISOString() };
    await env.GREETINGS.put(id, JSON.stringify(greeting), { expirationTtl: 60 * 60 * 24 * 365 });
    return Response.json({ id });
  } catch {
    return new Response(JSON.stringify({ error: "Unable to save greeting" }), { status: 500, headers: { "content-type": "application/json" } });
  }
}
