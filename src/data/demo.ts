import type { HqData } from "./types";

/** Fictional operator used on the public demo. Not a real person. */
export const demoHq: HqData = {
  source: "demo",
  generatedAt: "2026-08-18 06:00 UTC",
  profile: {
    isDemo: true,
    fullName: "Maya Krishnan",
    title: "Senior Frontend Engineer",
    city: "Bengaluru, India",
    target: "Dubai / Abu Dhabi",
    yearsExperience: "5 years 6 months",
    noticeDays: 60,
    visa: "employer sponsorship",
    askAed: "18–24k",
    stack: ["React", "TypeScript", "Next.js", "Module Federation"],
    headline:
      "Frontend-first engineer targeting full-time UAE product roles with employer visa. No agency or contract.",
    email: "maya.krishnan.demo@example.com",
    linkedin: "https://www.linkedin.com",
    github: "https://github.com",
    portfolio: "https://example.com",
  },
  matchSettings: {
    exactMatchMin: 88,
    requireUaeLocation: true,
    titleInclude: ["frontend", "front-end", "react", "ui engineer"],
    titleExclude: ["intern", "junior", "sales", "designer", "data scientist"],
    stackRequired: ["React", "TypeScript"],
    forbidAgencyContract: true,
  },
  jobs: [
    {
      id: "demo-careem-fe-staff",
      source: "Greenhouse",
      company: "careem",
      companyLabel: "Careem",
      title: "Staff Frontend Engineer",
      location: "Dubai, United Arab Emirates",
      url: "https://boards.greenhouse.io/careem",
      match: 94,
      exactMatch: true,
      reasons: ["UAE location", "Frontend title", "Seniority match", "React/TypeScript"],
      status: "queued",
      cvNote: "Use master frontend CV. Overlay micro-frontend + fintech keywords.",
      cvVariantSlug: "master-frontend",
      updatedAt: "2026-08-17T09:00:00Z",
    },
    {
      id: "demo-adnoc-ui",
      source: "GulfTalent",
      company: "adcb-digital",
      companyLabel: "ADCB Digital",
      title: "Senior React Engineer",
      location: "Abu Dhabi, UAE",
      url: "https://www.gulftalent.com/uae/jobs",
      match: 91,
      exactMatch: true,
      reasons: ["Abu Dhabi", "React title", "Senior", "TypeScript"],
      status: "queued",
      cvNote: "Fullstack-frontend-heavy variant if the JD lists Node/API ownership.",
      cvVariantSlug: "fullstack-frontend-heavy",
      updatedAt: "2026-08-17T08:30:00Z",
    },
    {
      id: "demo-chalhoub-fe",
      source: "GulfTalent",
      company: "chalhoub",
      companyLabel: "Chalhoub Group",
      title: "Front End Developer (React / Next.js)",
      location: "Dubai, UAE",
      url: "https://www.gulftalent.com/uae/jobs/front-end-developer-612523",
      match: 88,
      exactMatch: true,
      reasons: ["Dubai", "React + Next.js", "Design system"],
      status: "queued",
      cvNote: "Master frontend. Do not retitle as Full Stack.",
      cvVariantSlug: "master-frontend",
      updatedAt: "2026-08-16T14:00:00Z",
    },
    {
      id: "demo-remote-fs",
      source: "Greenhouse",
      company: "product-co",
      companyLabel: "North Star Payments",
      title: "Full Stack Engineer (React)",
      location: "Dubai, UAE",
      url: "https://boards.greenhouse.io/",
      match: 79,
      exactMatch: false,
      reasons: ["UAE location", "React in title", "Full stack — Node likely required"],
      status: "queued",
      cvNote: "fullstack-frontend-heavy. Keep headline as Senior Frontend Engineer.",
      cvVariantSlug: "fullstack-frontend-heavy",
      updatedAt: "2026-08-16T11:00:00Z",
    },
    {
      id: "demo-watch-angular",
      source: "Bayt",
      company: "enterprise-bank",
      companyLabel: "Gulf Ledger Bank",
      title: "UI Engineer",
      location: "Dubai, UAE",
      url: "https://www.bayt.com/en/uae/jobs/",
      match: 62,
      exactMatch: false,
      reasons: ["UAE location", "Angular-primary JD"],
      status: "watch",
      cvNote: "Watch only. Stack mismatch.",
      updatedAt: "2026-08-15T10:00:00Z",
    },
    {
      id: "demo-applied",
      source: "GulfTalent",
      company: "deeplight",
      companyLabel: "DeepLight AI",
      title: "UI Engineer",
      location: "Abu Dhabi, UAE",
      url: "https://www.gulftalent.com/uae/jobs/ui-engineer-603393",
      match: 86,
      exactMatch: false,
      reasons: ["Abu Dhabi", "UI Engineer", "Visa listed"],
      status: "applied",
      cvNote: "Applied with product-ui variant.",
      cvVariantSlug: "product-ui",
      updatedAt: "2026-08-12T07:00:00Z",
    },
  ],
  cvs: [
    {
      slug: "master-frontend",
      title: "Master UAE frontend",
      useWhen: "Pure frontend / UI Engineer JDs",
      stack: ["React", "TypeScript", "Next.js", "Module Federation"],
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
      lastUsedJob: "demo-adnoc-ui",
    },
    {
      slug: "product-ui",
      title: "Product UI overlay",
      useWhen: "High-match product role with JD keyword overlay",
      stack: ["React", "TypeScript", "Jest", "Playwright"],
      githubPath: "cv/uae-frontend/variants/deeplight-ui-engineer.tex",
      releaseUrl: "",
      lastUsedJob: "demo-applied",
    },
  ],
  playbooks: [
    {
      slug: "how-this-hq-works",
      title: "How this HQ works",
      summary: "Hunt scores UAE roles. You approve. You submit. Nothing logs into Bayt or LinkedIn.",
      order: 1,
      body: `UAE Job HQ is an **approve-to-open** system for full-time frontend roles in the Emirates.

**Automatic:** scan public boards (Greenhouse JSON and similar), score against your profile, draft recruiter mail, flag exact matches.

**Your click:** open the official JD, send the mail, submit the application.

LinkedIn, Bayt, Indeed, and NaukriGulf forbid bots that log into your account and click Apply. This HQ will not do that.

Fork the repo, replace the demo profile in Sanity (or \`src/data/demo.ts\`), deploy to your own Netlify site.`,
    },
    {
      slug: "uae-cv-rules",
      title: "UAE CV rules",
      summary: "Two pages, honest metrics, nationality and visa in the header, PDF only.",
      order: 2,
      body: `Gulf ATS and recruiters expect a **2-page PDF**.

- Put nationality, current city, visa need, and notice period in the header.
- Overlay keywords from the JD into Skills and the last two jobs. Do not invent metrics.
- Keep the job title **Senior Frontend Engineer** even on fullstack-leaning JDs. Carry Node/REST/GraphQL in the headline and skills instead.
- Store TeX in \`cv/variants/\` on GitHub. Put compiled PDFs on a GitHub Release, not in the CMS.
- Photo is common in the Gulf for some industries, optional for product engineering.`,
    },
    {
      slug: "paid-stack",
      title: "What to buy vs skip",
      summary: "LinkedIn Premium first. GulfTalent free. Never mass-apply extensions.",
      order: 3,
      body: `**Buy:** LinkedIn Premium Career (~USD 40/mo). You still click submit.

**Use free:** GulfTalent saved alerts, this HQ, Greenhouse boards.

**Buy if you actually apply on Bayt:** Bayt Premium. BaytGPT does not auto-apply.

**Skip:** Teal, Huntr, Jobscan (this HQ replaces them), LazyApply, FastApply, Magic App, and any extension that logs into LinkedIn/Bayt.

Quality over volume. A few UAE-fit applications beat a hundred Easy Apply clicks.`,
    },
    {
      slug: "exact-match",
      title: "Exact-match alerts",
      summary: "Alerts fire only at 88+ with UAE location and a frontend/React title.",
      order: 4,
      body: `An **exact match** is all of:

1. Location is Dubai, Abu Dhabi, or UAE (not “remote / N/A”).
2. Title is Frontend, Front-end, React, UI Engineer, or Full Stack **with React**.
3. Seniority is Senior or Staff.
4. React and TypeScript appear in the title or JD.
5. Full-time, employer visa. Not agency, contract, or freelance.

Score ≥ 88. Everything else stays in the quiet queue. Phase 1 wires the phone alert; Phase 0 already shows the Exact match badge.`,
    },
  ],
  companies: [
    {
      name: "Careem",
      priority: 100,
      greenhouseBoard: "careem",
      url: "https://boards.greenhouse.io/careem",
      careersEmail: "",
      notes: "Dubai product company. Highest-signal Greenhouse board. Apply on Greenhouse — no public inbox.",
    },
    {
      name: "Thoughtworks",
      priority: 70,
      greenhouseBoard: "thoughtworks",
      url: "https://www.thoughtworks.com/careers",
      careersEmail: "",
      notes: "Filter to UAE location only. Apply on their board, do not guess careers@.",
    },
  ],
  searches: [
    {
      name: "GulfTalent · Frontend Engineer UAE",
      url: "https://www.gulftalent.com/jobs/search?category=42&country=10111111000000&search_keyword=frontend%20Engineer",
      cadence: "Every hunt (6h)",
      kind: "auto",
    },
    {
      name: "Bayt · React UAE",
      url: "https://www.bayt.com/en/uae/jobs/react-jobs/",
      cadence: "Mon/Thu · you open",
      kind: "manual",
    },
    {
      name: "LinkedIn · Senior Frontend Dubai",
      url: "https://www.linkedin.com/jobs/search/?keywords=senior%20frontend%20engineer%20react&location=Dubai%2C%20United%20Arab%20Emirates",
      cadence: "Daily 10 min · you open",
      kind: "manual",
    },
    {
      name: "Careem Greenhouse",
      url: "https://boards.greenhouse.io/careem",
      cadence: "Each hunt run",
      kind: "auto",
    },
  ],
};
