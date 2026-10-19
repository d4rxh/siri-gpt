export interface ResearchSource {
  id: number;
  title: string;
  url: string;
  snippet: string;
  source: string;
  domain: string;
}

export interface ResearchResult {
  sources: ResearchSource[];
  contextText: string;
}

// Clean HTML tags and entities
function cleanText(html: string): string {
  if (!html) return '';
  return html
    .replace(/<[^>]*>/g, '')
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

function extractDomain(url: string): string {
  try {
    const parsed = new URL(url);
    return parsed.hostname.replace(/^www\./, '');
  } catch {
    return 'web';
  }
}

const STOP_WORDS = new Set([
  'details', 'mei', 'me', 'explain', 'karo', 'easy', 'bengali', 'hindi', 'aur', 'exam',
  'jese', 'drawing', 'karna', 'hai', 'wese', 'kar', 'do', 'pen', 'paper', 'taki', 'to',
  'understand', 'ho', 'batao', 'kaise', 'in', 'the', 'a', 'an', 'is', 'of', 'and', 'or',
  'mujhe', 'chahiye', 'bolu', 'shyd', 'bhi', 'please', 'can', 'you', 'tell', 'about',
  'what', 'who', 'where', 'when', 'why', 'how', 'give', 'show', 'image', 'diagram', 'draw',
  'বলুন', 'ব্যাখ্যা', 'করুন', 'কি', 'কী', 'সহজে', 'যেমন', 'পরীক্ষায়', 'আঁকো'
]);

export function getQueryCandidates(rawQuery: string): string[] {
  if (!rawQuery) return ['technology'];

  const cleaned = rawQuery.replace(/[?!,.:;"'()\[\]{}]/g, ' ');
  const words = cleaned
    .split(/\s+/)
    .filter((w) => w.length > 1 && !STOP_WORDS.has(w.toLowerCase()));

  const candidates: string[] = [];

  // Filtered high-signal keyword phrase
  if (words.length > 0) {
    candidates.push(words.slice(0, 5).join(' '));
  }

  // Raw truncated phrase
  const truncated = rawQuery.slice(0, 45).trim();
  if (truncated && !candidates.includes(truncated)) {
    candidates.push(truncated);
  }

  return candidates.length > 0 ? candidates : [rawQuery.slice(0, 30)];
}

// 1. DuckDuckGo Instant Answer API
async function searchDuckDuckGo(query: string): Promise<ResearchSource[]> {
  try {
    const url = `https://api.duckduckgo.com/?q=${encodeURIComponent(query)}&format=json&no_html=1`;
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 3500);

    const res = await fetch(url, {
      signal: controller.signal,
      headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)' },
    });
    clearTimeout(timeout);

    if (!res.ok) return [];
    const data = (await res.json()) as any;
    const items: ResearchSource[] = [];

    if (data.Heading && data.Abstract) {
      items.push({
        id: 1,
        title: data.Heading,
        url: data.AbstractURL || `https://duckduckgo.com/?q=${encodeURIComponent(query)}`,
        snippet: data.Abstract,
        source: data.AbstractSource || 'DuckDuckGo Knowledge',
        domain: data.AbstractURL ? extractDomain(data.AbstractURL) : 'duckduckgo.com',
      });
    }

    if (Array.isArray(data.RelatedTopics)) {
      for (const topic of data.RelatedTopics) {
        if (items.length >= 3) break;
        if (topic.Text && topic.FirstURL) {
          items.push({
            id: items.length + 1,
            title: topic.Text.slice(0, 60) + '...',
            url: topic.FirstURL,
            snippet: topic.Text,
            source: 'DuckDuckGo Web',
            domain: extractDomain(topic.FirstURL),
          });
        }
      }
    }

    return items;
  } catch {
    return [];
  }
}

// 2. Wikipedia Search API
async function searchWikipedia(query: string): Promise<ResearchSource[]> {
  try {
    const url = `https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(
      query
    )}&format=json&utf8=1`;
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 3500);

    const res = await fetch(url, {
      signal: controller.signal,
      headers: { 'User-Agent': 'SiriGPT-DeepResearch/2.0' },
    });
    clearTimeout(timeout);

    if (!res.ok) return [];
    const data = (await res.json()) as any;
    const searchResults = (data.query?.search || []).slice(0, 3);

    return searchResults.map((item: any, idx: number) => {
      const pageUrl = `https://en.wikipedia.org/wiki/${encodeURIComponent(item.title.replace(/ /g, '_'))}`;
      return {
        id: idx + 10,
        title: item.title,
        url: pageUrl,
        snippet: cleanText(item.snippet),
        source: 'Wikipedia Encyclopedia',
        domain: 'wikipedia.org',
      };
    });
  } catch {
    return [];
  }
}

