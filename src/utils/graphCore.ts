export type GraphNodeKind = 'post' | 'topic' | 'tag';

export type GraphEdgeKind = 'link' | 'series' | 'tag-related' | 'semantic' | 'topic' | 'tag';

export type ClusterId = 'ai' | 'engineering' | 'tool' | 'embedded' | 'work' | 'notes';

export type ClusterMeta = {
  id: ClusterId;
  label: string;
  labelEn: string;
  colorToken: string;
  fallbackColor: string;
  count: number;
};

export type GraphPostInput = {
  slug: string;
  title: string;
  url: string;
  date: string;
  description: string;
  readingTime: number;
  categories: string[];
  tags: string[];
  keywords?: string | string[];
  body?: string;
};

export type GraphNode = {
  id: string;
  kind: GraphNodeKind;
  label: string;
  labelEn?: string;
  url: string;
  cluster: ClusterId;
  degree: number;
  postDegree: number;
  slug?: string;
  date?: string;
  description?: string;
  readingTime?: number;
  categories?: string[];
  tags?: string[];
  count?: number;
};

export type GraphEdge = {
  source: string;
  target: string;
  kind: GraphEdgeKind;
  weight: number;
  directed?: boolean;
  similarity?: number;
  sharedTerms?: string[];
};

export type KnowledgeGraphData = {
  meta: {
    postCount: number;
    topicCount: number;
    tagCount: number;
    edgeCount: number;
    isolatedPostCount: number;
    edgeCountsByKind: Record<GraphEdgeKind, number>;
  };
  clusters: ClusterMeta[];
  nodes: GraphNode[];
  edges: GraphEdge[];
};

export type LocalGraphSummary = {
  focusId: string;
  outbound: { slug: string; title: string; url: string; cluster: ClusterId }[];
  backlinks: { slug: string; title: string; url: string; cluster: ClusterId }[];
  related: {
    slug: string;
    title: string;
    url: string;
    cluster: ClusterId;
    kind: GraphEdgeKind;
    similarity?: number;
    sharedTerms?: string[];
  }[];
  nodeIds: string[];
};

export const CLUSTER_DEFS: Record<ClusterId, Omit<ClusterMeta, 'count'>> = {
  ai: {
    id: 'ai',
    label: 'AI 工程与学习',
    labelEn: 'AI & ML',
    colorToken: '--color-cyan',
    fallbackColor: '#56ccf2',
  },
  engineering: {
    id: 'engineering',
    label: '工程与开发',
    labelEn: 'Engineering',
    colorToken: '--color-lime',
    fallbackColor: '#6ee7b7',
  },
  tool: {
    id: 'tool',
    label: '效率与工具',
    labelEn: 'Tools',
    colorToken: '--color-gold',
    fallbackColor: '#e8be72',
  },
  embedded: {
    id: 'embedded',
    label: '蓝牙与嵌入式',
    labelEn: 'Embedded',
    colorToken: '--color-magenta',
    fallbackColor: '#c48bb8',
  },
  work: {
    id: 'work',
    label: '工作与实战',
    labelEn: 'Work & Ops',
    colorToken: '--color-orange',
    fallbackColor: '#f2994a',
  },
  notes: {
    id: 'notes',
    label: '随笔与资源',
    labelEn: 'Notes',
    colorToken: '--color-violet',
    fallbackColor: '#9b8afb',
  },
};

const TAG_CANONICAL_MAP: Record<string, string> = {
  ai: 'AI',
  'ai学习': 'AI学习',
  rag: 'RAG',
  llm: 'LLM',
  nlp: 'NLP',
  cv: 'CV',
  mlops: 'MLOps',
  agent: 'Agent',
  transformer: 'Transformer',
  pytorch: 'PyTorch',
  tensorflow: 'TensorFlow',
  opencv: 'OpenCV',
  python: 'Python',
  javascript: 'JavaScript',
  js: 'JavaScript',
  typescript: 'TypeScript',
  ts: 'TypeScript',
  java: 'Java',
  'c++': 'C++',
  'c/c++': 'C/C++',
  mysql: 'MySQL',
  postgresql: 'PostgreSQL',
  redis: 'Redis',
  linux: 'Linux',
  docker: 'Docker',
  git: 'Git',
  github: 'GitHub',
  nginx: 'Nginx',
  maven: 'Maven',
  openssl: 'OpenSSL',
  cloudflare: 'Cloudflare',
  astro: 'Astro',
  react: 'React',
  css: 'CSS',
  html: 'HTML',
  ab156x: 'AB156X',
  '1562': '1562',
};

