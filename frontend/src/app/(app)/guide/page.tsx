import Link from "next/link";

const STEPS = [
  { title: "Open a pot", text: "Say what it is for, who receives it, the goal in dollars and a deadline of up to two hours." },
  { title: "Get an invoice", text: "Each relative picks CKB or a stable token and an amount. The family node issues a Fiber hold invoice." },
  { title: "Pay it", text: "In this demo, paste the demo key on the pot page and pay from Relative A or Relative B. The payment shows as Held." },
  { title: "Release or refund", text: "Goal met: every held payment is settled to the family. Deadline passed or pot cancelled: every one goes back." },
];

export default function Guide() {
  return (
    <>
      <header className="title">
        <h1>How it works</h1>
        <p>From an empty pot to money sent, in four steps.</p>
      </header>
      <section className="panel">
        {STEPS.map((s, i) => (
          <div key={s.title} className="row card-row">
            <span className="letter">{i + 1}</span>
            <span style={{ flex: 1 }}><b>{s.title}</b><small>{s.text}</small></span>
          </div>
        ))}
        <Link className="btn green" style={{ marginTop: 18 }} href="/new">Start a pot</Link>
      </section>
    </>
  );
}
