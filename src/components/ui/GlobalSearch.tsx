import { useEffect, useMemo, useRef, useState } from "react";
import {
  Button,
  Kbd,
  Modal,
  SearchField,
  useOverlayState,
} from "@heroui/react";

type Item = {
  title: string;
  description?: string;
  category: string;
  categories?: string[];
  tags?: string[];
  text: string;
  date: string;
  url: string;
};
type Indexed = Item & {
  titleText: string;
  descriptionText: string;
  categoryText: string;
  tagText: string;
  haystack: string;
};

const quickTopics = ["RAG", "Agent", "Docker", "Python", "Cloudflare", "Linux"];

const copy = {
  zh: {
    loading: "加载搜索索引中",
    ready: (n: number) => "已索引 " + n + " 篇文章",
    empty: "输入关键词开始检索文章标题、摘要、分类、标签和正文片段。",
    none: "没有匹配结果，试试 RAG、AI、Docker、签名、Python 等关键词。",
    error: "搜索索引加载失败，请先前往归档页浏览。",
    tag: "标签",
    category: "分类",
    title: "搜索文章、标签、项目线索",
    eyebrow: "全站检索控制台",
    placeholder: "输入关键词，例如 RAG、Docker、签名工具",
    hint: "↑↓ 切换 / Enter 打开 / Esc 关闭",
    close: "关闭搜索",
    quickLabel: "常用主题",
  },
  en: {
    loading: "Loading search index",
    ready: (n: number) => n + " posts indexed",
    empty:
      "Type a keyword to search titles, summaries, categories, tags, and post excerpts.",
    none: "No matches yet. Try RAG, AI, Docker, signing, or Python.",
    error: "Search index failed to load. Use the archive page as a fallback.",
    tag: "Tags",
    category: "Category",
    title: "Search posts, tags, and project signals",
    eyebrow: "Global Search Console",
    placeholder: "Type keywords such as RAG, Docker, signing tool",
    hint: "↑↓ Navigate / Enter Open / Esc Close",
    close: "Close search",
    quickLabel: "Popular topics",
  },
};

const normalizeSearchQuery = (v = "") =>
  String(v ?? "")
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .replace(/\s+/g, " ")
    .trim();

const escapeRegExp = (value: string) =>
  value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

function HighlightText({ text, tokens }: { text: string; tokens: string[] }) {
  if (!tokens.length || !text) return <>{text}</>;
  const pattern = new RegExp(
    `(${tokens.map(escapeRegExp).filter(Boolean).join("|")})`,
    "gi",
  );
  const parts = text.split(pattern);
  return (
    <>
      {parts.map((part, idx) =>
        idx % 2 === 1 ? (
          <mark className="search-mark" key={idx}>
            {part}
          </mark>
        ) : (
          <span key={idx}>{part}</span>
        ),
      )}
    </>
  );
}

