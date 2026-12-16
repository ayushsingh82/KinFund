"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Coin } from "@/components/Coin";
import { useToast } from "@/components/Toast";
import { api, remember, type CampaignDetail } from "@/lib/api";
import { usd } from "@/lib/format";

export default function NewPot() {
  const router = useRouter();
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  const [f, setF] = useState({ title: "", beneficiary: "", description: "", goalUsd: "1", minutes: "60" });
  const field = (name: keyof typeof f) => ({ value: f[name], onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setF({ ...f, [name]: e.target.value }) });

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      const pot = await api<CampaignDetail & { organiserKey: string }>("/campaigns", {
        title: f.title, beneficiary: f.beneficiary || undefined, description: f.description || undefined, goalUsd: Number(f.goalUsd), minutes: Number(f.minutes),
      });
      remember("organiser." + pot.id, pot.organiserKey);
      toast("Pot opened. The organiser key is saved in this browser.");
      router.push(`/pots/${pot.id}`);
    } catch (err) {
      toast((err as Error).message, true);
      setBusy(false);
    }
  }

  return (
    <>
      <header className="title">
        <h1>Start a pot</h1>
        <p>All or nothing: if the goal is not met in time, every payment goes back.</p>
      </header>
      <section className="split">
        <form className="panel form" onSubmit={submit}>
          <h2>Terms</h2>
          <label>What is it for?<input {...field("title")} maxLength={100} required placeholder="Asha's school fee" /></label>
          <label>Who receives it?<input {...field("beneficiary")} maxLength={100} placeholder="Mum, in Pune" /></label>
          <label>A note for the family<textarea {...field("description")} maxLength={500} rows={3} placeholder="Term starts Monday" /></label>
          <div className="two">
            <label>Goal in US dollars<input {...field("goalUsd")} type="number" min="0.0001" step="any" required /></label>
            <label>Open for (minutes)<input {...field("minutes")} type="number" min="1" max="120" required /></label>
          </div>
          <button className="btn green" disabled={busy}>Open the pot</button>
        </form>
        <div className="panel">
          <div className="panel-head"><h2>Preview</h2><span className="muted">{f.minutes || 0} min</span></div>
          <div className="ticket">
            <span className="kicker">Family pot</span>
            <h3>{f.title || "Your pot"}</h3>
            <strong>{usd(Number(f.goalUsd))}</strong>
            <p>{f.beneficiary ? `For ${f.beneficiary}` : "For someone back home"}</p>
            <div className="ticket-coins">
              {["CKB", "RUSD", "TUSD"].map((t) => <Coin key={t} token={t} size={34} />)}
              <span>any of these</span>
            </div>
          </div>
          <ul className="rules">
            <li>Goal met: every held payment is released.</li>
            <li>Goal missed: every held payment is returned.</li>
          </ul>
        </div>
      </section>
    </>
  );
}
