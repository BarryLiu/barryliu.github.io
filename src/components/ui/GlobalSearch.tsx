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
    hint: "Enter 打开第一条 / Esc 关闭",
    close: "关闭搜索",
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
    hint: "Enter opens first result / Esc closes",
    close: "Close search",
  },
};
const normalizeSearchQuery = (v = "") =>
  String(v ?? "")
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
export default function GlobalSearch() {
  const state = useOverlayState();
  const [shortcutLabel, setShortcutLabel] = useState("Ctrl+K");
  const open = state.isOpen,
    setOpen = state.setOpen,
    [query, setQuery] = useState(""),
    [index, setIndex] = useState<Indexed[]>([]),
    [lang, setLang] = useState<"zh" | "en">("zh"),
    [count, setCount] = useState(copy.zh.loading);
  const input = useRef<HTMLInputElement>(null),
    opener = useRef<HTMLElement | null>(null),
    first = useRef("");
  const t = copy[lang];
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
    const langChange = () => {
      const next = document.documentElement.dataset.lang === "en" ? "en" : "zh";
      setLang(next);
      setCount(
        index.length ? copy[next].ready(index.length) : copy[next].loading,
      );
    };
    langChange();
    setShortcutLabel(
      /Mac|iPhone|iPad|iPod/.test(navigator.userAgent) ? "⌘K" : "Ctrl+K",
    );
    window.addEventListener("flying-fish:lang", langChange);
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
      } else if (k === "escape" && open) setOpen(false);
      else if (
        k === "enter" &&
        document.activeElement?.matches("[data-search-input]") &&
        first.current
      )
        window.location.href = first.current;
    };
    document.addEventListener("click", click);
    document.addEventListener("keydown", key);
    return () => {
      window.removeEventListener("flying-fish:lang", langChange);
      document.removeEventListener("click", click);
      document.removeEventListener("keydown", key);
    };
  }, [open, index]);
  useEffect(() => {
    if (!open) {
      opener.current?.focus();
      return;
    }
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
    requestAnimationFrame(() => input.current?.focus());
  }, [open]);
  useEffect(() => {
    first.current = results[0]?.url ?? "";
  }, [results]);
  return (
    <>
      <a
        className="search-trigger"
        href="/archive/"
        data-search-open
        aria-label={lang === "en" ? "Open global search" : "打开全局搜索"}
      >
        <span>{lang === "en" ? "Search" : "全局搜索"}</span>
        <Kbd data-search-shortcut>{shortcutLabel}</Kbd>
      </a>
      <Modal.Backdrop
        isOpen={open}
        onOpenChange={setOpen}
        className="search-backdrop"
        data-search-dialog
      >
          <Modal.Container className="search-dialog">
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
                onChange={setQuery}
              >
                <SearchField.Input
                  ref={input}
                  data-search-input
                  autoComplete="off"
                  spellCheck={false}
                  placeholder={t.placeholder}
                />
              </SearchField>
              <div className="search-meta">
                <span data-search-count>{count}</span>
                <span>{t.hint}</span>
              </div>
              <div className="search-results" data-search-results>
                {results.length ? (
                  results.map((i) => (
                    <a className="search-result" href={i.url} key={i.url}>
                      <span className="search-result-date">{i.date}</span>
                      <strong>{i.title}</strong>
                      <small>{i.description || i.text.slice(0, 120)}</small>
                      <em>
                        {t.category}: {i.category} · {t.tag}:{" "}
                        {(i.tags ?? []).slice(0, 3).join(" / ") || "-"}
                      </em>
                    </a>
                  ))
                ) : (
                  <div className="search-empty">
                    {query.trim()
                      ? index.length
                        ? t.none
                        : t.loading
                      : t.empty}
                  </div>
                )}
              </div>
            </Modal.Dialog>
          </Modal.Container>
      </Modal.Backdrop>
    </>
  );
}
