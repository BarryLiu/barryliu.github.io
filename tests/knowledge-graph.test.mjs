import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { describe, it } from 'node:test';
import {
  buildKnowledgeGraph,
  extractInternalPostLinks,
  extractLocalSummary,
  normalizeTagName,
} from '../src/utils/graphCore.ts';

function read(path) {
  const url = new URL(`../${path}`, import.meta.url);
  assert.ok(existsSync(url), `${path} should exist`);
  return readFileSync(url, 'utf8');
}

describe('knowledge graph core builder', () => {
  it('extracts valid internal /posts/ links while ignoring code blocks and self links', () => {
    const valid = new Set(['ailearn/intro', 'ailearn/rag', 'tool/docker']);
    const md = [
      'Read [RAG Guide](/posts/ailearn/rag/) and [Docker](/posts/tool/docker#setup).',
      'Self [Loop](/posts/ailearn/intro/) and broken [Missing](/posts/not-exists/).',
      '```md',
      '[Ignored](/posts/tool/docker/)',
      '```',
      '<a href="/posts/ailearn/rag/">Duplicate HTML link</a>',
    ].join('\n');

    const links = extractInternalPostLinks(md, valid, 'ailearn/intro');
    assert.deepEqual(links.sort(), ['ailearn/rag', 'tool/docker']);
  });

  it('normalizes tag casing and aliases consistently', () => {
    assert.equal(normalizeTagName('python'), 'Python');
    assert.equal(normalizeTagName('PYTHON'), 'Python');
    assert.equal(normalizeTagName('#rag'), 'RAG');
    assert.equal(normalizeTagName('js'), 'JavaScript');
  });

  it('builds post, topic, and high-frequency tag nodes with zero isolated posts via TF-IDF fallback', () => {
    const posts = [
      {
        slug: 'ailearn/01-rag/01-basics',
        title: 'RAG 检索增强生成基础',
        url: '/posts/ailearn/01-rag/01-basics/',
        date: '2026-01-10',
        description: '介绍向量数据库、切片与语义检索基础。',
        readingTime: 5,
        categories: ['ailearn'],
        tags: ['AI', 'RAG', 'python'],
        body: '参考进阶篇 [RAG 优化](/posts/ailearn/01-rag/02-advanced/)，结合向量数据库与嵌入检索。',
      },
      {
        slug: 'ailearn/01-rag/02-advanced',
        title: 'RAG 检索重排与评测优化',
        url: '/posts/ailearn/01-rag/02-advanced/',
        date: '2026-01-12',
        description: '混合检索、重排模型与召回评测。',
        readingTime: 6,
        categories: ['ailearn'],
        tags: ['AI', 'rag', 'Python'],
        body: '围绕重排、向量检索、召回率与上下文压缩展开。',
      },
      {
        slug: 'ailearn/01-rag/03-eval',
        title: 'RAG 评测指标与离线基准',
        url: '/posts/ailearn/01-rag/03-eval/',
        date: '2026-01-15',
        description: '自动化评测 RAG 回答忠实度。',
        readingTime: 4,
        categories: ['ailearn'],
        tags: ['RAG'],
        body: '评估召回率、精确率与大模型幻觉检测。',
      },
      {
        slug: 'skill/orphan-vector-note',
        title: '向量检索性能调优随记',
        url: '/posts/skill/orphan-vector-note/',
        date: '2026-02-01',
        description: '没有标签也没有互链，但正文讨论向量数据库与召回。',
        readingTime: 3,
        categories: ['skill'],
        tags: [],
        body: '本文记录向量数据库索引构建、混合检索召回率与嵌入向量查询延迟调优经验。',
      },
      {
        slug: 'tool/docker-nginx',
        title: 'Docker 与 Nginx 反向代理配置',
        url: '/posts/tool/docker-nginx/',
        date: '2026-02-05',
        description: '容器部署与反向代理实践。',
        readingTime: 4,
        categories: ['tool'],
        tags: ['Docker'],
        body: '使用 docker compose 编排 nginx 容器，配置证书与反向代理转发。',
      },
      {
        slug: 'work/container-deploy',
        title: '生产容器编排与反向代理排障',
        url: '/posts/work/container-deploy/',
        date: '2026-02-06',
        description: '线上 Nginx 与 Docker 排障笔记。',
        readingTime: 5,
        categories: ['work'],
        tags: ['docker'],
        body: '排查 docker 容器网络与 nginx 反向代理超时、证书更新问题。',
      },
    ];

    const graph = buildKnowledgeGraph(posts);

    assert.equal(graph.meta.postCount, posts.length);
    assert.equal(graph.meta.isolatedPostCount, 0);
    assert.ok(graph.meta.topicCount >= 3);
    assert.ok(graph.nodes.some((n) => n.kind === 'tag' && n.label === '#RAG'));
    assert.ok(graph.nodes.some((n) => n.kind === 'tag' && n.label === '#Python'));
    assert.ok(!graph.nodes.some((n) => n.kind === 'post' && n.postDegree === 0));

    // Explicit link present
    assert.ok(
      graph.edges.some(
        (e) =>
          e.kind === 'link' &&
          e.source === 'post:ailearn/01-rag/01-basics' &&
          e.target === 'post:ailearn/01-rag/02-advanced' &&
          e.directed === true,
      ),
    );

    // Series link between adjacent folder posts (02-advanced -> 03-eval)
    assert.ok(
      graph.edges.some(
        (e) =>
          e.kind === 'series' &&
          ((e.source === 'post:ailearn/01-rag/02-advanced' && e.target === 'post:ailearn/01-rag/03-eval') ||
            (e.source === 'post:ailearn/01-rag/03-eval' && e.target === 'post:ailearn/01-rag/02-advanced')),
      ),
    );

    // Orphan post rescued by TF-IDF semantic edge
    const orphanSemantic = graph.edges.filter(
      (e) =>
        e.kind === 'semantic' &&
        (e.source === 'post:skill/orphan-vector-note' || e.target === 'post:skill/orphan-vector-note'),
    );
    assert.ok(orphanSemantic.length >= 1, 'orphan post should receive at least one TF-IDF semantic edge');

    // Local summary extraction includes backlinks and related posts
    const local = extractLocalSummary(graph, 'ailearn/01-rag/02-advanced');
    assert.equal(local.backlinks.length, 1);
    assert.equal(local.backlinks[0].slug, 'ailearn/01-rag/01-basics');
    assert.ok(local.related.length >= 1);
  });

  it('exposes static graph.json, knowledge switcher, fullscreen graph page, and article local graph', () => {
    const endpoint = read('src/pages/graph.json.ts');
    const graphUtil = read('src/utils/graph.ts');
    const knowledge = read('src/pages/knowledge.astro');
    const graphPage = read('src/pages/graph.astro');
    const postLayout = read('src/layouts/PostLayout.astro');
    const siteData = read('src/data/site.ts');

    assert.match(endpoint, /export const prerender = true/);
    assert.match(endpoint, /getKnowledgeGraph/);
    assert.match(graphUtil, /getAllPosts/);
    assert.doesNotMatch(graphUtil, /private-knowlege|content\/drafts/);
    assert.match(knowledge, /data-knowledge-tab="graph"/);
    assert.match(knowledge, /data-knowledge-tab="list"/);
    assert.match(knowledge, /KnowledgeGraph client:visible mode="embedded"/);
    assert.match(graphPage, /KnowledgeGraph[\s\S]*mode="fullscreen"/);
    assert.match(postLayout, /data-local-graph/);
    assert.match(postLayout, /KnowledgeGraph client:visible mode="local"/);
    assert.match(postLayout, /getLocalGraphForPost/);
    assert.match(siteData, /href:\s*'\/graph\/'/);
  });
});
