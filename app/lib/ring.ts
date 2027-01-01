/** Folds a distance on a ring of `count` places into the shorter way round. */
export function shortWay(distance: number, count: number): number {
  const ahead = ((distance % count) + count) % count;
  return ahead > count / 2 ? ahead - count : ahead;
}
