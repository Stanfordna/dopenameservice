# Dope Name Service Demo Plan

Help university students find a portfolio project and a memorable domain name for it.

## 1. Find project inspiration on Hacker News

- Fetch up to five recent story IDs from the Ask HN and Show HN feeds:
  - `https://hacker-news.firebaseio.com/v0/askstories.json`
  - `https://hacker-news.firebaseio.com/v0/showstories.json`
- Fetch each selected story from `https://hacker-news.firebaseio.com/v0/item/{id}.json`.
- Show fetched Ask HN and Show HN titles with links to their original discussions.
- Paginate the results and let visitors choose how many stories appear per page.
- Keep ten suitable, Gemini-generated project ideas in a committed snapshot; page loads and pagination use this snapshot without model calls.
- Let visitors explicitly request fresh ideas, fetched from HN and generated through a server-side route.
- Keep the original HN title and discussion link on each card.

## 2. Suggest project and domain names

- Generate a few domain names alongside each project when updating the snapshot or when a visitor requests fresh ideas.
- Explore readable word combinations, alternate TLDs, and domain hacks; keep naming-pattern details internal.
- Keep the Gemini API key in local `.env` or Vercel environment variables; never expose it in browser code.
- Add a configurable maximum-price filter for registration and renewal prices.

## 3. Check availability and prices with Name.com CORE

**V1 — Suggest names, then check them**

- Check the suggested names with `POST /core/v1/domains:checkAvailability`.
- For available candidates, get registration and renewal prices with `GET /core/v1/domains/{domainName}:getPricing`.
- Show both prices, allow sorting by either, and link to Name.com to purchase. The demo will not register domains itself.
- Keep the Name.com credentials in server-side environment variables and call the API through the Vercel route.

**V2 — Search availability first**

- Search for available names with `POST /core/v1/domains:search`, using a keyword and optional `tldFilter`.
- Compare standard TLD prices with `GET /core/v1/tldpricing` to find affordable alternatives.
- Reuse lookup results so repeated visits do not repeat the same API calls; use availability to guide or narrow suggestions.

## Infrastructure

- Host the Astro site on Vercel and use `dns.nicholasstanford.dev` as its public address. The Name.com CNAME is configured; verify the domain resolves to the Vercel project.
- Keep Name.com and Gemini credentials in environment variables, available only to server-side code and the snapshot updater.
- Use Google AI Studio's experimental monthly Gemini spend cap as the cost guardrail instead of adding Upstash; target $9 per month to stay below the $10 monthly allowance.
- The experimental cap may allow overages while usage is processed (up to about ten minutes); check the Spend page periodically. Upstash Redis remains an option if we later need an app-enforced shared request-count limit.
- Keep a committed ten-item generated snapshot as the default for page loads in development and production.
- Offer an explicit refresh action that fetches a larger Hacker News batch and calls Gemini server-side; refreshed results apply only to that visit and do not overwrite the shared snapshot.
- Update the committed snapshot only with the explicit `npm run snapshot:update` command.

## Current status

The Astro page renders a committed ten-item project snapshot containing HN source links, Gemini-written project text, and domain suggestions. Page loads and pagination do not call Gemini. The explicit refresh button fetches fresh HN stories and generates ideas and names server-side for that visit; it does not modify the snapshot. The page has client-side pagination and a results-per-page selector.

The server-side Name.com route checks availability in batches and retrieves registration and renewal pricing for purchasable domains. The page displays those prices, filters by maximum first-year price, and links to Name.com. Keep API credentials server-side.
