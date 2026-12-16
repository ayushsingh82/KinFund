"use client";
import Link from "next/link";
import { use, useEffect, useState } from "react";
import { Coin } from "@/components/Coin";
import { Mix } from "@/components/Mix";
import { useToast } from "@/components/Toast";
import { api, remember, saved, type CampaignDetail, type Pledge, type Rates } from "@/lib/api";
import { STATE, STATUS, WHO, clock, num, usd } from "@/lib/format";
import { usePoll } from "@/lib/usePoll";

export default function PotPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const path = `/campaigns/${encodeURIComponent(id)}`;
  const { data: pot, error, reload } = usePoll<CampaignDetail>(path);
  const { data: rates } = usePoll<{ tokens: Rates }>("/rates", 60_000);
  const toast = useToast();
  const [form, setForm] = useState({ name: "", amount: "", token: "CKB" });
  const [demoKey, setDemoKey] = useState("");
  const [organiserKey, setOrganiserKey] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setDemoKey(saved("demoKey"));
    setOrganiserKey(saved("organiser." + id));
  }, [id]);

  async function act(work: () => Promise<unknown>, done: string) {
    setBusy(true);
    try {
      await work();
      toast(done);
      await reload();
    } catch (err) {
      toast((err as Error).message, true);
    }
    setBusy(false);
  }

  const chipIn = (e: React.FormEvent) => {
    e.preventDefault();
    act(async () => {
      await api(`${path}/pledges`, { name: form.name, token: form.token, amount: Number(form.amount) });
      setForm({ ...form, name: "", amount: "" });
    }, "Invoice made. Pay it from your Fiber wallet.");
  };
  const pay = (p: Pledge, node: string) => act(() => api(`${path}/pledges/${p.id}/pay`, { node }, { "x-demo-key": demoKey }), "Payment sent. It is held until the goal is met.");
  const refund = () => confirm("Close this pot and refund every held payment?") && act(() => api(`${path}/cancel`, { organiserKey }), "Pot closed and refunded.");

  if (!pot) return <p className="empty">{error || "Loading…"}</p>;
  const open = pot.state === "open";
  const rate = rates?.tokens[form.token];

  return (
    <>
      <Link className="back" href="/dashboard">← My pots</Link>
      <header className="title with-tags">
        <div>
          <h1>{pot.title}</h1>
          <p>{pot.beneficiary ? `For ${pot.beneficiary}` : "Family pot"}{pot.description ? ` · ${pot.description}` : ""}</p>
        </div>
        <span className={`tag ${pot.state}`}>{STATE[pot.state]}</span>
      </header>

      <section className="split">
        <div>
          <div className="panel">
            <span className="kicker muted">Goal</span>
            <div className="figure">{usd(pot.goalUsd)}</div>
            <hr />
            <span className="kicker muted">Raised</span>
            <div className="raised">
              <div><b>{usd(pot.raisedUsd)}</b> of {usd(pot.goalUsd)}</div>
              <div className="pct"><b>{pot.progressPercent}%</b><small>{open ? `${clock(pot.secondsLeft)} left` : STATE[pot.state]}</small></div>
            </div>
            <Mix campaign={pot} rates={rates?.tokens} />
            <div className="legend">
              {Object.entries(pot.byToken).map(([t, a]) => <span key={t} className="pill"><Coin token={t} size={20} />{num(a)} {t}</span>)}
            </div>
            {open && organiserKey && <button className="btn soft" disabled={busy} onClick={refund}>Close and refund</button>}
          </div>

          <div className="panel">
            <div className="panel-head"><h2>Who chipped in</h2><span className="muted">{pot.pledges.length} pledge{pot.pledges.length === 1 ? "" : "s"}</span></div>
            {pot.pledges.map((p) => (
              <div key={p.id} className="row card-row pledge">
                <Coin token={p.token} size={34} />
                <span className="grow"><b>{p.name}</b><small>{num(p.amount)} {p.token} · {usd(p.usd)}</small></span>
                <span className={`tag ${p.status}`}>{STATUS[p.status]}</span>
                {open && p.status === "Open" && (
                  <span className="actions">
                    <button className="mini" onClick={() => navigator.clipboard.writeText(p.invoice).then(() => toast("Invoice copied."))}>Copy invoice</button>
                    {["relative-a", "relative-b"].map((n) => <button key={n} className="mini" data-node={n} disabled={busy} onClick={() => pay(p, n)}>Pay from {WHO[n]}</button>)}
                  </span>
                )}
              </div>
            ))}
            {!pot.pledges.length && <p className="empty">No one yet. Add the first pledge.</p>}
          </div>
        </div>

        <div>
          {open && (
            <form className="panel form" onSubmit={chipIn} id="pledge">
              <h2>Chip in</h2>
              <label>Your name<input name="name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} maxLength={100} required /></label>
              <div className="choices">
                {Object.keys(rates?.tokens ?? {}).map((t) => (
                  <button key={t} type="button" data-token={t} className={form.token === t ? "on" : ""} onClick={() => setForm({ ...form, token: t })}>
                    <Coin token={t} size={26} />{t}
                  </button>
                ))}
              </div>
              <label>Amount<input name="amount" type="number" min="0.00000001" step="any" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} required /></label>
              {rate && <small>{usd(Number(form.amount) * rate.usd)} at a demo rate · max {num(rate.maxPledge)} {form.token}</small>}
              <button className="btn green" disabled={busy}>Get my invoice</button>
            </form>
          )}
          <details className="panel">
            <summary>Demo key</summary>
            <p>Needed only for “Pay from”. Paste the contents of <code>backend/.demo-key</code>.</p>
            <input id="demo-key" type="password" autoComplete="off" value={demoKey} onChange={(e) => { setDemoKey(e.target.value); remember("demoKey", e.target.value.trim()); }} />
          </details>
        </div>
      </section>
    </>
  );
}
