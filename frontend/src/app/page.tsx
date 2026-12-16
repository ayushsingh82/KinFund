/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { Coin } from "@/components/Coin";
import "./landing.css";

const PLEDGES = [
  { who: "Ravi · Dubai", token: "TUSD", amount: "20", tone: "blue" },
  { who: "Meera · London", token: "CKB", amount: "90", tone: "pink" },
  { who: "Dev · Toronto", token: "RUSD", amount: "15", tone: "mint" },
];

const STEPS = [
  { n: "1", tone: "blue", title: "Open a pot", text: "Name what it is for, who receives it, the goal in dollars and how long it stays open." },
  { n: "2", tone: "mint", title: "Everyone chips in", text: "Each relative gets a Fiber invoice in the token they already hold. Their payment is held, not yet taken." },
  { n: "3", tone: "pink", title: "All or nothing", text: "Goal met: every held payment is released. Goal missed: every one goes back." },
];

const USES = ["School fees", "Medical bills", "Roof repairs", "Wedding costs", "A parent's rent", "Festival gifts", "Funeral costs", "A new phone for Grandma"];

export default function Landing() {
  return (
    <div className="landing">
      <header>
        <Link className="brand" href="/">
          <img src="/logo.svg" alt="" width={36} height={36} />
          Kinfund
        </Link>
        <Link className="btn ink" href="/dashboard">Open the app</Link>
      </header>

      <section className="lead">
        <div>
          <h1>Many hands.<br />Many tokens.<br /><mark>One goal.</mark></h1>
          <p>Family abroad chips in for one thing back home, each in their own token, over Fiber Network. The money moves only if the whole goal is met.</p>
          <div className="lead-actions">
            <Link className="btn green" href="/new">Start a pot</Link>
            <a href="#how">How it works ↓</a>
          </div>
        </div>
        <div className="scene" aria-label="Example: three relatives filling one pot">
          {PLEDGES.map((p) => (
            <div key={p.who} className={`slip ${p.tone}`}>
              <Coin token={p.token} size={40} />
              <span>{p.who}</span>
              <b>{p.amount} {p.token}</b>
            </div>
          ))}
          <div className="jar">
            <span className="kicker">Asha&apos;s school fee · example</span>
            <strong>All in, or all back</strong>
            <div className="cells">
              {Array.from({ length: 18 }, (_, i) => <i key={i} className={i < 7 ? "TUSD" : i < 9 ? "CKB" : i < 15 ? "RUSD" : ""} />)}
            </div>
          </div>
        </div>
      </section>

      <section id="how">
        <h2>How it works</h2>
        <div className="steps">
          {STEPS.map((s) => (
            <article key={s.n} className={s.tone}>
              <span>{s.n}</span>
              <h3>{s.title}</h3>
              <p>{s.text}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="uses">
        <h2>What families pool for</h2>
        <ul>{USES.map((u) => <li key={u}>{u}</li>)}</ul>
      </section>

      <section className="honest">
        <div>
          <h2>What this demo does, and does not</h2>
          <p>Better to know before you try it.</p>
        </div>
        <ul>
          <li><b>Testnet only.</b> No real money is involved.</li>
          <li><b>You trust the app.</b> It holds the key that releases or returns each payment.</li>
          <li><b>No swapping.</b> Each token arrives as the token that was sent.</li>
          <li><b>Demo rates.</b> Dollar values are fixed examples, not market prices.</li>
          <li><b>Short pots.</b> A pot stays open for two hours at most.</li>
        </ul>
      </section>

      <footer>
        <span>Kinfund · built on Fiber Network, CKB testnet</span>
        <Link href="/dashboard">Open the app →</Link>
      </footer>
    </div>
  );
}
