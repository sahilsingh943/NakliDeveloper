/** Pupil offset, in % of the pupil's own size, for a target dx/dy pixels from the eye's centre. */
export function gaze(dx: number, dy: number): [number, number] {
  const distance = Math.hypot(dx, dy);
  if (distance === 0) return [0, 0];
  // Close to the eye the pupil eases to the centre instead of snapping from side to side.
  const reach = Math.min(1, distance / 40);
  return [(dx / distance) * 58 * reach, (dy / distance) * 36 * reach];
}
