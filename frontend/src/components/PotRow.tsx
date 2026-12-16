import Link from "next/link";
import type { Campaign, Rates } from "@/lib/api";
import { STATE, clock, isLive, usd } from "@/lib/format";
import { Coin } from "./Coin";
import { Mix } from "./Mix";

export function PotRow({ pot, rates }: { pot: Campaign; rates?: Rates }) {
  const tokens = Object.keys(pot.byToken);
  return (
    <Link className="row card-row" href={`/pots/${pot.id}`}>
      <span className="stack">
        {tokens.length ? tokens.map((t) => <Coin key={t} token={t} />) : <span className="letter">{pot.title.trim()[0]?.toUpperCase()}</span>}
      </span>
      <span className="grow">
        <b>{pot.title}</b>
        <small>{pot.beneficiary ? `For ${pot.beneficiary}` : "Family pot"}</small>
      </span>
      <span className="progress">
        <Mix campaign={pot} rates={rates} cells={20} />
        <small>{isLive(pot.state) && pot.secondsLeft ? `${clock(pot.secondsLeft)} left` : STATE[pot.state]}</small>
      </span>
      <span className="amount">
        <b>{usd(pot.raisedUsd)}</b>
        <small>of {usd(pot.goalUsd)}</small>
      </span>
    </Link>
  );
}
