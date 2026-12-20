# CodeForge-Solutions

## Website administration

Open `/admin` on the website and sign in with the server's `ADMIN_PASSWORD`. The editor manages page copy, projects, team profiles, services, pricing, FAQs, testimonials, statistics, navigation, footer links and contact details. Images accept a bundled filename or a hosted image URL. Projects have separate homepage and portfolio visibility options.

Use **Publish changes** to save edits. Reordering and confirmed removals take effect immediately. The editor rejects a save when a different tab has already published a change. Reload to see the latest revision before trying again. The Messages, Reviews and Subscribers views manage enquiries, review visibility and newsletter signups.

### Local development

Install dependencies from the repository root with a recent Node.js release compatible with Vite 8.

```sh
npm ci --prefix client
npm ci --prefix server
npm run local
```

Visit [the website](http://127.0.0.1:5000/) or [the admin page](http://127.0.0.1:5000/admin). The first local start downloads a MongoDB binary and creates a random password in `server/.env` if that file does not exist. If you already have an env file, add a private `ADMIN_PASSWORD` of at least 16 characters. Restart the server after editing it. Keep secrets out of the example files and the client.

Local mode uses a loopback-only MongoDB process with persistent storage under `server/.mongo`. It ignores external MongoDB URIs. Keep that directory between runs. For hot reload, run `npm run dev --prefix client` in another terminal while the server is running. Vite proxies `/api` to port 5000.

### Production

Set server-side `MONGODB_URI` with an explicit database name and a separate, strong `ADMIN_PASSWORD`. Keep the existing database URI to retain the original contact and review collections. Set `NODE_ENV=production` and serve over HTTPS. The API uses expiring HTTP-only cookies. Changing the password invalidates existing sessions. Configure the optional SMTP settings from `server/.env.example` to receive contact notifications. Enquiries are stored even without SMTP. Newsletter signup collects addresses only.

* For one Node service, install both packages as above, run `npm run build` and then `npm start` from the root. Express serves the frontend, deep links including `/admin`, and the API.
* The root `vercel.json` routes `/api` to the Express entry point in `api/index.js`. Use the repository root and set the server environment variables on the host. Leave `VITE_API_URL` unset for same-origin hosting.
* A separately hosted frontend can set `VITE_API_URL` to the API base including `/api`. On the backend set `CORS_ORIGINS` to the exact allowed frontend origins, separated by commas. For cross-site HTTPS only, set `ADMIN_CROSS_SITE=true`. Browsers that block third-party cookies may require a same-origin proxy.

The first connection initializes the site document in `sitecontents` from `client/src/data/defaults.json` using an insert-only update. Later starts preserve published content. Public pages fall back to the bundled snapshot if the API is unavailable. Back up MongoDB before making production changes. Run `npm test --prefix server` to test with a separate disposable MongoDB database.

## Project overview

Full-stack business website for CodeForge Solutions built with the MERN stack. Features a dynamic services showcase, client testimonials, animated stats, lead capture forms with Node.js backend, newsletter subscription, and a fully responsive layout — designed to convert visitors into clients.

CodeForge Solutions — Business Landing Page & Company Website (MERN)

Designed and developed the official company website for CodeForge Solutions — a digital agency offering web development, mobile apps, UI/UX design, and cloud infrastructure services.

This isn't a template — it's a fully custom, conversion-optimized business presence built from scratch using the MERN stack, crafted to attract clients and communicate credibility.

Key features shipped:
· Dynamic services showcase — Web Development, Mobile Apps, and UI/UX Design sections with structured service descriptions
· Client testimonials section — live review display with star ratings and client identity cards, built to build trust with prospects
· Stats dashboard — animated counters displaying real metrics (12+ projects, 99% satisfaction, 3x average ROI)
· Contact & lead capture — inquiry forms connected to a Node.js/Express backend for handling client consultation requests
· Team section — structured team profiles to establish agency credibility
· Newsletter subscription — integrated email capture with backend storage via MongoDB
· Fully responsive design — optimized across desktop, tablet, and mobile for a seamless user experience
· Performance-focused architecture — fast load times and scalable component structure using React.js

Built as CodeForge's live business identity — a real client-facing product, not a demo.

Stack: React.js · Node.js · Express.js · MongoDB · REST API · Responsive Design · UI/UX
