"use client";
import Link from "next/link";
import { useState } from "react";
import { Coin } from "@/components/Coin";
import { ClockIcon, JarIcon, BackIcon, SendIcon } from "@/components/icons";
import { Mix } from "@/components/Mix";
import { PotRow } from "@/components/PotRow";
import type { Campaign, Health, Rates } from "@/lib/api";
import { WHO, clock, isLive, num, usd } from "@/lib/format";
import { usePoll } from "@/lib/usePoll";

export default function Dashboard() {
  const { data: pots = [] } = usePoll<Campaign[]>("/campaigns");
  const { data: health = {} } = usePoll<Health>("/health");
  const { data: rates } = usePoll<{ tokens: Rates }>("/rates", 60_000);
  const [tab, setTab] = useState<"live" | "closed">("live");

  const live = pots.filter((p) => isLive(p.state));
  const closed = pots.filter((p) => !isLive(p.state)).sort((a, b) => b.createdAt - a.createdAt);
  const sent = closed.filter((p) => p.state === "released");
  const next = [...live].sort((a, b) => a.deadline - b.deadline)[0];
  const rows = tab === "live" ? live : closed;

  const tiles = [
    { tone: "blue", label: "Open pots", value: String(live.length), note: "collecting right now", Icon: JarIcon },
    { tone: "mint", label: "Held, not yet moved", value: usd(live.reduce((s, p) => s + p.raisedUsd, 0)), note: "released only at 100%", Icon: ClockIcon },
    { tone: "pink", label: "Sent home", value: usd(sent.reduce((s, p) => s + p.raisedUsd, 0)), note: `${sent.length} pot${sent.length === 1 ? "" : "s"} reached the goal`, Icon: SendIcon },
    { tone: "salmon", label: "Refunded pots", value: String(closed.length - sent.length), note: "nothing was taken", Icon: BackIcon },
  ];

  return (
    <>
      <section className="hero-grid">
        <div className="hero">
          <div className="coins" aria-hidden>
            <Coin token="CKB" size={92} />
            <Coin token="TUSD" size={66} />
            <Coin token="RUSD" size={52} />
          </div>
          <span className="kicker"><span className="dot" />{next ? `Closing soonest · ${clock(next.secondsLeft)}` : "Everyone brings something"}</span>
          <strong>{usd(next?.raisedUsd ?? 0)}{next && <em> of {usd(next.goalUsd)}</em>}</strong>
          <p>{next ? next.title : "No pot is open. Start one for a school fee, a medical bill or a repair back home."}</p>
          {next && <Mix campaign={next} rates={rates?.tokens} />}
          <Link className="btn green" href={next ? `/pots/${next.id}` : "/new"}>{next ? "Chip in" : "Start a pot"}</Link>
        </div>

        <div className="side">
          <span className="kicker">Ready to send</span>
          {Object.entries(health).filter(([n]) => n !== "family").map(([name, node]) => (
            <div key={name} className="who">
              <b>{WHO[name] ?? name}</b>
              {!node.up && <small>Offline</small>}
              {node.channels?.filter((c) => c.ready).map((c) => (
                <div key={c.token} className="who-line">
                  <Coin token={c.token} size={24} />
                  <span>{c.token}</span>
                  <b>{num(c.canSend)}</b>
                </div>
              ))}
            </div>
          ))}
        </div>
      </section>

      <h2 className="section">Across the family</h2>
      <section className="tiles">
        {tiles.map(({ tone, label, value, note, Icon }) => (
          <div key={label} className={`tile ${tone}`}>
            <span className="tile-icon"><Icon /></span>
            <b>{label}</b>
            <strong>{value}</strong>
            <small>{note}</small>
          </div>
        ))}
      </section>

      <section className="panel">
        <div className="panel-head">
          <h2>Pots <span className="muted">({rows.length})</span></h2>
          <div className="tabs">
            {(["live", "closed"] as const).map((t) => (
              <button key={t} className={tab === t ? "on" : ""} onClick={() => setTab(t)}>{t === "live" ? "Live" : "History"}</button>
            ))}
          </div>
          <Link className="btn ink" href="/new">+ New pot</Link>
        </div>
        {rows.map((p) => <PotRow key={p.id} pot={p} rates={rates?.tokens} />)}
        {!rows.length && <p className="empty">{tab === "live" ? "Nothing is collecting. Start a pot to see it here." : "No closed pots yet."}</p>}
      </section>
    </>
  );
}
