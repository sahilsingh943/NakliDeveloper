import Link from "next/link";
import { genres } from "../lib/catalog.ts";
import { Mark } from "./mark.tsx";

export function Footer() {
  return (
    <footer>
      <div className="footer-brand">
        <Link className="logo" href="/" aria-label="Nakli Developer, home">
          <Mark />
          <span>Nakli Developer</span>
        </Link>
        <p className="tagline" lang="hi-Latn">
          Nakli se asli,
          <br />
          ek video at a time.
        </p>
      </div>

      <nav className="footer-jobs" aria-labelledby="footer-jobs">
        <h2 id="footer-jobs">Jobs</h2>
        <ul>
          {genres.map((g) => (
            <li key={g.id}>
              <Link href={`/browse/${g.id}`}>
                <i style={{ background: g.dot }} />
                {g.job}
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      <nav aria-labelledby="footer-watch">
        <h2 id="footer-watch">Watch</h2>
        <ul>
          <li>
            <Link href="/browse">Browse</Link>
          </li>
          <li>
            <Link href="/browse/my-list">My List</Link>
          </li>
          <li>
            <Link href="/#jobs">Top 10 jobs</Link>
          </li>
          <li>
            <Link href="/#questions">Questions</Link>
          </li>
        </ul>
      </nav>

      <div className="small">
        <p>Videos play from YouTube and belong to the people who made them.</p>
        <p>Without an account, your notes and My List stay in this browser.</p>
      </div>
    </footer>
  );
}