const EN_STOPWORDS = new Set([
  'the', 'and', 'for', 'with', 'this', 'that', 'from', 'are', 'was', 'were', 'have', 'has',
  'had', 'not', 'but', 'you', 'your', 'can', 'will', 'all', 'one', 'two', 'use', 'using',
  'used', 'into', 'out', 'about', 'more', 'also', 'when', 'where', 'what', 'which', 'how',
  'why', 'then', 'than', 'only', 'just', 'like', 'some', 'such', 'other', 'each', 'many',
  'most', 'very', 'make', 'made', 'does', 'did', 'been', 'being', 'there', 'their', 'them',
  'they', 'here', 'over', 'under', 'between', 'after', 'before', 'should', 'would', 'could',
  'http', 'https', 'www', 'com', 'org', 'net', 'html', 'true', 'false', 'null', 'undefined',
  'const', 'let', 'var', 'return', 'import', 'export', 'default', 'function', 'class', 'new',
  'public', 'private', 'static', 'void', 'string', 'number', 'boolean', 'posts', 'post',
  'assets', 'images', 'png', 'jpg', 'jpeg', 'svg', 'gif', 'webp',
]);

const ZH_STOPCHARS = new Set(
  '的一是在不了有和人这中大为上个国我以要他时来用们生到作地于出就分对成会可主发年动同工也能下过子说产种面而方后多定行学法所民得经十三之进着等部度家电力里如水化高自二理起小物现实加量都两体制机当使点从业本去把性好应开它合还因由其些然前外天政四日那社义事平形相全表间样与关各重新线内数正心反你明看原又么利比或但质气第向道命此变条只没结解问意建月公无系军很情者最立代想已通并提直题党程展五果料象员革位入常文总次品式活设及管特件长求老头基资边流路级少图山统接知较将组见计别她手角期根论运农指几九区强放决西被干做必战先回则任取据处队南给色光门即保治北造百规热领七海口东导器压志世金增争济阶油思术极交受联什认六共权收证改清己美再采转更单风切打白教速花带安场身车例真务具万每目至达走积示议声报斗完类八离华名确才科张信马节话米整空元况今集温传土许步群广石记需段研界拉林律叫且究观越织装影算低持音众书布复容儿须际商非验连断深难近矿千周委素技备半办青省列习响约支般史感劳便团往酸历市克何除消构府称太准精值号率族维划选标写存候毛亲快效斯院查江型眼王按格养易置派层片始却专状育厂京识适属圆包火住调满县局照参红细引听该铁价严'.split(''),
);

const ZH_STOPBIGRAMS = new Set([
  '可以', '通过', '进行', '使用', '一个', '我们', '如何', '什么', '如果', '需要', '实现',
  '方式', '问题', '方法', '内容', '数据', '代码', '示例', '如下', '介绍', '总结', '概念',
  '原理', '基础', '实战', '教程', '指南', '笔记', '相关', '常见', '主要', '包括', '支持',
  '提供', '处理', '操作', '不同', '同时', '因为', '所以', '但是', '然后', '或者', '以及',
  '例如', '比如', '一般', '通常', '直接', '简单', '非常', '比较', '具体', '以下', '以上',
  '本文', '文章', '章节', '目录', '参考', '查看', '点击', '配置', '环境', '安装', '运行',
]);

export function graphTaxonomySlug(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/\+/g, ' plus ')
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9\u4e00-\u9fa5]+/gi, '-')
    .replace(/^-+|-+$/g, '') || 'untitled';
}

