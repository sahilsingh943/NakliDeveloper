"use client";

import Link from "next/link";
import { useState } from "react";
import { genreOf, inGenre, type Video } from "../../lib/catalog.ts";
import { useProgress } from "../../lib/store.ts";
import { Footer } from "../../ui/footer.tsx";
import { Icon } from "../../ui/icons.tsx";
import { ListButton } from "../../ui/list-button.tsx";
import { Nav } from "../../ui/nav.tsx";
import { Rows } from "../../ui/rows.tsx";
import { Tag } from "../../ui/tag.tsx";
import { NotesPanel } from "./notes-panel.tsx";
import { usePlayer } from "./player.ts";

export function Watch({ video }: { video: Video }) {
  const [now, setNow] = useState(0);
  const [progress, update] = useProgress();
  const genre = genreOf(video);

  const { box, seek, failed } = usePlayer(
    video.id,
    () => progress[video.id]?.at ?? 0,
    (at, of) => {
      if (Math.floor(at) === Math.floor(now)) return;
      setNow(at);
      if (at < 5 || !of) return;
      update((old) => {
        const { [video.id]: _, ...others } = old;
        // The last stretch counts as finished, so it leaves Continue watching.
        return at > of * 0.95 ? others : { ...others, [video.id]: { at, of, seen: Date.now() } };
      });
    },
  );

  return (
    <>
      <Nav job={genre} />
      <main className="wide">
        <div className="watch">
          <div>
            <div className="screen">
              <div ref={box} />
              {failed && (
                <p>
                  This video will not play here.{" "}
                  <a href={`https://www.youtube.com/watch?v=${video.id}`}>Watch it on YouTube</a>
                </p>
              )}
            </div>
            <div className="under">
              <div>
                <h1>{video.title}</h1>
                <p>{video.about}</p>
                <p className="by">
                  {genre && (
                    <Link href={`/browse/${genre.id}`}>
                      <Tag video={video} />
                    </Link>
                  )}{" "}
                  {video.channel}
                </p>
              </div>
              <ListButton id={video.id} />
            </div>
          </div>
          <NotesPanel video={video} now={now} seek={seek} />
        </div>
        {genre && <Rows rows={[{ title: "More for this job", videos: inGenre(genre.id).filter((v) => v.id !== video.id) }]} />}
      </main>
      <Footer />
    </>
  );
}
