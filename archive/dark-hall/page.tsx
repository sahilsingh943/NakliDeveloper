import { Eyes } from "./eyes.tsx";
import { Play } from "./play.tsx";
import { Showcase } from "./showcase.tsx";

export default function Home() {
  return (
    <>
      <div className="hero">
        <header>
          <span className="logo">Nakli Developer</span>
          <nav aria-label="Main">
            <a href="#genres">Genres</a>
            <a href="#notes">Notes</a>
          </nav>
        </header>
        <div className="copy">
          <h1>Nakli se asli developer.</h1>
          <p>
            The best engineering videos on YouTube, sorted like a streaming service. Pick a field,
            press play, and keep notes beside the video.
          </p>
          <a className="cta" id="start" href="#genres">
            <Play />
            Start watching
          </a>
        </div>
        <Eyes restOn="start" />
      </div>
      <main>
        <Showcase />
      </main>
      <footer>
        <h2 lang="hi-Latn">Aaj kya seekhna hai?</h2>
        <a className="cta" href="#genres">
          <Play />
          Start watching
        </a>
      </footer>
    </>
  );
}
