import { genreOf, type Video } from "../lib/catalog.ts";

export function Tag({ video }: { video: Video }) {
  const genre = genreOf(video);
  if (!genre) return null;
  return (
    <span className="tag" style={{ background: genre.tint }}>
      {genre.name}
    </span>
  );
}
