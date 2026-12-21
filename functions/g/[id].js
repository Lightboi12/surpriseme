const esc = (s = "") => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
export async function onRequestGet({ params, env, request }) {
  const id = String(params.id || "");
  const greeting = env.GREETINGS && /^[A-Za-z0-9_-]{10}$/.test(id) ? await env.GREETINGS.get(id, "json") : null;
  if (!greeting) return new Response("<!doctype html><title>Greeting not found — SurpriseMe</title><p>This greeting link is unavailable.</p><a href='/'>Create a greeting on SurpriseMe</a>", { status: 404, headers: { "content-type": "text/html; charset=utf-8" } });
  const occasion = greeting.o === "newyear" ? "Happy New Year" : "Merry Christmas";
  const title = `${occasion}${greeting.n ? `, ${greeting.n}` : ""} — SurpriseMe™`;
  const snippet = greeting.m.replace(/\s+/g, " ").slice(0, 155);
  const description = `${greeting.f || "Someone special"} sent you a greeting: ${snippet}`;
  const base = new URL(request.url).origin;
  const target = `${base}/?g=${encodeURIComponent(id)}`;
  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(title)}</title><meta name="description" content="${esc(description)}"><meta property="og:type" content="website"><meta property="og:site_name" content="SurpriseMe™"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(description)}"><meta property="og:url" content="${esc(base)}/g/${esc(id)}"><meta property="og:image" content="${esc(base)}/preview.png"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${esc(title)}"><meta name="twitter:description" content="${esc(description)}"><meta name="twitter:image" content="${esc(base)}/preview.png"><meta http-equiv="refresh" content="0;url=${esc(target)}"></head><body><p>Opening your surprise… <a href="${esc(target)}">Tap here if it doesn't open.</a></p><script>location.replace(${JSON.stringify(target)})</script></body></html>`;
  return new Response(html, { headers: { "content-type": "text/html; charset=utf-8", "cache-control": "public, max-age=300" } });
}
