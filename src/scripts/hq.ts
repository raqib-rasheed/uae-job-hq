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
  applyEmail?: string;
  source?: string;
  match?: number;
  exactMatch?: boolean;
  reasons?: string[];
  cvNote?: string;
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

type State = {
  profile: Profile;
  jobs: Job[];
  cms?: { projectId: string; dataset: string; apiVersion: string };
};

const LS = "uae-hq-v2";

function loadBase(): State {
  const el = document.getElementById("hq-state");
  if (!el?.textContent) return { profile: emptyProfile(), jobs: [] };
  try {
    return JSON.parse(el.textContent) as State;
  } catch {
    return { profile: emptyProfile(), jobs: [] };
  }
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
  paintLive(loadBase().jobs);
}

function jobs(): Job[] {
  const over = overlay();
  return loadBase().jobs.map((j) => ({ ...j, ...over[j.id] }));
}

function draftMail(job: Job, profile: Profile) {
  const to = (job.applyEmail || "").trim();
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
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    const input = document.createElement("textarea");
    input.value = text;
    document.body.appendChild(input);
    input.select();
    document.execCommand("copy");
    input.remove();
  }
}

function fillComposer(job: Job) {
  const mail = draftMail(job, loadBase().profile);
  const to = document.getElementById("mail-to") as HTMLInputElement | null;
  const subject = document.getElementById("mail-subject") as HTMLInputElement | null;
  const body = document.getElementById("mail-body") as HTMLTextAreaElement | null;
  const url = document.getElementById("mail-job-url") as HTMLInputElement | null;
  const composer = document.getElementById("composer");
  if (!to || !subject || !body || !composer) return;
  to.value = mail.to;
  subject.value = mail.subject;
  body.value = mail.body;
  if (url) url.value = job.url || "";
  composer.hidden = false;
  const status = document.getElementById("composer-status");
  if (status) {
    status.textContent = mail.to
      ? "Email taken from the job posting or a verified company record. Confirm before send."
      : "No public recruiter inbox. Apply on the job page (Greenhouse / LinkedIn / GulfTalent). Copy the JD URL.";
  }
  (mail.to ? to : url ?? to).focus();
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

document.addEventListener("click", (ev) => {
  const t = ev.target;
  if (!(t instanceof HTMLElement)) return;
  const btn = t.closest<HTMLElement>("[data-act], [data-copy-url], [data-copy-path]");
  if (!btn) return;
  const id = btn.getAttribute("data-id") || btn.closest("[data-job]")?.getAttribute("data-job");
  const job = id ? jobs().find((j) => j.id === id) : undefined;
  const act = btn.getAttribute("data-act");
  if (act === "approve" && job) approve(job);
  if (act === "mail" && job) fillComposer(job);
  if (act === "skip" && job) saveJob(job.id, { status: "skipped" });
  if (act === "watch" && job) saveJob(job.id, { status: "watch" });
  const url = btn.getAttribute("data-copy-url");
  if (url) {
    copy(url).then(() => {
      btn.textContent = "Copied JD URL";
    });
  }
  const path = btn.getAttribute("data-copy-path");
  if (path) {
    copy(path).then(() => {
      btn.textContent = "Copied path";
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
  const url =
    "https://mail.google.com/mail/?view=cm&fs=1&tf=1" +
    (mail.to ? `&to=${encodeURIComponent(mail.to)}` : "") +
    `&su=${encodeURIComponent(mail.subject)}` +
    `&body=${encodeURIComponent(mail.body)}`;
  copy(`To: ${mail.to || "(apply on JD)"}\nSubject: ${mail.subject}\n\n${mail.body}`).catch(() => {});
  launch(url, true);
  const status = document.getElementById("composer-status");
  if (status && !mail.to) {
    status.textContent = "Gmail opened without To. Apply on the JD URL — this company has no public inbox.";
  }
});

document.getElementById("send-mailto")?.addEventListener("click", () => {
  const mail = readComposer();
  if (!mail.to) {
    const status = document.getElementById("composer-status");
    if (status) status.textContent = "No To address. Copy the JD URL and apply on the posting.";
    return;
  }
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

function esc(s: string) {
  return String(s || "").replace(/[&<>"']/g, (c) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!,
  );
}

function matchClass(n: number) {
  if (n >= 88) return "match";
  if (n >= 70) return "match mid";
  return "match low";
}

function jobCardHtml(job: Job, actions = true) {
  const chips = [
    job.exactMatch ? `<span class="chip exact">Exact match</span>` : "",
    ...(job.reasons || []).map((r) => `<span class="chip">${esc(r)}</span>`),
  ].join("");
  const btns = actions
    ? `<div class="row">
        <button class="primary" type="button" data-act="approve" data-id="${esc(job.id)}">Approve · draft mail</button>
        <button type="button" data-act="mail" data-id="${esc(job.id)}">Mail</button>
        <button type="button" data-copy-url="${esc(job.url || "")}">Copy JD URL</button>
        <button type="button" data-act="skip" data-id="${esc(job.id)}">Skip</button>
        <button class="ghost" type="button" data-act="watch" data-id="${esc(job.id)}">Watch</button>
      </div>`
    : "";
  return `<article class="job${job.exactMatch ? " exact" : ""}" data-job="${esc(job.id)}">
    <header>
      <div>
        <strong>${esc(job.companyLabel)}</strong> · ${esc(job.title)}
        <div class="meta">${esc(job.location || "")} · ${esc(job.source || "")} · ${esc(job.status)}</div>
      </div>
      <div class="${matchClass(job.match || 0)}">${job.match ?? "—"}%</div>
    </header>
    <div class="chips">${chips}</div>
    ${job.cvNote ? `<p class="hint">${esc(job.cvNote)}</p>` : ""}
    ${btns}
  </article>`;
}

function setJobs(next: Job[]) {
  const el = document.getElementById("hq-state");
  if (!el) return;
  const base = loadBase();
  el.textContent = JSON.stringify({ profile: base.profile, jobs: next, cms: base.cms });
}

function paintLive(jobsList: Job[], lastHunt?: string) {
  const over = overlay();
  const merged = jobsList.map((j) => ({ ...j, ...over[j.id] }));
  const queued = merged.filter((j) => j.status === "queued");
  const exact = queued.filter((j) => j.exactMatch);
  const applied = merged.filter((j) =>
    ["approved", "applied", "interview", "offer"].includes(j.status),
  );
  const avg = merged.length
    ? Math.round(merged.reduce((n, j) => n + (j.match || 0), 0) / merged.length)
    : 0;

  const exactEl = document.getElementById("live-exact");
  if (exactEl) {
    exactEl.innerHTML = exact.map((j) => jobCardHtml(j)).join("");
    const wrap = document.getElementById("live-exact-wrap");
    if (wrap) wrap.hidden = exact.length === 0;
  }
  const nextEl = document.getElementById("live-next");
  if (nextEl) nextEl.innerHTML = queued.slice(0, 3).map((j) => jobCardHtml(j)).join("") ||
    `<p class="hint">Queue empty. Open Hunt for saved board links.</p>`;
  const qlist = document.getElementById("qlist");
  if (qlist) {
    const open = merged.filter((j) => j.status === "queued" || j.status === "watch");
    qlist.innerHTML = open.map((j) => jobCardHtml(j)).join("") || `<p class="hint">No queued or watched roles.</p>`;
  }
  const kpiExact = document.getElementById("kpi-exact");
  const kpiQueued = document.getElementById("kpi-queued");
  const kpiAvg = document.getElementById("kpi-avg");
  const kpiApplied = document.getElementById("kpi-applied");
  if (kpiExact) kpiExact.textContent = String(exact.length);
  if (kpiQueued) kpiQueued.textContent = String(queued.length);
  if (kpiAvg) kpiAvg.textContent = `${avg}%`;
  if (kpiApplied) kpiApplied.textContent = String(applied.length);

  const bars = document.getElementById("live-bars");
  if (bars) {
    bars.innerHTML = [...merged]
      .sort((a, b) => (b.match || 0) - (a.match || 0))
      .slice(0, 10)
      .map((j) => `<span title="${esc(j.title)} ${j.match}%" style="height:${j.match || 0}%"></span>`)
      .join("");
  }

  const pipe = document.getElementById("live-pipeline");
  if (pipe) {
    const cols = [
      ["queued", "Queued"],
      ["watch", "Watch"],
      ["applied", "Applied"],
      ["interview", "Interview"],
      ["offer", "Offer"],
    ] as const;
    pipe.innerHTML = cols
      .map(([id, label]) => {
        const items = merged.filter((j) =>
          id === "applied" ? j.status === "applied" || j.status === "approved" : j.status === id,
        );
        return `<div class="col"><h3>${label} (${items.length})</h3>${items
          .map(
            (j) => `<div class="job${j.exactMatch ? " exact" : ""}"><strong>${esc(j.companyLabel)}</strong>
            <div class="meta">${esc(j.title)}</div>
            <span class="${matchClass(j.match || 0)}">${j.match ?? "—"}%</span></div>`,
          )
          .join("")}</div>`;
      })
      .join("");
  }

  if (lastHunt) {
    const pulse = document.getElementById("last-hunt");
    if (pulse) pulse.textContent = lastHunt.replace("T", " ").slice(0, 16) + " UTC";
  }
}

async function refreshLiveJobs() {
  const cmsEl = document.getElementById("hq-cms");
  if (!cmsEl?.textContent) return;
  let cms: { projectId: string; dataset: string; apiVersion: string };
  try {
    cms = JSON.parse(cmsEl.textContent);
  } catch {
    return;
  }
  if (!cms.projectId) return;
  const query = encodeURIComponent(`{
    "jobs": *[_type == "jobListing"] | order(match desc) {
      "id": jobId, source, company, companyLabel, title, location, url, applyEmail, match, exactMatch, reasons, status, cvNote, updatedAt
    },
    "matchSettings": *[_type == "matchSettings"][0]{ lastHuntAt, lastHuntNote }
  }`);
  const url = `https://${cms.projectId}.apicdn.sanity.io/v${cms.apiVersion}/data/query/${cms.dataset}?query=${query}`;
  try {
    const res = await fetch(url);
    if (!res.ok) return;
    const json = await res.json();
    const jobsList = (json.result?.jobs || []) as Job[];
    if (!jobsList.length) return;
    setJobs(jobsList);
    paintLive(jobsList, json.result?.matchSettings?.lastHuntAt);
    const note = json.result?.matchSettings?.lastHuntNote;
    const huntNote = document.getElementById("hunt-note");
    if (huntNote && note) huntNote.textContent = note;
  } catch {
    /* keep build-time seed */
  }
}

refreshLiveJobs();

document.addEventListener("keydown", (e) => {
  if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
  if (e.key === "Escape") closeComposer();
  const job = jobs().find((j) => j.status === "queued");
  if (!job) return;
  if (e.key === "a") approve(job);
  if (e.key === "s") saveJob(job.id, { status: "skipped" });
  if (e.key === "m") fillComposer(job);
});