// 3. Google News RSS
async function searchGoogleNews(query: string): Promise<ResearchSource[]> {
  try {
    const url = `https://news.google.com/rss/search?q=${encodeURIComponent(query)}&hl=en-US&gl=US&ceid=US:en`;
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 3500);

    const res = await fetch(url, {
      signal: controller.signal,
      headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)' },
    });
    clearTimeout(timeout);

    if (!res.ok) return [];
    const text = await res.text();
    const items: ResearchSource[] = [];
    const itemRegex = /<item>[\s\S]*?<title>(.*?)<\/title>[\s\S]*?<link>(.*?)<\/link>[\s\S]*?<source[^>]*>(.*?)<\/source>/g;
    let match;
    let id = 1;

    while ((match = itemRegex.exec(text)) !== null && items.length < 3) {
      const title = cleanText(match[1]);
      const link = match[2];
      const sourceName = cleanText(match[3]);

      items.push({
        id,
        title,
        url: link,
        snippet: title,
        source: sourceName || 'Google News',
        domain: extractDomain(link),
      });
      id++;
    }
    return items;
  } catch {
    return [];
  }
}

export async function conductResearch(
  userQuery: string,
  onStep?: (step: string) => void
): Promise<ResearchResult> {
  const candidates = getQueryCandidates(userQuery);
  const primaryTopic = candidates[0] || userQuery;

  if (onStep) {
    onStep(`Searching live web & knowledge databases for "${primaryTopic}"...`);
  }

  // Run searches across candidates in parallel
  const searchPromises = candidates.flatMap((c) => [
    searchDuckDuckGo(c),
    searchWikipedia(c),
    searchGoogleNews(c),
  ]);

  const resultsNested = await Promise.all(searchPromises);
  const combined = resultsNested.flat();

  if (onStep) {
    onStep(`Gathered ${combined.length} sources across web & news. Synthesizing analysis...`);
  }

  // Deduplicate by URL and title
  const seenUrls = new Set<string>();
  const seenTitles = new Set<string>();
  const deduplicated: ResearchSource[] = [];

  for (const s of combined) {
    const normTitle = s.title.toLowerCase().trim();
    if (!seenUrls.has(s.url) && !seenTitles.has(normTitle)) {
      seenUrls.add(s.url);
      seenTitles.add(normTitle);
      deduplicated.push(s);
    }
  }

  const finalSources = deduplicated.slice(0, 6).map((s, idx) => ({
    ...s,
    id: idx + 1,
  }));

  if (finalSources.length === 0) {
    return { sources: [], contextText: '' };
  }

  // Format context text for LLM injection
  const contextLines = finalSources.map(
    (s) => `[${s.id}] "${s.title}" (${s.source} - ${s.url})\nSummary: ${s.snippet}`
  );

  const contextText = `\n\n[DEEP RESEARCH FINDINGS - LIVE WEB SOURCES]:\n${contextLines.join(
    '\n\n'
  )}\n\nINSTRUCTIONS: Synthesize an authoritative, highly comprehensive response based on the above sources. Use bracket citations like [1], [2] to cite facts from the corresponding sources where relevant.\n`;

  return {
    sources: finalSources,
    contextText,
  };
}
