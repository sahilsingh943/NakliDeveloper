import Link from "next/link";
import { findVideo, genres, poster, search, videos, type Genre, type GenreId } from "./lib/catalog.ts";
import { Pill } from "./pill.tsx";
import { BrandIcon, type Brand } from "./ui/brands.tsx";
import { Coverflow } from "./ui/coverflow.tsx";
import { Footer } from "./ui/footer.tsx";
import { Icon } from "./ui/icons.tsx";
import { Nav } from "./ui/nav.tsx";

const shown = findVideo("kCc8FmEb1nY")!;
// Chapters of that video, used as the sample notes in the window.
const sample: [string, string][] = [
  ["7:52", "Reading and exploring the data"],
  ["9:28", "Tokenization, train and validation split"],
  ["14:27", "Data loader: batches of chunks of data"],
  ["22:11", "Simplest baseline: a bigram language model"],
];

// Each opens that search on the browse page, so the count is what people find there.
const topics: [Brand, string, string, GenreId][] = [
  ["react", "React", "react", "frontend"],
  ["javascript", "JavaScript", "javascript", "frontend"],
  ["python", "Python", "python", "science"],
  ["sql", "SQL", "sql", "backend"],
  ["docker", "Docker", "docker", "devops"],
  ["kubernetes", "Kubernetes", "kubernetes", "devops"],
  ["agents", "AI agents", "agents", "agentic"],
  ["salesforce", "Apex", "apex", "salesforce"],
];
/** A job's colour, strong on white and pale on black. */
const colour = ({ dot, tint }: Genre) => `light-dark(${dot}, ${tint})`;

const short = [
  "Tn6-PIqc4UM", "uvb00oaa3k8", "PziYflu8cB8", "scEDHsr3APg",
  "i53Gi_K3o7I", "v_uodKAywXA", "5peQThvQmQk", "4stK151g6Cc",
].map((id) => findVideo(id)!);

const channels = [...new Set(videos.map((v) => v.channel))].filter(
  (name) => videos.filter((v) => v.channel === name).length > 1,
);

const assistants: [Brand, string][] = [
  ["chatgpt", "ChatGPT"],
  ["claude", "Claude"],
  ["gemini", "Gemini"],
];

const questions = [
  ["What is Nakli Developer?", "A streaming service for engineering. We arrange good YouTube videos by job and put a notepad next to the player."],
  ["How much does it cost?", "Nothing. You can watch and take notes without an account too."],
  ["Where do the videos come from?", "YouTube. They play in YouTube’s own player, so views and ads still go to the people who made them."],
  ["Which AI can write my notes?", "Any of them. You copy our prompt, ask your AI, and paste the answer. Lines with timestamps become notes you can click and edit."],
  ["Where are my notes saved?", "In your account, so they are on every device where you log in. Without an account they stay in this browser, and clearing your browsing data deletes them."],
];

/** Left: what it is. Right: where the rest of it lives. */
function Head({ title, lead, rest, href, more }: Record<"title" | "lead" | "rest", string> & { href?: string; more?: string }) {
  return (
    <div className="head">
      <div>
        <h2>{title}</h2>
        <p>
          <b>{lead}</b> {rest}
        </p>
      </div>
      {href && (
        <Link className="button plain" href={href}>
          {more} <Icon name="arrow" size={16} />
        </Link>
      )}
    </div>
  );
}

