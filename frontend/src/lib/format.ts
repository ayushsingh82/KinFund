import type { CampaignState, PledgeStatus } from "./api";

export const usd = (n: number) => "$" + (n || 0).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 4 });
export const num = (n: number) => (n || 0).toLocaleString("en-US", { maximumFractionDigits: 8 });
export const clock = (s: number) => (s >= 3600 ? `${Math.floor(s / 3600)}h ${Math.floor((s % 3600) / 60)}m` : `${Math.floor(s / 60)}m ${String(s % 60).padStart(2, "0")}s`);
export const isLive = (state: CampaignState) => state !== "released" && state !== "refunded";

export const STATE: Record<CampaignState, string> = { open: "Collecting", releasing: "Sending", refunding: "Refunding", released: "Sent", refunded: "Refunded" };
export const STATUS: Record<PledgeStatus, string> = { Open: "Waiting for payment", Received: "Held", Paid: "Sent", Cancelled: "Refunded", Expired: "Expired" };
export const WHO: Record<string, string> = { family: "Family node", "relative-a": "Relative A", "relative-b": "Relative B" };
