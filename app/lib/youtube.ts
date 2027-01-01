"use client";

import { useEffect, useSyncExternalStore } from "react";
import { findVideo, type Video } from "./catalog.ts";
import { fetchYouTube, lookUp, YouTubeError } from "./outside.ts";
import { EVENT, put, read, subscribe } from "./store.ts";

const KEY = "nakli:youtube";
const DAY = 86_400_000;

/** Kept only in this browser. `who` is the account it belongs to. */
type Found = { who: string; at: number; followed: Video[]; liked: Video[] };
const NONE: Found = { who: "", at: 0, followed: [], liked: [] };

/** refused: YouTube was not shared. expired: the permission ran out. */
type Status = "loading" | "refused" | "expired" | "failed" | undefined;

let status: Status;
let token: string | undefined;
// Read before Supabase clears the address: true right after coming back from Google.
let justBack = typeof window !== "undefined" && location.hash.includes("provider_token=");

const say = (next: Status) => {
  status = next;
  dispatchEvent(new Event(EVENT));
};

// YouTube's rules: nothing from someone's account is kept longer than 30 days without asking again.
if (typeof window !== "undefined" && read(KEY, NONE).at < Date.now() - 30 * DAY) localStorage.removeItem(KEY);

async function load(who: string) {
  if (!token || status === "loading") return;
  const using = token;
  say("loading");
  try {
    const found = await fetchYouTube(using);
    if (token !== using) return; // logged out meanwhile
    put(KEY, { who, at: Date.now(), ...found } satisfies Found);
    say(undefined);
  } catch (error) {
    if (token !== using) return;
    console.warn("Could not read YouTube.", error);
    const { status: code, reason } = error instanceof YouTubeError ? error : { status: 0, reason: "" };
    if (code === 401 || /insufficient/i.test(reason)) token = undefined;
    say(code === 401 ? "expired" : /insufficient/i.test(reason) ? "refused" : "failed");
  }
}

/** Takes the permission Google gave at login, and looks at YouTube again if the last look is a day old. */
export function offerToken(who: string, fresh: string) {
  token = fresh;
  const found = read(KEY, NONE);
  if (!justBack && found.who === who && Date.now() - found.at < DAY) return;
  justBack = false;
  load(who);
}

/** Looks again. Returns false when Google has to be asked first. */
export function refreshYouTube(who: string) {
  if (!token) return false;
  load(who);
  return true;
}

export function forgetYouTube() {
  token = undefined;
  put(KEY, undefined);
  say(undefined);
}

export function useYouTube(who: string | undefined) {
  const found = useSyncExternalStore(subscribe, () => read(KEY, NONE), () => NONE);
  const now = useSyncExternalStore(subscribe, () => status, () => undefined);
  return { ...(who && found.who === who ? found : NONE), status: now };
}

const looked = new Map<string, Video | undefined>();
let answers = 0;

/** Finds any saved video: in the catalog, in what came from YouTube, or by asking YouTube for its title. */
// shortcut: one request per unknown video on every visit. Keep the titles when lists grow past a few dozen.
export function useFind(ids: string[]) {
  const found = useSyncExternalStore(subscribe, () => read(KEY, NONE), () => NONE);
  useSyncExternalStore(subscribe, () => answers, () => 0);
  const find = (id: string) =>
    findVideo(id) ?? found.followed.find((v) => v.id === id) ?? found.liked.find((v) => v.id === id) ?? looked.get(id);

  useEffect(() => {
    for (const id of ids) {
      if (find(id) || looked.has(id)) continue;
      looked.set(id, undefined);
      lookUp(id).then(
        (video) => {
          looked.set(id, video);
          answers++;
          dispatchEvent(new Event(EVENT));
        },
        () => looked.delete(id), // no connection: asked again next time
      );
    }
  });
  return find;
}
