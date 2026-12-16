import type { Campaign, Rates } from "@/lib/api";
import { usd } from "@/lib/format";

const CELLS = 30;

// A row of cells filled token by token, sized by each token's share of the goal.
export function Mix({ campaign, rates, cells = CELLS }: { campaign: Campaign; rates?: Rates; cells?: number }) {
  const parts = Object.entries(campaign.byToken).map(([token, amount]) => [token, amount * (rates?.[token]?.usd ?? 0)] as const);
  const held = parts.reduce((sum, [, value]) => sum + value, 0);
  const full = Math.max(campaign.goalUsd, held);
  const fill: string[] = [];
  let sum = 0;
  for (const [token, value] of campaign.state === "refunded" ? [] : parts) {
    sum += value;
    const upTo = Math.max(fill.length + 1, Math.round((sum / full) * cells));
    while (fill.length < Math.min(upTo, cells)) fill.push(token);
  }
  return (
    <div className="cells" role="img" aria-label={`${campaign.progressPercent}% of ${usd(campaign.goalUsd)}`}>
      {Array.from({ length: cells }, (_, i) => <i key={i} className={fill[i] ?? ""} />)}
    </div>
  );
}
