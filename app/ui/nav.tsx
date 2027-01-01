"use client";

import Form from "next/form";
import Link from "next/link";
import { useState } from "react";
import { logOut, nameOf, useAccount } from "../lib/account.ts";
import { genres, inGenre, poster, type Genre } from "../lib/catalog.ts";
import { useMyList, useTheme } from "../lib/store.ts";
import { Icon } from "./icons.tsx";
import { Mark } from "./mark.tsx";

type Props = {
  at?: "browse" | "my-list";
  /** The job this page belongs to. The jobs button turns into its pill. */
  job?: Genre;
  landing?: boolean;
  /** Browse filters while you type. Other pages send the search there. */
  query?: string;
  onQuery?: (query: string) => void;
};

/** The floating bar on every page. On phones the jobs menu also holds the page links. */
export function Nav({ at, job, landing = false, query, onQuery }: Props) {
  const { ids } = useMyList();
  const { dark, toggle } = useTheme();
  const user = useAccount();
  const [pointed, setPointed] = useState<Genre>();
  const shown = pointed ?? job ?? genres[0];
  const first = inGenre(shown.id)[0];
  const pages = (
    <>
      <Link href="/browse" aria-current={at === "browse" ? "page" : undefined} onClick={() => onQuery?.("")}>
        Browse
      </Link>
      <Link href="/browse/my-list" aria-current={at === "my-list" ? "page" : undefined} onClick={() => onQuery?.("")}>
        My List {ids.length > 0 && <span className="count">{ids.length}</span>}
      </Link>
    </>
  );

  return (
    <header className={landing ? "bar landing-bar" : "bar"}>
      <Link className="logo" href="/" aria-label="Nakli Developer, home">
        <Mark />
        <span>Nakli Developer</span>
      </Link>

      <nav className="links" aria-label="Main">
        <button className="jobs-button" popoverTarget="jobs-menu" style={job && { background: job.tint, color: "#000" }}>
          {job && <i style={{ background: job.dot }} />}
          <span className="on-wide">{job?.job ?? "Jobs"}</span>
          <span className="on-phone">Menu</span>
          <Icon name="down" size={16} />
        </button>
        <span className="pages on-wide">{pages}</span>
      </nav>

      <div className="tools">
        <Form className="search" action="/browse" role="search">
          <Icon name="search" size={18} />
          <input
            type="search"
            name="q"
            placeholder="Search"
            aria-label="Search videos"
            value={query}
            onChange={onQuery && ((e) => onQuery(e.target.value))}
          />
        </Form>
        <button
          className="round"
          aria-label="Dark mode"
          aria-pressed={dark}
          title={dark ? "Turn dark mode off" : "Turn dark mode on"}
          onClick={toggle}
        >
          <Icon name={dark ? "sun" : "moon"} size={18} />
        </button>
        {user ? (
          <button className="round on-wide" popoverTarget="account-menu" aria-label="Your account">
            {nameOf(user)[0].toUpperCase()}
          </button>
        ) : (
          <Link className="login on-wide" href="/login" style={{ visibility: user === null ? undefined : "hidden" }}>
            Log in
          </Link>
        )}
        {landing && (
          <Link className="button primary" href="/browse">
            Start watching
          </Link>
        )}
      </div>

      <div
        id="jobs-menu"
        className="menu"
        popover="auto"
        onClick={(e) => {
          if ((e.target as Element).closest("a")) e.currentTarget.hidePopover();
        }}
      >
        <div className="menu-pages on-phone">
          {pages}
          {user ? <button onClick={logOut}>Log out</button> : <Link href="/login">Log in</Link>}
        </div>
        <div>
          <ul>
            {genres.map((g) => (
              <li key={g.id}>
                <Link
                  className={g === shown ? "on" : undefined}
                  href={`/browse/${g.id}`}
                  aria-current={g.id === job?.id ? "true" : undefined}
                  onClick={() => onQuery?.("")}
                  onPointerEnter={() => setPointed(g)}
                  onFocus={() => setPointed(g)}
                >
                  <i style={{ background: g.dot }} />
                  <b>{g.job}</b>
                  <span>{inGenre(g.id).length} videos</span>
                </Link>
              </li>
            ))}
          </ul>
          <Link className="compare" href="/#jobs">
            Compare demand for all ten jobs
          </Link>
        </div>
        <div className="preview on-wide">
          <p>
            <b>{shown.job}</b>
            {shown.does}
          </p>
          <Link href={`/watch/${first.id}`}>
            <span className="thumb">
              <img src={poster(first.id)} alt="" />
              <span className="round solid">
                <Icon name="play" size={20} />
              </span>
            </span>
            <b>{first.title}</b>
            <span className="channel">{first.channel}</span>
          </Link>
        </div>
      </div>

      {user && (
        <div id="account-menu" className="menu account-menu" popover="auto">
          <p>
            <b>{nameOf(user)}</b>
            {user.email}
          </p>
          <button onClick={logOut}>Log out</button>
        </div>
      )}
    </header>
  );
}
