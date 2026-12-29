import { useEffect, useMemo, useState } from 'react';
import type React from 'react';
import type { NavigateFunction } from 'react-router-dom';
import type { SupportedLanguage } from '../i18n/i18nService.ts';

export type InternalLinkNodeType = 'post' | 'product' | 'course' | 'glossary' | 'static' | 'hub' | 'tech' | 'skill';

export interface InternalLinkTarget {
  path: string;
  type: InternalLinkNodeType;
  title: string;
}

interface RawGraphMeta {
  t: InternalLinkNodeType;
  vi: string;
  en: string;
  zh: string;
}

interface RawGraphFile {
  version: number;
  meta: Record<string, RawGraphMeta>;
  nodes: Record<string, { r?: string[]; x?: string[] }>;
}

type RawLexiconTuple = [term: string, href: string, priority: number, caseSensitive: 0 | 1];

interface RawLexiconFile {
  version: number;
  vi?: RawLexiconTuple[];
  en?: RawLexiconTuple[];
  zh?: RawLexiconTuple[];
}

interface TrieEntry {
  term: string;
  href: string;
  priority: number;
  caseSensitive: boolean;
}

interface TrieNode {
  children: Map<string, TrieNode>;
  matches: TrieEntry[];
}

const CJK_RE = /[\u4e00-\u9fff]/;
const ALLOWED_PARENTS = new Set(['p', 'li', 'dd']);
const FORBIDDEN_ANCESTORS = new Set([
  'a', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6',
  'code', 'pre', 'kbd', 'script', 'style', 'button',
  'strong', 'b', 'th', 'dt', 'figcaption', 'figure', 'svg', 'textarea',
]);
const VOID_TAGS = new Set([
  'area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'param', 'source', 'track', 'wbr',
]);
const HTML_TOKEN_RE = /<!--[\s\S]*?-->|<\/?[a-zA-Z][^>]*>|[^<]+/g;
const HTML_ENTITY_RE = /&(?:#\d+|#x[0-9a-fA-F]+|[a-zA-Z][a-zA-Z0-9]+);/g;

let graphPromise: Promise<RawGraphFile | null> | null = null;
let graphCache: RawGraphFile | null = null;

let lexiconPromise: Promise<RawLexiconFile | null> | null = null;
let lexiconCache: RawLexiconFile | null = null;
const trieCache = new Map<SupportedLanguage, TrieNode>();

export function normalizeBasePath(rawPath: string): string {
  if (!rawPath) return '/';
  let p = rawPath.trim().replace(/^https?:\/\/(?:www\.)?vneconomics\.com/i, '');
  p = p.split('#')[0].split('?')[0];
  if (!p.startsWith('/')) p = `/${p}`;
  p = p.replace(/\/{2,}/g, '/');
  if (p === '/en' || p === '/en/') p = '/';
  else if (p.startsWith('/en/')) p = p.slice(3);
  else if (p === '/zh' || p === '/zh/') p = '/';
  else if (p.startsWith('/zh/')) p = p.slice(3);
  if (p !== '/' && !p.endsWith('/')) p = `${p}/`;
  return p;
}

export function localizeHref(basePath: string, lang: SupportedLanguage): string {
  const clean = normalizeBasePath(basePath);
  if (lang === 'en') return clean === '/' ? '/en/' : `/en${clean}`;
  if (lang === 'zh') return clean === '/' ? '/zh/' : `/zh${clean}`;
  return clean;
}

function loadGraph(): Promise<RawGraphFile | null> {
  if (graphCache) return Promise.resolve(graphCache);
  if (!graphPromise) {
    graphPromise = fetch('/internal-links/graph.json')
      .then((res) => (res.ok ? (res.json() as Promise<RawGraphFile>) : null))
      .then((data) => {
        if (data?.nodes && data?.meta) graphCache = data;
        return graphCache;
      })
      .catch(() => null);
  }
  return graphPromise;
}

function loadLexicon(): Promise<RawLexiconFile | null> {
  if (lexiconCache) return Promise.resolve(lexiconCache);
  if (!lexiconPromise) {
    lexiconPromise = fetch('/internal-links/lexicon.json')
      .then((res) => (res.ok ? (res.json() as Promise<RawLexiconFile>) : null))
      .then((data) => {
        if (data) lexiconCache = data;
        return lexiconCache;
      })
      .catch(() => null);
  }
  return lexiconPromise;
}

function getTrieForLang(lexicon: RawLexiconFile, lang: SupportedLanguage): TrieNode {
  const existing = trieCache.get(lang);
  if (existing) return existing;
  const root: TrieNode = { children: new Map(), matches: [] };
  const list = lexicon[lang] || [];
  for (const [term, href, priority, cs] of list) {
    const key = term.toLowerCase();
    let node = root;
    for (let i = 0; i < key.length; i++) {
      const ch = key[i];
      let child = node.children.get(ch);
      if (!child) {
        child = { children: new Map(), matches: [] };
        node.children.set(ch, child);
      }
      node = child;
    }
    node.matches.push({ term, href, priority, caseSensitive: cs === 1 });
  }
  trieCache.set(lang, root);
  return root;
}

function isWordChar(ch: string): boolean {
  if (!ch || CJK_RE.test(ch)) return false;
  return /[\p{L}\p{N}_]/u.test(ch);
}

function hasValidBoundaries(text: string, start: number, end: number, isCjkTerm: boolean): boolean {
  const prev = start > 0 ? text[start - 1] : '';
  const next = end < text.length ? text[end] : '';
  const next2 = end + 1 < text.length ? text[end + 1] : '';
  if (prev === '/' || prev === '@' || prev === '-' || prev === '.') return false;
  if (!isCjkTerm && isWordChar(prev)) return false;
  if (next === '/' || next === '@' || next === '-') return false;
  if (next === '.' && isWordChar(next2)) return false;
  if (!isCjkTerm && isWordChar(next)) return false;
  return true;
}

function findLongestAt(
  root: TrieNode,
  text: string,
  lowerText: string,
  start: number,
  seenTargets: Set<string>,
): { start: number; end: number; entry: TrieEntry } | null {
  let node = root;
  let best: { start: number; end: number; entry: TrieEntry } | null = null;
  for (let i = start; i < lowerText.length; i++) {
    const child = node.children.get(lowerText[i]);
    if (!child) break;
    node = child;
    if (node.matches.length > 0) {
      const end = i + 1;
      const slice = text.slice(start, end);
      for (const m of node.matches) {
        if (seenTargets.has(m.href)) continue;
        if (m.caseSensitive && slice !== m.term) continue;
        const isCjk = CJK_RE.test(m.term);
        if (!hasValidBoundaries(text, start, end, isCjk)) continue;
        if (!best || end > best.end || (end === best.end && m.priority > best.entry.priority)) {
          best = { start, end, entry: m };
        }
      }
    }
  }
  return best;
}

function escapeAttr(str: string): string {
  return str.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function linkTextNode(
  text: string,
  root: TrieNode,
  seenTargets: Set<string>,
  budget: { docRemaining: number; blockRemaining: number },
  lang: SupportedLanguage,
): string {
  if (!text || text.length < 3 || budget.docRemaining <= 0 || budget.blockRemaining <= 0) return text;
  const entitySpans: Array<[number, number]> = [];
  HTML_ENTITY_RE.lastIndex = 0;
  let em: RegExpExecArray | null;
  while ((em = HTML_ENTITY_RE.exec(text)) !== null) {
    entitySpans.push([em.index, em.index + em[0].length]);
  }
  const overlapsEntity = (s: number, e: number) => entitySpans.some(([es, ee]) => s < ee && e > es);

  const lowerText = text.toLowerCase();
  let out = '';
  let cursor = 0;
  let i = 0;

  while (i < text.length && budget.docRemaining > 0 && budget.blockRemaining > 0) {
    if (!root.children.has(lowerText[i])) {
      i++;
      continue;
    }
    const match = findLongestAt(root, text, lowerText, i, seenTargets);
    if (match && !overlapsEntity(match.start, match.end)) {
      const slice = text.slice(match.start, match.end);
      const href = localizeHref(match.entry.href, lang);
      out += text.slice(cursor, match.start);
      out += `<a href="${escapeAttr(href)}" data-internal-link="true" class="vne-ilink">${slice}</a>`;
      seenTargets.add(match.entry.href);
      budget.docRemaining--;
      budget.blockRemaining--;
      cursor = match.end;
      i = match.end;
    } else {
      i++;
    }
  }

  return cursor === 0 ? text : out + text.slice(cursor);
}

/**
 * Layer 1 Client-side Safe HTML AST Auto-Linker.
 */
export function autoLinkHtmlWithLexicon(
  html: string,
  selfPath: string,
  lang: SupportedLanguage,
  lexicon: RawLexiconFile | null,
  options: { maxLinksPerDoc?: number; maxLinksPerBlock?: number } = {},
): string {
  if (!html || !lexicon) return html;
  const root = getTrieForLang(lexicon, lang);
  if (root.children.size === 0) return html;

  const maxLinksPerDoc = options.maxLinksPerDoc ?? 4;
  const maxLinksPerBlock = options.maxLinksPerBlock ?? 2;
  const seenTargets = new Set<string>([normalizeBasePath(selfPath)]);

  const existingHrefRe = /<a\b[^>]*\bhref\s*=\s*["']([^"']+)["']/gi;
  let hm: RegExpExecArray | null;
  while ((hm = existingHrefRe.exec(html)) !== null) {
    const rawHref = hm[1];
    if (rawHref.startsWith('/') || /^https?:\/\/(?:www\.)?vneconomics\.com\//i.test(rawHref)) {
      seenTargets.add(normalizeBasePath(rawHref));
    }
  }

  HTML_TOKEN_RE.lastIndex = 0;
  const tokens = html.match(HTML_TOKEN_RE);
  if (!tokens) return html;

  const tagStack: string[] = [];
  let forbiddenDepth = 0;
  let allowedDepth = 0;
  const budget = { docRemaining: maxLinksPerDoc, blockRemaining: maxLinksPerBlock };
  const out = new Array<string>(tokens.length);

  for (let t = 0; t < tokens.length; t++) {
    const tok = tokens[t];
    if (tok.startsWith('<!--')) {
      out[t] = tok;
      continue;
    }
    if (tok.startsWith('<')) {
      const isClose = tok.startsWith('</');
      const nameMatch = /^<\/?([a-zA-Z0-9]+)/.exec(tok);
      const tagName = nameMatch ? nameMatch[1].toLowerCase() : '';
      const isSelfClosing = tok.endsWith('/>') || VOID_TAGS.has(tagName);
      if (!isClose && !isSelfClosing && tagName) {
        tagStack.push(tagName);
        if (FORBIDDEN_ANCESTORS.has(tagName)) forbiddenDepth++;
        if (ALLOWED_PARENTS.has(tagName)) {
          allowedDepth++;
          budget.blockRemaining = maxLinksPerBlock;
        }
      } else if (isClose && tagName) {
        for (let s = tagStack.length - 1; s >= 0; s--) {
          const popped = tagStack.pop()!;
          if (FORBIDDEN_ANCESTORS.has(popped)) forbiddenDepth = Math.max(0, forbiddenDepth - 1);
          if (ALLOWED_PARENTS.has(popped)) allowedDepth = Math.max(0, allowedDepth - 1);
          if (popped === tagName) break;
        }
      }
      out[t] = tok;
      continue;
    }

    if (allowedDepth > 0 && forbiddenDepth === 0 && budget.docRemaining > 0 && budget.blockRemaining > 0) {
      out[t] = linkTextNode(tok, root, seenTargets, budget, lang);
    } else {
      out[t] = tok;
    }
  }

  return out.join('');
}

/**
 * React hook for Layer 2 Balanced Related & Cross-Silo Links.
 */
export function useInternalLinks(basePath: string, lang: SupportedLanguage): {
  related: InternalLinkTarget[];
  crossSilo: InternalLinkTarget[];
  loaded: boolean;
} {
  const [graph, setGraph] = useState<RawGraphFile | null>(() => graphCache);

  useEffect(() => {
    if (graphCache) {
      setGraph(graphCache);
      return;
    }
    let active = true;
    void loadGraph().then((data) => {
      if (active && data) setGraph(data);
    });
    return () => {
      active = false;
    };
  }, []);

  return useMemo(() => {
    if (!graph) return { related: [], crossSilo: [], loaded: false };
    const clean = normalizeBasePath(basePath);
    const entry = graph.nodes[clean];
    if (!entry) return { related: [], crossSilo: [], loaded: true };

    const mapPaths = (paths?: string[]): InternalLinkTarget[] =>
      (paths || [])
        .map((p) => {
          const m = graph.meta[p];
          if (!m) return null;
          return {
            path: p,
            type: m.t,
            title: m[lang] || m.en || m.vi,
          };
        })
        .filter((x): x is InternalLinkTarget => x !== null);

    return {
      related: mapPaths(entry.r),
      crossSilo: mapPaths(entry.x),
      loaded: true,
    };
  }, [graph, basePath, lang]);
}

/**
 * React hook for Layer 1 Contextual Auto-Linked HTML.
 */
export function useAutoLinkedHtml(
  html: string,
  selfPath: string,
  lang: SupportedLanguage,
  options?: { maxLinksPerDoc?: number; maxLinksPerBlock?: number },
): string {
  const [lexicon, setLexicon] = useState<RawLexiconFile | null>(() => lexiconCache);

  useEffect(() => {
    if (lexiconCache) {
      setLexicon(lexiconCache);
      return;
    }
    let active = true;
    void loadLexicon().then((data) => {
      if (active && data) setLexicon(data);
    });
    return () => {
      active = false;
    };
  }, []);

  return useMemo(
    () => autoLinkHtmlWithLexicon(html, selfPath, lang, lexicon, options),
    [html, selfPath, lang, lexicon, options?.maxLinksPerDoc, options?.maxLinksPerBlock],
  );
}

/**
 * SPA click delegation for links injected into dangerouslySetInnerHTML (`data-internal-link="true"`).
 * Respects modifier keys and middle-click, strips locale prefix because BrowserRouter sets basename.
 */
export function handleInternalLinkClick(
  e: React.MouseEvent<HTMLElement>,
  navigate: NavigateFunction,
): void {
  if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) {
    return;
  }
  const target = e.target as HTMLElement | null;
  const anchor = target?.closest?.('a[data-internal-link="true"]') as HTMLAnchorElement | null;
  if (!anchor) return;
  const rawHref = anchor.getAttribute('href');
  if (!rawHref || !rawHref.startsWith('/')) return;

  e.preventDefault();
  const basePath = normalizeBasePath(rawHref);
  navigate(basePath);
}
