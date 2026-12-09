// Mock data for the dashboard. Deterministic, so screenshots stay stable.

export type Role = "admin" | "editor" | "viewer";
export type Status = "active" | "invited" | "suspended";

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  status: Status;
  team: string;
  joined: string; // ISO date
  lastSeen: number; // minutes ago
}

const FIRST = [
  "Ada",
  "Alan",
  "Grace",
  "Linus",
  "Margaret",
  "Ken",
  "Barbara",
  "Dennis",
  "Radia",
  "Tim",
  "Frances",
  "Edsger",
  "Katherine",
  "Guido",
  "Hedy",
  "Bjarne",
  "Annie",
  "Donald",
  "Sophie",
  "Brendan",
];
const LAST = [
  "Lovelace",
  "Turing",
  "Hopper",
  "Torvalds",
  "Hamilton",
  "Thompson",
  "Liskov",
  "Ritchie",
  "Perlman",
  "Berners-Lee",
  "Allen",
  "Dijkstra",
  "Johnson",
  "van Rossum",
  "Lamarr",
  "Stroustrup",
  "Easley",
  "Knuth",
  "Wilson",
  "Eich",
];
const TEAMS = ["Platform", "Design", "Growth", "Support", "Data"];
const ROLES: Role[] = ["admin", "editor", "editor", "viewer", "viewer", "viewer"];
const STATUSES: Status[] = ["active", "active", "active", "active", "invited", "suspended"];

function rng(seed: number) {
  return () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 2 ** 32;
  };
}

export function makeUsers(count = 64): User[] {
  const r = rng(42);
  const pick = <T>(xs: T[]) => xs[Math.floor(r() * xs.length)];
  return Array.from({ length: count }, (_, i) => {
    const first = pick(FIRST);
    const last = pick(LAST);
    const joined = new Date(2024, 0, 1 + Math.floor(r() * 700));
    return {
      id: `u${String(i + 1).padStart(3, "0")}`,
      name: `${first} ${last}`,
      email: `${first}.${last}`.toLowerCase().replace(/[^a-z.]/g, "") + `${i}@acme.dev`,
      role: pick(ROLES),
      status: pick(STATUSES),
      team: pick(TEAMS),
      joined: joined.toISOString().slice(0, 10),
      lastSeen: Math.floor(r() * 60 * 24 * 14),
    };
  });
}

export const TEAM_OPTIONS = TEAMS.map((t) => ({ value: t, label: t }));
export const ROLE_OPTIONS = [
  { value: "admin", label: "Admin", description: "Full access, billing included" },
  { value: "editor", label: "Editor", description: "Can change content" },
  { value: "viewer", label: "Viewer", description: "Read only" },
];

export function lastSeenText(minutes: number) {
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes} min ago`;
  if (minutes < 60 * 24) return `${Math.floor(minutes / 60)} h ago`;
  return `${Math.floor(minutes / 60 / 24)} d ago`;
}
