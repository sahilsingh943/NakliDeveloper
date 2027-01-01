"use client";

import { createClient, type AuthError, type User } from "@supabase/supabase-js";
import { useSyncExternalStore } from "react";
import type { Note } from "./notes.ts";
import { EVENT, put, read, subscribe, type Change, type Progress } from "./store.ts";
import { forgetYouTube, offerToken } from "./youtube.ts";
import { differences, fromRows, merge, type Saved, type Unsaved } from "./sync.ts";

// Both values are public by design. Row level security on the `saved` table is what protects the data.
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

/** Without the two values in .env.local the site works as before, only without accounts. */
export const accountsReady = Boolean(url && key);
const db = createClient(url || "http://localhost", key || "none");

const LIST = "nakli:list";
const PROGRESS = "nakli:progress";
const NOTES = "nakli:notes:";
const OWNER = "nakli:owner"; // whose account this browser's data belongs to
const UNSAVED = "nakli:unsaved"; // values the account has not received yet

const nothing: Saved = { list: [], progress: {}, notes: {} };
const unsaved = () => read<Unsaved[]>(UNSAVED, []);

function here(): Saved {
  const notes: Saved["notes"] = {};
  for (const key of Object.keys(localStorage)) {
    if (key.startsWith(NOTES)) notes[key.slice(NOTES.length)] = read<Note[]>(key, []);
  }
  return { list: read<string[]>(LIST, []), progress: read<Progress>(PROGRESS, {}), notes };
}

function replace(saved: Saved) {
  const old = here();
  for (const change of differences(old, saved)) {
    if (!change.startsWith("notes:")) continue;
    const id = change.slice("notes:".length);
    put(NOTES + id, saved.notes[id]);
  }
  put(LIST, saved.list);
  put(PROGRESS, saved.progress);
}

/** Sends every unsaved value. Each column goes by itself, so it never overwrites the others. */
async function push() {
  const sending = unsaved();
  const now = here();
  const value = (from: Saved, change: Unsaved) => {
    const [column, id] = [change.slice(0, change.indexOf(":")), change.slice(change.indexOf(":") + 1)];
    if (column === "notes") return from.notes[id] ?? [];
    if (column === "progress") return from.progress[id] ?? null;
    // Earlier in the list means added later.
    return from.list.includes(id) ? new Date(Date.now() - from.list.indexOf(id)).toISOString() : null;
  };
  for (const column of ["listed_at", "progress", "notes"] as const) {
    const changes = sending.filter((c) => c.startsWith(`${column}:`));
    if (!changes.length) continue;
    const rows = changes.map((c) => ({ video_id: c.slice(column.length + 1), [column]: value(now, c) }));
    const { error } = await db.from("saved").upsert(rows, { onConflict: "user_id,video_id" });
    if (error) throw error;
    // Anything changed again while it was on its way stays unsaved.
    const changedAgain = differences(now, here());
    put(UNSAVED, unsaved().filter((c) => !changes.includes(c) || changedAgain.includes(c)));
  }
}

async function pull(id: string) {
  const { data, error } = await db.from("saved").select("video_id, listed_at, progress, notes");
  if (error) throw error;
  const owner = read<string | null>(OWNER, null);
  // Someone else's data is left from a session that ended by itself. It is in their account, so it must not enter this one.
  if (owner && owner !== id) {
    replace(nothing);
    put(UNSAVED, undefined);
  }
  const account = fromRows(data);
  const merged = merge(here(), account, unsaved(), !owner);
  replace(merged);
  put(UNSAVED, differences(account, merged));
  put(OWNER, id);
}

/** One at a time, also across tabs, so an old answer never lands on top of a newer change. */
async function sync(how: "pull" | "push"): Promise<boolean> {
  try {
    await navigator.locks.request("nakli-sync", async () => {
      if (!user) return;
      if (how === "pull") await pull(user.id);
      await push();
    });
    return true;
  } catch (error) {
    console.warn("Could not reach the account. Changes stay in this browser and are sent next time.", error);
    return false;
  }
}

/** undefined until we know, null without an account. */
let user: User | null | undefined = accountsReady ? undefined : null;
let timer: ReturnType<typeof setTimeout> | undefined;

