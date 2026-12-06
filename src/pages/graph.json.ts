import { getKnowledgeGraph } from '../utils/graph';

export const prerender = true;

export async function GET() {
  const graph = await getKnowledgeGraph();

  return new Response(JSON.stringify(graph), {
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': 'public, max-age=300',
    },
  });
}
