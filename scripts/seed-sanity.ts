import { readFileSync, existsSync } from "node:fs";
import { resolve } from "node:path";
import { createClient } from "@sanity/client";
import { demoHq } from "../src/data/demo.ts";
import type { Job, JobStatus } from "../src/lib/types.ts";

const ROOT = resolve(import.meta.dirname, "..");
const projectId = process.env.PUBLIC_SANITY_PROJECT_ID;
const token = process.env.SANITY_API_TOKEN;
if (!projectId || !token) {
  console.error("Set PUBLIC_SANITY_PROJECT_ID and SANITY_API_TOKEN (write) before seeding.");
  process.exit(1);
}

const client = createClient({
  projectId,
  dataset: process.env.PUBLIC_SANITY_DATASET || "production",
  apiVersion: process.env.PUBLIC_SANITY_API_VERSION || "2026-08-18",
  token,
  useCdn: false,
});

const EXACT_MIN = 88;
const UAE = /dubai|abu dhabi|united arab|\buae\b/i;

function scalar(yaml: string, key: string): string {
  const m = yaml.match(new RegExp(`^\\s*${key}:\\s*(.+)$`, "m"));
  if (!m) throw new Error(`Missing ${key} in profile.yaml`);
  return m[1].replace(/^["']|["']$/g, "").trim();
}

function listField(yaml: string, key: string): string[] {
  const m = yaml.match(new RegExp(`(?:^|\\n)\\s*${key}:\\s*\\[([^\\]]+)\\]`, "m"));
  if (!m) return [];
  return m[1]
    .split(",")
    .map((s) => s.replace(/^[\s"]+|[\s"]+$/g, ""))
    .filter(Boolean);
}

function loadProfile() {
  const path = resolve(ROOT, "profile/profile.yaml");
  if (!existsSync(path)) {
    throw new Error("profile/profile.yaml is missing. Copy profile.example.yaml and fill your facts.");
  }
  const yaml = readFileSync(path, "utf8");
  const notice = scalar(yaml, "notice_period");
  const noticeDays = Number.parseInt(notice, 10);
  const emirates = listField(yaml, "emirates");
  const stack = listField(yaml, "primary");
  const ask = scalar(yaml, "recommended_ask_aed_month");
  const visaRaw = scalar(yaml, "visa");
  const visa = visaRaw === "employer_sponsored" ? "employer sponsorship" : visaRaw;
  const title = scalar(yaml, "current_title");
  const years = scalar(yaml, "years_experience");
  const company = scalar(yaml, "current_company");
  const clientName = scalar(yaml, "current_client");
  const city = scalar(yaml, "city");
  const target = emirates.length ? emirates.join(" / ") : "Dubai / Abu Dhabi";
  return {
    isDemo: false,
    fullName: scalar(yaml, "cv_name"),
    title,
    city,
    target,
    yearsExperience: years,
    noticeDays: Number.isFinite(noticeDays) ? noticeDays : 60,
    visa,
    askAed: ask,
    stack,
    headline: `${title} at ${company} (${clientName}). ${stack.slice(0, 4).join(", ")}. ${years}. Targeting ${target}, ${visa}, ${notice}. No agency or contract.`,
    email: scalar(yaml, "email"),
    linkedin: scalar(yaml, "linkedin"),
    github: scalar(yaml, "github"),
    portfolio: scalar(yaml, "portfolio"),
  };
}

function isUaeJob(location: string) {
  return UAE.test(location || "");
}

function exactMatch(job: { match: number; location: string; title: string }) {
  return job.match >= EXACT_MIN && isUaeJob(job.location);
}

function fromHunt(): Job[] {
  const path = resolve(ROOT, "command-center/data/state.json");
  if (!existsSync(path)) return [];
  const state = JSON.parse(readFileSync(path, "utf8")) as { jobs?: Array<Record<string, unknown>> };
  return (state.jobs || [])
    .map((raw) => {
      const location = String(raw.location || "");
      const match = Number(raw.match || 0);
      const title = String(raw.title || "");
      const job: Job = {
        id: String(raw.id || ""),
        source: String(raw.source || "Other"),
        company: String(raw.company || ""),
        companyLabel: String(raw.companyLabel || raw.company || "Company"),
        title,
        location,
        url: String(raw.url || ""),
        match,
        exactMatch: exactMatch({ match, location, title }),
        reasons: Array.isArray(raw.reasons) ? raw.reasons.map(String) : [],
        status: (raw.status as JobStatus) || "queued",
        cvNote: String(raw.cvNote || ""),
        updatedAt: String(raw.updated || raw.updatedAt || ""),
      };
      return job;
    })
    .filter((j) => j.id && isUaeJob(j.location));
}

function fromTracker(existingIds: Set<string>): Job[] {
  const path = resolve(ROOT, "tracker/applications.json");
  if (!existsSync(path)) return [];
  const rows = JSON.parse(readFileSync(path, "utf8")) as Array<Record<string, unknown>>;
  return rows
    .filter((row) => row.id && !existingIds.has(String(row.id)))
    .filter((row) => isUaeJob(String(row.location || "")))
    .map((row) => {
      const location = String(row.location || "");
      const title = String(row.role || row.title || "");
      const statusRaw = String(row.status || "queued");
      const status: JobStatus = statusRaw === "ready" ? "queued" : (statusRaw as JobStatus);
      return {
        id: String(row.id),
        source: String(row.source || "Pasted"),
        company: String(row.company || "")
          .toLowerCase()
          .replace(/\s+/g, "-"),
        companyLabel: String(row.company || "Company"),
        title,
        location,
        url: String(row.url || ""),
        match: 0,
        exactMatch: false,
        reasons: ["From your application tracker"],
        status,
        cvNote: String(row.notes || row.next_action || ""),
        cvVariantSlug: String(row.cv_pdf || "").includes("deeplight") ? "product-ui" : undefined,
        updatedAt: String(row.applied_on || ""),
      } satisfies Job;
    });
}

function cvSlugFor(job: Job) {
  if (job.cvVariantSlug) return job.cvVariantSlug;
  if (/full[\s-]?stack/i.test(job.title)) return "fullstack-frontend-heavy";
  if (/ui engineer/i.test(job.title)) return "product-ui";
  return "master-frontend";
}

const profilePath = resolve(ROOT, "profile/profile.yaml");
const usingOperator = existsSync(profilePath);
const profile = usingOperator ? loadProfile() : { ...demoHq.profile, isDemo: true };
const huntJobs = usingOperator ? fromHunt() : demoHq.jobs;
const jobs = usingOperator
  ? [...huntJobs, ...fromTracker(new Set(huntJobs.map((j) => j.id)))].map((j) => ({
      ...j,
      cvVariantSlug: cvSlugFor(j),
    }))
  : demoHq.jobs;

if (!jobs.length) {
  console.error("No jobs to seed.");
  process.exit(1);
}

const cvs = [
  {
    slug: "master-frontend",
    title: "Master UAE frontend",
    useWhen: "Pure frontend / UI Engineer JDs",
    stack: profile.stack.slice(0, 4),
    githubPath: "cv/uae-frontend/main.tex",
    releaseUrl: "",
    lastUsedJob: "",
  },
  {
    slug: "fullstack-frontend-heavy",
    title: "Fullstack, frontend-heavy",
    useWhen: "UAE Full Stack JDs that are React/TS first plus Node/API ownership",
    stack: ["React", "TypeScript", "Node.js", "GraphQL"],
    githubPath: "cv/uae-frontend/variants/fullstack-frontend-heavy.tex",
    releaseUrl: "",
    lastUsedJob: jobs.find((j) => /full[\s-]?stack/i.test(j.title))?.id || "",
  },
  {
    slug: "product-ui",
    title: "DeepLight UI overlay",
    useWhen: "High-match product UI JDs with keyword overlay",
    stack: ["React", "TypeScript", "Jest", "Playwright"],
    githubPath: "cv/uae-frontend/variants/deeplight-ui-engineer.tex",
    releaseUrl: "",
    lastUsedJob: jobs.find((j) => j.id.includes("deeplight"))?.id || "",
  },
];

const companiesFromJobs = [...new Map(jobs.map((j) => [j.company, j])).values()]
  .filter((j) => j.company && j.company !== "manual")
  .map((j, i) => ({
    name: j.companyLabel,
    priority: j.exactMatch ? 100 - i : 60 - i,
    greenhouseBoard: j.source === "Greenhouse" ? j.company : "",
    url: j.url,
    notes: j.reasons.join("; "),
  }));

const searches = [
  {
    name: "GulfTalent · Frontend Engineer UAE",
    url: "https://www.gulftalent.com/jobs/search?category=42&country=10111111000000&search_keyword=frontend%20Engineer",
    cadence: "Every hunt (6h)",
    kind: "auto" as const,
  },
  {
    name: "Bayt · React UAE",
    url: "https://www.bayt.com/en/uae/jobs/react-jobs/",
    cadence: "Mon/Thu · you open",
    kind: "manual" as const,
  },
  {
    name: "NaukriGulf · Front End UAE",
    url: "https://www.naukrigulf.com/front-end-developer-jobs-in-uae",
    cadence: "Tue · you open",
    kind: "manual" as const,
  },
  {
    name: "LinkedIn · Senior Frontend Dubai",
    url: "https://www.linkedin.com/jobs/search/?keywords=senior%20frontend%20engineer%20react&location=Dubai%2C%20United%20Arab%20Emirates",
    cadence: "Daily 10 min · you open",
    kind: "manual" as const,
  },
  {
    name: "Careem Greenhouse",
    url: "https://boards.greenhouse.io/careem",
    cadence: "Each hunt run",
    kind: "auto" as const,
  },
];

const docs = [
  { _id: "profile", _type: "profile", ...profile },
  {
    _id: "matchSettings",
    _type: "matchSettings",
    ...demoHq.matchSettings,
    lastHuntNote: "Seeded from profile.yaml + last local hunt. Stripe remote/N/A listings dropped (UAE only).",
  },
  ...jobs.map((job) => ({
    _id: `job-${job.id}`,
    _type: "jobListing",
    jobId: job.id,
    source: job.source,
    company: job.company,
    companyLabel: job.companyLabel,
    title: job.title,
    location: job.location,
    url: job.url,
    match: job.match || undefined,
    exactMatch: job.exactMatch,
    reasons: job.reasons,
    status: job.status,
    cvNote: job.cvNote,
    cvVariantSlug: job.cvVariantSlug,
    updatedAt: job.updatedAt || undefined,
  })),
  ...cvs.map((cv) => ({
    _id: `cv-${cv.slug}`,
    _type: "cvVariant",
    slug: { _type: "slug", current: cv.slug },
    title: cv.title,
    useWhen: cv.useWhen,
    stack: cv.stack,
    githubPath: cv.githubPath,
    releaseUrl: cv.releaseUrl || undefined,
    lastUsedJob: cv.lastUsedJob,
  })),
  ...demoHq.playbooks.map((p) => ({
    _id: `playbook-${p.slug}`,
    _type: "playbook",
    slug: { _type: "slug", current: p.slug },
    title: p.title,
    summary: p.summary,
    order: p.order,
    body: p.body,
  })),
  ...companiesFromJobs.map((c) => ({
    _id: `company-${c.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`,
    _type: "targetCompany",
    ...c,
  })),
  ...searches.map((s, i) => ({
    _id: `search-${i + 1}`,
    _type: "savedSearch",
    ...s,
  })),
];

const staleIds: string[] = await client.fetch(
  `*[_type == "jobListing" && jobId match "demo-*"]._id`,
);
let tx = docs.reduce((t, doc) => t.createOrReplace(doc), client.transaction());
for (const id of staleIds) tx = tx.delete(id);
await tx.commit();
console.log(
  `Seeded ${profile.fullName} · ${jobs.length} UAE jobs · removed ${staleIds.length} demo jobs → ${projectId}.`,
);
