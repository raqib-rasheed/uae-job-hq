const LS = "uae-hq-v1";
const PLATFORMS = [
  { name: "LinkedIn Premium Career", cost: "~$40/mo", custom: "InMail, Top Applicant, Apply Assistant drafts", action: "Buy first", tone: "buy", note: "You still click submit. Official, no ban." },
  { name: "Bayt Premium / Elite", cost: "Credits / mo", custom: "CV refresh, promote application, Featured CV, BaytGPT", action: "Buy if using Bayt", tone: "buy", note: "BaytGPT does not auto-apply." },
  { name: "GulfTalent alerts", cost: "Free", custom: "Saved senior searches", action: "Use", tone: "buy", note: "Best signal for 5y+ FE." },
  { name: "This HQ + hunt.py", cost: "Free", custom: "Greenhouse scout, score, email drafts, approve gate", action: "Core system", tone: "buy", note: "Legal public API. No board login." },
  { name: "Simplify (fill only)", cost: "Free", custom: "Autofill while you are on the form", action: "Optional", tone: "maybe", note: "Do not buy Copilot auto-submit." },
  { name: "Jobloo", cost: "Freemium", custom: "Per-job CV into Greenhouse/Lever/Workday", action: "Maybe", tone: "maybe", note: "Weak on Bayt/GulfTalent." },
  { name: "LoopCV", cost: "€29–49/mo", custom: "Filters, blacklist, A/B CV, employer email", action: "Later", tone: "maybe", note: "EU-weighted. Mixed refunds." },
  { name: "Scale.jobs (human VA)", cost: "$199 / 250 apps", custom: "Humans apply; WhatsApp proof", action: "If no time", tone: "maybe", note: "Brief: visa, AED 18k+, no spray." },
  { name: "Teal / Huntr / Jobscan", cost: "$29–50/mo", custom: "Trackers / ATS score", action: "Skip", tone: "skip", note: "This HQ replaces them." },
  { name: "LazyApply / FastApply / Magic App", cost: "Cheap", custom: "Almost none", action: "Never", tone: "skip", note: "LinkedIn/Bayt ToS. Ban + junk callbacks." },
];

function persistDecision(id, patch) {
  savePatch("jobs", id, patch);
}

function load() {
  const base = window.HQ_STATE;
  if (!base) return null;
  const over = JSON.parse(localStorage.getItem(LS) || "{}");
  const pasted = over.pasted || [];
  const seen = new Set((base.jobs || []).map((j) => j.id));
  const extra = pasted.filter((j) => j && j.id && !seen.has(j.id));
  const jobs = [...(base.jobs || []), ...extra].map((j) => ({ ...j, ...(over.jobs || {})[j.id] }));
  const emails = (base.emails || []).map((e) => ({ ...e, ...(over.emails || {})[e.id] }));
  return { ...base, jobs, emails, over };
}

function savePatch(kind, id, patch) {
  const over = JSON.parse(localStorage.getItem(LS) || "{}");
  over[kind] = over[kind] || {};
  over[kind][id] = { ...(over[kind][id] || {}), ...patch };
  localStorage.setItem(LS, JSON.stringify(over));
}

function matchClass(n) {
  if (n >= 70) return "match";
  if (n >= 55) return "match mid";
  return "match low";
}

