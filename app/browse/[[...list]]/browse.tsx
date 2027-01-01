"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { genres, inGenre, poster, search, topTen, type GenreId, type Video } from "../../lib/catalog.ts";
import { logInWithGoogle, useAccount, usesGoogle } from "../../lib/account.ts";
import { useMyList, useProgress } from "../../lib/store.ts";
import { refreshYouTube, useFind, useYouTube } from "../../lib/youtube.ts";
import { Footer } from "../../ui/footer.tsx";
import { Icon } from "../../ui/icons.tsx";
import { ListButton } from "../../ui/list-button.tsx";
import { Nav } from "../../ui/nav.tsx";
import { Rows } from "../../ui/rows.tsx";
import { Tag } from "../../ui/tag.tsx";

export function Browse({ list }: { list: "home" | "my-list" | GenreId }) {
  const [query, setQuery] = useState("");
  // A search from another page arrives in the address. Read after mount, as the page itself is prerendered.
  useEffect(() => setQuery(new URLSearchParams(location.search).get("q") ?? ""), []);
  const { ids } = useMyList();
  const [progress] = useProgress();

  const user = useAccount();
  const youtube = useYouTube(user?.id);
  const find = useFind([...ids, ...Object.keys(progress)]);

  const mine = ids.map(find).filter((v) => v !== undefined);
  const unfinished = Object.entries(progress)
    .sort(([, a], [, b]) => b.seen - a.seen)
    .map(([id]) => find(id))
    .filter((v) => v !== undefined);

  let content;
  if (query.trim()) {
    const found = search(query);
    content = found.length ? (
      <Rows grid rows={[{ title: `Results for “${query.trim()}”`, videos: found }]} />
    ) : (
      <Empty title={`Nothing for “${query.trim()}”`} text="Try a tool, a channel or a job, such as Docker, Fireship or Data engineer." />
    );
  } else if (list === "my-list") {
    content = mine.length ? (
      <Rows grid rows={[{ title: "My List", videos: mine }]} />
    ) : (
      <Empty title="My List is empty" text="Press + on any video and it will wait for you here." />
    );
  } else if (list === "home") {
    content = (
      <>
        <Billboard video={topTen[0]} />
        {user && usesGoogle(user) && <FromYouTube who={user.id} />}
        <Rows
          rows={[
            { title: "Continue watching", videos: unfinished },
            { title: "New from channels you follow", videos: youtube.followed },
            { title: "Tech you liked on YouTube", videos: youtube.liked },
            { title: "Top 10 jobs, one video to start each", videos: topTen, ranked: true },
            { title: "My List", videos: mine },
            ...genres.map((g) => ({ title: g.job, videos: inGenre(g.id) })),
          ].filter((row) => row.videos.length)}
        />
      </>
    );
  } else {
    const [first, ...rest] = inGenre(list);
    const { job, does, trend, source } = genres.find((g) => g.id === list)!;
    content = (
      <>
        <section className="job">
          <h1>{job}</h1>
          <p>{does}</p>
          <p className="trend">
            {trend} <a href={source[1]}>{source[0]}</a>
          </p>
        </section>
        <Billboard video={first} heading="h2" />
        <Rows grid rows={[{ title: "More for this job", videos: rest }]} />
      </>
    );
  }

  return (
    <>
      <Nav
        at={list === "home" ? "browse" : list === "my-list" ? list : undefined}
        job={genres.find((g) => g.id === list)}
        query={query}
        onQuery={setQuery}
      />
      <main className="wide browse">{content}</main>
      <Footer />
    </>
  );
}

/** Says how fresh the YouTube rows are, and what to do when there are none. */
function FromYouTube({ who }: { who: string }) {
  const { at, followed, liked, status } = useYouTube(who);
  const [problem, setProblem] = useState("");
  const text =
    problem ||
    (status === "loading"
      ? "Looking for tech videos from the channels you follow…"
      : status === "refused"
        ? "YouTube was not shared with us, so we cannot find your teachers. Tick YouTube on the Google page."
        : status === "failed"
          ? "YouTube did not answer. Try again later."
          : !at
            ? "See tech videos from the channels you follow on YouTube."
            : followed.length + liked.length
              ? `From your YouTube, ${new Date(at).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" })}.`
              : "The channels you follow have no recent tech videos. Follow a tech teacher on YouTube, then refresh.");
  return (
    <div className="from-youtube">
      <p role="status">{text}</p>
      {status !== "loading" && (
        <button
          className="button soft"
          onClick={async () => {
            if (!refreshYouTube(who)) setProblem((await logInWithGoogle()) ?? "");
          }}
        >
          {status === "refused" ? "Share YouTube" : at ? "Refresh" : "Look now"}
        </button>
      )}
    </div>
  );
}

function Billboard({ video, heading: Heading = "h1" }: { video: Video; heading?: "h1" | "h2" }) {
  return (
    <section className="billboard">
      <img src={poster(video.id, "wide")} alt="" />
      <div>
        <Tag video={video} />
        <Heading>{video.title}</Heading>
        <p>{video.about}</p>
        <p className="channel">{video.channel}</p>
        <div className="actions">
          <Link className="button primary" href={`/watch/${video.id}`}>
            <Icon name="play" size={18} />
            Play
          </Link>
          <ListButton id={video.id} />
        </div>
      </div>
    </section>
  );
}

function Empty({ title, text }: { title: string; text: string }) {
  return (
    <section className="empty">
      <h1>{title}</h1>
      <p>{text}</p>
      <Link className="button soft" href="/browse">
        Back to Home
      </Link>
    </section>
  );
}
