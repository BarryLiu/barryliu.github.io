import { useEffect, useMemo, useRef, useState } from 'react';
import {
  forceCenter,
  forceCollide,
  forceLink,
  forceManyBody,
  forceSimulation,
  forceX,
  forceY,
  type Simulation,
  type SimulationLinkDatum,
  type SimulationNodeDatum,
} from 'd3-force';
import type {
  ClusterId,
  GraphEdge,
  GraphEdgeKind,
  GraphNode,
  KnowledgeGraphData,
} from '../utils/graphCore';
import '../styles/knowledge-graph.css';

type GraphMode = 'embedded' | 'fullscreen' | 'local';

type Props = {
  mode: GraphMode;
  focusSlug?: string;
  fullscreenHref?: string;
  knowledgeHref?: string;
};

type SimNode = GraphNode &
  SimulationNodeDatum & {
    radius: number;
    x: number;
    y: number;
  };

type SimEdge = Omit<GraphEdge, 'source' | 'target'> &
  SimulationLinkDatum<SimNode> & {
    source: string | SimNode;
    target: string | SimNode;
    sourceId: string;
    targetId: string;
  };

type ThemePalette = {
  isDark: boolean;
  text: string;
  muted: string;
  subtle: string;
  bgPanel: string;
  line: string;
  clusters: Record<ClusterId, string>;
};

const COPY = {
  zh: {
    loading: '正在加载知识图谱...',
    error: '图谱数据加载失败，请刷新重试。',
    searchPlaceholder: '搜索文章、主题或标签定位...',
    allClusters: '全部领域',
    layers: '图层',
    fullscreen: '全屏探索',
    backKnowledge: '列表视图',
    nodeLayers: '节点图层',
    edgeLayers: '关联维度',
    showTopics: '主题枢纽',
    showTags: '高频标签',
    edgeLink: '正文互链',
    edgeSeries: '同系列',
    edgeTagRelated: '标签共现',
    edgeSemantic: 'TF-IDF 语义',
    fitView: '适应画布',
    reheat: '重新排布',
    nodesCount: '节点',
    edgesCount: '连线',
    legendPost: '文章',
    legendTopic: '主题',
    legendTag: '高频标签',
    kindPost: '文章',
    kindTopic: '主题领域',
    kindTag: '高频标签',
    openPost: '阅读文章 →',
    openTag: '浏览标签文章 →',
    openTopic: '进入主题页 →',
    outbound: '引用文章',
    backlinks: '被谁引用',
    connected: '关联探索',
    readingUnit: '分钟',
    postsUnit: '篇',
    hop1: '1 跳',
    hop2: '2 跳',
    expand: '全屏 ↗',
    reasonLinkOut: '正文引用',
    reasonLinkIn: '反向引用',
    reasonSeries: '同系列教程',
    reasonTagRelated: '标签共现',
    reasonSemantic: 'TF-IDF 语义',
    reasonTopic: '所属主题',
    reasonTag: '关联标签',
  },
  en: {
    loading: 'Loading knowledge graph...',
    error: 'Failed to load graph data. Please refresh.',
    searchPlaceholder: 'Search posts, topics, or tags...',
    allClusters: 'All',
    layers: 'Layers',
    fullscreen: 'Fullscreen',
    backKnowledge: 'List View',
    nodeLayers: 'Node Layers',
    edgeLayers: 'Edge Signals',
    showTopics: 'Topic Hubs',
    showTags: 'Top Tags',
    edgeLink: 'Direct Links',
    edgeSeries: 'Series',
    edgeTagRelated: 'Shared Tags',
    edgeSemantic: 'TF-IDF Semantic',
    fitView: 'Fit View',
    reheat: 'Relayout',
    nodesCount: 'nodes',
    edgesCount: 'edges',
    legendPost: 'Post',
    legendTopic: 'Topic',
    legendTag: 'Top Tag',
    kindPost: 'Post',
    kindTopic: 'Topic',
    kindTag: 'Tag',
    openPost: 'Read article →',
    openTag: 'Browse tag posts →',
    openTopic: 'Explore topic →',
    outbound: 'Links to',
    backlinks: 'Referenced by',
    connected: 'Connected',
    readingUnit: 'min',
    postsUnit: 'posts',
    hop1: '1-hop',
    hop2: '2-hop',
    expand: 'Full ↗',
    reasonLinkOut: 'Direct link',
    reasonLinkIn: 'Backlink',
    reasonSeries: 'Same series',
    reasonTagRelated: 'Shared tags',
    reasonSemantic: 'TF-IDF semantic',
    reasonTopic: 'Domain topic',
    reasonTag: 'Tagged with',
  },
};

const CLUSTER_POSITIONS: Record<ClusterId, { x: number; y: number }> = {
  ai: { x: -160, y: -70 },
  engineering: { x: 170, y: -60 },
  tool: { x: 150, y: 140 },
  embedded: { x: -180, y: 150 },
  work: { x: 10, y: 185 },
  notes: { x: 0, y: -180 },
};

let sharedGraphPromise: Promise<KnowledgeGraphData> | null = null;

function fetchGraphData(): Promise<KnowledgeGraphData> {
  if (!sharedGraphPromise) {
    sharedGraphPromise = fetch('/graph.json').then((res) => {
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return res.json() as Promise<KnowledgeGraphData>;
    });
  }
  return sharedGraphPromise;
}

function readThemePalette(): ThemePalette {
  const root = document.documentElement;
  const isDark = root.dataset.colorTheme !== 'light';
  const style = getComputedStyle(root);
  const pick = (name: string, fallback: string) => style.getPropertyValue(name).trim() || fallback;

  return {
    isDark,
    text: pick('--color-text', isDark ? '#edf3f8' : '#0f2233'),
    muted: pick('--color-muted', isDark ? '#94a3b8' : '#4b6275'),
    subtle: pick('--color-subtle', isDark ? '#68788e' : '#6e8395'),
    bgPanel: isDark ? '#0d131f' : '#ffffff',
    line: pick('--color-line', isDark ? 'rgba(226,238,249,0.12)' : 'rgba(15,35,54,0.12)'),
    clusters: {
      ai: pick('--color-cyan', isDark ? '#56ccf2' : '#087f9c'),
      engineering: pick('--color-lime', isDark ? '#6ee7b7' : '#0f7a5c'),
      tool: pick('--color-gold', isDark ? '#e8be72' : '#b4690e'),
      embedded: pick('--color-magenta', isDark ? '#c48bb8' : '#924b82'),
      work: isDark ? '#f59e6b' : '#c2571a',
      notes: isDark ? '#a78bfa' : '#6344c6',
    },
  };
}

function hexToRgba(color: string, alpha: number): string {
  const trimmed = color.trim();
  if (trimmed.startsWith('#')) {
    let hex = trimmed.slice(1);
    if (hex.length === 3) hex = hex.split('').map((c) => c + c).join('');
    if (hex.length === 6) {
      const r = parseInt(hex.slice(0, 2), 16);
      const g = parseInt(hex.slice(2, 4), 16);
      const b = parseInt(hex.slice(4, 6), 16);
      return `rgba(${r}, ${g}, ${b}, ${alpha})`;
    }
  }
  return trimmed;
}

