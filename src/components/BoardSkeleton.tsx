/** Shown while the board streams in. Same shapes as the real content, so nothing jumps. */
export function BoardSkeleton() {
  return (
    <div className="flex flex-col gap-8" aria-busy="true" aria-label="Loading the board">
      <div className="card h-80 animate-pulse bg-panel" />
      <div className="flex flex-col gap-4">
        {[0, 1, 2].map((i) => (
          <div key={i} className="card h-28 animate-pulse bg-panel" />
        ))}
      </div>
    </div>
  );
}
