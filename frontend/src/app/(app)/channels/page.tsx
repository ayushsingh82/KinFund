"use client";
import { Coin } from "@/components/Coin";
import type { Health } from "@/lib/api";
import { WHO, num } from "@/lib/format";
import { usePoll } from "@/lib/usePoll";

export default function Channels() {
  const { data: health = {} } = usePoll<Health>("/health");
  return (
    <>
      <header className="title">
        <h1>Channels</h1>
        <p>What each Fiber node can send and receive right now.</p>
      </header>
      <section className="cards">
        {Object.entries(health).map(([name, node]) => (
          <div key={name} className="panel">
            <div className="panel-head"><h2>{WHO[name] ?? name}</h2><span className={`tag ${node.up ? "Paid" : "Expired"}`}>{node.up ? "Online" : "Offline"}</span></div>
            {node.channels?.map((c, i) => (
              <div key={i} className="row card-row">
                <Coin token={c.token} size={34} />
                <span className="grow"><b>{c.token}</b><small>{c.ready ? "Ready" : "Not ready"}</small></span>
                <span className="amount"><b>{num(c.canSend)}</b><small>can send</small></span>
                <span className="amount"><b>{num(c.canReceive)}</b><small>can receive</small></span>
              </div>
            ))}
          </div>
        ))}
      </section>
    </>
  );
}
