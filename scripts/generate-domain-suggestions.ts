import { domainSuggestionsByItemId } from '../src/data/domain-suggestions.ts'
import type { ProjectIdea } from './get-project-ideas.ts'
import { generateGeminiJson } from './gemini.ts'

type GeneratedSuggestions = {
  itemId: number
  domains: string[]
}

const suggestionsSchema = {
  type: 'OBJECT',
  properties: {
    suggestions: {
      type: 'ARRAY',
      items: {
        type: 'OBJECT',
        properties: {
          itemId: { type: 'INTEGER' },
          domains: { type: 'ARRAY', items: { type: 'STRING' } },
        },
        required: ['itemId', 'domains'],
      },
    },
  },
  required: ['suggestions'],
}

export async function generateDomainSuggestions(ideas: ProjectIdea[], apiKey?: string) {
  const generated = apiKey
    ? await generateGeminiJson<{ suggestions: GeneratedSuggestions[] }>(
        apiKey,
        [
          'For each student portfolio project, first brainstorm its central nouns and verbs, including useful verb forms and related words. Combine those words into short, pronounceable names using noun+noun, verb+noun, noun+verb, and natural -er or -ing forms.',
          'Suggest exactly three catchy, readable domain names for each project.',
          'Return only domain names, including their top-level domain; do not include availability or price claims.',
          'Explore short word combinations, alternate TLDs, and readable domain hacks. Do not include the naming strategy in the output.',
          'Preserve each itemId exactly and return one result for every project.',
          JSON.stringify(ideas.map(({ itemId, title, brief }) => ({ itemId, title, description: brief }))),
        ].join('\n\n'),
        suggestionsSchema,
      )
    : { suggestions: [] as GeneratedSuggestions[] }
  const suggestionsByItemId = new Map(
    generated.suggestions.map((result) => [result.itemId, result.domains]),
  )

  return ideas.map((idea) => {
    const generatedDomains = suggestionsByItemId.get(idea.itemId) ?? []
    const fallbackDomains = domainSuggestionsByItemId[
      idea.itemId as keyof typeof domainSuggestionsByItemId
    ]?.map(({ domain }) => domain) ?? []
    const domains = generatedDomains.length > 0 ? generatedDomains : fallbackDomains

    return {
      itemId: idea.itemId,
      suggestions: domains
        .filter((domain) => /^[a-z0-9-]+(?:\.[a-z0-9-]+)+$/i.test(domain.trim()))
        .slice(0, 3)
        .map((domain) => ({ domain: domain.trim().toLowerCase() })),
    }
  })
}
