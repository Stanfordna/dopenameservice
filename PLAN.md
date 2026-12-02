# Dope Name Service demo plan

Help university students find a coding project for their portfolio and a domain name they would want to use.

1. **Find project ideas on Hacker News.** Pull a small batch from Ask HN and Show HN. Filter for ideas a student could scope and build, then show a brief and a link to the source on the Astro page.
2. **Suggest names and close alternatives.** Give each project a few memorable names. Treat name generation as a black box for now. Try alternate endings and readable domain hacks when a first choice is unavailable or expensive.
3. **Check availability and prices with Name.com.** Use Check Availability for exact suggestions and Get Pricing for available names. Show registration and renewal prices side by side and let students sort by either. Consider Search when we need more alternatives.

Use Astro for the page and JavaScript for the server-side Name.com calls. Keep the API token on the server.
