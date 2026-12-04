/**
 * Fetch up to a requested number of Ask HN stories and Show HN stories.
 * Run with `node scripts/fetch-hn-stories.ts` from the project root.
 */
const apiBaseUrl = 'https://hacker-news.firebaseio.com/v0'
const hnPageBaseUrl = 'https://news.ycombinator.com'

async function fetchJson(path: string): Promise<unknown> {
  const response = await fetch(`${apiBaseUrl}/${path}`, {
    signal: AbortSignal.timeout(10_000),
  })

  if (!response.ok) {
    throw new Error(`${path} returned HTTP ${response.status}`)
  }

  return response.json()
}

function isStoryId(value: unknown): value is number {
  return typeof value === 'number' && Number.isSafeInteger(value) && value > 0
}

export type HnStory = {
  id: number
  title: string
  source: 'Ask HN' | 'Show HN'
  url: string
}

function isReadableStory(value: unknown): value is { id: number; title: string } {
  if (typeof value !== 'object' || value === null) return false

  return (
    'type' in value && value.type === 'story' &&
    'id' in value && isStoryId(value.id) &&
    'title' in value && typeof value.title === 'string' && value.title.trim() !== '' &&
    !('dead' in value && value.dead) &&
    !('deleted' in value && value.deleted)
  )
}

export async function fetchHnStories(batchSize = 5): Promise<{ askStories: HnStory[]; showStories: HnStory[] }> {
  // Each endpoint returns an array of zero or more story IDs.
  const askStoryIds = await fetchJson('askstories.json') as number[]
  const showStoryIds = await fetchJson('showstories.json') as number[]

  const [askStories, showStories] = await Promise.all([
    Promise.all(
      // Fetch each Ask HN story.
      askStoryIds.slice(0, batchSize).map((id) => fetchJson(`item/${id}.json`)),
    ),
    Promise.all(
      // Fetch each Show HN story.
      showStoryIds.slice(0, batchSize).map((id) => fetchJson(`item/${id}.json`)),
    ),
  ])

  return {
    askStories: askStories.filter(isReadableStory).map((story) => ({
      ...story,
      source: 'Ask HN',
      url: `${hnPageBaseUrl}/item?id=${story.id}`,
    })),
    showStories: showStories.filter(isReadableStory).map((story) => ({
      ...story,
      source: 'Show HN',
      url: `${hnPageBaseUrl}/item?id=${story.id}`,
    })),
  }
}

if (import.meta.main) {
  try {
    const { askStories, showStories } = await fetchHnStories()
    for (const story of [...askStories, ...showStories]) {
      console.log(`${story.source}: ${story.title}\n${story.url}\n`)
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error)
    console.error('Could not fetch HN stories:', message)
    process.exitCode = 1
  }
}
