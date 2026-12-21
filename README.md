# SurpriseMe™

## Short greeting links + social preview setup

This version stores each greeting in Cloudflare KV and shares a short link like `https://surpriseme-19i.pages.dev/g/abc123def0`. The `/g/...` page supplies Open Graph and Twitter metadata so WhatsApp and other social apps can show a rich preview, then opens the full greeting on the website.

### Required Cloudflare setup (one-time)
1. In the Cloudflare dashboard, open **Workers & Pages** and select the `surpriseme-19i` Pages project.
2. Open **Storage & databases → KV** (or **Workers & Pages → KV**) and create a KV namespace named `SURPRISEME_GREETINGS`.
3. Open the Pages project **Settings → Functions → KV namespace bindings**.
4. Add a binding with **Variable name** exactly `GREETINGS` and select the `SURPRISEME_GREETINGS` namespace.
5. Save, then trigger a new deployment (push/commit the uploaded files).
6. Add the same binding to the **Preview** environment too if you test preview deployments.

Without the KV binding, greeting creation will show an error; it is required because short links need server-side storage.

### Deploy
Upload the contents of this folder to the root of the GitHub repository, keeping the `functions` folder and its subfolders intact. Cloudflare Pages should deploy the Functions automatically.

### Notes
- Greeting records expire after 365 days.
- The `preview.png` image is used for rich link previews.
- Social apps cache link previews. If an old preview remains, test with a newly generated greeting link.
- Google AdSense code and the existing website features are retained.
