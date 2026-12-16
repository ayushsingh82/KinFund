export type Token = string;
export type CampaignState = "open" | "releasing" | "refunding" | "released" | "refunded";
export type PledgeStatus = "Open" | "Received" | "Paid" | "Cancelled" | "Expired";

export interface Campaign {
  id: string;
  title: string;
  beneficiary?: string;
  description?: string;
  goalUsd: number;
  raisedUsd: number;
  state: CampaignState;
  createdAt: number;
  deadline: number;
  progressPercent: number;
  secondsLeft: number;
  byToken: Record<Token, number>;
}

export interface Pledge {
  id: string;
  name: string;
  token: Token;
  amount: number;
  usd: number;
  invoice: string;
  status: PledgeStatus;
}

export type CampaignDetail = Campaign & { pledges: Pledge[] };
export type Rates = Record<Token, { usd: number; maxPledge: number }>;
export type Health = Record<string, { up: boolean; channels?: { token: Token; ready: boolean; canSend: number; canReceive: number }[] }>;

export async function api<T>(path: string, body?: unknown, headers: Record<string, string> = {}): Promise<T> {
  const res = await fetch("/api" + path, body === undefined ? { cache: "no-store" } : {
    method: "POST",
    headers: { "Content-Type": "application/json", ...headers },
    body: JSON.stringify(body),
  });
  const out = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(out.error ?? "the backend is not reachable");
  return out as T;
}

// Keys live only in this browser.
export const saved = (key: string) => (typeof window === "undefined" ? "" : localStorage.getItem("kinfund." + key) ?? "");
export const remember = (key: string, value: string) => localStorage.setItem("kinfund." + key, value);