export default function GlobalSearch() {
  const state = useOverlayState();
  const open = state.isOpen,
    setOpen = state.setOpen,
    [query, setQuery] = useState(""),
    [index, setIndex] = useState<Indexed[]>([]),
    [lang, setLang] = useState<"zh" | "en">("zh"),
    [count, setCount] = useState(copy.zh.loading),
    [activeIndex, setActiveIndex] = useState(0);

  const input = useRef<HTMLInputElement>(null),
    opener = useRef<HTMLElement | null>(null),
    activeUrl = useRef(""),
    resultsRef = useRef<HTMLDivElement>(null);

  const t = copy[lang];

  const queryTokens = useMemo(() => {
    const q = normalizeSearchQuery(query);
    return q ? q.split(/\s+/).filter(Boolean) : [];
  }, [query]);

  const results = useMemo(() => {
    const q = normalizeSearchQuery(query);
    if (!q) return [];
    const tokens = q.split(/\s+/).filter(Boolean);
    const score = (i: Indexed) => {
      let matchedTokens = 0,
        s = 1;
      for (const token of tokens) {
        if (!i.haystack.includes(token)) continue;
        matchedTokens++;
        if (i.titleText.includes(token)) s += 8;
        if (i.tagText.includes(token)) s += 5;
        if (i.categoryText.includes(token)) s += 4;
        if (i.descriptionText.includes(token)) s += 2;
      }
      if (matchedTokens === tokens.length) s += 6;
      if (matchedTokens > 0) s += matchedTokens;
      if (matchedTokens === 0) return 0;
      return s;
    };
    return index
      .map((item) => ({ item, score: score(item) }))
      .filter((x) => x.score > 0)
      .sort(
        (a, b) => b.score - a.score || b.item.date.localeCompare(a.item.date),
      )
      .slice(0, 9)
      .map((x) => x.item);
  }, [index, query]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query, open]);

  useEffect(() => {
    activeUrl.current = results[activeIndex]?.url ?? results[0]?.url ?? "";
    const activeEl = resultsRef.current?.querySelector<HTMLElement>(
      `[data-result-index="${activeIndex}"]`,
    );
    activeEl?.scrollIntoView({ block: "nearest" });
  }, [results, activeIndex]);

  useEffect(() => {
    const langChange = () => {
      const next = document.documentElement.dataset.lang === "en" ? "en" : "zh";
      setLang(next);
      setCount(
        index.length ? copy[next].ready(index.length) : copy[next].loading,
      );
    };
    langChange();
    window.addEventListener("flying-fish:lang", langChange);

    const closeOnNavigate = () => setOpen(false);
    document.addEventListener("astro:before-preparation", closeOnNavigate);

    const click = (e: MouseEvent) => {
      const target = e.target as Element | null;
      const trigger = target?.closest(
        "[data-search-open]",
      ) as HTMLElement | null;
      if (trigger) {
        e.preventDefault();
        opener.current = trigger;
        setOpen(true);
      }
      if (target?.closest("[data-search-close]")) setOpen(false);
    };

    const key = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase(),
        mac = /Mac|iPhone|iPad|iPod/.test(navigator.userAgent);
      if ((mac ? e.metaKey || e.ctrlKey : e.ctrlKey) && k === "k") {
        e.preventDefault();
        opener.current = document.activeElement as HTMLElement;
        setOpen(true);
      } else if (k === "escape" && open) {
        setOpen(false);
      } else if (open && results.length && k === "arrowdown") {
        e.preventDefault();
        setActiveIndex((prev) => (prev + 1) % results.length);
      } else if (open && results.length && k === "arrowup") {
        e.preventDefault();
        setActiveIndex((prev) => (prev - 1 + results.length) % results.length);
      } else if (
        k === "enter" &&
        document.activeElement?.matches("[data-search-input]") &&
        activeUrl.current
      ) {
        e.preventDefault();
        const activeLink = resultsRef.current?.querySelector<HTMLAnchorElement>(
          `[data-result-index="${activeIndex}"]`,
        );
        setOpen(false);
        if (activeLink) activeLink.click();
        else window.location.href = activeUrl.current;
      }
    };

    document.addEventListener("click", click, true);
    document.addEventListener("keydown", key);
    return () => {
      window.removeEventListener("flying-fish:lang", langChange);
      document.removeEventListener("astro:before-preparation", closeOnNavigate);
      document.removeEventListener("click", click, true);
      document.removeEventListener("keydown", key);
    };
  }, [open, index, results.length, activeIndex]);

  useEffect(() => {
    if (!open) {
      if (opener.current?.isConnected) opener.current.focus();
      return;
    }
    if (!index.length) {
      setCount(copy[lang].loading);
      fetch("/search.json")
        .then((r) => {
          if (!r.ok) throw Error("index");
          return r.json();
        })
        .then((data) => {
          const items = data as Item[];
          const mapped = items.map((i) => ({
            ...i,
            titleText: normalizeSearchQuery(i.title),
            descriptionText: normalizeSearchQuery(i.description),
            categoryText: normalizeSearchQuery(i.category),
            tagText: normalizeSearchQuery((i.tags ?? []).join(" ")),
            haystack: [
              i.title,
              i.description,
              i.category,
              ...(i.categories ?? []),
              ...(i.tags ?? []),
              i.text,
            ]
              .map(normalizeSearchQuery)
              .join(" "),
          }));
          setIndex(mapped);
          setCount(copy[lang].ready(mapped.length));
        })
        .catch(() => setCount(copy[lang].error));
    }
    requestAnimationFrame(() => input.current?.focus());
  }, [open]);

  const applyTopic = (topic: string) => {
    setQuery(topic);
    requestAnimationFrame(() => input.current?.focus());
  };

  return (
    <>
      <a
        className="search-trigger"
        href="/archive/"
        data-search-open
        onClick={(e) => {
          e.preventDefault();
          opener.current = e.currentTarget;
          setOpen(true);
        }}
        aria-label={lang === "en" ? "Open global search" : "打开全局搜索"}
      >
        <span>{lang === "en" ? "Search" : "全局搜索"}</span>
        <Kbd data-search-shortcut>
          <i className="shortcut-mac">⌘K</i>
          <i className="shortcut-other">Ctrl+K</i>
        </Kbd>
      </a>
      <Modal.Backdrop
        isOpen={open}
        onOpenChange={setOpen}
        className="search-backdrop"
        data-search-dialog
      >
        <Modal.Container
          placement="top"
          className="search-dialog"
        >
          <Modal.Dialog
            aria-labelledby="global-search-title"
            className="search-panel"
          >
            <header className="search-console-head">
              <div>
                <p>{t.eyebrow}</p>
                <h2 id="global-search-title">{t.title}</h2>
              </div>
              <Button
                variant="ghost"
                data-search-close
                aria-label={t.close}
                onPress={() => setOpen(false)}
                className="close-button"
              >
                ×
              </Button>
            </header>
            <SearchField
              aria-label={t.title}
              className="search-box"
              value={query}
              onChange={setQuery}
            >
              <div className="search-box-row">
                <svg
                  className="search-icon"
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                >
                  <path d="M10.5 3.75a6.75 6.75 0 1 0 4.24 12l4.75 4.75a.75.75 0 1 0 1.06-1.06l-4.75-4.75a6.75 6.75 0 0 0-5.3-10.94Zm-5.25 6.75a5.25 5.25 0 1 1 10.5 0a5.25 5.25 0 0 1-10.5 0Z" />
                </svg>
                <SearchField.Input
                  ref={input}
                  data-search-input
                  autoComplete="off"
                  spellCheck={false}
                  placeholder={t.placeholder}
                />
              </div>
            </SearchField>
            <div className="search-meta">
              <span data-search-count>{count}</span>
              <span>{t.hint}</span>
            </div>
            <div
              className="search-results"
              data-search-results
              ref={resultsRef}
            >
              {results.length ? (
                results.map((i, idx) => (
                  <a
                    className={`search-result${idx === activeIndex ? " is-active" : ""}`}
                    href={i.url}
                    key={i.url}
                    data-result-index={idx}
                    onMouseEnter={() => setActiveIndex(idx)}
                    onClick={() => setOpen(false)}
                  >
                    <span className="search-result-date">{i.date}</span>
                    <strong>
                      <HighlightText text={i.title} tokens={queryTokens} />
                    </strong>
                    <small>
                      <HighlightText
                        text={i.description || i.text.slice(0, 120)}
                        tokens={queryTokens}
                      />
                    </small>
                    <em>
                      {t.category}: {i.category} · {t.tag}:{" "}
                      {(i.tags ?? []).slice(0, 3).join(" / ") || "-"}
                    </em>
                  </a>
                ))
              ) : (
                <div className="search-empty">
                  <p>
                    {query.trim()
                      ? index.length
                        ? t.none
                        : t.loading
                      : t.empty}
                  </p>
                  {!query.trim() && (
                    <div className="search-quick-topics" aria-label={t.quickLabel}>
                      {quickTopics.map((topic) => (
                        <button
                          key={topic}
                          type="button"
                          className="search-topic-pill"
                          onClick={() => applyTopic(topic)}
                        >
                          {topic}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          </Modal.Dialog>
        </Modal.Container>
      </Modal.Backdrop>
    </>
  );
}
