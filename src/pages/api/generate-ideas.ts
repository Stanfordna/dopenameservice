import type { APIRoute } from 'astro'
import { fetchHnStories } from '../../../scripts/fetch-hn-stories'
import { generateDomainSuggestions } from '../../../scripts/generate-domain-suggestions'
import { getProjectIdeas } from '../../../scripts/get-project-ideas'

export const prerender = false
export const maxDuration = 60

const refreshCooldownMs = 60_000
const recentRefreshes = new Map<string, number>()

export const POST: APIRoute = async ({ request }) => {
  const clientKey = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'local'
  const now = Date.now()
  for (const [key, lastRefresh] of recentRefreshes) {
    if (now - lastRefresh >= refreshCooldownMs) recentRefreshes.delete(key)
  }
  if (now - (recentRefreshes.get(clientKey) ?? 0) < refreshCooldownMs) {
    return Response.json({ error: 'Please wait a minute before generating another batch.' }, { status: 429 })
  }
  const apiKey = process.env.GEMINI_API_KEY ?? import.meta.env.GEMINI_API_KEY
  if (!apiKey) return Response.json({ error: 'Gemini is not configured on the server.' }, { status: 503 })
  recentRefreshes.set(clientKey, now)

  let stage = 'fetching Hacker News stories'
  try {
    const stories = await fetchHnStories(25)
    stage = 'generating project ideas with Gemini'
    const ideas = (await getProjectIdeas(stories, apiKey)).slice(0, 10)
    if (ideas.length < 10) {
      return Response.json({ error: `Only ${ideas.length} suitable stories were found. Try again later.` }, { status: 502 })
    }
    stage = 'generating domain suggestions with Gemini'
    const generatedSuggestions = await generateDomainSuggestions(ideas, apiKey)
    const suggestionsById = new Map(generatedSuggestions.map((entry) => [entry.itemId, entry.suggestions]))
    return Response.json({
      ideas: ideas.map(({ itemId, title, brief, url, source, hnTitle }) => ({
        itemId, title, brief, url, source, hnTitle,
        suggestions: suggestionsById.get(itemId) ?? [],
      })),
    })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'unknown error'
    const safeMessage = message.replaceAll(apiKey, '[redacted]')
    console.error(`Idea refresh failed during ${stage}: ${safeMessage}`)
    const userMessage = import.meta.env.DEV
      ? `Could not generate fresh ideas while ${stage}: ${safeMessage}`
      : 'Could not generate fresh ideas. Please try again.'
    return Response.json({ error: userMessage }, { status: 502 })
  }
}
