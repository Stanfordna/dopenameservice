import { domainSuggestionsByItemId } from '../src/data/domain-suggestions'

type ProjectIdea = {
  itemId: number
}

export function generateDomainSuggestions(ideas: ProjectIdea[]) {
  return ideas.map((idea) => ({
    itemId: idea.itemId,
    suggestions: domainSuggestionsByItemId[idea.itemId as keyof typeof domainSuggestionsByItemId] ?? [],
  }))
}
