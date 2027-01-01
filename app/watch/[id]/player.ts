"use client";

import { useEffect, useRef, useState } from "react";

// The parts of the YouTube IFrame API this app uses.
// https://developers.google.com/youtube/iframe_api_reference
type YTPlayer = {
  getCurrentTime(): number;
  getDuration(): number;
  seekTo(seconds: number, allowSeekAhead: boolean): void;
  playVideo(): void;
  destroy(): void;
};
type YTApi = {
  Player: new (
    el: HTMLElement,
    options: {
      host: string;
      videoId: string;
      playerVars: Record<string, string | number>;
      events: { onReady(): void; onError(): void };
    },
  ) => YTPlayer;
};
declare global {
  interface Window {
    YT?: YTApi;
    onYouTubeIframeAPIReady?: () => void;
  }
}

let api: Promise<YTApi> | undefined;

function loadApi() {
  api ??= new Promise((resolve, reject) => {
    window.onYouTubeIframeAPIReady = () => resolve(window.YT!);
    const script = document.createElement("script");
    script.src = "https://www.youtube.com/iframe_api";
    script.onerror = () => {
      api = undefined;
      script.remove();
      reject(new Error("YouTube did not load"));
    };
    document.head.append(script);
  });
  return api;
}

/** Puts a YouTube player into `box` and reports its time once a second. */
export function usePlayer(videoId: string, startAt: () => number, onTick: (at: number, of: number) => void) {
  const box = useRef<HTMLDivElement>(null);
  const player = useRef<YTPlayer | null>(null);
  const callbacks = useRef({ startAt, onTick });
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    callbacks.current = { startAt, onTick };
  });

  useEffect(() => {
    let gone = false;
    let made: YTPlayer | undefined;
    let timer: ReturnType<typeof setInterval> | undefined;
    // YouTube swaps this element for its iframe, so React must not own it.
    const slot = document.createElement("div");
    box.current!.append(slot);

    loadApi().then(
      (YT) => {
        if (gone) return;
        made = new YT.Player(slot, {
          host: "https://www.youtube-nocookie.com",
          videoId,
          playerVars: {
            start: Math.floor(callbacks.current.startAt()),
            rel: 0,
            playsinline: 1,
            origin: location.origin,
          },
          events: {
            onReady() {
              if (gone) return;
              player.current = made!;
              timer = setInterval(() => callbacks.current.onTick(made!.getCurrentTime(), made!.getDuration()), 1000);
            },
            onError: () => setFailed(true),
          },
        });
      },
      () => !gone && setFailed(true),
    );

    const host = box.current!;
    return () => {
      gone = true;
      clearInterval(timer);
      player.current = null;
      made?.destroy();
      host.replaceChildren();
    };
  }, [videoId]);

  const seek = (at: number) => {
    player.current?.seekTo(at, true);
    player.current?.playVideo();
  };
  return { box, seek, failed };
}
