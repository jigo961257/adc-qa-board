import { AutoRefresh } from "@/components/AutoRefresh";
import { ResultsView } from "@/components/ResultsView";
import { getStats } from "@/lib/queries";

/** Async server component: totals and percentages only, never names or emails. */
export async function Results() {
  const stats = await getStats();

  return (
    <>
      <ResultsView stats={stats} />
      <AutoRefresh seconds={5} />
    </>
  );
}