function esc(s) {
  return String(s || "").replace(/[&<>"']/g, (c) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  }[c]));
}

function emailFor(state, job) {
  const existing = (state.emails || []).find((e) => e.jobId === job.id);
  if (existing && (existing.to || existing.body)) return existing;
  const domain = {
    careem: "join@careem.com",
    stripe: "jobs@stripe.com",
    thoughtworks: "careers@thoughtworks.com",
  }[job.company] || `careers@${job.company}.com`;
  return {
    id: `mail-${job.id}`,
    jobId: job.id,
    to: domain,
    toHint: domain,
    subject: `Application: ${job.title} — Raqib Rasheed, Senior Frontend Engineer`,
    body: `Hello ${job.companyLabel} recruiting team,

I am Raqib Rasheed, a senior frontend engineer (React, TypeScript, micro-frontends) with 5 years 4 months of experience. I currently lead frontend architecture at Deloitte on the Edward Jones wealth platform (7M+ advised clients, Module Federation, 22+ repos).

I am applying for ${job.title} (${job.location || "location on JD"}).
Job link: ${job.url || ""}

I am an Indian national based in Bengaluru, need employer visa sponsorship, and have a 60-day notice (earlier with buyout). I am targeting Dubai / Abu Dhabi product or fintech teams.

Happy to share a UAE-format CV and join a video interview in GST.

Raqib Rasheed
+91 99611 23488
raqib.dev@gmail.com
https://raqibabdulrasheed.com
https://www.linkedin.com/in/raqib-abdul-rasheed/`,
    status: "queued",
  };
}

function readComposer() {
  return {
    to: document.getElementById("mail-to").value.trim(),
    subject: document.getElementById("mail-subject").value.trim(),
    body: document.getElementById("mail-body").value,
  };
}

function fillComposer(mail, job) {
  document.getElementById("mail-to").value = mail.to || mail.toHint || "";
  document.getElementById("mail-subject").value = mail.subject || "";
  document.getElementById("mail-body").value = mail.body || "";
  const urlEl = document.getElementById("mail-job-url");
  if (urlEl) urlEl.value = (job && job.url) || "";
  document.getElementById("composer-status").textContent =
    "Mail is filled. Copy the JD URL into Chrome if you need the posting. Send via Gmail for the email.";
}

function openComposer(state, job) {
  const mail = emailFor(state, job);
  fillComposer(mail, job);
  document.getElementById("composer").hidden = false;
  document.getElementById("mail-to").focus();
}

function closeComposer() {
  document.getElementById("composer").hidden = true;
}

function launchMailto({ to, subject, body }) {
  const href = `mailto:${encodeURIComponent(to)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  const a = document.getElementById("mailto-launch");
  a.setAttribute("href", href);
  a.click();
}

function launchGmail({ to, subject, body }) {
  const url = "https://mail.google.com/mail/?view=cm&fs=1&tf=1"
    + `&to=${encodeURIComponent(to)}`
    + `&su=${encodeURIComponent(subject)}`
    + `&body=${encodeURIComponent(body)}`;
  const a = document.getElementById("mailto-launch");
  a.setAttribute("href", url);
  a.setAttribute("target", "_blank");
  a.setAttribute("rel", "noopener");
  a.click();
}

async function copy(text) {
  await navigator.clipboard.writeText(text);
}

function approve(state, job) {
  savePatch("jobs", job.id, { status: "applied", decidedAt: new Date().toISOString() });
  persistDecision(job.id, { status: "applied", decidedAt: new Date().toISOString() });
  const mail = emailFor(state, job);
  if (mail) savePatch("emails", mail.id, { status: "opened" });
  openComposer(state, job);
  render();
}

function skip(job) {
  savePatch("jobs", job.id, { status: "skipped", decidedAt: new Date().toISOString() });
  render();
}

function watch(job) {
  savePatch("jobs", job.id, { status: "watch" });
  render();
}

function jobCard(state, job, { actions } = { actions: true }) {
  const mail = emailFor(state, job);
  const chips = (job.reasons || []).map((r) => `<span class="chip">${esc(r)}</span>`).join("");
  const btns = actions
    ? `<div class="row">
        <button class="primary" data-act="mail" data-id="${esc(job.id)}">Send mail</button>
        <button class="ok" data-act="approve" data-id="${esc(job.id)}">Approve · draft mail</button>
        <button type="button" data-copy-url="${esc(job.url || "")}">Copy JD URL</button>
        <button data-act="skip" data-id="${esc(job.id)}">Skip</button>
        <button class="ghost" data-act="watch" data-id="${esc(job.id)}">Watch</button>
      </div>`
    : "";
  return `<article class="job" data-job="${esc(job.id)}">
    <header>
      <div>
        <strong>${esc(job.companyLabel)}</strong> · ${esc(job.title)}
        <div class="meta">${esc(job.location)} · ${esc(job.source)} · ${esc(job.status)}</div>
      </div>
      <div class="${matchClass(job.match)}">${job.match}%</div>
    </header>
    <div class="chips">${chips}</div>
    <p class="hint">${esc(job.cvNote || "")}</p>
    ${mail ? `<details><summary>Recruiter email</summary><div class="mail">${esc(mail.body)}</div></details>` : ""}
    ${btns}
  </article>`;
}

function viewOverview(s) {
  const q = s.jobs.filter((j) => j.status === "queued");
  const bars = s.jobs
    .slice()
    .sort((a, b) => b.match - a.match)
    .slice(0, 10)
    .map((j) => `<span title="${esc(j.title)}" style="height:${j.match}%"></span>`)
    .join("");
  return `
    <div class="kpis">
      <div class="card kpi"><b>${s.kpis.queued}</b><span>Ready to approve</span></div>
      <div class="card kpi"><b>${s.kpis.emailsReady}</b><span>Mails drafted</span></div>
      <div class="card kpi"><b>${s.kpis.avgMatch}%</b><span>Avg match this hunt</span></div>
      <div class="card kpi"><b>${s.jobs.filter((j) => j.status === "applied").length}</b><span>Approved this device</span></div>
    </div>
    <div class="grid2">
      <div class="card">
        <h2>Next decisions (2 min)</h2>
        <p class="hint">Agent scored these. Approve drafts mail only — it does not open GulfTalent (that was the confirmation popup). Copy JD URL and paste in Chrome.</p>
    <form id="paste-job" class="card" style="margin-bottom:12px">
      <h3>Add a job URL (no fetch prompt)</h3>
      <div class="row">
        <input class="search" name="url" placeholder="https://www.gulftalent.com/uae/jobs/..." style="margin:0;flex:1" />
        <input class="search" name="title" placeholder="Title" style="margin:0;width:180px" />
        <button class="primary" type="submit">Add</button>
      </div>
    </form>
        ${q.slice(0, 3).map((j) => jobCard(s, j)).join("") || "<p class='hint'>Queue empty. Run hunt.py</p>"}
      </div>
      <div>
        <div class="card">
          <h2>Match mix</h2>
          <div class="bars">${bars}</div>
          <p class="hint">Height = match %. Run <code>python3 scripts/agent/hunt.py</code> then refresh.</p>
        </div>
        <div class="card" style="margin-top:12px">
          <h2>Autonomy</h2>
          <p>Mode: <strong>${esc(s.autonomy)}</strong></p>
          <p class="hint">Scout and draft: automatic. Apply and send: your click. Paid VAs (Scale.jobs) are the only safe “apply while I sleep” option.</p>
        </div>
      </div>
    </div>`;
}

function viewQueue(s) {
  const q = s.jobs.filter((j) => j.status === "queued");
  return `<input class="search" id="filter" placeholder="Filter title or company" />
    <div id="qlist">${q.map((j) => jobCard(s, j)).join("") || "<p class='hint'>No queued jobs.</p>"}</div>`;
}

function viewPipeline(s) {
  const cols = [
    ["queued", "Queued"],
    ["watch", "Watch"],
    ["applied", "Approved"],
    ["skipped", "Skipped"],
  ];
  return `<div class="pipeline">${cols
    .map(
      ([st, label]) => `<div class="col"><h3>${label} (${s.jobs.filter((j) => j.status === st).length})</h3>
      ${s.jobs
        .filter((j) => j.status === st)
        .map(
          (j) => `<div class="job"><strong>${esc(j.companyLabel)}</strong><div class="meta">${esc(j.title)}</div>
          <span class="${matchClass(j.match)}">${j.match}%</span></div>`
        )
        .join("")}</div>`
    )
    .join("")}</div>`;
}

function viewOutreach(s) {
  const items = (s.emails && s.emails.length)
    ? s.emails
    : s.jobs.map((j) => emailFor(s, j));
  if (!items.length) return "<p class='hint'>No drafts yet. Run hunt.py</p>";
  return items
    .map((e) => {
      const job = s.jobs.find((j) => j.id === e.jobId) || { id: e.jobId, companyLabel: "", title: e.subject };
      return `<div class="card" style="margin-bottom:12px">
        <h3>${esc((job.companyLabel ? job.companyLabel + " · " : "") + (job.title || e.subject))}</h3>
        <p class="meta">To: ${esc(e.to || e.toHint)} · ${esc(e.status)}</p>
        <div class="mail">${esc(e.body)}</div>
        <div class="row" style="margin-top:10px">
          <button class="primary" data-act="mail" data-id="${esc(e.jobId)}">Send mail</button>
          <button class="ok" data-copy="${esc(e.id)}">Copy body</button>
        </div>
      </div>`;
    })
    .join("");
}

function viewHunt(s) {
  return `<div class="card" style="margin-bottom:12px">
      <h2>Live boards this agent can legally scan</h2>
      <p class="hint">Greenhouse public JSON. No password. Bayt/LinkedIn have no applicant API — open saved searches yourself (10 min).</p>
    </div>
    <table>
      <thead><tr><th>Search</th><th>Cadence</th><th></th></tr></thead>
      <tbody>
        ${(s.searches || [])
          .map(
            (x) => `<tr><td>${esc(x.name)}</td><td>${esc(x.cadence)}</td>
            <td><button type="button" data-copy-url="${esc(x.url)}">Copy URL</button></td></tr>`
          )
          .join("")}
      </tbody>
    </table>
    <h2 style="margin-top:22px">This hunt</h2>
    ${s.jobs.map((j) => jobCard(s, j, { actions: j.status === "queued" })).join("")}`;
}

function viewPlatforms() {
  return `<p class="hint">Full write-up: docs/09-paid-platforms.md. Buy LinkedIn Premium + this HQ. Do not buy LinkedIn bots.</p>
    <table>
      <thead><tr><th>Platform</th><th>Cost</th><th>Customization</th><th>Call</th><th>Why</th></tr></thead>
      <tbody>
        ${PLATFORMS.map(
          (p) => `<tr>
            <td>${esc(p.name)}</td><td>${esc(p.cost)}</td><td>${esc(p.custom)}</td>
            <td class="${p.tone}">${esc(p.action)}</td><td>${esc(p.note)}</td>
          </tr>`
        ).join("")}
      </tbody>
    </table>`;
}

function viewActivity(s) {
  return `<ul class="timeline">${(s.activity || [])
    .map((a) => `<li><time>${esc(a.t)}</time>${esc(a.text)}</li>`)
    .join("")}</ul>`;
}

const views = {
  overview: viewOverview,
  queue: viewQueue,
  pipeline: viewPipeline,
  outreach: viewOutreach,
  hunt: viewHunt,
  platforms: viewPlatforms,
  activity: viewActivity,
};

let current = "overview";

function bind(state) {
  document.getElementById("view").onclick = (ev) => {
    const t = ev.target;
    if (!(t instanceof HTMLElement)) return;
    const id = t.getAttribute("data-id");
    const job = state.jobs.find((j) => j.id === id);
    if (t.getAttribute("data-act") === "approve" && job) approve(state, job);
    if (t.getAttribute("data-act") === "mail" && job) openComposer(state, job);
    if (t.getAttribute("data-act") === "mail" && !job && id) {
      const stub = state.jobs.find((j) => j.id === id) || { id, company: "company", companyLabel: "Recruiting", title: "Role", location: "", url: "" };
      openComposer(state, stub);
    }
    if (t.getAttribute("data-act") === "skip" && job) skip(job);
    if (t.getAttribute("data-act") === "watch" && job) watch(job);
    const copyUrl = t.getAttribute("data-copy-url");
    if (copyUrl) {
      copy(copyUrl).then(() => { t.textContent = "Copied JD URL"; });
      ev.preventDefault();
    }
    const copyId = t.getAttribute("data-copy");
    if (copyId) {
      const mail = state.emails.find((e) => e.id === copyId);
      if (mail) copy(mail.body).then(() => { t.textContent = "Copied"; });
    }
  };
  const paste = document.getElementById("paste-job");
  if (paste) {
    paste.onsubmit = (ev) => {
      ev.preventDefault();
      const fd = new FormData(paste);
      const url = String(fd.get("url") || "").trim();
      if (!url) return;
      const over = JSON.parse(localStorage.getItem(LS) || "{}");
      over.pasted = over.pasted || [];
      const id = "paste-" + Date.now();
      over.pasted.push({
        id,
        source: "Pasted",
        company: "manual",
        companyLabel: "Pasted JD",
        title: String(fd.get("title") || "Frontend role"),
        location: "UAE",
        url,
        match: 80,
        reasons: ["You added this URL"],
        status: "queued",
        cvNote: "Apply on the site after copying the URL into Chrome.",
      });
      localStorage.setItem(LS, JSON.stringify(over));
      render();
    };
  }
  const filter = document.getElementById("filter");
  if (filter) {
    filter.oninput = () => {
      const q = filter.value.toLowerCase();
      document.querySelectorAll("#qlist .job").forEach((el) => {
        el.style.display = el.textContent.toLowerCase().includes(q) ? "" : "none";
      });
    };
  }
}

function render() {
  const state = load();
  const view = document.getElementById("view");
  if (!state) {
    view.innerHTML = "<p>Run <code>python3 scripts/agent/hunt.py</code> first.</p>";
    return;
  }
  document.getElementById("last-hunt").textContent = state.generatedAt;
  document.getElementById("profile-line").textContent =
    `${state.profile.name} · ${state.profile.title} · ${state.profile.target} · ask ${state.profile.ask_aed} AED`;
  view.innerHTML = views[current](state);
  bind(state);
}

document.querySelectorAll(".nav button[data-view]").forEach((b) => {
  b.onclick = () => {
    current = b.getAttribute("data-view");
    document.querySelectorAll(".nav button").forEach((x) => x.classList.remove("active"));
    b.classList.add("active");
    render();
  };
});

document.getElementById("btn-hunt").onclick = () => {
  current = "activity";
  document.querySelectorAll(".nav button").forEach((x) => x.classList.remove("active"));
  document.querySelector('.nav button[data-view="activity"]').classList.add("active");
  render();
};

document.getElementById("btn-approve-next").onclick = () => {
  const state = load();
  const job = state.jobs.find((j) => j.status === "queued");
  if (!job) {
    alert("Queue empty.");
    return;
  }
  approve(state, job);
};

document.addEventListener("keydown", (e) => {
  if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
  if (e.key === "Escape") closeComposer();
  const state = load();
  const job = state.jobs.find((j) => j.status === "queued");
  if (!job) return;
  if (e.key === "a") approve(state, job);
  if (e.key === "s") skip(job);
  if (e.key === "m") openComposer(state, job);
});

document.getElementById("composer-close").onclick = closeComposer;
document.getElementById("composer").addEventListener("click", (e) => {
  if (e.target.id === "composer") closeComposer();
});
document.getElementById("send-gmail").onclick = () => {
  const mail = readComposer();
  if (!mail.to) {
    document.getElementById("composer-status").textContent = "Add a To address first.";
    return;
  }
  copy(`To: ${mail.to}\nSubject: ${mail.subject}\n\n${mail.body}`).catch(() => {});
  launchGmail(mail);
  document.getElementById("composer-status").textContent = "Gmail compose opened with To, subject, and body. Send from Gmail.";
};
document.getElementById("send-mailto").onclick = () => {
  const mail = readComposer();
  if (!mail.to) {
    document.getElementById("composer-status").textContent = "Add a To address first.";
    return;
  }
  copy(`To: ${mail.to}\nSubject: ${mail.subject}\n\n${mail.body}`).catch(() => {});
  launchMailto(mail);
  document.getElementById("composer-status").textContent = "Mail app opened. If body is blank (URL too long), paste from clipboard.";
};
document.getElementById("copy-mail").onclick = async () => {
  const mail = readComposer();
  await copy(`To: ${mail.to}\nSubject: ${mail.subject}\n\n${mail.body}`);
  document.getElementById("composer-status").textContent = "Copied To, subject, and body.";
};
document.getElementById("copy-job-url").onclick = async () => {
  const url = document.getElementById("mail-job-url").value.trim();
  if (!url) {
    document.getElementById("composer-status").textContent = "No JD URL on this card.";
    return;
  }
  await copy(url);
  document.getElementById("composer-status").textContent = "JD URL copied. Paste it in Chrome’s address bar.";
};

render();
