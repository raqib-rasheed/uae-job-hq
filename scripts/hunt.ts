import { existsSync, readFileSync } from "node:fs";
import { createClient } from "@sanity/client";
import { DEFAULT_BOARDS, isUaeLocation, scoreJob } from "../src/lib/match.ts";
import { extractApplyEmail } from "../src/lib/mail.ts";
import type { Job, JobStatus, MatchSettings } from "../src/lib/types.ts";

if (existsSync(".env")) {
  for (const line of readFileSync(".env", "utf8").split("\n")) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq < 1) continue;
    const key = trimmed.slice(0, eq);
    const val = trimmed.slice(eq + 1);
    if (!process.env[key]) process.env[key] = val;
  }
}

const UA = "UAEJobHQ/1.0 (+https://github.com/raqib-rasheed/uae-job-hq)";
const ALERT_CAP = 6;

type Existing = {
  jobId: string;
  status?: JobStatus;
  alertedAt?: string;
};

type Found = Omit<Job, "status"> & { status: JobStatus; content?: string };

async function fetchJson(url: string): Promise<unknown | null> {
  try {
    const res = await fetch(url, { headers: { "user-agent": UA }, signal: AbortSignal.timeout(20000) });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}

async function sendNtfy(title: string, body: string, click?: string) {
  const topic = process.env.NTFY_TOPIC;
  if (!topic) {
    console.warn("NTFY_TOPIC missing — skip alert");
    return;
  }
  const server = (process.env.NTFY_SERVER || "https://ntfy.sh").replace(/\/$/, "");
  const headers: Record<string, string> = {
    Title: title,
    Priority: "high",
    Tags: "briefcase,uae",
  };
  if (click) headers.Click = click;
  const res = await fetch(`${server}/${topic}`, { method: "POST", headers, body });
  if (!res.ok) console.warn(`ntfy ${res.status}: ${await res.text()}`);
}

function envClient() {
  const projectId = process.env.PUBLIC_SANITY_PROJECT_ID;
  const token = process.env.SANITY_API_TOKEN;
  if (!projectId || !token) {
    throw new Error("PUBLIC_SANITY_PROJECT_ID and SANITY_API_TOKEN are required to hunt.");
  }
  return createClient({
    projectId,
    dataset: process.env.PUBLIC_SANITY_DATASET || "production",
    apiVersion: process.env.PUBLIC_SANITY_API_VERSION || "2026-08-18",
    token,
    useCdn: false,
  });
}

function defaultSettings(): MatchSettings {
  return {
    exactMatchMin: 88,
    requireUaeLocation: true,
    titleInclude: ["frontend", "front-end", "react", "ui engineer"],
    titleExclude: ["intern", "junior", "sales", "designer", "data scientist"],
    stackRequired: ["React", "TypeScript"],
    forbidAgencyContract: true,
  };
}

async function huntBoard(board: string, label: string, settings: MatchSettings): Promise<Found[]> {
  const data = (await fetchJson(`https://boards-api.greenhouse.io/v1/boards/${board}/jobs`)) as {
    jobs?: Array<{
      id: number;
      title?: string;
      absolute_url?: string;
      updated_at?: string;
      location?: { name?: string };
    }>;
  } | null;
  if (!data?.jobs) {
    console.log(`skip ${board}: no public board`);
    return [];
  }

  const candidates = (data.jobs || []).filter((raw) => {
    const title = raw.title || "";
    const location = raw.location?.name || "";
    if (!isUaeLocation(location)) return false;
    const prelim = scoreJob({ title, location, company: board, settings });
    return prelim.reject !== "not-uae" && prelim.reject !== "title" && prelim.reject !== "title-exclude";
  });

  const hits: Found[] = [];
  const queue = [...candidates];
  const workers = Array.from({ length: Math.min(5, queue.length) }, async () => {
    while (queue.length) {
      const raw = queue.shift();
      if (!raw) return;
      const title = raw.title || "";
      const location = raw.location?.name || "";
      let content = "";
      const detail = (await fetchJson(
        `https://boards-api.greenhouse.io/v1/boards/${board}/jobs/${raw.id}?content=true`,
      )) as { content?: string } | null;
      if (typeof detail?.content === "string") content = detail.content.replace(/<[^>]+>/g, " ");
      const scored = scoreJob({ title, location, company: board, content, settings });
      if (scored.reject) continue;
      const status: JobStatus = scored.exactMatch || scored.match >= 70 ? "queued" : "watch";
      hits.push({
        id: `gh-${board}-${raw.id}`,
        source: "Greenhouse",
        company: board,
        companyLabel: label,
        title,
        location,
        url: raw.absolute_url || "",
        applyEmail: extractApplyEmail(`${detail?.content || ""} ${content}`),
        match: scored.match,
        exactMatch: scored.exactMatch,
        reasons: scored.reasons,
        status,
        cvNote: scored.exactMatch
          ? "Exact match. Overlay JD keywords on the master frontend CV before you apply."
          : "UAE listing. Confirm stack on the JD. Apply only if React/TS is real.",
        cvVariantSlug: /full/.test(title.toLowerCase()) ? "fullstack-frontend-heavy" : "master-frontend",
        updatedAt: raw.updated_at || new Date().toISOString(),
      });
    }
  });
  await Promise.all(workers);
  return hits;
}

async function main() {
  const client = envClient();
  const settings =
    (await client.fetch<MatchSettings | null>(`*[_type == "matchSettings"][0]`)) || defaultSettings();
  const companies = await client.fetch<Array<{ greenhouseBoard?: string; name?: string; careersEmail?: string }>>(
    `*[_type == "targetCompany" && defined(greenhouseBoard)]{ greenhouseBoard, name, careersEmail }`,
  );
  const existingRows = await client.fetch<Existing[]>(
    `*[_type == "jobListing"]{ "jobId": jobId, status, alertedAt }`,
  );
  const existing = new Map(existingRows.map((row) => [row.jobId, row]));

  const boards = new Map(DEFAULT_BOARDS.map((b) => [b.board, b.label]));
  const companyEmail = new Map<string, string>();
  for (const c of companies || []) {
    const slug = (c.greenhouseBoard || "").trim().toLowerCase();
    if (slug) boards.set(slug, c.name || slug);
    if (slug && c.careersEmail) companyEmail.set(slug, c.careersEmail.trim());
  }

  const found: Found[] = [];
  for (const [board, label] of boards) {
    const jobs = await huntBoard(board, label, settings);
    console.log(`${board}: ${jobs.length} UAE hits`);
    found.push(...jobs);
  }
  found.sort((a, b) => b.match - a.match);

  const locked = new Set<JobStatus>(["applied", "approved", "interview", "offer", "rejected", "skipped"]);
  const now = new Date().toISOString();
  let created = 0;
  let updated = 0;
  let alerted = 0;

  for (const job of found) {
    const prev = existing.get(job.id);
    const status = prev && locked.has(prev.status || "queued") ? prev.status! : job.status;
    const doc = {
      _id: `job-${job.id}`,
      _type: "jobListing" as const,
      jobId: job.id,
      source: job.source,
      company: job.company,
      companyLabel: job.companyLabel,
      title: job.title,
      location: job.location,
      url: job.url,
      applyEmail: job.applyEmail || companyEmail.get(job.company) || "",
      match: job.match,
      exactMatch: job.exactMatch,
      reasons: job.reasons,
      status,
      cvNote: job.cvNote,
      cvVariantSlug: job.cvVariantSlug,
      updatedAt: job.updatedAt || now,
      alertedAt: prev?.alertedAt,
    };
    await client.createOrReplace(doc);
    if (prev) updated += 1;
    else created += 1;

    if (job.exactMatch && !prev?.alertedAt && alerted < ALERT_CAP) {
      await sendNtfy(
        `${job.match}% · ${job.companyLabel}`,
        `${job.title}\n${job.location}\n${job.reasons.filter((r) => r !== "Exact match").join(" · ")}\n${job.url}`,
        job.url,
      );
      await client.patch(doc._id).set({ alertedAt: now }).commit();
      alerted += 1;
    }
  }

  await client
    .patch("matchSettings")
    .set({
      lastHuntAt: now,
      lastHuntNote: `Greenhouse ${found.length} UAE roles · ${created} new · ${updated} updated · ${alerted} alerts`,
    })
    .commit()
    .catch(() =>
      client.createOrReplace({
        _id: "matchSettings",
        _type: "matchSettings",
        ...settings,
        lastHuntAt: now,
        lastHuntNote: `Greenhouse ${found.length} UAE roles · ${created} new · ${updated} updated · ${alerted} alerts`,
      }),
    );

  console.log(
    JSON.stringify(
      {
        uaeJobs: found.length,
        exact: found.filter((j) => j.exactMatch).length,
        created,
        updated,
        alerted,
      },
      null,
      2,
    ),
  );
}

await main();
