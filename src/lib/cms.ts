import { createClient, type SanityClient } from "@sanity/client";
import { demoHq } from "../data/demo";
import type {
  CvVariant,
  HqData,
  Job,
  JobStatus,
  MatchSettings,
  Playbook,
  Profile,
  SavedSearch,
  TargetCompany,
} from "./types";

function envClient(token?: string): SanityClient | null {
  const projectId = import.meta.env.PUBLIC_SANITY_PROJECT_ID;
  if (!projectId) return null;
  return createClient({
    projectId,
    dataset: import.meta.env.PUBLIC_SANITY_DATASET || "production",
    apiVersion: import.meta.env.PUBLIC_SANITY_API_VERSION || "2026-08-18",
    useCdn: !token,
    token,
  });
}

const jobQuery = `{
  "id": jobId,
  source, company, companyLabel, title, location, url, applyEmail, match, exactMatch,
  reasons, status, cvNote, cvVariantSlug, updatedAt
}`;

function asJob(raw: Record<string, unknown>): Job {
  return {
    id: String(raw.id || raw.jobId || ""),
    source: String(raw.source || "Other"),
    company: String(raw.company || ""),
    companyLabel: String(raw.companyLabel || raw.company || "Company"),
    title: String(raw.title || ""),
    location: String(raw.location || ""),
    url: String(raw.url || ""),
    applyEmail: raw.applyEmail ? String(raw.applyEmail) : undefined,
    match: Number(raw.match || 0),
    exactMatch: Boolean(raw.exactMatch),
    reasons: Array.isArray(raw.reasons) ? raw.reasons.map(String) : [],
    status: (raw.status as JobStatus) || "queued",
    cvNote: String(raw.cvNote || ""),
    cvVariantSlug: raw.cvVariantSlug ? String(raw.cvVariantSlug) : undefined,
    updatedAt: String(raw.updatedAt || ""),
  };
}

export async function getHq(): Promise<HqData> {
  const client = envClient();
  if (!client) return demoHq;
  try {
    const [profile, matchSettings, jobs, cvs, playbooks, companies, searches] =
      await Promise.all([
        client.fetch<Profile | null>(`*[_type == "profile"][0]`),
        client.fetch<MatchSettings | null>(`*[_type == "matchSettings"][0]`),
        client.fetch<Record<string, unknown>[]>(`*[_type == "jobListing"] | order(match desc) ${jobQuery}`),
        client.fetch<CvVariant[]>(`*[_type == "cvVariant"]{ "slug": slug.current, title, useWhen, stack, githubPath, releaseUrl, lastUsedJob }`),
        client.fetch<Playbook[]>(`*[_type == "playbook"] | order(order asc) { "slug": slug.current, title, summary, order, body }`),
        client.fetch<TargetCompany[]>(`*[_type == "targetCompany"] | order(priority desc)`),
        client.fetch<SavedSearch[]>(`*[_type == "savedSearch"]{ name, url, cadence, kind }`),
      ]);
    if (!profile || !jobs?.length) {
      return { ...demoHq, source: "demo-fallback" };
    }
    return {
      source: "sanity",
      generatedAt: new Date().toISOString().replace("T", " ").slice(0, 16) + " UTC",
      profile,
      matchSettings: matchSettings || demoHq.matchSettings,
      jobs: jobs.map(asJob),
      cvs: cvs?.length ? cvs : demoHq.cvs,
      playbooks: playbooks?.length ? playbooks : demoHq.playbooks,
      companies: companies?.length ? companies : demoHq.companies,
      searches: searches?.length ? searches : demoHq.searches,
    };
  } catch {
    return { ...demoHq, source: "demo-fallback" };
  }
}

export function kpis(data: HqData) {
  const jobs = data.jobs;
  const queued = jobs.filter((j) => j.status === "queued");
  const exact = jobs.filter((j) => j.exactMatch && j.status === "queued");
  const applied = jobs.filter((j) =>
    ["approved", "applied", "interview", "offer"].includes(j.status),
  );
  const avg = jobs.length
    ? Math.round(jobs.reduce((n, j) => n + j.match, 0) / jobs.length)
    : 0;
  return { queued: queued.length, exact: exact.length, applied: applied.length, avg };
}
