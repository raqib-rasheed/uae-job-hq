type JobStatus =
  | "queued"
  | "watch"
  | "approved"
  | "applied"
  | "interview"
  | "offer"
  | "rejected"
  | "skipped";

type Job = {
  id: string;
  company: string;
  companyLabel: string;
  title: string;
  location: string;
  url: string;
  status: JobStatus;
};

type Profile = {
  fullName: string;
  title: string;
  city: string;
  target: string;
  yearsExperience: string;
  noticeDays: number;
  visa: string;
  stack: string[];
  email: string;
  linkedin: string;
  portfolio: string;
};

type State = { profile: Profile; jobs: Job[] };

const LS = "uae-hq-v2";

function loadBase(): State {
  const el = document.getElementById("hq-state");
  if (!el?.textContent) return { profile: emptyProfile(), jobs: [] };
  return JSON.parse(el.textContent) as State;
}

function emptyProfile(): Profile {
  return {
    fullName: "",
    title: "",
    city: "",
    target: "",
    yearsExperience: "",
    noticeDays: 60,
    visa: "",
    stack: [],
    email: "",
    linkedin: "",
    portfolio: "",
  };
}

function overlay(): Record<string, Partial<Job>> {
  try {
    return JSON.parse(localStorage.getItem(LS) || "{}").jobs || {};
  } catch {
    return {};
  }
}

function saveJob(id: string, patch: Partial<Job>) {
  const raw = JSON.parse(localStorage.getItem(LS) || "{}");
  raw.jobs = raw.jobs || {};
  raw.jobs[id] = { ...(raw.jobs[id] || {}), ...patch };
  localStorage.setItem(LS, JSON.stringify(raw));
}

function jobs(): Job[] {
  const over = overlay();
  return loadBase().jobs.map((j) => ({ ...j, ...over[j.id] }));
}

function draftMail(job: Job, profile: Profile) {
  const known: Record<string, string> = { careem: "join@careem.com" };
  const to = known[job.company] || `careers@${job.company || "company"}.com`;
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
  return { to, subject, body };
}

async function copy(text: string) {
  await navigator.clipboard.writeText(text);
}

function fillComposer(job: Job) {
  const mail = draftMail(job, loadBase().profile);
  (document.getElementById("mail-to") as HTMLInputElement).value = mail.to;
  (document.getElementById("mail-subject") as HTMLInputElement).value = mail.subject;
  (document.getElementById("mail-body") as HTMLTextAreaElement).value = mail.body;
  (document.getElementById("mail-job-url") as HTMLInputElement).value = job.url || "";
  document.getElementById("composer")!.hidden = false;
}

function closeComposer() {
  document.getElementById("composer")!.hidden = true;
}

function readComposer() {
  return {
    to: (document.getElementById("mail-to") as HTMLInputElement).value.trim(),
    subject: (document.getElementById("mail-subject") as HTMLInputElement).value.trim(),
    body: (document.getElementById("mail-body") as HTMLTextAreaElement).value,
  };
}

function launch(href: string, blank = false) {
  const a = document.getElementById("mailto-launch") as HTMLAnchorElement;
  a.href = href;
  if (blank) {
    a.target = "_blank";
    a.rel = "noopener";
  } else {
    a.removeAttribute("target");
  }
  a.click();
}

function approve(job: Job) {
  saveJob(job.id, { status: "applied" });
  fillComposer(job);
}

document.getElementById("view")?.addEventListener("click", (ev) => {
  const t = ev.target;
  if (!(t instanceof HTMLElement)) return;
  const id = t.getAttribute("data-id");
  const job = jobs().find((j) => j.id === id);
  if (t.getAttribute("data-act") === "approve" && job) approve(job);
  if (t.getAttribute("data-act") === "mail" && job) fillComposer(job);
  if (t.getAttribute("data-act") === "skip" && job) saveJob(job.id, { status: "skipped" });
  if (t.getAttribute("data-act") === "watch" && job) saveJob(job.id, { status: "watch" });
  const url = t.getAttribute("data-copy-url");
  if (url) {
    copy(url).then(() => {
      t.textContent = "Copied JD URL";
    });
  }
  const path = t.getAttribute("data-copy-path");
  if (path) {
    copy(path).then(() => {
      t.textContent = "Copied path";
    });
  }
});

document.getElementById("btn-approve-next")?.addEventListener("click", () => {
  const job = jobs().find((j) => j.status === "queued");
  if (!job) return;
  approve(job);
});

document.getElementById("composer-close")?.addEventListener("click", closeComposer);
document.getElementById("composer")?.addEventListener("click", (e) => {
  if ((e.target as HTMLElement).id === "composer") closeComposer();
});

document.getElementById("send-gmail")?.addEventListener("click", () => {
  const mail = readComposer();
  if (!mail.to) return;
  const url =
    "https://mail.google.com/mail/?view=cm&fs=1&tf=1" +
    `&to=${encodeURIComponent(mail.to)}` +
    `&su=${encodeURIComponent(mail.subject)}` +
    `&body=${encodeURIComponent(mail.body)}`;
  copy(`To: ${mail.to}\nSubject: ${mail.subject}\n\n${mail.body}`).catch(() => {});
  launch(url, true);
});

document.getElementById("send-mailto")?.addEventListener("click", () => {
  const mail = readComposer();
  if (!mail.to) return;
  launch(
    `mailto:${encodeURIComponent(mail.to)}?subject=${encodeURIComponent(mail.subject)}&body=${encodeURIComponent(mail.body)}`,
  );
});

document.getElementById("copy-mail")?.addEventListener("click", async () => {
  const mail = readComposer();
  await copy(`To: ${mail.to}\nSubject: ${mail.subject}\n\n${mail.body}`);
  document.getElementById("composer-status")!.textContent = "Copied To, subject, and body.";
});

document.getElementById("copy-job-url")?.addEventListener("click", async () => {
  const url = (document.getElementById("mail-job-url") as HTMLInputElement).value.trim();
  if (!url) return;
  await copy(url);
  document.getElementById("composer-status")!.textContent = "JD URL copied. Paste it in Chrome.";
});

document.getElementById("filter")?.addEventListener("input", (e) => {
  const q = (e.target as HTMLInputElement).value.toLowerCase();
  document.querySelectorAll("#qlist .job").forEach((el) => {
    (el as HTMLElement).style.display = el.textContent?.toLowerCase().includes(q) ? "" : "none";
  });
});

document.addEventListener("keydown", (e) => {
  if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
  if (e.key === "Escape") closeComposer();
  const job = jobs().find((j) => j.status === "queued");
  if (!job) return;
  if (e.key === "a") approve(job);
  if (e.key === "s") saveJob(job.id, { status: "skipped" });
  if (e.key === "m") fillComposer(job);
});
