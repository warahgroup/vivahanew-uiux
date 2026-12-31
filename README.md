# Vivaha · clickable prototype

A front-end-only prototype of Vivaha, a chat-first wedding planner.
Nothing is connected: no AI, no server, no logins. All chats are scripted and all data is mock.

- `index.html` · couple app: welcome, Chat (14 playable chat stories), Learn (18 functions, 89 services, gold line drawings), My plan
- `admin.html` · admin, no login: Today, Inbox with take-over, Leads board (drag and drop), Calendar, Tasks, Alerts, Catalogue and prices, Whispers, command bar (Ctrl K)
- `privacy.html` · privacy policy, linked from the first screen, the menu and every form that asks for a number. Keep it in step with what the code stores and sends

Deep links: `index.html?story=4` plays a story, `admin.html#inbox` opens a screen.

Design: Kanjeevaram look, gold first, red second, ivory, Cormorant Garamond + Jost.
Hosted with GitHub Pages straight from the `main` branch.

## Editing the catalogue (admin → Catalogue)

The admin can edit every Learn service and function, the service groups, the vendor profile and the mahal list.
Edits are saved in the browser (`localStorage` key `vivaha-data-v2`), and the couple app in the same browser picks them up straight away, even in an open tab.
Use **Export JSON** to back up or move the data, and **Import JSON** to load it again.

That JSON is the shape the backend will serve (see the comment above `V.useData` in `js/data.js`):
`{ version, vendor, halls[], groups[], functions[], services[] }`. Prices are in thousands of rupees.

## Backend (Cloudflare)

One Cloudflare Worker serves the app and the API. Files:

- `worker/index.js`: the API.
- `worker/lang.js`: replies in English, Tanglish or Tamil to match the couple.
- `worker/guard.js`: the guardrails. Fixed answers with helplines for serious messages, and checks on every reply, button and saved fact.
- `migrations/`: the D1 database tables.
- `wrangler.toml`: the Worker settings.

- **Live vs demo:** on Cloudflare, `js/api.js` switches the app to live data. On GitHub Pages, on a file you open directly, or with `?demo` in the address, the app runs the built-in demo.
- **Deploy:** every push to `main` runs `.github/workflows/deploy.yml`. It builds `dist/`, creates the D1 database if it is missing, applies migrations, deploys, and sets the secrets.
- **Repository secrets** (Settings → Secrets → Actions):
  - `CLOUDFLARE_ACCOUNT_ID`
  - `CLOUDFLARE_API_TOKEN` (Workers edit + D1 edit)
  - `ADMIN_KEY` (the owner passcode for admin)
  - `GROK_API` (a Groq `gsk_…` or xAI `xai-…` key; without it, chat uses Cloudflare Workers AI)
  - `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`
- **Reminders:** nothing is sent automatically. The admin's Tasks page lists WhatsApp reminders with a "Send on WhatsApp" button that opens the message ready to send.
- **Local run:** put `ADMIN_KEY=...` (and optionally `MOCK_AI=1`) in `.dev.vars`, then run `./build.sh`, `npx wrangler d1 migrations apply vivaha-app --local` and `npx wrangler dev`.

## Testing the AI

- `./build.sh && node --test test/guard.test.mjs`: quick checks of the guardrails, no AI needed.
- `./build.sh && node --test test/leads.test.mjs`: hot leads, quiet couples and the follow-up message.
- `./build.sh && node --test test/deals.test.mjs`: quotations, follow-ups, booked or lost, and phone alerts.
- `test/ai/customers.mjs`: ten customers who ask about 50 questions. The **Test the AI** workflow asks the real AI, in a throwaway database, when you run it by hand from the Actions tab or a commit message on a `claude/**` branch contains `[ask ai]`. Read the answers in each job's log.
- A full run uses a whole day of the current Groq plan (200,000 tokens a day, about 45 answers), shared with the live site. To ask only some customers, give their ids, like `["price","trust"]`. Run it before changing the AI, not after every small edit, and not when couples are busy chatting.

## Vendors (admin → Catalogue → Vendors)

`js/vendors.js` holds who does each service and in which order, for the app, the admin and the AI. This repo is public, so it has no phone numbers.
What the owner changes (phones, photos, notes, new vendors) is saved per vendor in the database (`settings`, key `vendors`) and laid over that list. Only `/api/admin/vendors` returns phone numbers.
How the AI talks about each kind of vendor is in `worker/vendors.js`. Quotation requests are kept on the couple (`leads.requests`).
