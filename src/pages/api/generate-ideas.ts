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

  try {
    const stories = await fetchHnStories(25)
    const ideas = (await getProjectIdeas(stories, apiKey)).slice(0, 10)
    if (ideas.length < 10) {
      return Response.json({ error: `Only ${ideas.length} suitable stories were found. Try again later.` }, { status: 502 })
    }
    const generatedSuggestions = await generateDomainSuggestions(ideas, apiKey)
    const suggestionsById = new Map(generatedSuggestions.map((entry) => [entry.itemId, entry.suggestions]))
    return Response.json({
      ideas: ideas.map(({ itemId, title, brief, url, source, hnTitle }) => ({
        itemId, title, brief, url, source, hnTitle,
        suggestions: suggestionsById.get(itemId) ?? [],
      })),
    })
  } catch (error) {
    console.error('Idea refresh failed:', error instanceof Error ? error.message : 'unknown error')
    return Response.json({ error: 'Could not generate fresh ideas. Please try again.' }, { status: 502 })
  }
}
