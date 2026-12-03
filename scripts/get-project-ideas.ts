import { projectIdeas } from '../src/data/project-ideas'
import type { HnStory } from './fetch-hn-stories'

export async function getProjectIdeas(
  stories: { askStories: HnStory[]; showStories: HnStory[] },
) {
  void stories // Placeholder for filtering fetched stories into project ideas.
  return projectIdeas
}
