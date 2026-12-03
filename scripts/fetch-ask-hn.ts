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
  // askstories.json returns an array of zero or more story IDs.
  const ids = await fetchJson('askstories.json') as number[]

  const stories = await Promise.all(
    // fetch HN post (story) with each id
    ids.slice(0, batchSize).map((id) => fetchJson(`item/${id}.json`)),
  )

  for (const { id, title } of stories.filter(isReadableStory)) {
    // log each HN story title and its discussion page URL
    console.log(`${title}\n${hnPageBaseUrl}/item?id=${id}\n`)
  }
} catch (error) {
  const message = error instanceof Error ? error.message : String(error)
  console.error('Could not fetch Ask HN stories:', message)
  process.exitCode = 1
}
