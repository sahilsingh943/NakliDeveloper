import assert from "node:assert/strict";
import { test } from "node:test";
import { videos } from "./catalog.ts";
import { fetchYouTube, genreFor, onlyTech, YouTubeError, type Item } from "./outside.ts";

test("titles of Indian tech teachers land in the right job", () => {
  const cases: [string, string | undefined][] = [
    ["React JS Full Course in Hindi | Chai aur Code", "frontend"],
    ["Java + DSA Placement Course | Lecture 1", "backend"],
    ["DBMS in One Shot | Semester Exam", "backend"],
    ["Python for Data Science full course Hindi", "science"],
    ["DevOps Zero to Hero: Docker aur Kubernetes", "devops"],
    ["Build AI Agents with LangGraph", "agentic"],
    ["Ethical Hacking Course Day 1", "security"],
    ["Salesforce Admin full course Hindi", "salesforce"],
    ["PySpark tutorial Hindi mein", "data"],
    ["What is an LLM? Hindi", "ai"],
  ];
  for (const [title, job] of cases) assert.equal(genreFor(title), job, title);
});

test("other videos stay out", () => {
  for (const title of ["Arijit Singh Live", "We react to India vs Australia", "Paneer butter masala", "Motion in a Plane | Class 11 Physics"]) {
    assert.equal(genreFor(title), undefined, title);
  }
  assert.equal(genreFor("Lecture 4", ["spring boot"]), "backend");
});

const item = (id: string, over: Record<string, unknown> = {}, duration = "PT1H2M"): Item => ({
  id,
  snippet: { title: `React ${id}`, channelTitle: "Teacher", description: "One\nTwo", publishedAt: "2027-01-01T00:00:00Z", categoryId: "27", liveBroadcastContent: "none", ...over },
  status: { embeddable: true, privacyStatus: "public" },
  contentDetails: { duration },
});

test("only videos that can play here are kept", () => {
  const blocked = { ...item("blocked"), status: { embeddable: false, privacyStatus: "public" } };
  const items = [item("good"), blocked, item("short", {}, "PT58S"), item("live", { liveBroadcastContent: "live" }), item("game", { categoryId: "20" })];
  assert.deepEqual(onlyTech(items), [{ id: "good", title: "React good", channel: "Teacher", about: "One", genre: "frontend" }]);
});

/** Answers like YouTube for someone who follows `count` channels. */
function fake(count: number, answers: Record<string, [number, object]> = {}) {
  const asked: string[] = [];
  const real = globalThis.fetch;
  globalThis.fetch = (async (address: string) => {
    const url = new URL(address);
    const path = url.pathname.split("/").pop()!;
    const q = url.searchParams;
    asked.push(path);
    const ids = q.get("id")?.split(",") ?? [];
    const from = Number(q.get("pageToken") ?? 0);
    const [status, body] = answers[q.get("myRating") ? "liked" : path] ?? [200,
      path === "subscriptions"
        ? { items: Array.from({ length: Math.min(50, count - from) }, (_, i) => ({ snippet: { resourceId: { channelId: `c${from + i}` } } })), nextPageToken: from + 50 < count ? String(from + 50) : undefined }
        : path === "channels"
          ? { items: ids.map((id) => ({ id, contentDetails: { relatedPlaylists: { uploads: `u-${id}` } }, topicDetails: id === `c${count - 1}` ? { topicCategories: ["https://en.wikipedia.org/wiki/Technology"] } : undefined })) }
          : path === "playlistItems"
            ? { items: [{ contentDetails: { videoId: q.get("playlistId")! } }] }
            : { items: q.get("myRating") ? [item("liked")] : ids.map((id, i) => item(id, { publishedAt: new Date(1e12 + i).toISOString() })) },
    ];
    return new Response(JSON.stringify(body), { status });
  }) as typeof fetch;
  return { asked, stop: () => void (globalThis.fetch = real) };
}

test("many channels stay within budget, tech channels first", async () => {
  const { asked, stop } = fake(120);
  const { followed, liked } = await fetchYouTube("t").finally(stop);
  assert.equal(asked.filter((p) => p === "playlistItems").length, 30);
  assert.ok(asked.length < 50, `${asked.length} units`);
  assert.equal(followed.length, 24);
  assert.equal(liked[0].id, "liked");
  // c119 is the last followed but the only one YouTube files under technology, so it is asked first and its video is oldest here.
  const some = fake(20);
  const all = (await fetchYouTube("t").finally(some.stop)).followed.map((v) => v.id);
  assert.equal(all.at(-1), "u-c19");
});

test("no channel is not a failure, a lost permission is", async () => {
  const none = fake(3, { subscriptions: [404, {}] });
  assert.deepEqual((await fetchYouTube("t").finally(none.stop)).followed, []);
  const gone = fake(3, { liked: [401, { error: { errors: [{ reason: "authError" }] } }] });
  await assert.rejects(fetchYouTube("t").finally(gone.stop), (e: YouTubeError) => e.status === 401 && e.reason === "authError");
});

test("most of our own catalog would pass the filter", () => {
  const missed = videos.filter((v) => !genreFor(v.title));
  assert.ok(missed.length < videos.length * 0.35, missed.map((v) => v.title).join("\n"));
});
