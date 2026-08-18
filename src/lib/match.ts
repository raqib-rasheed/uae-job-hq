import type { MatchSettings } from "./types";

const UAE_RE = /dubai|abu dhabi|united arab|\buae\b|sharjah|ras al khaimah|ajman/;
const FRONTEND_RE = /front[- ]?end|frontend|\breact\b|ui engineer/;
const FULLSTACK_RE = /full[- ]?stack/;
const SENIOR_RE = /\b(senior|staff|lead|principal)\b/;
const JUNIOR_RE = /\b(junior|intern|graduate|entry[- ]?level)\b/;
const AGENCY_RE = /\b(contract|freelance|agency|consultant|part[- ]?time)\b/;
const BACKEND_ONLY_RE = /\bbackend\b/;

export function isUaeLocation(location: string): boolean {
  return UAE_RE.test((location || "").toLowerCase());
}

export function hasReact(text: string): boolean {
  return /\breact(\.js)?\b/.test((text || "").toLowerCase());
}

export function hasTypeScript(text: string): boolean {
  return /typescript|\btype\s*script\b/.test((text || "").toLowerCase());
}

function titleHitsInclude(title: string, include: string[]): boolean {
  const t = title.toLowerCase();
  if (include.some((x) => t.includes(x.toLowerCase()))) return true;
  return FULLSTACK_RE.test(t) && /\breact\b/.test(t);
}

function titleHitsExclude(title: string, exclude: string[]): boolean {
  const t = title.toLowerCase();
  return exclude.some((x) => t.includes(x.toLowerCase()));
}

export function scoreJob(input: {
  title: string;
  location: string;
  company: string;
  content?: string;
  settings: MatchSettings;
}): { match: number; reasons: string[]; exactMatch: boolean; reject: string | null } {
  const { title, location, company, content = "", settings } = input;
  const t = title.toLowerCase();
  const blob = `${title}\n${content}`.toLowerCase();
  const reasons: string[] = [];
  let n = 48;

  if (!isUaeLocation(location)) {
    return { match: 0, reasons: ["Location is not UAE"], exactMatch: false, reject: "not-uae" };
  }
  reasons.push("UAE location");
  n += 22;

  if (titleHitsExclude(title, settings.titleExclude) && !FRONTEND_RE.test(t)) {
    return { match: 20, reasons: ["Title excluded"], exactMatch: false, reject: "title-exclude" };
  }

  const engineering = /\b(software engineer|web engineer|full[- ]?stack|sde|swe)\b/;
  if (!titleHitsInclude(title, settings.titleInclude) && !engineering.test(t)) {
    return { match: 35, reasons: ["Title is not frontend/React"], exactMatch: false, reject: "title" };
  }
  if (titleHitsInclude(title, settings.titleInclude)) {
    reasons.push("Frontend/React title");
    n += 16;
  } else {
    reasons.push("Software/web engineer title — check JD");
    n += 6;
  }

  if (settings.forbidAgencyContract && AGENCY_RE.test(t)) {
    return { match: 28, reasons: ["Contract/agency"], exactMatch: false, reject: "agency" };
  }

  if (JUNIOR_RE.test(t)) {
    return { match: 24, reasons: ["Junior/intern"], exactMatch: false, reject: "junior" };
  }

  if (BACKEND_ONLY_RE.test(t) && !FRONTEND_RE.test(t) && !FULLSTACK_RE.test(t)) {
    return { match: 22, reasons: ["Backend-only"], exactMatch: false, reject: "backend" };
  }

  const react = hasReact(blob);
  const ts = hasTypeScript(blob);
  if (react) {
    n += 8;
    reasons.push("React");
  }
  if (ts) {
    n += 8;
    reasons.push("TypeScript");
  }
  if (/\bnext(\.js)?\b/.test(blob)) {
    n += 4;
    reasons.push("Next.js");
  }
  if (SENIOR_RE.test(t)) {
    n += 6;
    reasons.push("Seniority match");
  }
  if (["careem", "talabat", "propertyfinder"].includes(company)) {
    n += 6;
    reasons.push("Priority Dubai product company");
  }
  if (FULLSTACK_RE.test(t)) {
    n += 2;
    reasons.push("Full stack with frontend overlap");
  }

  const match = Math.max(8, Math.min(99, n));
  const exactMatch =
    match >= (settings.exactMatchMin || 88) &&
    SENIOR_RE.test(t) &&
    react &&
    ts &&
    !JUNIOR_RE.test(t) &&
    !(settings.forbidAgencyContract && AGENCY_RE.test(t));

  if (exactMatch) reasons.push("Exact match");
  return { match, reasons, exactMatch, reject: null };
}

export const DEFAULT_BOARDS: { board: string; label: string }[] = [
  { board: "careem", label: "Careem" },
  { board: "thoughtworks", label: "Thoughtworks" },
  { board: "stripe", label: "Stripe" },
  { board: "remotecom", label: "Remote.com" },
];
