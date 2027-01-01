"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { inGenre, poster, type Video } from "../lib/catalog.ts";
import { useProgress } from "../lib/store.ts";
import { Icon } from "./icons.tsx";
import { ListButton } from "./list-button.tsx";
import { Tag } from "./tag.tsx";

export type RowData = { title: string; videos: Video[]; ranked?: boolean };

/** Rows of cards that scroll sideways, plus the details popup they open. */
export function Rows({ rows, grid = false }: { rows: RowData[]; grid?: boolean }) {
  const [shown, setShown] = useState<Video | null>(null);
  return (
    <>
      {rows.map((row) =>
        grid ? (
          <section key={row.title} className="grid-section">
            <h2>{row.title}</h2>
            <div className="grid">
              {row.videos.map((v) => (
                <Card key={v.id} video={v} onOpen={setShown} />
              ))}
            </div>
          </section>
        ) : (
          <Row key={row.title} row={row} onOpen={setShown} />
        ),
      )}
      {shown && <Details key={shown.id} video={shown} onOpen={setShown} onClose={() => setShown(null)} />}
    </>
  );
}

function Row({ row, onOpen }: { row: RowData; onOpen: (v: Video) => void }) {
  const track = useRef<HTMLDivElement>(null);
  const page = (way: 1 | -1) =>
    track.current!.scrollBy({ left: way * track.current!.clientWidth * 0.8, behavior: "smooth" });
  return (
    <section className="row">
      <div className="row-head">
        <h2>{row.title}</h2>
        <div className="arrows">
          <button className="round" aria-label={`${row.title}: scroll back`} onClick={() => page(-1)}>
            <Icon name="left" size={18} />
          </button>
          <button className="round" aria-label={`${row.title}: scroll forward`} onClick={() => page(1)}>
            <Icon name="right" size={18} />
          </button>
        </div>
      </div>
      <div className={row.ranked ? "track ranked" : "track"} ref={track}>
        {row.videos.map((v, i) => (
          <Card key={v.id} video={v} rank={row.ranked ? i + 1 : undefined} onOpen={onOpen} />
        ))}
      </div>
    </section>
  );
}

function Card({ video, rank, onOpen }: { video: Video; rank?: number; onOpen: (v: Video) => void }) {
  const [progress] = useProgress();
  const seen = progress[video.id];
  return (
    <article className="card">
      {rank && (
        <span className="rank" aria-hidden="true">
          {rank}
        </span>
      )}
      <div className="face">
        <button className="open" aria-haspopup="dialog" onClick={() => onOpen(video)}>
          <span className="thumb">
            <img src={poster(video.id)} alt="" loading="lazy" />
            {seen && <i className="seen" style={{ width: `${(seen.at / seen.of) * 100}%` }} />}
          </span>
          <b>{video.title}</b>
          <span className="channel">{video.channel}</span>
        </button>
        <div className="pop">
          <div className="pop-actions">
            <Link className="round solid" href={`/watch/${video.id}`} aria-label={`Play ${video.title}`}>
              <Icon name="play" size={18} />
            </Link>
            <ListButton id={video.id} round />
            <button className="round last" aria-label={`More about ${video.title}`} onClick={() => onOpen(video)}>
              <Icon name="info" size={18} />
            </button>
          </div>
          <Tag video={video} />
        </div>
      </div>
    </article>
  );
}

function Details({ video, onOpen, onClose }: { video: Video; onOpen: (v: Video) => void; onClose: () => void }) {
  const [progress] = useProgress();
  const more = (video.genre ? inGenre(video.genre) : []).filter((v) => v.id !== video.id);
  return (
    <dialog
      className="details"
      aria-labelledby="details-title"
      ref={(el) => {
        if (el && !el.open) el.showModal();
      }}
      onClose={onClose}
      onClick={(e) => {
        if (e.target === e.currentTarget) e.currentTarget.close();
      }}
    >
      <div className="details-body">
        <button
          className="round close"
          aria-label="Close"
          onClick={(e) => e.currentTarget.closest("dialog")!.close()}
        >
          <Icon name="close" size={18} />
        </button>
        <img className="details-art" src={poster(video.id, "wide")} alt="" />
        <div className="details-text">
          <h2 id="details-title">{video.title}</h2>
          <p>{video.about}</p>
          <p className="by">
            <Tag video={video} /> {video.channel}
          </p>
          <div className="actions">
            <Link className="button primary" href={`/watch/${video.id}`}>
              <Icon name="play" size={18} />
              {progress[video.id] ? "Resume" : "Play"}
            </Link>
            <ListButton id={video.id} />
          </div>
          {more.length > 0 && <h3>More like this</h3>}
          <ul className="more">
            {more.map((v) => (
              <li key={v.id}>
                <button onClick={() => onOpen(v)}>
                  <img src={poster(v.id)} alt="" loading="lazy" />
                  <span>
                    <b>{v.title}</b>
                    <span className="channel">{v.channel}</span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </dialog>
  );
}
