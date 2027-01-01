import type { GenreId, Video } from "./catalog.ts";

// Videos from outside our catalog: what someone follows and likes on YouTube.

/** Words that place a video in a job. On a tie the earlier job wins, so the narrow ones come first. */
// shortcut: English words only. Add Devanagari spellings when Hindi titles without any English word go missing.
const words: [GenreId, RegExp][] = [
  ["fde", /forward[- ]deployed|\bfde\b/gi],
  ["salesforce", /salesforce|\bapex\b(?! legends)|\blwc\b|lightning web component|\bsoql\b/gi],
  ["agentic", /\bagentic\b|\bai agents?\b|\bmcp\b|langgraph|crew ?ai|autogen/gi],
  ["security", /cyber ?security|ethical hack\w*|penetration test\w*|\bpentest\w*|kali linux|\bowasp\b|\binfosec\b|bug bounty|\bmalware\b/gi],
  ["devops", /\bdevops\b|docker|kubernetes|\bk8s\b|terraform|\baws\b|\bazure\b|google cloud|\bgcp\b|\bci\/cd\b|jenkins|ansible|\blinux\b/gi],
  ["data", /data engineer\w*|apache spark|pyspark|\bkafka\b|airflow|\betl\b|data ?bricks|snowflake|data warehous\w*|big data|\bhadoop\b|\bdbt\b/gi],
  ["science", /data scien\w*|machine learning|deep learning|data analy\w*|\bpandas\b|\bnumpy\b|scikit|neural network\w*|power ?bi|\bstatistics for\b/gi],
  ["ai", /\bai\b|\bllms?\b|generative ai|\bgen ?ai\b|\bgpt\b|chatgpt|langchain|\brag\b|prompt engineering|transformers? (?:model|architecture|explained)|hugging ?face/gi],
  ["frontend", /front[- ]?end|\breact(?:\.?js)?\b(?! (?:to|on)\b)|next\.?js|javascript|typescript|\bcss\b|\bhtml5?\b|tailwind|angular|\bvue(?:\.?js)?\b|web dev\w*/gi],
  ["backend", /back[- ]?end|node\.?js|express\.?js|\bjava\b|spring ?boot|django|fastapi|\bflask\b|\bpython\b|golang|\bc\+\+|\bc programming\b|\bsql\b|mysql|postgres\w*|mongodb|\bredis\b|\bapis?\b|microservices?|system design|\bdbms\b|\bdsa\b|data structures?|\balgorithms?\b|operating systems?|computer networks?|full[- ]?stack|\bleetcode\b|\bprogramming\b|\bcoding\b/gi],
];

function best(text: string): GenreId | undefined {
  let found: GenreId | undefined;
  let most = 0;
  for (const [genre, pattern] of words) {
    const count = text.match(pattern)?.length ?? 0;
    if (count > most) [found, most] = [genre, count];
  }
  return found;
}

/** The job a video belongs to, or undefined when it is not about tech. Tags only count when the title says nothing. */
export const genreFor = (title: string, tags: string[] = []) => best(title) ?? best(tags.join(", "));

/** Title and channel of any YouTube video, without a key. Undefined when it is gone or may not play on other sites. */
export async function lookUp(id: string): Promise<Video | undefined> {
  if (!/^[\w-]{11}$/.test(id)) return;
  const address = encodeURIComponent(`https://www.youtube.com/watch?v=${id}`);
  const res = await fetch(`https://www.youtube.com/oembed?format=json&url=${address}`, { next: { revalidate: 86400 } } as RequestInit);
  if (res.status >= 500 || res.status === 429) throw new Error(`YouTube answered ${res.status}`);
  if (!res.ok) return;
  const { title, author_name } = await res.json();
  return { id, title, channel: author_name, about: "", genre: genreFor(title) };
}

// The parts of the YouTube Data API this app uses: https://developers.google.com/youtube/v3/docs
export type Item = {
  id: string;
  snippet: {
    title: string;
    channelTitle: string;
    description: string;
    publishedAt: string;
    categoryId: string;
    liveBroadcastContent: string;
    tags?: string[];
  };
  status: { embeddable: boolean; privacyStatus: string };
  contentDetails: { duration?: string };
};

/** Why YouTube said no. 401 means the permission ran out, which it does after about an hour. */
export class YouTubeError extends Error {
  status: number;
  reason: string;
  constructor(status: number, reason: string) {
    super(`YouTube answered ${status} ${reason}`);
    this.status = status;
    this.reason = reason;
  }
}

