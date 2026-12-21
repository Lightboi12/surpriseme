# SurpriseMe™

A mobile-friendly Christmas and New Year greeting creator.

## Files
- `index.html` — website structure
- `styles.css` — design and responsive layout
- `app.js` — editor, templates, preview and share links
- `functions/api/generate.js` — optional Cloudflare Workers AI endpoint
- `wrangler.toml` — Workers AI binding configuration

## Deploy the website to Cloudflare Pages
1. Upload the contents of this folder to the root of your GitHub repository `Lightboi12/surpriseme`.
2. In Cloudflare, open **Workers & Pages** → **Create** → **Pages** → **Connect to Git**.
3. Select the `surpriseme` repository.
4. Framework preset: **None**.
5. Build command: leave blank.
6. Build output directory: `/` (or `.` if Cloudflare requests a value).
7. Deploy.

The website and template generator work without an AI connection. The `/api/generate` endpoint is included for optional Cloudflare Workers AI. To enable it, make sure the Cloudflare Pages project has the Workers AI binding named `AI` configured in its settings. The included `wrangler.toml` documents the binding; Pages dashboard binding setup may also be required.

## Sharing
Greeting contents are encoded into the share URL. No greeting database is used in this starter version. Anyone with the link can read its greeting, so don't put private information in it.

## Advertising
The ad area is only a placeholder. Apply to an advertising network such as Google AdSense after publishing and meeting its requirements. Replace the placeholder with the official ad code only after approval. Ad approval and earnings are not guaranteed.

## Important
This is the first working starter version. Add a privacy policy, terms, contact page and appropriate cookie/consent handling before running advertising or collecting visitor data.
