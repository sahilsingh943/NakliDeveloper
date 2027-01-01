export function Play({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 18" aria-hidden="true">
      <path d="M1 1l14 8-14 8z" fill="currentColor" />
    </svg>
  );
}
