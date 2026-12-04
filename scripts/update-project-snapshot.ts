import { writeFile } from 'node:fs/promises'
import { fetchHnStories } from './fetch-hn-stories.ts'
import { generateDomainSuggestions } from './generate-domain-suggestions.ts'
import { getProjectIdeas } from './get-project-ideas.ts'

const apiKey = process.env.GEMINI_API_KEY
if (!apiKey) throw new Error('Set GEMINI_API_KEY before updating the snapshot.')

const stories = await fetchHnStories(30)
const ideas = (await getProjectIdeas(stories, apiKey)).slice(0, 10)
if (ideas.length !== 10) throw new Error(`Expected 10 suitable ideas, received ${ideas.length}.`)

const generatedSuggestions = await generateDomainSuggestions(ideas, apiKey)
const suggestionsById = new Map(generatedSuggestions.map(({ itemId, suggestions }) => [itemId, suggestions]))
const snapshot = {
  generatedAt: new Date().toISOString(),
  ideas: ideas.map((idea) => ({
    ...idea,
    suggestions: suggestionsById.get(idea.itemId) ?? [],
  })),
}

await writeFile(new URL('../src/data/project-snapshot.json', import.meta.url), `${JSON.stringify(snapshot, null, 2)}\n`)
console.log(`Saved ${snapshot.ideas.length} project ideas to src/data/project-snapshot.json.`)
