const apiBaseUrl = 'https://hacker-news.firebaseio.com/v0'
const hnPageBaseUrl = 'https://news.ycombinator.com'
const batchSize = 5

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

type ReadableStory = {
  id: number
  title: string
}

function isReadableStory(value: unknown): value is ReadableStory {
  if (typeof value !== 'object' || value === null) return false

  return (
    'type' in value && value.type === 'story' &&
    'id' in value && isStoryId(value.id) &&
    'title' in value && typeof value.title === 'string' && value.title.trim() !== '' &&
    !('dead' in value && value.dead) &&
    !('deleted' in value && value.deleted)
  )
}

try {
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

  for (const { id, title } of askStories.filter(isReadableStory)) {
    console.log(`Ask HN: ${title}\n${hnPageBaseUrl}/item?id=${id}\n`)
  }

  for (const { id, title } of showStories.filter(isReadableStory)) {
    console.log(`Show HN: ${title}\n${hnPageBaseUrl}/item?id=${id}\n`)
  }
} catch (error) {
  const message = error instanceof Error ? error.message : String(error)
  console.error('Could not fetch HN stories:', message)
  process.exitCode = 1
}
