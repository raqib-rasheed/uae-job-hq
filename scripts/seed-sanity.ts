import { createClient } from "@sanity/client";
import { demoHq } from "../src/data/demo.ts";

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

const docs = [
  { _id: "profile", _type: "profile", ...demoHq.profile },
  { _id: "matchSettings", _type: "matchSettings", ...demoHq.matchSettings },
  ...demoHq.jobs.map((job) => ({
    _id: `job-${job.id}`,
    _type: "jobListing",
    jobId: job.id,
    source: job.source,
    company: job.company,
    companyLabel: job.companyLabel,
    title: job.title,
    location: job.location,
    url: job.url,
    match: job.match,
    exactMatch: job.exactMatch,
    reasons: job.reasons,
    status: job.status,
    cvNote: job.cvNote,
    cvVariantSlug: job.cvVariantSlug,
    updatedAt: job.updatedAt,
  })),
  ...demoHq.cvs.map((cv) => ({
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
  ...demoHq.companies.map((c) => ({
    _id: `company-${c.name.toLowerCase().replace(/\s+/g, "-")}`,
    _type: "targetCompany",
    ...c,
  })),
  ...demoHq.searches.map((s, i) => ({
    _id: `search-${i + 1}`,
    _type: "savedSearch",
    ...s,
  })),
];

const tx = docs.reduce((t, doc) => t.createOrReplace(doc), client.transaction());
await tx.commit();
console.log(`Seeded ${docs.length} documents into ${projectId}.`);
