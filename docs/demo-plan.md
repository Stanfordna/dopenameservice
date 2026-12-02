# Dope Name Service demo plan

Help a student turn an Ask HN or Show HN thread into a small project they can build and find a domain they would want to use.

## First checkpoint

The static Astro page has four curated ideas, links back to the original threads, and three candidate domains per idea. Run `npm run dev` for an updating preview or `npm run build` to generate `dist/index.html`.

## Next edits

1. **Check availability.** Add a server-side Name.com CORE API call to `POST /core/v1/domains:checkAvailability`. Batch the exact candidate names and filter for registration. Keep the API credentials on the server. Verify a mixed batch and confirm an API failure shows a retry state.
2. **Show exact prices.** For each available name, use `GET /core/v1/domains/{domainName}:getPricing`. Show registration and renewal side by side, with the quoted term. Label missing prices and let users sort by either price. Verify with different registration and renewal prices and with a missing price.
3. **Offer close alternatives.** Treat name generation as a black box that takes a project brief and returns a few names. Start with the curated names. Try the same name under another ending or move the dot into the word when the suffix is a supported ending, as in Linkstash becoming `linksta.sh`. Consider CORE Search for additional suggestions and the TLD Price List for choosing affordable endings. Pass alternatives through the same availability and exact pricing flow. Verify that an unavailable first choice can lead to a usable alternative.

The demo ends at suggestions, availability, and pricing.
