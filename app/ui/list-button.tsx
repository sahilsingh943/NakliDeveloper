"use client";

import { useMyList } from "../lib/store.ts";
import { Icon } from "./icons.tsx";

export function ListButton({ id, round = false }: { id: string; round?: boolean }) {
  const { ids, toggle } = useMyList();
  const saved = ids.includes(id);
  const label = saved ? "Remove from My List" : "Add to My List";
  return (
    <button
      className={round ? "round" : "button soft"}
      aria-label={round ? label : undefined}
      title={round ? label : undefined}
      onClick={() => toggle(id)}
    >
      <Icon name={saved ? "check" : "plus"} size={18} />
      {!round && (saved ? "In My List" : "My List")}
    </button>
  );
}