const CATEGORIES = ["22", "26", "27", "28"]; // people, how-to, education, science and technology
const LONG_ENOUGH = 180; // seconds: anything shorter is a Short or a trailer

const seconds = (duration = "") => {
  const [, d, h, m, s] = /^P(?:(\d+)D)?(?:T(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?)?$/.exec(duration) ?? [];
  return Number(d ?? 0) * 86400 + Number(h ?? 0) * 3600 + Number(m ?? 0) * 60 + Number(s ?? 0);
};

/** Keeps the tech videos that can play on our site. */
export function onlyTech(items: Item[]): Video[] {
  return items.flatMap(({ id, snippet, status, contentDetails }) => {
    const genre = genreFor(snippet.title, snippet.tags);
    const plays = status.embeddable && status.privacyStatus === "public" && snippet.liveBroadcastContent === "none";
    if (!genre || !plays || !CATEGORIES.includes(snippet.categoryId)) return [];
    if (seconds(contentDetails.duration) <= LONG_ENOUGH) return [];
    const about = snippet.description.split("\n")[0].slice(0, 160);
    return [{ id, title: snippet.title, channel: snippet.channelTitle, about, genre }];
  });
}

const PARTS = "snippet,status,contentDetails";
const CHANNELS = 30; // each channel costs one unit of the 10,000 a day all visitors share
const SHOWN = 24;

/** What someone follows and likes on YouTube, tech only. About 46 units. */
export async function fetchYouTube(token: string): Promise<{ followed: Video[]; liked: Video[] }> {
  const get = async (path: string, query: Record<string, string>) => {
    const res = await fetch(`https://www.googleapis.com/youtube/v3/${path}?${new URLSearchParams(query)}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    const body = await res.json().catch(() => ({}));
    if (!res.ok) throw new YouTubeError(res.status, body.error?.errors?.[0]?.reason ?? "");
    return body;
  };
  const pages = async (most: number, path: string, query: Record<string, string>) => {
    const items = [];
    let pageToken = "";
    for (let i = 0; i < most; i++) {
      const page = await get(path, { ...query, maxResults: "50", ...(pageToken && { pageToken }) });
      items.push(...(page.items ?? []));
      pageToken = page.nextPageToken;
      if (!pageToken) break;
    }
    return items;
  };
  const byId = async (path: string, part: string, ids: string[]) => {
    const groups = Array.from({ length: Math.ceil(ids.length / 50) }, (_, i) => ids.slice(i * 50, i * 50 + 50));
    return (await Promise.all(groups.map((g) => get(path, { part, id: g.join(","), maxResults: "50" })))).flatMap((p) => p.items ?? []);
  };
  // Someone without a channel of their own, or without uploads, has nothing there. That is not a failure.
  const orNothing = (error: unknown) => {
    if (error instanceof YouTubeError && error.status === 404) return [];
    throw error;
  };

  const followed = async () => {
    const subscriptions = await pages(4, "subscriptions", { part: "snippet", mine: "true", order: "relevance" });
    const ids: string[] = subscriptions.map((s) => s.snippet.resourceId.channelId);
    const channels = await byId("channels", "contentDetails,topicDetails", ids);
    // Channels YouTube itself files under these topics go first, in case there are more than we can ask about.
    const taught = (c: (typeof channels)[number]) =>
      /Technology|Knowledge/.test(c.topicDetails?.topicCategories?.join() ?? "") ? 0 : 1;
    const uploads: string[] = channels
      .sort((a, b) => taught(a) - taught(b) || ids.indexOf(a.id) - ids.indexOf(b.id))
      .slice(0, CHANNELS)
      .map((c) => c.contentDetails.relatedPlaylists.uploads)
      .filter(Boolean);
    const latest = await Promise.all(
      uploads.map((playlistId) =>
        get("playlistItems", { part: "contentDetails", playlistId, maxResults: "10" }).then((p) => p.items ?? [], orNothing),
      ),
    );
    const items: Item[] = await byId("videos", PARTS, latest.flat().map((i) => i.contentDetails.videoId));
    return onlyTech(items.sort((a, b) => Date.parse(b.snippet.publishedAt) - Date.parse(a.snippet.publishedAt)));
  };
  const liked = async () => onlyTech(await pages(2, "videos", { part: PARTS, myRating: "like" }));

  const [a, b] = await Promise.all([followed().catch(orNothing), liked().catch(orNothing)]);
  return { followed: a.slice(0, SHOWN), liked: b.slice(0, SHOWN) };
}
