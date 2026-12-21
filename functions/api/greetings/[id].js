export async function onRequestGet({ params, env }) {
  if (!env.GREETINGS) return new Response("Storage is not configured", { status: 503 });
  const id = String(params.id || "");
  if (!/^[A-Za-z0-9_-]{10}$/.test(id)) return new Response("Not found", { status: 404 });
  const value = await env.GREETINGS.get(id);
  if (!value) return new Response("Greeting not found", { status: 404 });
  return new Response(value, { headers: { "content-type": "application/json; charset=utf-8", "cache-control": "public, max-age=300" } });
}