if (accountsReady && typeof window !== "undefined") {
  db.auth.onAuthStateChange((event, session) => {
    user = session?.user ?? null;
    dispatchEvent(new Event(EVENT));
    if (user && session?.provider_token) offerToken(user.id, session.provider_token);
    // Later, because Supabase holds its own lock during this call. SIGNED_IN also fires when the tab is opened again.
    if (user && (event === "INITIAL_SESSION" || event === "SIGNED_IN")) setTimeout(() => sync("pull"));
  });

  addEventListener(EVENT, (e) => {
    const change = (e as CustomEvent<Change | null>).detail;
    if (!change || !read<string | null>(OWNER, null)) return; // a guest's data is sent when they sign in
    const part = (value: unknown): Saved => {
      if (change.key === LIST) return { ...nothing, list: value as string[] };
      if (change.key === PROGRESS) return { ...nothing, progress: value as Progress };
      if (change.key.startsWith(NOTES)) return { ...nothing, notes: { [change.key.slice(NOTES.length)]: value as Note[] } };
      return nothing;
    };
    const changes = differences(part(change.before), part(change.after));
    if (!changes.length) return;
    put(UNSAVED, [...new Set([...unsaved(), ...changes])]);
    // Playing a video changes the progress every second, so they are sent together.
    timer ??= setTimeout(() => {
      timer = undefined;
      sync("push");
    }, 5000);
  });

  addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden" && unsaved().length) sync("push");
  });
}

export const useAccount = () =>
  useSyncExternalStore(
    subscribe,
    () => user,
    () => undefined,
  );

export const nameOf = (person: User): string => person.user_metadata.name || person.email || "You";

const back = (path: string) => location.origin + path;

export const logIn = (email: string, password: string) => db.auth.signInWithPassword({ email, password });
export const signUp = (name: string, email: string, password: string) =>
  db.auth.signUp({ email, password, options: { data: { name }, emailRedirectTo: back("/login") } });

/** Goes to Google and comes back signed in, allowed to read YouTube for about an hour. Returns what went wrong, if anything. */
export async function logInWithGoogle(): Promise<string | undefined> {
  // Supabase shows a bare error page when Google is off, so ask first.
  const google = await fetch(`${url}/auth/v1/settings`, { headers: { apikey: key! } })
    .then((r) => r.json())
    .then((s) => s.external?.google as boolean | undefined, () => undefined);
  if (google === false) return "Google login is not switched on yet. Use your email for now.";
  const { error } = await db.auth.signInWithOAuth({
    provider: "google",
    options: { redirectTo: back("/login"), scopes: "https://www.googleapis.com/auth/youtube.readonly" },
  });
  return error ? explain(error) : undefined;
}
export const usesGoogle = (person: User) => Boolean(person.app_metadata.providers?.includes("google"));

export const sendReset = (email: string) => db.auth.resetPasswordForEmail(email, { redirectTo: back("/reset") });
export const setPassword = (password: string) => db.auth.updateUser({ password });

/** Leaves nothing behind on a shared computer. Asks first if something would be lost. */
export async function logOut() {
  await sync("push");
  if (unsaved().length && !confirm("Some changes have not reached your account. Log out and lose them?")) return;
  await db.auth.signOut({ scope: "local" });
  replace(nothing);
  put(UNSAVED, undefined);
  put(OWNER, undefined);
  forgetYouTube();
}

/** Says what went wrong and what to do about it. */
export function explain(error: AuthError): string {
  switch (error.code) {
    case "invalid_credentials":
      return "That email and password do not match. Check both and try again.";
    case "email_not_confirmed":
      return "Open the link we emailed you first, then log in.";
    case "user_already_exists":
    case "email_exists":
      return "This email already has an account. Log in instead.";
    case "weak_password":
      return "That password is too easy to guess. Try a longer one.";
    case "same_password":
      return "That is your current password. Choose a different one.";
    case "email_address_invalid":
      return "That email address does not work. Check it for typos.";
    case "email_address_not_authorized":
      return "We cannot send email to this address yet.";
    case "over_email_send_rate_limit":
    case "over_request_rate_limit":
      return "Too many tries. Wait a few minutes and try again.";
  }
  return error.status ? "Something went wrong on our side. Try again in a minute." : "We could not connect. Check your internet and try again.";
}
