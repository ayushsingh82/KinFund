"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Coin } from "@/components/Coin";
import { api, type Campaign, type CampaignDetail, type Pledge } from "@/lib/api";
import { STATUS, num, usd } from "@/lib/format";
import { usePoll } from "@/lib/usePoll";

type Row = Pledge & { potId: string; pot: string };

export default function Activity() {
  const { data: pots, error } = usePoll<Campaign[]>("/campaigns", 8000);
  const [rows, setRows] = useState<Row[]>();

  useEffect(() => {
    if (!pots) return;
    let current = true;
    const latest = [...pots].sort((a, b) => b.createdAt - a.createdAt).slice(0, 12);
    Promise.all(latest.map((p) => api<CampaignDetail>(`/campaigns/${p.id}`)))
      .then((all) => current && setRows(all.flatMap((c) => [...c.pledges].reverse().map((p) => ({ ...p, potId: c.id, pot: c.title })))))
      .catch(() => {});
    return () => { current = false; };
  }, [pots]);

  return (
    <>
      <header className="title">
        <h1>Activity</h1>
        <p>Every pledge in the 12 newest pots, newest pot first.</p>
      </header>
      <section className="panel">
        {rows?.map((r) => (
          <Link key={`${r.potId}-${r.id}`} className="row card-row" href={`/pots/${r.potId}`}>
            <Coin token={r.token} size={34} />
            <span className="grow"><b>{r.name}</b><small>{r.pot}</small></span>
            <span className={`tag ${r.status}`}>{STATUS[r.status]}</span>
            <span className="amount"><b>{num(r.amount)} {r.token}</b><small>{usd(r.usd)}</small></span>
          </Link>
        ))}
        {!rows?.length && <p className="empty">{error ? "The backend is not reachable." : rows ? "No pledges yet." : "Loading…"}</p>}
      </section>
    </>
  );
}