export function normalizeTagName(raw: string): string {
  const cleaned = raw.normalize('NFKC').trim().replace(/^#+/, '');
  if (!cleaned) return '';
  const lower = cleaned.toLowerCase();
  if (TAG_CANONICAL_MAP[lower]) return TAG_CANONICAL_MAP[lower];
  return cleaned;
}

export function classifyCluster(post: Pick<GraphPostInput, 'slug' | 'categories' | 'tags'>): ClusterId {
  const topDir = post.slug.includes('/') ? post.slug.split('/')[0].toLowerCase() : '';
  const cats = post.categories.map((c) => c.trim().toLowerCase());
  const tags = post.tags.map((t) => t.trim().toLowerCase());

  if (topDir === 'ailearn' || cats.includes('ailearn') || cats.includes('ai学习') || cats.includes('ai')) {
    return 'ai';
  }
  if (topDir === 'bluetooth' || cats.includes('bluetooth') || cats.includes('嵌入式') || tags.includes('蓝牙耳机') || tags.includes('ab156x')) {
    return 'embedded';
  }
  if (topDir === 'work' || cats.includes('work') || cats.includes('工作')) {
    return 'work';
  }
  if (
    topDir === 'tool' ||
    cats.includes('tool') ||
    cats.includes('tools') ||
    cats.includes('工具') ||
    cats.includes('sublime') ||
    cats.includes('github')
  ) {
    return 'tool';
  }
  if (
    topDir === 'skill' ||
    cats.includes('skill') ||
    cats.includes('技术') ||
    cats.includes('c/c++') ||
    cats.includes('java') ||
    cats.includes('javascript') ||
    cats.includes('docker')
  ) {
    return 'engineering';
  }
  if (topDir === 'barry' || topDir === 'resource' || cats.includes('barry') || cats.includes('资源') || cats.includes('notes') || cats.includes('jekyll')) {
    return 'notes';
  }
  if (tags.includes('ai') || tags.includes('rag') || tags.includes('agent') || tags.includes('深度学习')) {
    return 'ai';
  }
  return 'notes';
}

function stripCodeAndNoise(markdown: string): string {
  return markdown
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/~~~[\s\S]*?~~~/g, ' ')
    .replace(/`[^`\n]+`/g, ' ')
    .replace(/!\[[^\]]*\]\([^)]+\)/g, ' ')
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ');
}

export function extractInternalPostLinks(markdown: string, validSlugs: Set<string>, selfSlug: string): string[] {
  const cleaned = stripCodeAndNoise(markdown);
  const found = new Set<string>();
  const patterns = [
    /\[[^\]]*\]\(\s*\/posts\/([^)#?\s]+)\s*(?:[#?][^)]*)?\)/g,
    /href=["']\/posts\/([^"'#?\s]+)(?:[#?][^"']*)?["']/gi,
  ];

  for (const regex of patterns) {
    let match: RegExpExecArray | null;
    while ((match = regex.exec(cleaned)) !== null) {
      let target = match[1].trim();
      try {
        target = decodeURIComponent(target);
      } catch {
        // Keep raw target if URI decoding fails.
      }
      target = target.replace(/^\/+|\/+$/g, '').replace(/\.html$/i, '');
      if (target && target !== selfSlug && validSlugs.has(target)) {
        found.add(target);
      }
    }
  }

  return [...found];
}

function parseKeywords(keywords?: string | string[]): string[] {
  if (!keywords) return [];
  const rawList = Array.isArray(keywords) ? keywords : keywords.split(/[,，、/|;；]+/);
  return rawList.map(normalizeTagName).filter(Boolean);
}

export function tokenizeForTfIdf(text: string): string[] {
  const normalized = text
    .normalize('NFKC')
    .replace(/https?:\/\/\S+/g, ' ')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/<[^>]+>/g, ' ');

  const tokens: string[] = [];

  // ASCII / technical word tokens
  const asciiMatches = normalized.toLowerCase().match(/[a-z][a-z0-9+#._-]{1,24}|[0-9]{3,6}[a-z]+/g) ?? [];
  for (const raw of asciiMatches) {
    const token = raw.replace(/^[._-]+|[._-]+$/g, '');
    if (token.length < 2 || token.length > 24) continue;
    if (/^\d+$/.test(token)) continue;
    if (EN_STOPWORDS.has(token)) continue;
    tokens.push(token);
  }

  // Chinese CJK bigram tokens
  const cjkRuns = normalized.match(/[\u4e00-\u9fa5]{2,}/g) ?? [];
  for (const run of cjkRuns) {
    if (run.length === 2) {
      if (!ZH_STOPBIGRAMS.has(run)) tokens.push(run);
      continue;
    }
    const maxLen = Math.min(run.length, 40);
    for (let i = 0; i < maxLen - 1; i++) {
      const bigram = run.slice(i, i + 2);
      if (ZH_STOPBIGRAMS.has(bigram)) continue;
      if (ZH_STOPCHARS.has(bigram[0]) && ZH_STOPCHARS.has(bigram[1])) continue;
      tokens.push(bigram);
    }
  }

  return tokens;
}

function formatSharedTerms(contributions: [string, number][], limit = 3): string[] {
  const top = contributions.slice(0, 12);
  const cjk = top.filter(([term]) => /^[\u4e00-\u9fa5]{2}$/.test(term));
  const mergedCjk: { phrase: string; score: number }[] = [];
  const used = new Set<number>();

  for (let i = 0; i < cjk.length; i++) {
    if (used.has(i)) continue;
    let phrase = cjk[i][0];
    let score = cjk[i][1];
    used.add(i);
    let extended = true;
    while (extended && phrase.length < 6) {
      extended = false;
      for (let j = 0; j < cjk.length; j++) {
        if (used.has(j)) continue;
        const [bg, s] = cjk[j];
        if (phrase.endsWith(bg[0])) {
          phrase += bg[1];
          score += s;
          used.add(j);
          extended = true;
          break;
        }
        if (bg.endsWith(phrase[0])) {
          phrase = bg[0] + phrase;
          score += s;
          used.add(j);
          extended = true;
          break;
        }
      }
    }
    mergedCjk.push({ phrase, score });
  }

  const ascii = top
    .filter(([term]) => !/^[\u4e00-\u9fa5]{2}$/.test(term))
    .map(([phrase, score]) => ({ phrase, score: score * 1.15 }));

  return [...ascii, ...mergedCjk]
    .sort((a, b) => b.score - a.score)
    .map((item) => item.phrase)
    .filter((phrase, idx, arr) => !arr.some((other, oIdx) => oIdx !== idx && other.includes(phrase) && other.length > phrase.length))
    .slice(0, limit);
}

function buildWeightedTermFreq(post: GraphPostInput, normalizedTags: string[]): Map<string, number> {
  const tf = new Map<string, number>();
  const addTokens = (text: string, weight: number) => {
    for (const token of tokenizeForTfIdf(text)) {
      tf.set(token, (tf.get(token) ?? 0) + weight);
    }
  };

  addTokens(post.title, 3.2);
  addTokens(post.description, 2.0);
  if (normalizedTags.length) addTokens(normalizedTags.join(' '), 2.4);
  const kws = parseKeywords(post.keywords);
  if (kws.length) addTokens(kws.join(' '), 2.2);

  if (post.body) {
    const bodyExcerpt = stripCodeAndNoise(post.body).slice(0, 4200);
    addTokens(bodyExcerpt, 1.0);
  }

  return tf;
}

export function buildKnowledgeGraph(posts: GraphPostInput[]): KnowledgeGraphData {
  const validSlugs = new Set(posts.map((p) => p.slug));
  const postBySlug = new Map(posts.map((p) => [p.slug, p]));
  const postNodeId = (slug: string) => `post:${slug}`;
  const topicNodeId = (cluster: ClusterId) => `topic:${cluster}`;
  const tagNodeId = (tagSlug: string) => `tag:${tagSlug}`;

  // 1. Canonicalize tags case-insensitively and pick best display casing.
  const tagCaseCounts = new Map<string, Map<string, number>>();
  const postNormalizedTags = new Map<string, string[]>();
  const postCluster = new Map<string, ClusterId>();

  for (const post of posts) {
    const seen = new Set<string>();
    const tags: string[] = [];
    for (const raw of post.tags) {
      const norm = normalizeTagName(raw);
      if (!norm) continue;
      const slug = graphTaxonomySlug(norm);
      if (seen.has(slug)) continue;
      seen.add(slug);
      tags.push(norm);

      let variants = tagCaseCounts.get(slug);
      if (!variants) {
        variants = new Map();
        tagCaseCounts.set(slug, variants);
      }
      variants.set(norm, (variants.get(norm) ?? 0) + 1);
    }
    postNormalizedTags.set(post.slug, tags);
    postCluster.set(post.slug, classifyCluster(post));
  }

  const canonicalTagBySlug = new Map<string, { label: string; count: number; clusters: Map<ClusterId, number> }>();
  for (const post of posts) {
    const cluster = postCluster.get(post.slug) ?? 'notes';
    for (const tag of postNormalizedTags.get(post.slug) ?? []) {
      const slug = graphTaxonomySlug(tag);
      const variants = tagCaseCounts.get(slug);
      let bestLabel = tag;
      if (variants) {
        let bestCount = -1;
        for (const [label, count] of variants.entries()) {
          if (count > bestCount || (count === bestCount && label < bestLabel)) {
            bestCount = count;
            bestLabel = label;
          }
        }
      }
      const entry = canonicalTagBySlug.get(slug) ?? { label: bestLabel, count: 0, clusters: new Map() };
      entry.label = bestLabel;
      entry.count += 1;
      entry.clusters.set(cluster, (entry.clusters.get(cluster) ?? 0) + 1);
      canonicalTagBySlug.set(slug, entry);
    }
  }

  // Replace per-post tags with canonical display casing.
  for (const post of posts) {
    const tags = (postNormalizedTags.get(post.slug) ?? []).map((t) => {
      const slug = graphTaxonomySlug(t);
      return canonicalTagBySlug.get(slug)?.label ?? t;
    });
    postNormalizedTags.set(post.slug, tags);
  }

  // Edge collection helpers
  const edges: GraphEdge[] = [];
  const postPairKey = (a: string, b: string) => (a < b ? `${a}||${b}` : `${b}||${a}`);
  const existingPostPairs = new Set<string>();
  const postDegreeMap = new Map<string, number>();

  const bumpPostDegree = (slug: string) => {
    postDegreeMap.set(slug, (postDegreeMap.get(slug) ?? 0) + 1);
  };

  // 2. Explicit internal Markdown links (/posts/...)
  const directedLinkKeys = new Set<string>();
  for (const post of posts) {
    if (!post.body) continue;
    const targets = extractInternalPostLinks(post.body, validSlugs, post.slug);
    for (const targetSlug of targets) {
      const dKey = `${post.slug}=>${targetSlug}`;
      if (directedLinkKeys.has(dKey)) continue;
      directedLinkKeys.add(dKey);
      edges.push({
        source: postNodeId(post.slug),
        target: postNodeId(targetSlug),
        kind: 'link',
        weight: 3.0,
        directed: true,
      });
      existingPostPairs.add(postPairKey(post.slug, targetSlug));
      bumpPostDegree(post.slug);
      bumpPostDegree(targetSlug);
    }
  }

  // 3. Same sub-directory / series sequential edges (for nested folders like ailearn/01-numpy-pandas/...)
  const seriesGroups = new Map<string, GraphPostInput[]>();
  for (const post of posts) {
    const parts = post.slug.split('/');
    if (parts.length >= 3) {
      const folder = parts.slice(0, -1).join('/');
      const list = seriesGroups.get(folder) ?? [];
      list.push(post);
      seriesGroups.set(folder, list);
    }
  }

  for (const group of seriesGroups.values()) {
    if (group.length < 2) continue;
    group.sort((a, b) => a.slug.localeCompare(b.slug, 'en', { numeric: true }));
    for (let i = 0; i < group.length - 1; i++) {
      const a = group[i];
      const b = group[i + 1];
      const pKey = postPairKey(a.slug, b.slug);
      if (existingPostPairs.has(pKey)) continue;
      existingPostPairs.add(pKey);
      edges.push({
        source: postNodeId(a.slug),
        target: postNodeId(b.slug),
        kind: 'series',
        weight: 2.2,
      });
      bumpPostDegree(a.slug);
      bumpPostDegree(b.slug);
    }
  }

  // 4. IDF-weighted tag + keyword co-occurrence edges
  const termDf = new Map<string, number>();
  const postTerms = new Map<string, { slug: string; label: string }[]>();
  for (const post of posts) {
    const map = new Map<string, string>();
    for (const t of postNormalizedTags.get(post.slug) ?? []) {
      map.set(graphTaxonomySlug(t), t);
    }
    for (const kw of parseKeywords(post.keywords)) {
      const s = graphTaxonomySlug(kw);
      if (!map.has(s)) map.set(s, kw);
    }
    const entries = [...map.entries()].map(([slug, label]) => ({ slug, label }));
    postTerms.set(post.slug, entries);
    for (const { slug } of entries) {
      termDf.set(slug, (termDf.get(slug) ?? 0) + 1);
    }
  }

  const maxCooccurDf = Math.max(24, Math.floor(posts.length * 0.22));
  const termIdf = new Map<string, number>();
  for (const [slug, df] of termDf.entries()) {
    if (df < 2 || df > maxCooccurDf) continue;
    termIdf.set(slug, Math.log((posts.length + 1) / (df + 1)) + 0.5);
  }

  const tagCandidateEdges: { a: string; b: string; score: number; shared: string[] }[] = [];
  for (let i = 0; i < posts.length; i++) {
    const a = posts[i];
    const termsA = postTerms.get(a.slug) ?? [];
    const mapA = new Map<string, { idf: number; label: string }>();
    let normA = 0;
    for (const t of termsA) {
      const idf = termIdf.get(t.slug);
      if (!idf) continue;
      mapA.set(t.slug, { idf, label: t.label });
      normA += idf * idf;
    }
    if (normA === 0) continue;

    for (let j = i + 1; j < posts.length; j++) {
      const b = posts[j];
      if (existingPostPairs.has(postPairKey(a.slug, b.slug))) continue;
      const termsB = postTerms.get(b.slug) ?? [];
      let dot = 0;
      let normB = 0;
      const shared: { label: string; idf: number }[] = [];
      for (const t of termsB) {
        const idf = termIdf.get(t.slug);
        if (!idf) continue;
        normB += idf * idf;
        const hit = mapA.get(t.slug);
        if (hit) {
          dot += idf * hit.idf;
          shared.push({ label: hit.label, idf });
        }
      }
      if (dot === 0 || normB === 0) continue;
      const score = dot / Math.sqrt(normA * normB);
      if (score >= 0.34) {
        shared.sort((x, y) => y.idf - x.idf);
        tagCandidateEdges.push({
          a: a.slug,
          b: b.slug,
          score,
          shared: shared.slice(0, 3).map((s) => s.label),
        });
      }
    }
  }

  tagCandidateEdges.sort((x, y) => y.score - x.score);
  const tagEdgeCountPerPost = new Map<string, number>();
  const MAX_TAG_RELATED_PER_POST = 3;

  for (const cand of tagCandidateEdges) {
    const pKey = postPairKey(cand.a, cand.b);
    if (existingPostPairs.has(pKey)) continue;
    if ((tagEdgeCountPerPost.get(cand.a) ?? 0) >= MAX_TAG_RELATED_PER_POST) continue;
    if ((tagEdgeCountPerPost.get(cand.b) ?? 0) >= MAX_TAG_RELATED_PER_POST) continue;

    existingPostPairs.add(pKey);
    tagEdgeCountPerPost.set(cand.a, (tagEdgeCountPerPost.get(cand.a) ?? 0) + 1);
    tagEdgeCountPerPost.set(cand.b, (tagEdgeCountPerPost.get(cand.b) ?? 0) + 1);
    edges.push({
      source: postNodeId(cand.a),
      target: postNodeId(cand.b),
      kind: 'tag-related',
      weight: Number((1.0 + cand.score * 0.9).toFixed(2)),
      similarity: Number(cand.score.toFixed(2)),
      sharedTerms: cand.shared,
    });
    bumpPostDegree(cand.a);
    bumpPostDegree(cand.b);
  }

  // 5. Lightweight bilingual TF-IDF cosine similarity (eliminates isolated posts + adds high-confidence semantic bridges)
  const docTfs = new Map<string, Map<string, number>>();
  const docFreq = new Map<string, number>();

  for (const post of posts) {
    const tf = buildWeightedTermFreq(post, postNormalizedTags.get(post.slug) ?? []);
    docTfs.set(post.slug, tf);
    for (const term of tf.keys()) {
      docFreq.set(term, (docFreq.get(term) ?? 0) + 1);
    }
  }

  const maxDocFreq = Math.max(3, Math.floor(posts.length * 0.45));
  const tfidfIdf = new Map<string, number>();
  for (const [term, df] of docFreq.entries()) {
    if (df < 2 || df > maxDocFreq) continue;
    tfidfIdf.set(term, Math.log((posts.length + 1) / (df + 1)) + 1.0);
  }

  // Sparse normalized TF-IDF vectors (top 90 highest-weight terms per doc for speed & clarity)
  const vectors = new Map<string, Map<string, number>>();
  for (const post of posts) {
    const tf = docTfs.get(post.slug);
    if (!tf) continue;
    const weighted: [string, number][] = [];
    for (const [term, rawFreq] of tf.entries()) {
      const idf = tfidfIdf.get(term);
      if (!idf) continue;
      weighted.push([term, (1 + Math.log(rawFreq)) * idf]);
    }
    weighted.sort((a, b) => b[1] - a[1]);
    const topTerms = weighted.slice(0, 90);
    let normSq = 0;
    for (const [, val] of topTerms) normSq += val * val;
    const norm = Math.sqrt(normSq);
    const vec = new Map<string, number>();
    if (norm > 0) {
      for (const [term, val] of topTerms) vec.set(term, val / norm);
    }
    vectors.set(post.slug, vec);
  }

  // Compute pairwise similarity & keep top neighbors per post
  type SimCandidate = { target: string; score: number; sharedTerms: string[] };
  const topSimsByPost = new Map<string, SimCandidate[]>();
  const highSimPairs: { a: string; b: string; score: number; sharedTerms: string[] }[] = [];

  for (let i = 0; i < posts.length; i++) {
    const aSlug = posts[i].slug;
    const vecA = vectors.get(aSlug);
    if (!vecA || vecA.size === 0) continue;

    for (let j = i + 1; j < posts.length; j++) {
      const bSlug = posts[j].slug;
      const vecB = vectors.get(bSlug);
      if (!vecB || vecB.size === 0) continue;

      const [smaller, larger] = vecA.size <= vecB.size ? [vecA, vecB] : [vecB, vecA];
      let dot = 0;
      const contributions: [string, number][] = [];
      for (const [term, weightSmall] of smaller.entries()) {
        const weightLarge = larger.get(term);
        if (weightLarge !== undefined) {
          const prod = weightSmall * weightLarge;
          dot += prod;
          contributions.push([term, prod]);
        }
      }

      if (dot < 0.025) continue;
      contributions.sort((x, y) => y[1] - x[1]);
      const sharedTerms = formatSharedTerms(contributions, 3);

      const listA = topSimsByPost.get(aSlug) ?? [];
      listA.push({ target: bSlug, score: dot, sharedTerms });
      topSimsByPost.set(aSlug, listA);

      const listB = topSimsByPost.get(bSlug) ?? [];
      listB.push({ target: aSlug, score: dot, sharedTerms });
      topSimsByPost.set(bSlug, listB);

      if (dot >= 0.24) {
        highSimPairs.push({ a: aSlug, b: bSlug, score: dot, sharedTerms });
      }
    }
  }

  // 5a. First rescue low-degree / isolated posts so every post connects to at least 2 neighbors when possible
  const semanticCountPerPost = new Map<string, number>();
  for (const post of posts) {
    const currentDeg = postDegreeMap.get(post.slug) ?? 0;
    if (currentDeg >= 2) continue;
    const needed = 2 - currentDeg;
    const candidates = (topSimsByPost.get(post.slug) ?? []).sort((x, y) => y.score - x.score);
    let added = 0;

    for (const cand of candidates) {
      if (added >= needed) break;
      const pKey = postPairKey(post.slug, cand.target);
      if (existingPostPairs.has(pKey)) continue;
      existingPostPairs.add(pKey);
      edges.push({
        source: postNodeId(post.slug),
        target: postNodeId(cand.target),
        kind: 'semantic',
        weight: Number((0.75 + Math.min(1, cand.score) * 0.9).toFixed(2)),
        similarity: Number(cand.score.toFixed(2)),
        sharedTerms: cand.sharedTerms,
      });
      bumpPostDegree(post.slug);
      bumpPostDegree(cand.target);
      semanticCountPerPost.set(post.slug, (semanticCountPerPost.get(post.slug) ?? 0) + 1);
      semanticCountPerPost.set(cand.target, (semanticCountPerPost.get(cand.target) ?? 0) + 1);
      added++;
    }

    // Ultimate fallback if a short post had 0 overlapping TF-IDF tokens: link to nearest post in same cluster by date
    if ((postDegreeMap.get(post.slug) ?? 0) === 0 && posts.length > 1) {
      const cluster = postCluster.get(post.slug);
      const fallback = posts
        .filter((other) => other.slug !== post.slug)
        .sort((x, y) => {
          const sameX = postCluster.get(x.slug) === cluster ? 0 : 1;
          const sameY = postCluster.get(y.slug) === cluster ? 0 : 1;
          if (sameX !== sameY) return sameX - sameY;
          return Math.abs(Date.parse(x.date) - Date.parse(post.date)) - Math.abs(Date.parse(y.date) - Date.parse(post.date));
        })[0];
      if (fallback) {
        const pKey = postPairKey(post.slug, fallback.slug);
        if (!existingPostPairs.has(pKey)) {
          existingPostPairs.add(pKey);
          edges.push({
            source: postNodeId(post.slug),
            target: postNodeId(fallback.slug),
            kind: 'semantic',
            weight: 0.7,
            similarity: 0.05,
            sharedTerms: [CLUSTER_DEFS[cluster ?? 'notes'].label],
          });
          bumpPostDegree(post.slug);
          bumpPostDegree(fallback.slug);
        }
      }
    }
  }

  // 5b. Add genuinely high-confidence semantic bridges for remaining posts (capped at 2 per post)
  highSimPairs.sort((x, y) => y.score - x.score);
  for (const pair of highSimPairs) {
    const pKey = postPairKey(pair.a, pair.b);
    if (existingPostPairs.has(pKey)) continue;
    if ((semanticCountPerPost.get(pair.a) ?? 0) >= 2) continue;
    if ((semanticCountPerPost.get(pair.b) ?? 0) >= 2) continue;
    existingPostPairs.add(pKey);
    semanticCountPerPost.set(pair.a, (semanticCountPerPost.get(pair.a) ?? 0) + 1);
    semanticCountPerPost.set(pair.b, (semanticCountPerPost.get(pair.b) ?? 0) + 1);
    edges.push({
      source: postNodeId(pair.a),
      target: postNodeId(pair.b),
      kind: 'semantic',
      weight: Number((0.85 + Math.min(1, pair.score) * 0.85).toFixed(2)),
      similarity: Number(pair.score.toFixed(2)),
      sharedTerms: pair.sharedTerms,
    });
    bumpPostDegree(pair.a);
    bumpPostDegree(pair.b);
  }

  // 6. Build topic nodes + high-frequency tag nodes + taxonomy edges
  const clusterCounts = new Map<ClusterId, number>();
  for (const post of posts) {
    const cluster = postCluster.get(post.slug) ?? 'notes';
    clusterCounts.set(cluster, (clusterCounts.get(cluster) ?? 0) + 1);
  }

  const clusters: ClusterMeta[] = (Object.keys(CLUSTER_DEFS) as ClusterId[])
    .filter((id) => (clusterCounts.get(id) ?? 0) > 0)
    .map((id) => ({
      ...CLUSTER_DEFS[id],
      count: clusterCounts.get(id) ?? 0,
    }))
    .sort((a, b) => b.count - a.count);

  // High-frequency tag selection: filter out single-use tags and super-hub umbrella tags (> 28% of corpus)
  const minTagFreq = posts.length >= 30 ? 3 : 2;
  const maxTagFreq = posts.length >= 30 ? Math.max(30, Math.floor(posts.length * 0.25)) : posts.length;
  const selectedTags = [...canonicalTagBySlug.entries()]
    .filter(([, info]) => info.count >= minTagFreq && info.count <= maxTagFreq)
    .sort((a, b) => b[1].count - a[1].count || a[1].label.localeCompare(b[1].label, 'zh-CN'))
    .slice(0, 36);
  const selectedTagSlugSet = new Set(selectedTags.map(([slug]) => slug));

  for (const post of posts) {
    const cluster = postCluster.get(post.slug) ?? 'notes';
    edges.push({
      source: postNodeId(post.slug),
      target: topicNodeId(cluster),
      kind: 'topic',
      weight: 0.75,
    });
    for (const tag of postNormalizedTags.get(post.slug) ?? []) {
      const tSlug = graphTaxonomySlug(tag);
      if (!selectedTagSlugSet.has(tSlug)) continue;
      edges.push({
        source: postNodeId(post.slug),
        target: tagNodeId(tSlug),
        kind: 'tag',
        weight: 0.9,
      });
    }
  }

  // Total degree calculation across all edge kinds
  const totalDegreeMap = new Map<string, number>();
  for (const edge of edges) {
    totalDegreeMap.set(edge.source, (totalDegreeMap.get(edge.source) ?? 0) + 1);
    totalDegreeMap.set(edge.target, (totalDegreeMap.get(edge.target) ?? 0) + 1);
  }

  const nodes: GraphNode[] = [];

  for (const cluster of clusters) {
    const id = topicNodeId(cluster.id);
    nodes.push({
      id,
      kind: 'topic',
      label: cluster.label,
      labelEn: cluster.labelEn,
      url: cluster.id === 'ai' ? '/ai-notes/' : '/knowledge/',
      cluster: cluster.id,
      degree: totalDegreeMap.get(id) ?? cluster.count,
      postDegree: cluster.count,
      count: cluster.count,
    });
  }

  for (const [tSlug, info] of selectedTags) {
    const id = tagNodeId(tSlug);
    let dominantCluster: ClusterId = 'notes';
    let bestCount = -1;
    for (const [cId, cnt] of info.clusters.entries()) {
      if (cnt > bestCount) {
        bestCount = cnt;
        dominantCluster = cId;
      }
    }
    nodes.push({
      id,
      kind: 'tag',
      label: `#${info.label}`,
      url: `/tag/${tSlug}/`,
      cluster: dominantCluster,
      degree: totalDegreeMap.get(id) ?? info.count,
      postDegree: info.count,
      count: info.count,
    });
  }

  for (const post of posts) {
    const id = postNodeId(post.slug);
    const cluster = postCluster.get(post.slug) ?? 'notes';
    nodes.push({
      id,
      kind: 'post',
      slug: post.slug,
      label: post.title,
      url: post.url,
      date: post.date,
      description: post.description,
      readingTime: post.readingTime,
      categories: post.categories,
      tags: postNormalizedTags.get(post.slug) ?? [],
      cluster,
      degree: totalDegreeMap.get(id) ?? 0,
      postDegree: postDegreeMap.get(post.slug) ?? 0,
    });
  }

  const edgeCountsByKind: Record<GraphEdgeKind, number> = {
    link: 0,
    series: 0,
    'tag-related': 0,
    semantic: 0,
    topic: 0,
    tag: 0,
  };
  for (const edge of edges) {
    edgeCountsByKind[edge.kind] += 1;
  }

  let isolatedPostCount = 0;
  for (const post of posts) {
    if ((postDegreeMap.get(post.slug) ?? 0) === 0) isolatedPostCount += 1;
  }

  // Keep postBySlug referenced only if needed in future; verify clean output
  void postBySlug;

  return {
    meta: {
      postCount: posts.length,
      topicCount: clusters.length,
      tagCount: selectedTags.length,
      edgeCount: edges.length,
      isolatedPostCount,
      edgeCountsByKind,
    },
    clusters,
    nodes,
    edges,
  };
}

