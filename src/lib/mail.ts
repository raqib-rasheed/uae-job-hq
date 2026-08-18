import type { Job, Profile } from "./types";

export function draftMail(job: Job, profile: Profile) {
  const to = guessTo(job);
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

function guessTo(job: Job) {
  const known: Record<string, string> = {
    careem: "join@careem.com",
  };
  return known[job.company] || `careers@${job.company || "company"}.com`;
}

export function githubFileUrl(path: string, repo = "https://github.com/raqib-rasheed/uae-job-hq") {
  return `${repo}/blob/main/${path}`;
}
