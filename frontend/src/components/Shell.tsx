"use client";
/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { Health } from "@/lib/api";
import { usePoll } from "@/lib/usePoll";
import { BookIcon, HomeIcon, LinkIcon, PlusIcon, PulseIcon } from "./icons";

const NAV = [
  { href: "/dashboard", label: "Dashboard", Icon: HomeIcon },
  { href: "/new", label: "New pot", Icon: PlusIcon },
  { href: "/activity", label: "Activity", Icon: PulseIcon },
  { href: "/channels", label: "Channels", Icon: LinkIcon },
  { href: "/guide", label: "How it works", Icon: BookIcon },
];

export function Shell({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const { data: health, error } = usePoll<Health>("/health");
  const nodes = Object.values(health ?? {});
  const up = nodes.filter((n) => n.up).length;
  const good = !error && nodes.length > 0 && up === nodes.length;
  const here = path.startsWith("/pots/") ? "Pot" : NAV.find((n) => n.href === path)?.label ?? "Page";
  return (
    <div className="app">
      <aside className="rail">
        <Link className="brand" href="/">
          <img src="/logo.svg" alt="" width={34} height={34} />
          Kinfund
        </Link>
        <nav>
          {NAV.map(({ href, label, Icon }) => (
            <Link key={href} href={href} className={path === href ? "on" : ""}>
              <Icon />
              {label}
            </Link>
          ))}
        </nav>
        <div className="net">
          <span className={`dot${good ? "" : " warn"}`} />
          <div>
            <b>CKB testnet</b>
            <small>Test funds only</small>
          </div>
        </div>
      </aside>
      <main>
        <div className="topbar">
          <div className="crumbs">
            <Link href="/dashboard">Home</Link>
            <span>›</span>
            <b>{here}</b>
          </div>
          <div className="status-pill">
            <span className={`dot${good ? "" : " warn"}`} />
            {error ? "Backend not reachable" : nodes.length ? `${up} of ${nodes.length} nodes online` : "Connecting…"}
          </div>
        </div>
        {children}
      </main>
    </div>
  );
}
