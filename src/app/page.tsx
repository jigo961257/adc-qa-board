import { Suspense } from "react";
import { Board } from "@/components/Board";
import { BoardSkeleton } from "@/components/BoardSkeleton";
import { SiteShell } from "@/components/SiteShell";

export default function HomePage() {
  return (
    <SiteShell
      label="// LIVE BOARD"
      title="Ask the speaker"
      intro="Post a question with a nickname. Upvote the ones you want answered first."
    >
      {/* The board reads cookies and the database, so it streams in behind this boundary. */}
      <Suspense fallback={<BoardSkeleton />}>
        <Board />
      </Suspense>
    </SiteShell>
  );
}
