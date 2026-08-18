import type { Job, Profile } from "./types";

const SKIP_EMAIL = /example\.com|noreply|no-reply|donotreply|privacy@|legal@|support@|sentry\.|wixpress|\.(png|jpg|gif|webp)$/i;

export function extractApplyEmail(text: string): string {
  const found = [...(text || "").matchAll(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi)]
    .map((m) => m[0].toLowerCase())
    .filter((email) => !SKIP_EMAIL.test(email));
  const preferred = found.find((email) => /recruit|career|jobs|talent|people@|hr@/.test(email));
  return preferred || found[0] || "";
}

export function applyEmailFor(job: Pick<Job, "applyEmail" | "company">, companyEmail?: string) {
  return (job.applyEmail || companyEmail || "").trim();
}

export function draftMail(job: Job, profile: Profile, companyEmail?: string) {
  const to = applyEmailFor(job, companyEmail);
  const subject = `Application: ${job.title} — ${profile.fullName}, ${profile.title}`;
  const body = `Hello ${job.companyLabel} recruiting team,

I am ${profile.fullName}, a ${profile.title.toLowerCase()} (${profile.stack.slice(0, 3).join(", ")}) with ${profile.yearsExperience} of experience.

I am applying for ${job.title} (${job.location || "UAE"}).
Job link: ${job.url || ""}

I am based in ${profile.city}, need ${profile.visa}, and have a ${profile.noticeDays}-day notice. I am targeting ${profile.target} product teams.

Happy to share a UAE-format CV and join a video interview in GST.

${profile.fullName}
${profile.email}
${profile.linkedin}
${profile.portfolio}`;
  return { to, subject, body: body.trim() };
}

export function githubFileUrl(path: string, repo = "https://github.com/raqib-rasheed/uae-job-hq") {
  return `${repo}/blob/main/${path}`;
}
