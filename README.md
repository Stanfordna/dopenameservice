# Dope Name Service

Find project ideas on Hacker News and check available domain names with the Name.com CORE API.

Planned site: dns.nicholasstanford.dev.

## Local configuration

The site loads a committed ten-item data snapshot by default, so normal page loads do not use Gemini. Add `GEMINI_API_KEY` to the ignored project-root `.env` file to enable the **Generate fresh ideas** button and to update the snapshot with `npm run snapshot:update`. The button generates results for the current visit; it does not overwrite the committed snapshot. For deployment, add the same variable to the Vercel project’s environment variables and redeploy.

The site uses Gemini 3.5 Flash-Lite through the Gemini Developer API. Google AI Pro developer credits must be claimed and applied to Gemini API usage in Google AI Studio; the consumer subscription alone does not automatically activate API billing credits.
