# Dope Name Service Demo Plan

Help university students find a portfolio project and a memorable domain name for it.

## 1. Find project inspiration on Hacker News

- Fetch up to five recent story IDs from the Ask HN and Show HN feeds:
  - `https://hacker-news.firebaseio.com/v0/askstories.json`
  - `https://hacker-news.firebaseio.com/v0/showstories.json`
- Fetch each selected story from `https://hacker-news.firebaseio.com/v0/item/{id}.json`.
- Keep a small, hand-curated set of student-sized project briefs linked to their original discussions. Later, filter fetched stories and generate briefs with an LLM.

## 2. Suggest project and domain names

- Start with hardcoded domain candidates for each curated project. Explore verb+noun, noun+verb, and noun+noun combinations.
- Try alternate TLDs and readable domain hacks as close alternatives. Later, replace the data with a name-generation function.
- Add a configurable maximum-price filter for registration and renewal prices.

## 3. Check availability and prices with Name.com CORE

**V1 — Suggest names, then check them**

- Check the suggested names with `POST /core/v1/domains:checkAvailability`.
- For available candidates, get registration and renewal prices with `GET /core/v1/domains/{domainName}:getPricing`.
- Show both prices, allow sorting by either, and link to Name.com to purchase. The demo will not register domains itself.

**V2 — Search availability first**

- Search for available names with `POST /core/v1/domains:search`, using a keyword and optional `tldFilter`.
- Compare standard TLD prices with `GET /core/v1/tldpricing` to find affordable alternatives.
- Reuse lookup results so repeated visits do not repeat the same API calls; use availability to guide or narrow suggestions.

## Infrastructure

- Host the Astro site on Vercel and use `dns.nicholasstanford.dev` as its public address. The Name.com CNAME is configured; verify the domain resolves to the Vercel project.
- Keep the Name.com username and token in Vercel environment variables, available only to server-side code.

## Current status

The Astro page fetches Hacker News stories at build time but currently uses curated project briefs and domain suggestions. Name.com integration, caching, price filtering, and purchase links are not implemented. Keep API credentials server-side.
