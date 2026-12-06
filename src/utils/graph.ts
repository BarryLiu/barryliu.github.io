import { getAllPosts, getDescription, getReadingTime, postUrl } from './posts';
import {
  buildKnowledgeGraph,
  extractLocalSummary,
  type GraphPostInput,
  type KnowledgeGraphData,
  type LocalGraphSummary,
} from './graphCore';

export * from './graphCore';

let cachedBuildGraph: Promise<KnowledgeGraphData> | null = null;

async function computeKnowledgeGraph(): Promise<KnowledgeGraphData> {
  const posts = await getAllPosts();
  const inputs: GraphPostInput[] = posts.map((post) => ({
    slug: post.data.postSlug,
    title: post.data.title,
    url: postUrl(post),
    date: post.data.date.toISOString().slice(0, 10),
    description: getDescription(post),
    readingTime: getReadingTime(post),
    categories: post.data.categories,
    tags: post.data.tags,
    keywords: post.data.keywords,
    body: post.body ?? '',
  }));

  return buildKnowledgeGraph(inputs);
}

export function getKnowledgeGraph(): Promise<KnowledgeGraphData> {
  if (import.meta.env.PROD) {
    if (!cachedBuildGraph) {
      cachedBuildGraph = computeKnowledgeGraph();
    }
    return cachedBuildGraph;
  }
  return computeKnowledgeGraph();
}

export async function getLocalGraphForPost(postSlug: string): Promise<LocalGraphSummary> {
  const graph = await getKnowledgeGraph();
  return extractLocalSummary(graph, postSlug);
}
