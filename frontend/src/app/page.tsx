/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { Coin } from "@/components/Coin";
import { LiveStats } from "@/components/LiveStats";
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

const WHY = [
  { tone: "mint", title: "Held, not taken", text: "A Fiber hold invoice locks each payment on its way. It settles only when the goal is met." },
  { tone: "blue", title: "Pay in what you hold", text: "CKB and stable tokens fill the same pot. Each arrives as the token that was sent." },
  { tone: "pink", title: "Everyone can see", text: "Each pot shows who chipped in, how much, and whether it was sent or returned." },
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
        <nav>
          <a href="#how">How it works</a>
          <a href="#why">Why Fiber</a>
          <a href="#try">Try it</a>
          <Link className="btn ink" href="/dashboard">Open the app</Link>
        </nav>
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

      <LiveStats />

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

      <section id="why">
        <h2>Why it runs on Fiber</h2>
        <div className="steps">
          {WHY.map((w) => (
            <article key={w.title} className={w.tone}>
              <h3>{w.title}</h3>
              <p>{w.text}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="uses">
        <h2>What families pool for</h2>
        <ul>{USES.map((u) => <li key={u}>{u}</li>)}</ul>
      </section>

      <section id="try" className="cta">
        <div>
          <h2>Try it on testnet</h2>
          <p>Open a pot, get a real Fiber invoice and watch the pot fill.</p>
        </div>
        <div className="lead-actions">
          <Link className="btn green" href="/new">Start a pot</Link>
          <Link href="/guide">Read the steps →</Link>
        </div>
      </section>

      <footer>
        <div className="foot-brand">
          <b><img src="/logo.svg" alt="" width={28} height={28} />Kinfund</b>
          <p>Family chip-in for one bill back home. All in, or all back.</p>
        </div>
        <div>
          <h4>Product</h4>
          <Link href="/dashboard">Dashboard</Link>
          <Link href="/new">New pot</Link>
          <Link href="/activity">Activity</Link>
          <Link href="/channels">Channels</Link>
        </div>
        <div>
          <h4>Resources</h4>
          <Link href="/guide">How it works</Link>
          <a href="https://youtu.be/aj9T-f7pM8Q">Demo video</a>
          <a href="https://github.com/ayushsingh82/KinFund">GitHub</a>
          <a href="https://www.fiber.world">Fiber Network</a>
        </div>
        <div className="foot-base">
          <span>© 2026 Kinfund · MIT License</span>
          <span>Built on Fiber Network · CKB testnet</span>
        </div>
      </footer>
    </div>
  );
}
