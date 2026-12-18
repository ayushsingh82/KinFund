"use client";
import type { Campaign } from "@/lib/api";
import { usd } from "@/lib/format";
import { usePoll } from "@/lib/usePoll";

// Real figures from the backend. Hidden when it cannot be reached.
export function LiveStats() {
  const { data: pots } = usePoll<Campaign[]>("/campaigns", 15_000);
  if (!pots?.length) return null;
  const sent = pots.filter((p) => p.state === "released");
  const stats = [
    { label: "Pots opened", value: String(pots.length) },
    { label: "Goals reached", value: String(sent.length) },
    { label: "Sent home (test funds)", value: usd(sent.reduce((s, p) => s + p.raisedUsd, 0)) },
  ];
  return (
    <section className="stats" aria-label="Live from testnet">
      {stats.map((s) => <div key={s.label}><strong>{s.value}</strong><span>{s.label}</span></div>)}
    </section>
  );
}
