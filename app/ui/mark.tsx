/** A play button that is also a command prompt. */
export function Mark() {
  return (
    <svg width="28" height="28" viewBox="0 0 28 28" aria-hidden="true">
      <rect width="28" height="28" rx="7" fill="var(--mark)" />
      <path d="M7.5 8v11l8-5.5z" fill="var(--page)" />
      <path d="M16.5 19h5" stroke="var(--page)" strokeWidth="2.4" strokeLinecap="round" />
    </svg>
  );
}