export function extractLocalSummary(graph: KnowledgeGraphData, focusSlug: string, maxRelated = 8): LocalGraphSummary {
  const focusId = `post:${focusSlug}`;
  const nodeMap = new Map(graph.nodes.map((n) => [n.id, n]));
  const outbound: LocalGraphSummary['outbound'] = [];
  const backlinks: LocalGraphSummary['backlinks'] = [];
  const related: LocalGraphSummary['related'] = [];
  const neighborIds = new Set<string>([focusId]);
  const seenRelated = new Set<string>();

  for (const edge of graph.edges) {
    if (edge.source !== focusId && edge.target !== focusId) continue;
    const otherId = edge.source === focusId ? edge.target : edge.source;
    const other = nodeMap.get(otherId);
    if (!other) continue;

    if (other.kind === 'topic' || other.kind === 'tag') {
      neighborIds.add(otherId);
      continue;
    }

    if (!other.slug) continue;
    neighborIds.add(otherId);

    if (edge.kind === 'link') {
      if (edge.source === focusId) {
        outbound.push({ slug: other.slug, title: other.label, url: other.url, cluster: other.cluster });
      } else {
        backlinks.push({ slug: other.slug, title: other.label, url: other.url, cluster: other.cluster });
      }
      seenRelated.add(other.slug);
    } else if (!seenRelated.has(other.slug)) {
      seenRelated.add(other.slug);
      related.push({
        slug: other.slug,
        title: other.label,
        url: other.url,
        cluster: other.cluster,
        kind: edge.kind,
        similarity: edge.similarity,
        sharedTerms: edge.sharedTerms,
      });
    }
  }

  const kindPriority: Record<GraphEdgeKind, number> = {
    link: 4,
    series: 3,
    'tag-related': 2,
    semantic: 1,
    tag: 0,
    topic: 0,
  };

  related.sort((a, b) => {
    const diff = kindPriority[b.kind] - kindPriority[a.kind];
    if (diff !== 0) return diff;
    return (b.similarity ?? 0) - (a.similarity ?? 0);
  });

  return {
    focusId,
    outbound,
    backlinks,
    related: related.slice(0, maxRelated),
    nodeIds: [...neighborIds],
  };
}
