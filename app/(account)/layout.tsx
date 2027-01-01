import type { ReactNode } from "react";
import { genres, inGenre, poster } from "../lib/catalog.ts";
import { Nav } from "../ui/nav.tsx";

// Three videos from every job, one job after the other, so neighbours differ.
const wall = [0, 1, 2].flatMap((n) => genres.map((g) => inGenre(g.id)[n]));

export default function AccountLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <Nav />
      <main className="account">
        <div>{children}</div>
        <div className="wall" aria-hidden="true">
          <div>
            {wall.map((v) => (
              <img key={v.id} src={poster(v.id)} alt="" loading="lazy" />
            ))}
          </div>
        </div>
      </main>
    </>
  );
}