export default function Landing() {
  return (
    <div className="landing">
      <Nav landing />

      <main>
        <section className="hero">
          {/* One star in each job's colour, three times over, kept clear of the headline. */}
          <div className="stars" aria-hidden="true">
            {Array.from({ length: 30 }, (_, i) => (
              <i
                key={i}
                style={{
                  left: `${(i % 2 ? 81 : 0) + ((i * i * 7.3) % 18)}%`,
                  top: `${(i * 61.8 + 6) % 100}%`,
                  width: 2 + (i % 4),
                  background: colour(genres[i % genres.length]),
                }}
              />
            ))}
          </div>
          <h1 aria-label="Nakli se asli developer.">
            Nakli se asli <br />
            <Pill /> developer.
          </h1>
          <p>
            <b>Pick the tech job you want and watch the videos for it.</b>
            <br />
            Your notes stay beside the player, and any AI can help you write them.
          </p>
          <div className="actions centre">
            <Link className="button primary" href="/browse">
              Start watching
            </Link>
            <a className="button plain with-ai" href="#ai-notes">
              <span>
                {assistants.map(([icon]) => (
                  <i key={icon}>
                    <BrandIcon name={icon} size={14} />
                  </i>
                ))}
              </span>
              Take notes with AI
            </a>
          </div>

          <div className="frame strip">
            <p className="cell">Picked by hand from channels like</p>
            <div className="cell">
              <ul>
                {[...channels, ...channels].map((name, i) => (
                  <li key={i} aria-hidden={i >= channels.length || undefined}>
                    {name}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        <section className="section">
          <Head
            title="The video plays here, your notes sit beside it"
            lead="Every note keeps its timestamp."
            rest="Click one and the video goes back there. Leave whenever you like: it waits at the second you stopped."
          />
          <div className="frame">
            <Link className="window" href={`/watch/${shown.id}`} aria-label={`Watch ${shown.title}`}>
              <span className="side">
                <b>Jobs</b>
                {genres.map((g) => (
                  <span key={g.id} className={g.id === shown.genre ? "on" : undefined}>
                    <i style={{ background: g.dot }} />
                    {g.name}
                  </span>
                ))}
              </span>
              <span className="still">
                <img src={poster(shown.id, "wide")} alt="" />
                <span className="round solid">
                  <Icon name="play" size={22} />
                </span>
              </span>
              <span className="sample">
                <b>Notes</b>
                {sample.map(([at, text]) => (
                  <span key={at}>
                    <em>{at}</em>
                    {text}
                  </span>
                ))}
              </span>
            </Link>
          </div>
        </section>

        <div className="section" id="jobs">
          <Coverflow title="Top 10 trending tech jobs" />
          <p className="basis">
            Ordered by the growth each source reports. They count different things in different countries, so use it as
            a guide, not a ranking.
          </p>
        </div>

        <section className="section">
          <Head
            title="Or learn one thing at a time"
            lead="From your first React component to your first AI agent."
            rest="Pick a topic and see its videos."
            href="/browse"
            more="Browse all videos"
          />
          <ul className="frame cells">
            {topics.map(([icon, name, query, job]) => (
              <li key={name}>
                <Link className="cell topic" href={`/browse?q=${query}`}>
                  <b>{name}</b>
                  <span>{search(query).length} videos</span>
                  <i style={{ color: colour(genres.find((g) => g.id === job)!) }}>
                    <BrandIcon name={icon} size={34} />
                  </i>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <section className="section">
          <Head title="Only have ten minutes?" lead="One idea per video," rest="short enough for a chai break." />
          <ul className="frame cells">
            {short.map((v) => (
              <li key={v.id}>
                <Link className="cell clip" href={`/watch/${v.id}`}>
                  <img src={poster(v.id)} alt="" loading="lazy" />
                  <b>{v.title}</b>
                  <span>{v.channel}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <section className="section" id="ai-notes">
          <div className="frame ai">
            <div>
              <h2>Let your AI take the notes</h2>
              <p>
                <b>Use the one you already have.</b> Copy our prompt, ask your AI, and paste the answer. Each line with a
                timestamp becomes a note you can click and edit.
              </p>
              <Link className="button primary" href={`/watch/${shown.id}`}>
                Try it on a video
              </Link>
            </div>
            <figure className="chat cell" aria-label="Example: an AI answer that becomes notes">
              <figcaption>
                {assistants.map(([icon, name]) => (
                  <span key={name}>
                    <BrandIcon name={icon} size={16} /> {name}
                  </span>
                ))}
              </figcaption>
              <p className="asked">Make study notes for this YouTube video: “{shown.title}” by {shown.channel}</p>
              <ul>
                {sample.map(([at, text]) => (
                  <li key={at}>
                    <em>{at}</em> {text}
                  </li>
                ))}
              </ul>
              <p className="pasted">
                <Icon name="check" size={16} /> {sample.length} notes, ready to paste beside the video
              </p>
            </figure>
          </div>
        </section>

        <section className="section questions" id="questions">
          <h2>Questions, answered.</h2>
          <div>
            {questions.map(([q, a]) => (
              <details key={q} name="questions">
                <summary>
                  {q}
                  <Icon name="plus" size={22} />
                </summary>
                <p>{a}</p>
              </details>
            ))}
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