function computeNodeRadius(node: GraphNode, isLocalFocus: boolean): number {
  if (isLocalFocus) return 11;
  if (node.kind === 'topic') return Math.min(18, 12 + Math.sqrt(node.count ?? 10) * 0.7);
  if (node.kind === 'tag') return Math.min(9.5, 5.5 + Math.sqrt(node.count ?? 3) * 0.85);
  return Math.min(9.5, 4.4 + Math.sqrt(Math.max(1, node.postDegree)) * 1.45);
}

function truncateLabel(text: string, maxLen: number): string {
  return text.length > maxLen ? `${text.slice(0, maxLen - 1)}…` : text;
}

function drawHexagon(ctx: CanvasRenderingContext2D, x: number, y: number, r: number) {
  ctx.beginPath();
  for (let i = 0; i < 6; i++) {
    const angle = (Math.PI / 3) * i - Math.PI / 6;
    const px = x + r * Math.cos(angle);
    const py = y + r * Math.sin(angle);
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
}

function drawDiamond(ctx: CanvasRenderingContext2D, x: number, y: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x, y - r);
  ctx.lineTo(x + r, y);
  ctx.lineTo(x, y + r);
  ctx.lineTo(x - r, y);
  ctx.closePath();
}

export default function KnowledgeGraph({
  mode,
  focusSlug,
  fullscreenHref = '/graph/',
  knowledgeHref = '/knowledge/',
}: Props) {
  const isLocal = mode === 'local';
  const [graph, setGraph] = useState<KnowledgeGraphData | null>(null);
  const [loadError, setLoadError] = useState(false);
  const [lang, setLang] = useState<'zh' | 'en'>('zh');
  const [themeVersion, setThemeVersion] = useState(0);

  // Interactive filter state
  const [activeCluster, setActiveCluster] = useState<ClusterId | 'all'>('all');
  const [showTopics, setShowTopics] = useState(!isLocal);
  const [showTags, setShowTags] = useState(true);
  const [enabledEdges, setEnabledEdges] = useState<Record<'link' | 'series' | 'tag-related' | 'semantic', boolean>>({
    link: true,
    series: true,
    'tag-related': true,
    semantic: true,
  });
  const [localDepth, setLocalDepth] = useState<1 | 2>(1);
  const [filterOpen, setFilterOpen] = useState(false);

  // Search & selection
  const [query, setQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [hoveredInfo, setHoveredInfo] = useState<{
    node: GraphNode;
    x: number;
    y: number;
    edgeHint?: string;
  } | null>(null);

  // Canvas & simulation refs
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const simRef = useRef<Simulation<SimNode, SimEdge> | null>(null);
  const simNodesRef = useRef<SimNode[]>([]);
  const simEdgesRef = useRef<SimEdge[]>([]);
  const adjacencyRef = useRef<Map<string, Set<string>>>(new Map());
  const edgeLookupRef = useRef<Map<string, SimEdge[]>>(new Map());
  const cameraRef = useRef({ x: 0, y: 0, k: 1 });
  const hasFittedRef = useRef(false);
  const hoveredIdRef = useRef<string | null>(null);
  const selectedIdRef = useRef<string | null>(null);
  const paletteRef = useRef<ThemePalette | null>(null);
  const dragStateRef = useRef<{
    type: 'pan' | 'node' | null;
    node: SimNode | null;
    pointerId: number | null;
    startX: number;
    startY: number;
    camStartX: number;
    camStartY: number;
    moved: boolean;
  }>({
    type: null,
    node: null,
    pointerId: null,
    startX: 0,
    startY: 0,
    camStartX: 0,
    camStartY: 0,
    moved: false,
  });
  const rafDrawRef = useRef<number>(0);

  const t = COPY[lang];

  // Sync language & theme
  useEffect(() => {
    const syncLang = () => {
      setLang(document.documentElement.dataset.lang === 'en' ? 'en' : 'zh');
    };
    const syncTheme = () => {
      paletteRef.current = readThemePalette();
      setThemeVersion((v) => v + 1);
    };

    syncLang();
    syncTheme();

    window.addEventListener('flying-fish:lang', syncLang);
    window.addEventListener('flying-fish:theme', syncTheme);
    const observer = new MutationObserver(syncTheme);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-color-theme', 'class'],
    });

    return () => {
      window.removeEventListener('flying-fish:lang', syncLang);
      window.removeEventListener('flying-fish:theme', syncTheme);
      observer.disconnect();
    };
  }, []);

  // Load static graph.json
  useEffect(() => {
    let active = true;
    fetchGraphData()
      .then((data) => {
        if (!active) return;
        setGraph(data);

        // Auto-focus from URL ?focus=<slug> in fullscreen/embedded mode
        if (!isLocal) {
          const params = new URLSearchParams(window.location.search);
          const urlFocus = params.get('focus');
          if (urlFocus) {
            const candidate = `post:${urlFocus.replace(/^\/+|\/+$/g, '')}`;
            if (data.nodes.some((n) => n.id === candidate)) {
              setSelectedId(candidate);
            }
          }
        }
      })
      .catch(() => {
        if (active) setLoadError(true);
      });
    return () => {
      active = false;
    };
  }, [isLocal]);

  useEffect(() => {
    selectedIdRef.current = selectedId;
  }, [selectedId]);

  // Filter visible subgraph
  const visibleData = useMemo(() => {
    if (!graph) return { nodes: [] as GraphNode[], edges: [] as GraphEdge[] };

    if (isLocal && focusSlug) {
      const focusId = `post:${focusSlug}`;
      const postAndTagAllowed = (edge: GraphEdge) => {
        if (edge.kind === 'topic') return false;
        if (edge.kind === 'tag') return showTags;
        return true;
      };

      const hop1 = new Set<string>([focusId]);
      for (const edge of graph.edges) {
        if (!postAndTagAllowed(edge)) continue;
        if (edge.source === focusId) hop1.add(edge.target);
        else if (edge.target === focusId) hop1.add(edge.source);
      }

      const included = new Set<string>(hop1);
      if (localDepth === 2) {
        for (const edge of graph.edges) {
          if (edge.kind === 'topic' || edge.kind === 'tag') continue;
          if (hop1.has(edge.source)) included.add(edge.target);
          else if (hop1.has(edge.target)) included.add(edge.source);
          if (included.size >= 28) break;
        }
      }

      const nodes = graph.nodes.filter((n) => included.has(n.id));
      const nodeIdSet = new Set(nodes.map((n) => n.id));
      const edges = graph.edges.filter(
        (e) => postAndTagAllowed(e) && nodeIdSet.has(e.source) && nodeIdSet.has(e.target),
      );
      return { nodes, edges };
    }

    // Global mode filtering
    const allowedKinds = new Set<GraphNode['kind']>(['post']);
    if (showTopics) allowedKinds.add('topic');
    if (showTags) allowedKinds.add('tag');

    const clusterMatch = (n: GraphNode) => activeCluster === 'all' || n.cluster === activeCluster;

    const initialPosts = new Set(
      graph.nodes.filter((n) => n.kind === 'post' && clusterMatch(n)).map((n) => n.id),
    );

    const nodes = graph.nodes.filter((n) => {
      if (!allowedKinds.has(n.kind)) return false;
      if (n.kind === 'post') return initialPosts.has(n.id);
      if (n.kind === 'topic') return clusterMatch(n);
      // Include tag node if it connects to at least one visible post
      if (activeCluster === 'all') return true;
      return graph.edges.some(
        (e) =>
          e.kind === 'tag' &&
          ((e.target === n.id && initialPosts.has(e.source)) ||
            (e.source === n.id && initialPosts.has(e.target))),
      );
    });

    const nodeIdSet = new Set(nodes.map((n) => n.id));
    const edges = graph.edges.filter((e) => {
      if (!nodeIdSet.has(e.source) || !nodeIdSet.has(e.target)) return false;
      if (e.kind === 'topic') return showTopics;
      if (e.kind === 'tag') return showTags;
      return enabledEdges[e.kind];
    });

    return { nodes, edges };
  }, [graph, isLocal, focusSlug, localDepth, activeCluster, showTopics, showTags, enabledEdges]);

  // Search matches
  const searchMatches = useMemo(() => {
    if (!query.trim()) return [];
    const q = query.trim().toLowerCase();
    return visibleData.nodes
      .filter((n) => {
        const hay = `${n.label} ${n.labelEn ?? ''} ${(n.tags ?? []).join(' ')}`.toLowerCase();
        return hay.includes(q);
      })
      .sort((a, b) => {
        const aStarts = a.label.toLowerCase().startsWith(q) ? 1 : 0;
        const bStarts = b.label.toLowerCase().startsWith(q) ? 1 : 0;
        if (aStarts !== bStarts) return bStarts - aStarts;
        return b.degree - a.degree;
      })
      .slice(0, 8);
  }, [visibleData.nodes, query]);

  // Helper: fit camera to current nodes
  const fitCamera = (instant = true) => {
    const canvas = canvasRef.current;
    const nodes = simNodesRef.current;
    if (!canvas || !nodes.length) return;

    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) {
      hasFittedRef.current = false;
      return;
    }

    let minX = Infinity;
    let maxX = -Infinity;
    let minY = Infinity;
    let maxY = -Infinity;
    for (const n of nodes) {
      minX = Math.min(minX, n.x - n.radius);
      maxX = Math.max(maxX, n.x + n.radius);
      minY = Math.min(minY, n.y - n.radius);
      maxY = Math.max(maxY, n.y + n.radius);
    }

    const spanX = Math.max(80, maxX - minX);
    const spanY = Math.max(80, maxY - minY);
    const padding = isLocal ? 42 : 76;
    const scaleX = (rect.width - padding * 2) / spanX;
    const scaleY = (rect.height - padding * 2) / spanY;
    const k = Math.max(0.28, Math.min(isLocal ? 1.45 : 1.35, Math.min(scaleX, scaleY)));
    const cx = (minX + maxX) / 2;
    const cy = (minY + maxY) / 2;

    cameraRef.current = {
      x: rect.width / 2 - cx * k,
      y: rect.height / 2 - cy * k,
      k,
    };
    hasFittedRef.current = true;
    if (instant) scheduleDraw();
  };

  const focusNodeInCamera = (nodeId: string, targetScale = 1.45) => {
    const canvas = canvasRef.current;
    const node = simNodesRef.current.find((n) => n.id === nodeId);
    if (!canvas || !node) return;
    const rect = canvas.getBoundingClientRect();
    const k = Math.max(cameraRef.current.k, targetScale);
    const offsetX = !isLocal && rect.width > 900 ? -120 : 0;
    cameraRef.current = {
      x: rect.width / 2 + offsetX - node.x * k,
      y: rect.height / 2 - node.y * k,
      k,
    };
    scheduleDraw();
  };

  // Draw routine
  const draw = () => {
    rafDrawRef.current = 0;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const palette = paletteRef.current ?? readThemePalette();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;

    const targetW = Math.round(rect.width * dpr);
    const targetH = Math.round(rect.height * dpr);
    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
    }

    ctx.save();
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, rect.width, rect.height);

    const cam = cameraRef.current;
    ctx.translate(cam.x, cam.y);
    ctx.scale(cam.k, cam.k);

    const nodes = simNodesRef.current;
    const edges = simEdgesRef.current;
    const activeId = hoveredIdRef.current ?? selectedIdRef.current;
    const activeNeighbors = activeId ? adjacencyRef.current.get(activeId) : null;
    const localFocusId = isLocal && focusSlug ? `post:${focusSlug}` : null;

    // 1. Draw edges
    for (const edge of edges) {
      const s = edge.source as SimNode;
      const tNode = edge.target as SimNode;
      if (typeof s === 'string' || typeof tNode === 'string') continue;

      const isIncident = activeId ? s.id === activeId || tNode.id === activeId : false;
      const dimmed = Boolean(activeId && !isIncident);

      let alpha = palette.isDark ? 0.24 : 0.28;
      let width = 1.0 / Math.sqrt(cam.k);
      let stroke = palette.clusters[s.cluster] ?? palette.muted;

      if (edge.kind === 'link') {
        alpha = palette.isDark ? 0.52 : 0.56;
        width = 1.45 / Math.sqrt(cam.k);
      } else if (edge.kind === 'series') {
        alpha = palette.isDark ? 0.44 : 0.48;
        width = 1.35 / Math.sqrt(cam.k);
      } else if (edge.kind === 'tag-related') {
        alpha = palette.isDark ? 0.22 : 0.24;
      } else if (edge.kind === 'semantic') {
        alpha = palette.isDark ? 0.26 : 0.3;
      } else if (edge.kind === 'topic') {
        alpha = palette.isDark ? 0.11 : 0.14;
        width = 0.85 / Math.sqrt(cam.k);
      } else if (edge.kind === 'tag') {
        alpha = palette.isDark ? 0.14 : 0.17;
        width = 0.9 / Math.sqrt(cam.k);
      }

      if (isIncident) {
        alpha = edge.kind === 'topic' ? 0.55 : 0.88;
        width = Math.max(width, 1.7 / Math.sqrt(cam.k));
      } else if (dimmed) {
        alpha = palette.isDark ? 0.045 : 0.06;
      }

      ctx.save();
      ctx.beginPath();
      if (edge.kind === 'semantic') {
        ctx.setLineDash([4 / Math.sqrt(cam.k), 4 / Math.sqrt(cam.k)]);
      } else if (edge.kind === 'topic') {
        ctx.setLineDash([2 / Math.sqrt(cam.k), 5 / Math.sqrt(cam.k)]);
      }
      ctx.strokeStyle = hexToRgba(stroke, alpha);
      ctx.lineWidth = width;
      ctx.moveTo(s.x, s.y);
      ctx.lineTo(tNode.x, tNode.y);
      ctx.stroke();

      // Subtle directional arrowhead for explicit /posts/ links
      if (edge.kind === 'link' && edge.directed && !dimmed && (cam.k > 0.65 || isIncident || isLocal)) {
        const dx = tNode.x - s.x;
        const dy = tNode.y - s.y;
        const dist = Math.hypot(dx, dy);
        if (dist > s.radius + tNode.radius + 8) {
          const angle = Math.atan2(dy, dx);
          const arrowLen = 6 / Math.sqrt(cam.k);
          const tipX = tNode.x - Math.cos(angle) * (tNode.radius + 3);
          const tipY = tNode.y - Math.sin(angle) * (tNode.radius + 3);
          ctx.setLineDash([]);
          ctx.beginPath();
          ctx.moveTo(tipX, tipY);
          ctx.lineTo(
            tipX - arrowLen * Math.cos(angle - Math.PI / 6),
            tipY - arrowLen * Math.sin(angle - Math.PI / 6),
          );
          ctx.moveTo(tipX, tipY);
          ctx.lineTo(
            tipX - arrowLen * Math.cos(angle + Math.PI / 6),
            tipY - arrowLen * Math.sin(angle + Math.PI / 6),
          );
          ctx.stroke();
        }
      }
      ctx.restore();
    }

    // 2. Draw nodes
    for (const node of nodes) {
      const isSelected = node.id === selectedIdRef.current;
      const isHovered = node.id === hoveredIdRef.current;
      const isCenterFocus = node.id === localFocusId;
      const isNeighbor = activeId ? node.id === activeId || Boolean(activeNeighbors?.has(node.id)) : true;
      const color = palette.clusters[node.cluster] ?? palette.clusters.ai;
      const alpha = isNeighbor ? 1 : palette.isDark ? 0.16 : 0.18;

      ctx.save();
      ctx.globalAlpha = alpha;

      // Glow aura for highlighted / topic / local-focus nodes
      if (isSelected || isHovered || isCenterFocus || node.kind === 'topic') {
        const glowR = node.radius * (isSelected || isHovered || isCenterFocus ? 2.8 : 2.1);
        const grad = ctx.createRadialGradient(node.x, node.y, node.radius * 0.2, node.x, node.y, glowR);
        grad.addColorStop(0, hexToRgba(color, palette.isDark ? 0.42 : 0.28));
        grad.addColorStop(1, hexToRgba(color, 0));
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(node.x, node.y, glowR, 0, Math.PI * 2);
        ctx.fill();
      }

      if (node.kind === 'topic') {
        drawHexagon(ctx, node.x, node.y, node.radius);
        ctx.fillStyle = palette.bgPanel;
        ctx.fill();
        ctx.lineWidth = 2.2 / Math.sqrt(cam.k);
        ctx.strokeStyle = color;
        ctx.stroke();

        drawHexagon(ctx, node.x, node.y, node.radius * 0.52);
        ctx.fillStyle = color;
        ctx.fill();
      } else if (node.kind === 'tag') {
        drawDiamond(ctx, node.x, node.y, node.radius);
        ctx.fillStyle = palette.bgPanel;
        ctx.fill();
        ctx.lineWidth = 1.6 / Math.sqrt(cam.k);
        ctx.strokeStyle = color;
        ctx.stroke();
      } else {
        ctx.beginPath();
        ctx.arc(node.x, node.y, node.radius, 0, Math.PI * 2);
        ctx.fillStyle = color;
        ctx.fill();

        if (isSelected || isHovered || isCenterFocus) {
          ctx.lineWidth = 2.2 / Math.sqrt(cam.k);
          ctx.strokeStyle = palette.text;
          ctx.stroke();
        }
      }
      ctx.restore();
    }

    // 3. Draw crisp LOD labels with 2D bounding-box collision culling
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';

    const labelCandidates: { node: SimNode; priority: number; forceShow: boolean }[] = [];
    for (const node of nodes) {
      const isSelected = node.id === selectedIdRef.current;
      const isHovered = node.id === hoveredIdRef.current;
      const isCenterFocus = node.id === localFocusId;
      const isDirectNeighbor = Boolean(activeId && activeNeighbors?.has(node.id));

      let showLabel = false;
      let priority = node.postDegree;
      let forceShow = false;

      if (isHovered) {
        showLabel = true;
        priority = 10000;
        forceShow = true;
      } else if (isSelected || isCenterFocus) {
        showLabel = true;
        priority = 9000;
        forceShow = true;
      } else if (isDirectNeighbor) {
        showLabel = true;
        priority = 5000 + (node.kind === 'post' ? 200 : 0) + node.postDegree;
      } else if (!activeId) {
        if (node.kind === 'topic') {
          showLabel = true;
          priority = 4000 + (node.count ?? 0);
        } else if (isLocal) {
          showLabel = true;
          priority = 2000 + node.postDegree;
        } else if (node.kind === 'tag' && cam.k >= 0.72) {
          showLabel = true;
          priority = 1000 + (node.count ?? 0);
        } else if (node.kind === 'post' && (cam.k >= 1.15 || (cam.k >= 0.78 && node.postDegree >= 7))) {
          showLabel = true;
          priority = 500 + node.postDegree;
        }
      }

      if (showLabel) {
        labelCandidates.push({ node, priority, forceShow });
      }
    }

    labelCandidates.sort((a, b) => b.priority - a.priority);
    const placedBoxes: [number, number, number, number][] = [];
    const margin = 3 / Math.sqrt(cam.k);

    for (const { node, forceShow } of labelCandidates) {
      const isSelected = node.id === selectedIdRef.current;
      const isHovered = node.id === hoveredIdRef.current;
      const isCenterFocus = node.id === localFocusId;

      const fontSize = Math.max(
        9.5,
        Math.min(13.5, (node.kind === 'topic' ? 12.5 : isSelected || isHovered ? 12 : 10.5) / Math.pow(cam.k, 0.45)),
      );
      ctx.font = `${node.kind === 'topic' || isSelected || isHovered || isCenterFocus ? '700' : '500'} ${fontSize}px Inter, "PingFang SC", sans-serif`;

      const displayText =
        node.kind === 'topic' && lang === 'en' && node.labelEn
          ? node.labelEn
          : truncateLabel(node.label, isSelected || isHovered ? 24 : isLocal ? 14 : 16);

      const labelY = node.y + node.radius + 4 / Math.sqrt(cam.k);
      const metrics = ctx.measureText(displayText);
      const padX = 5 / Math.sqrt(cam.k);
      const padY = 2 / Math.sqrt(cam.k);
      const x1 = node.x - metrics.width / 2 - padX;
      const y1 = labelY - padY;
      const x2 = x1 + metrics.width + padX * 2;
      const y2 = y1 + fontSize + padY * 2 + 1;

      if (!forceShow) {
        let collides = false;
        for (const [bx1, by1, bx2, by2] of placedBoxes) {
          if (x1 - margin < bx2 && x2 + margin > bx1 && y1 - margin < by2 && y2 + margin > by1) {
            collides = true;
            break;
          }
        }
        if (collides) continue;
      }

      placedBoxes.push([x1, y1, x2, y2]);

      ctx.save();
      ctx.fillStyle = hexToRgba(palette.bgPanel, isSelected || isHovered ? 0.94 : 0.78);
      ctx.beginPath();
      ctx.roundRect(x1, y1, x2 - x1, y2 - y1, 4 / Math.sqrt(cam.k));
      ctx.fill();

      ctx.fillStyle =
        isSelected || isHovered || isCenterFocus
          ? palette.text
          : node.kind === 'topic'
            ? palette.clusters[node.cluster]
            : palette.muted;
      ctx.fillText(displayText, node.x, labelY);
      ctx.restore();
    }

    ctx.restore();
  };

  const scheduleDraw = () => {
    if (!rafDrawRef.current) {
      rafDrawRef.current = requestAnimationFrame(draw);
    }
  };

  // Trigger redraw on theme/selection/lang changes
  useEffect(() => {
    scheduleDraw();
  }, [themeVersion, selectedId, lang]);

  // Build & run d3-force simulation whenever visibleData changes
  useEffect(() => {
    if (!visibleData.nodes.length) return;
    if (simRef.current) {
      simRef.current.stop();
      simRef.current = null;
    }

    const localFocusId = isLocal && focusSlug ? `post:${focusSlug}` : null;
    const prevPos = new Map(simNodesRef.current.map((n) => [n.id, { x: n.x, y: n.y }]));

    const simNodes: SimNode[] = visibleData.nodes.map((n, i) => {
      const prev = prevPos.get(n.id);
      const anchor = CLUSTER_POSITIONS[n.cluster] ?? { x: 0, y: 0 };
      const angle = (i * 2.399963) % (Math.PI * 2);
      const spread = n.kind === 'topic' ? 8 : isLocal ? 65 : 70 + (i % 9) * 14;
      const isCenter = n.id === localFocusId;
      return {
        ...n,
        radius: computeNodeRadius(n, isCenter),
        x: isCenter ? 0 : prev?.x ?? anchor.x + Math.cos(angle) * spread,
        y: isCenter ? 0 : prev?.y ?? anchor.y + Math.sin(angle) * spread,
        ...(isCenter ? { fx: 0, fy: 0 } : {}),
      };
    });

    const simEdges: SimEdge[] = visibleData.edges.map((e) => ({
      ...e,
      source: e.source,
      target: e.target,
      sourceId: e.source,
      targetId: e.target,
    }));

    // Build adjacency & edge lookup
    const adj = new Map<string, Set<string>>();
    const lookup = new Map<string, SimEdge[]>();
    const addAdj = (a: string, b: string, edge: SimEdge) => {
      let s = adj.get(a);
      if (!s) {
        s = new Set();
        adj.set(a, s);
      }
      s.add(b);
      let list = lookup.get(a);
      if (!list) {
        list = [];
        lookup.set(a, list);
      }
      list.push(edge);
    };
    for (const edge of simEdges) {
      addAdj(edge.sourceId, edge.targetId, edge);
      addAdj(edge.targetId, edge.sourceId, edge);
    }

    simNodesRef.current = simNodes;
    simEdgesRef.current = simEdges;
    adjacencyRef.current = adj;
    edgeLookupRef.current = lookup;

    const simulation = forceSimulation<SimNode>(simNodes)
      .force(
        'link',
        forceLink<SimNode, SimEdge>(simEdges)
          .id((d) => d.id)
          .distance((edge) => {
            if (isLocal) return edge.kind === 'tag' ? 68 : 78;
            if (edge.kind === 'series') return 44;
            if (edge.kind === 'link') return 58;
            if (edge.kind === 'tag') return 62;
            if (edge.kind === 'tag-related') return 72;
            if (edge.kind === 'topic') return 82;
            return 88;
          })
          .strength((edge) => {
            if (edge.kind === 'series') return 0.65;
            if (edge.kind === 'link') return 0.52;
            if (edge.kind === 'topic') return 0.16;
            if (edge.kind === 'tag') return 0.25;
            if (edge.kind === 'tag-related') return 0.28;
            return 0.22;
          }),
      )
      .force(
        'charge',
        forceManyBody<SimNode>()
          .strength((n) => {
            if (isLocal) return n.id === localFocusId ? -320 : -190;
            if (n.kind === 'topic') return -360;
            if (n.kind === 'tag') return -160;
            return -125;
          })
          .distanceMax(isLocal ? 260 : 420),
      )
      .force(
        'collide',
        forceCollide<SimNode>((n) => n.radius + (n.kind === 'topic' ? 14 : isLocal ? 12 : 6)).iterations(2),
      )
      .force('center', forceCenter(0, 0).strength(isLocal ? 0.12 : 0.04));

    if (!isLocal) {
      simulation
        .force(
          'clusterX',
          forceX<SimNode>((n) => (activeCluster === 'all' ? (CLUSTER_POSITIONS[n.cluster]?.x ?? 0) : 0)).strength(
            activeCluster === 'all' ? 0.055 : 0.04,
          ),
        )
        .force(
          'clusterY',
          forceY<SimNode>((n) => (activeCluster === 'all' ? (CLUSTER_POSITIONS[n.cluster]?.y ?? 0) : 0)).strength(
            activeCluster === 'all' ? 0.055 : 0.04,
          ),
        );
    }

    // Pre-warm synchronously so graph opens cleanly settled
    simulation.stop();
    simulation.tick(isLocal ? 95 : 110);
    simulation.alpha(0.18);
    simulation.on('tick', scheduleDraw);
    simulation.restart();

    simRef.current = simulation;

    requestAnimationFrame(() => {
      if (selectedIdRef.current && !isLocal) {
        focusNodeInCamera(selectedIdRef.current, 1.35);
      } else {
        fitCamera(true);
      }
    });

    return () => {
      simulation.stop();
      if (rafDrawRef.current) {
        cancelAnimationFrame(rafDrawRef.current);
        rafDrawRef.current = 0;
      }
    };
  }, [visibleData, isLocal, focusSlug, activeCluster]);

  // ResizeObserver
  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(() => {
      const rect = canvasRef.current?.getBoundingClientRect();
      if (rect && rect.width > 0 && rect.height > 0 && !hasFittedRef.current && simNodesRef.current.length) {
        fitCamera(true);
      } else {
        scheduleDraw();
      }
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Pointer & Wheel interactions on canvas
  const screenToWorld = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return { wx: 0, wy: 0, sx: 0, sy: 0 };
    const rect = canvas.getBoundingClientRect();
    const sx = clientX - rect.left;
    const sy = clientY - rect.top;
    const cam = cameraRef.current;
    return {
      wx: (sx - cam.x) / cam.k,
      wy: (sy - cam.y) / cam.k,
      sx,
      sy,
    };
  };

  const findNodeAt = (wx: number, wy: number): SimNode | null => {
    const hitPad = 6 / Math.sqrt(cameraRef.current.k);
    const nodes = simNodesRef.current;
    for (let i = nodes.length - 1; i >= 0; i--) {
      const n = nodes[i];
      const dist = Math.hypot(wx - n.x, wy - n.y);
      if (dist <= n.radius + hitPad) return n;
    }
    return null;
  };

  const formatEdgeHint = (edge: SimEdge, fromId: string): string => {
    if (edge.kind === 'link') {
      return edge.sourceId === fromId ? t.reasonLinkOut : t.reasonLinkIn;
    }
    if (edge.kind === 'series') return t.reasonSeries;
    if (edge.kind === 'tag-related') {
      const terms = edge.sharedTerms?.length ? ` · ${edge.sharedTerms.join(', ')}` : '';
      return `${t.reasonTagRelated}${terms}`;
    }
    if (edge.kind === 'semantic') {
      const sim = edge.similarity ? ` ${Math.round(edge.similarity * 100)}%` : '';
      const terms = edge.sharedTerms?.length ? ` · ${edge.sharedTerms.join(', ')}` : '';
      return `${t.reasonSemantic}${sim}${terms}`;
    }
    if (edge.kind === 'topic') return t.reasonTopic;
    return t.reasonTag;
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (e.button !== 0) return;
    const { wx, wy } = screenToWorld(e.clientX, e.clientY);
    const hit = findNodeAt(wx, wy);

    e.currentTarget.setPointerCapture(e.pointerId);
    setIsDragging(true);
    if (hit) {
      dragStateRef.current = {
        type: 'node',
        node: hit,
        pointerId: e.pointerId,
        startX: e.clientX,
        startY: e.clientY,
        camStartX: cameraRef.current.x,
        camStartY: cameraRef.current.y,
        moved: false,
      };
      hit.fx = hit.x;
      hit.fy = hit.y;
    } else {
      dragStateRef.current = {
        type: 'pan',
        node: null,
        pointerId: e.pointerId,
        startX: e.clientX,
        startY: e.clientY,
        camStartX: cameraRef.current.x,
        camStartY: cameraRef.current.y,
        moved: false,
      };
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const drag = dragStateRef.current;
    const { wx, wy, sx, sy } = screenToWorld(e.clientX, e.clientY);

    if (drag.type && drag.pointerId === e.pointerId) {
      const dx = e.clientX - drag.startX;
      const dy = e.clientY - drag.startY;
      if (Math.hypot(dx, dy) > 4) drag.moved = true;

      if (drag.type === 'pan') {
        cameraRef.current.x = drag.camStartX + dx;
        cameraRef.current.y = drag.camStartY + dy;
        scheduleDraw();
      } else if (drag.type === 'node' && drag.node) {
        drag.node.fx = wx;
        drag.node.fy = wy;
        simRef.current?.alphaTarget(0.2).restart();
        scheduleDraw();
      }
      return;
    }

    const hit = findNodeAt(wx, wy);
    const nextHoverId = hit?.id ?? null;
    if (nextHoverId !== hoveredIdRef.current) {
      hoveredIdRef.current = nextHoverId;
      scheduleDraw();
    }

    if (hit) {
      let edgeHint: string | undefined;
      const refId = isLocal && focusSlug ? `post:${focusSlug}` : selectedIdRef.current;
      if (refId && refId !== hit.id) {
        const incident = edgeLookupRef.current.get(refId) ?? [];
        const matchEdge = incident.find(
          (ed) => (ed.sourceId === refId && ed.targetId === hit.id) || (ed.targetId === refId && ed.sourceId === hit.id),
        );
        if (matchEdge) edgeHint = formatEdgeHint(matchEdge, refId);
      }
      setHoveredInfo({ node: hit, x: sx, y: sy, edgeHint });
    } else if (hoveredInfo) {
      setHoveredInfo(null);
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const drag = dragStateRef.current;
    if (drag.pointerId !== e.pointerId) return;

    const wasMoved = drag.moved;
    const hitNode = drag.node;

    if (drag.type === 'node' && hitNode) {
      const localFocusId = isLocal && focusSlug ? `post:${focusSlug}` : null;
      if (hitNode.id !== localFocusId) {
        hitNode.fx = null;
        hitNode.fy = null;
      }
      simRef.current?.alphaTarget(0);
    }

    setIsDragging(false);
    dragStateRef.current = {
      type: null,
      node: null,
      pointerId: null,
      startX: 0,
      startY: 0,
      camStartX: 0,
      camStartY: 0,
      moved: false,
    };

    if (!wasMoved) {
      if (hitNode) {
        if (isLocal) {
          if (hitNode.id !== `post:${focusSlug}` && hitNode.url) {
            window.location.href = hitNode.url;
          }
        } else {
          setSelectedId(hitNode.id);
          setFilterOpen(false);
        }
      } else if (!isLocal) {
        setSelectedId(null);
      }
    }
  };

  const handleDoubleClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const { wx, wy } = screenToWorld(e.clientX, e.clientY);
    const hit = findNodeAt(wx, wy);
    if (hit?.url) {
      window.location.href = hit.url;
    }
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const rect = canvas.getBoundingClientRect();
      const sx = e.clientX - rect.left;
      const sy = e.clientY - rect.top;
      const cam = cameraRef.current;
      const factor = Math.exp(-e.deltaY * 0.0014);
      const nextK = Math.max(0.24, Math.min(3.5, cam.k * factor));
      const scaleRatio = nextK / cam.k;
      cameraRef.current = {
        x: sx - (sx - cam.x) * scaleRatio,
        y: sy - (sy - cam.y) * scaleRatio,
        k: nextK,
      };
      scheduleDraw();
    };
    canvas.addEventListener('wheel', onWheel, { passive: false });
    return () => canvas.removeEventListener('wheel', onWheel);
  }, [graph]);

  const zoomBy = (factor: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const cx = rect.width / 2;
    const cy = rect.height / 2;
    const cam = cameraRef.current;
    const nextK = Math.max(0.24, Math.min(3.5, cam.k * factor));
    const ratio = nextK / cam.k;
    cameraRef.current = {
      x: cx - (cx - cam.x) * ratio,
      y: cy - (cy - cam.y) * ratio,
      k: nextK,
    };
    scheduleDraw();
  };

  const reheat = () => {
    simRef.current?.alpha(0.65).restart();
  };

  // Inspector data for selected node
  const selectedDetails = useMemo(() => {
    if (!selectedId || !graph) return null;
    const node = visibleData.nodes.find((n) => n.id === selectedId) ?? graph.nodes.find((n) => n.id === selectedId);
    if (!node) return null;

    const nodeMap = new Map(graph.nodes.map((n) => [n.id, n]));
    const outbound: { node: GraphNode; reason: string }[] = [];
    const backlinks: { node: GraphNode; reason: string }[] = [];
    const connected: { node: GraphNode; reason: string; weight: number }[] = [];
    const seen = new Set<string>();

    for (const edge of graph.edges) {
      if (edge.source !== node.id && edge.target !== node.id) continue;
      const otherId = edge.source === node.id ? edge.target : edge.source;
      const other = nodeMap.get(otherId);
      if (!other) continue;

      if (edge.kind === 'link' && node.kind === 'post' && other.kind === 'post') {
        if (edge.source === node.id) {
          outbound.push({ node: other, reason: t.reasonLinkOut });
        } else {
          backlinks.push({ node: other, reason: t.reasonLinkIn });
        }
        seen.add(other.id);
        continue;
      }

      if (seen.has(other.id)) continue;
      if (node.kind === 'post' && other.kind !== 'post') continue;
      seen.add(other.id);

      let reason = t.reasonTagRelated;
      if (edge.kind === 'series') reason = t.reasonSeries;
      else if (edge.kind === 'semantic') {
        const pct = edge.similarity ? ` ${Math.round(edge.similarity * 100)}%` : '';
        const terms = edge.sharedTerms?.length ? ` · ${edge.sharedTerms.join(', ')}` : '';
        reason = `${t.reasonSemantic}${pct}${terms}`;
      } else if (edge.kind === 'tag-related') {
        const terms = edge.sharedTerms?.length ? ` · ${edge.sharedTerms.join(', ')}` : '';
        reason = `${t.reasonTagRelated}${terms}`;
      } else if (edge.kind === 'topic') {
        reason = t.reasonTopic;
      } else if (edge.kind === 'tag') {
        reason = t.reasonTag;
      }

      connected.push({ node: other, reason, weight: edge.weight });
    }

    connected.sort((a, b) => b.weight - a.weight);

    const clusterMeta = graph.clusters.find((c) => c.id === node.cluster);
    return {
      node,
      clusterMeta,
      outbound: outbound.slice(0, 8),
      backlinks: backlinks.slice(0, 8),
      connected: connected.slice(0, 12),
    };
  }, [selectedId, graph, visibleData.nodes, lang]);

  const palette = paletteRef.current;

  const fullscreenTarget = useMemo(() => {
    if (selectedDetails?.node.kind === 'post' && selectedDetails.node.slug) {
      return `${fullscreenHref}?focus=${encodeURIComponent(selectedDetails.node.slug)}`;
    }
    if (isLocal && focusSlug) {
      return `${fullscreenHref}?focus=${encodeURIComponent(focusSlug)}`;
    }
    return fullscreenHref;
  }, [fullscreenHref, selectedDetails, isLocal, focusSlug]);

  const selectAndFocus = (nodeId: string) => {
    setSelectedId(nodeId);
    setQuery('');
    setSearchFocused(false);
    focusNodeInCamera(nodeId, 1.45);
  };

  return (
    <div
      ref={containerRef}
      className={`kg-root kg-mode-${mode}`}
      data-knowledge-graph
      data-graph-mode={mode}
    >
      {/* Top HUD for global modes */}
      {!isLocal && (
        <div className="kg-hud-top">
          <div className="kg-hud-group">
            <div className="kg-search-box">
              <div className="kg-search-input-wrap">
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M10.5 3.75a6.75 6.75 0 1 0 4.24 12l4.75 4.75a.75.75 0 1 0 1.06-1.06l-4.75-4.75a6.75 6.75 0 0 0-5.3-10.94Zm-5.25 6.75a5.25 5.25 0 1 1 10.5 0a5.25 5.25 0 0 1-10.5 0Z" />
                </svg>
                <input
                  type="text"
                  className="kg-search-input"
                  value={query}
                  placeholder={t.searchPlaceholder}
                  onFocus={() => setSearchFocused(true)}
                  onBlur={() => setTimeout(() => setSearchFocused(false), 160)}
                  onChange={(e) => setQuery(e.target.value)}
                  aria-label={t.searchPlaceholder}
                />
                {query && (
                  <button
                    type="button"
                    className="kg-search-clear"
                    onClick={() => setQuery('')}
                    aria-label="Clear"
                  >
                    ×
                  </button>
                )}
              </div>
              {searchFocused && searchMatches.length > 0 && (
                <div className="kg-search-dropdown" role="listbox">
                  {searchMatches.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      className="kg-search-option"
                      onMouseDown={(e) => {
                        e.preventDefault();
                        selectAndFocus(item.id);
                      }}
                    >
                      <span className="kg-search-option-title">
                        {item.kind === 'topic' && lang === 'en' && item.labelEn ? item.labelEn : item.label}
                      </span>
                      <span className="kg-search-option-kind">
                        {item.kind === 'post' ? t.kindPost : item.kind === 'topic' ? t.kindTopic : t.kindTag}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {graph && (
              <div className="kg-pill-bar" role="group" aria-label="Domain filters">
                <button
                  type="button"
                  className={`kg-pill${activeCluster === 'all' ? ' is-active' : ''}`}
                  onClick={() => setActiveCluster('all')}
                >
                  {t.allClusters}
                </button>
                {graph.clusters.map((cluster) => (
                  <button
                    key={cluster.id}
                    type="button"
                    className={`kg-pill${activeCluster === cluster.id ? ' is-active' : ''}`}
                    onClick={() => setActiveCluster((prev) => (prev === cluster.id ? 'all' : cluster.id))}
                  >
                    <span
                      className="kg-dot"
                      style={{ background: palette?.clusters[cluster.id] ?? cluster.fallbackColor }}
                    />
                    <span>{lang === 'en' ? cluster.labelEn : cluster.label}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="kg-hud-group">
            <button
              type="button"
              className={`kg-action-btn${filterOpen ? ' is-active' : ''}`}
              onClick={() => setFilterOpen((v) => !v)}
              aria-expanded={filterOpen}
            >
              {t.layers}
            </button>
            {mode === 'embedded' ? (
              <a className="kg-action-btn" href={fullscreenTarget}>
                {t.fullscreen} ↗
              </a>
            ) : (
              <a className="kg-action-btn" href={knowledgeHref}>
                ← {t.backKnowledge}
              </a>
            )}
          </div>
        </div>
      )}

      {/* Layer & Edge Filter Popover */}
      {!isLocal && filterOpen && (
        <div className="kg-filter-panel">
          <div className="kg-filter-section">
            <p className="kg-filter-title">{t.nodeLayers}</p>
            <div className="kg-toggle-grid">
              <button
                type="button"
                className={`kg-toggle-chip${showTopics ? ' is-on' : ''}`}
                onClick={() => setShowTopics((v) => !v)}
              >
                <span className="kg-shape-hex" />
                {t.showTopics}
              </button>
              <button
                type="button"
                className={`kg-toggle-chip${showTags ? ' is-on' : ''}`}
                onClick={() => setShowTags((v) => !v)}
              >
                <span className="kg-shape-diamond" />
                {t.showTags}
              </button>
            </div>
          </div>

          <div className="kg-filter-section">
            <p className="kg-filter-title">{t.edgeLayers}</p>
            <div className="kg-toggle-grid">
              {(
                [
                  ['link', t.edgeLink, false],
                  ['series', t.edgeSeries, false],
                  ['tag-related', t.edgeTagRelated, false],
                  ['semantic', t.edgeSemantic, true],
                ] as const
              ).map(([kind, label, dashed]) => (
                <button
                  key={kind}
                  type="button"
                  className={`kg-toggle-chip${enabledEdges[kind] ? ' is-on' : ''}`}
                  onClick={() =>
                    setEnabledEdges((prev) => ({
                      ...prev,
                      [kind]: !prev[kind],
                    }))
                  }
                >
                  <span className={`kg-line-sample${dashed ? ' is-dashed' : ''}`} />
                  {label}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Compact controls for Local Graph mode */}
      {isLocal && (
        <div className="kg-local-actions">
          <button
            type="button"
            className={`kg-local-btn${localDepth === 1 ? ' is-active' : ''}`}
            onClick={() => setLocalDepth(1)}
          >
            {t.hop1}
          </button>
          <button
            type="button"
            className={`kg-local-btn${localDepth === 2 ? ' is-active' : ''}`}
            onClick={() => setLocalDepth(2)}
          >
            {t.hop2}
          </button>
          <a className="kg-local-btn" href={fullscreenTarget}>
            {t.expand}
          </a>
        </div>
      )}

      {/* Interactive Canvas */}
      <div className="kg-canvas-wrap">
        <canvas
          ref={canvasRef}
          className={`kg-canvas${isDragging ? ' is-dragging' : hoveredInfo ? ' is-hovering' : ''}`}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          onDoubleClick={handleDoubleClick}
        />

        {!graph && !loadError && <div className="kg-loading">{t.loading}</div>}
        {loadError && <div className="kg-loading">{t.error}</div>}

        {/* Hover Tooltip */}
        {hoveredInfo && (
          <div
            className="kg-tooltip"
            style={{
              left: `${Math.min(Math.max(12, hoveredInfo.x + 14), (containerRef.current?.clientWidth ?? 400) - 270)}px`,
              top: `${Math.max(12, hoveredInfo.y - 44)}px`,
            }}
          >
            <div>
              {hoveredInfo.node.kind === 'topic' && lang === 'en' && hoveredInfo.node.labelEn
                ? hoveredInfo.node.labelEn
                : hoveredInfo.node.label}
            </div>
            {(hoveredInfo.edgeHint || hoveredInfo.node.date || hoveredInfo.node.count) && (
              <div className="kg-tooltip-sub">
                {hoveredInfo.edgeHint ??
                  (hoveredInfo.node.date
                    ? `${hoveredInfo.node.date} · ${hoveredInfo.node.postDegree} ${t.edgesCount}`
                    : `${hoveredInfo.node.count ?? hoveredInfo.node.degree} ${t.postsUnit}`)}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Inspector Drawer (Global modes) */}
      {!isLocal && selectedDetails && (
        <aside className="kg-drawer" aria-label="Node details">
          <div className="kg-drawer-head">
            <div className="kg-drawer-badges">
              <span className="kg-badge">
                <span
                  className="kg-dot"
                  style={{
                    background:
                      palette?.clusters[selectedDetails.node.cluster] ??
                      selectedDetails.clusterMeta?.fallbackColor ??
                      '#56ccf2',
                  }}
                />
                {selectedDetails.node.kind === 'post'
                  ? t.kindPost
                  : selectedDetails.node.kind === 'topic'
                    ? t.kindTopic
                    : t.kindTag}
              </span>
              {selectedDetails.clusterMeta && selectedDetails.node.kind !== 'topic' && (
                <span className="kg-badge">
                  {lang === 'en' ? selectedDetails.clusterMeta.labelEn : selectedDetails.clusterMeta.label}
                </span>
              )}
            </div>
            <button
              type="button"
              className="kg-drawer-close"
              onClick={() => setSelectedId(null)}
              aria-label="Close"
            >
              ×
            </button>
          </div>

          <h3 className="kg-drawer-title">
            {selectedDetails.node.kind === 'topic' && lang === 'en' && selectedDetails.node.labelEn
              ? selectedDetails.node.labelEn
              : selectedDetails.node.label}
          </h3>

          <div className="kg-drawer-meta">
            {selectedDetails.node.date && <span>{selectedDetails.node.date}</span>}
            {selectedDetails.node.readingTime && (
              <span>
                {selectedDetails.node.readingTime} {t.readingUnit}
              </span>
            )}
            {selectedDetails.node.count !== undefined && (
              <span>
                {selectedDetails.node.count} {t.postsUnit}
              </span>
            )}
          </div>

          {selectedDetails.node.description && (
            <p className="kg-drawer-desc">{selectedDetails.node.description}</p>
          )}

          {selectedDetails.node.tags && selectedDetails.node.tags.length > 0 && (
            <div className="kg-drawer-tags">
              {selectedDetails.node.tags.slice(0, 6).map((tag) => (
                <span key={tag} className="kg-drawer-tag">
                  #{tag}
                </span>
              ))}
            </div>
          )}

          <a className="kg-drawer-cta" href={selectedDetails.node.url}>
            {selectedDetails.node.kind === 'post'
              ? t.openPost
              : selectedDetails.node.kind === 'tag'
                ? t.openTag
                : t.openTopic}
          </a>

          {selectedDetails.outbound.length > 0 && (
            <div className="kg-neighbor-group">
              <p className="kg-neighbor-heading">
                {t.outbound} ({selectedDetails.outbound.length})
              </p>
              <div className="kg-neighbor-list">
                {selectedDetails.outbound.map((item) => (
                  <button
                    key={item.node.id}
                    type="button"
                    className="kg-neighbor-btn"
                    onClick={() => selectAndFocus(item.node.id)}
                  >
                    <span className="kg-neighbor-row">
                      <span
                        className="kg-dot"
                        style={{ background: palette?.clusters[item.node.cluster] ?? '#56ccf2' }}
                      />
                      <span>{item.node.label}</span>
                    </span>
                    <span className="kg-neighbor-reason">{item.reason}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {selectedDetails.backlinks.length > 0 && (
            <div className="kg-neighbor-group">
              <p className="kg-neighbor-heading">
                {t.backlinks} ({selectedDetails.backlinks.length})
              </p>
              <div className="kg-neighbor-list">
                {selectedDetails.backlinks.map((item) => (
                  <button
                    key={item.node.id}
                    type="button"
                    className="kg-neighbor-btn"
                    onClick={() => selectAndFocus(item.node.id)}
                  >
                    <span className="kg-neighbor-row">
                      <span
                        className="kg-dot"
                        style={{ background: palette?.clusters[item.node.cluster] ?? '#56ccf2' }}
                      />
                      <span>{item.node.label}</span>
                    </span>
                    <span className="kg-neighbor-reason">{item.reason}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {selectedDetails.connected.length > 0 && (
            <div className="kg-neighbor-group">
              <p className="kg-neighbor-heading">
                {t.connected} ({selectedDetails.connected.length})
              </p>
              <div className="kg-neighbor-list">
                {selectedDetails.connected.map((item) => (
                  <button
                    key={item.node.id}
                    type="button"
                    className="kg-neighbor-btn"
                    onClick={() => selectAndFocus(item.node.id)}
                  >
                    <span className="kg-neighbor-row">
                      <span
                        className="kg-dot"
                        style={{ background: palette?.clusters[item.node.cluster] ?? '#56ccf2' }}
                      />
                      <span>{item.node.label}</span>
                    </span>
                    <span className="kg-neighbor-reason">{item.reason}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </aside>
      )}

      {/* Bottom HUD for global modes */}
      {!isLocal && (
        <div className="kg-hud-bottom">
          <div className="kg-stats-pill">
            <span>
              <strong>{visibleData.nodes.length}</strong> {t.nodesCount}
            </span>
            <span>·</span>
            <span>
              <strong>{visibleData.edges.length}</strong> {t.edgesCount}
            </span>
            <span className="kg-legend-items">
              <span>|</span>
              <span className="kg-legend-item">
                <span className="kg-shape-dot" /> {t.legendPost}
              </span>
              <span className="kg-legend-item">
                <span className="kg-shape-hex" /> {t.legendTopic}
              </span>
              <span className="kg-legend-item">
                <span className="kg-shape-diamond" /> {t.legendTag}
              </span>
            </span>
          </div>

          <div className="kg-controls-cluster">
            <button type="button" className="kg-action-btn is-icon" onClick={() => zoomBy(1.28)} aria-label="Zoom in">
              +
            </button>
            <button type="button" className="kg-action-btn is-icon" onClick={() => zoomBy(0.78)} aria-label="Zoom out">
              −
            </button>
            <button type="button" className="kg-action-btn" onClick={() => fitCamera(true)}>
              {t.fitView}
            </button>
            <button type="button" className="kg-action-btn" onClick={reheat}>
              {t.reheat}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
