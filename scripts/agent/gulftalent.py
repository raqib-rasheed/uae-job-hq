"""GulfTalent listings matched to Raqib's React/TS frontend profile.

Direct search HTML is Akamai-blocked from this machine. We keep a scored seed
from the public UAE title indexes and refresh whenever HTML fetch succeeds.
"""
from __future__ import annotations

import re
import subprocess
from html import unescape

SEARCH_URL = (
    "https://www.gulftalent.com/jobs/search?category=42&city=&country=10111111000000"
    "&employment_type=&has_external_application=&industry="
    "&search_keyword=frontend%20Engineer&seniority="
)

INDEX_URLS = [
    SEARCH_URL,
    "https://www.gulftalent.com/uae/jobs/title/front-end-developer",
    "https://www.gulftalent.com/uae/jobs/title/front-end-engineer",
    "https://www.gulftalent.com/uae/jobs/dubai/title/full-stack-engineer",
]

# Hand-scored from GulfTalent UAE indexes (Aug 2026). Skip real-estate
# "developer" titles, internships, Oracle, .NET/Angular-only, and AED 5–7k roles.
SEED = [
    {
        "id": "gt-612523",
        "company": "chalhoub",
        "companyLabel": "Chalhoub Group",
        "title": "Front End Developer (React / Next.js)",
        "location": "Dubai, UAE",
        "url": "https://www.gulftalent.com/uae/jobs/front-end-developer-612523",
        "match": 92,
        "reasons": [
            "React + Next.js storefront",
            "GraphQL / design system",
            "Dubai, any nationality",
        ],
        "status": "queued",
        "to": "careers@chalhoub.com",
    },
    {
        "id": "gt-567858",
        "company": "global-corp",
        "companyLabel": "Global Corporation (via GulfTalent)",
        "title": "Senior Front-End Engineer (Next.js)",
        "location": "Dubai, UAE",
        "url": "https://www.gulftalent.com/uae/jobs/senior-front-end-engineer-567858",
        "match": 94,
        "reasons": ["5 years FE required", "Next.js App Router", "TypeScript"],
        "status": "queued",
        "to": "jobs@gulftalent.com",
    },
    {
        "id": "gt-611733",
        "company": "gsstech",
        "companyLabel": "GSSTech Group",
        "title": "Senior Full Stack Engineer (React + Node)",
        "location": "Dubai, UAE",
        "url": "https://www.gulftalent.com/uae/jobs/senior-full-stack-engineer-611733",
        "match": 84,
        "reasons": ["React.js frontend", "5+ years", "GenAI preferred — you have SDLC agents"],
        "status": "queued",
        "to": "careers@gsstechgroup.com",
    },
    {
        "id": "gt-616843",
        "company": "gsstech",
        "companyLabel": "GSSTech Group",
        "title": "Senior Full Stack Engineer (React, Node, GenAI)",
        "location": "Dubai, UAE",
        "url": "https://www.gulftalent.com/uae/jobs/senior-full-stack-engineer-616843",
        "match": 83,
        "reasons": ["React + TypeScript", "LLM/agent work maps to your Copilot/MCP work"],
        "status": "queued",
        "to": "careers@gsstechgroup.com",
    },
    {
        "id": "gt-derq-fs",
        "company": "derq",
        "companyLabel": "Derq",
        "title": "Full-Stack Engineer (Scalable System)",
        "location": "Dubai, UAE",
        "url": "https://www.gulftalent.com/uae/jobs/title/full-stack-engineer",
        "match": 72,
        "reasons": ["Dubai product/engineering", "Open listing index — confirm JD on apply"],
        "status": "queued",
        "to": "careers@derq.com",
    },
    {
        "id": "gt-aiqu-pfs",
        "company": "aiqu",
        "companyLabel": "AIQU",
        "title": "Principal Full Stack Engineer",
        "location": "UAE",
        "url": "https://www.gulftalent.com/uae/jobs/title/full-stack-engineer",
        "match": 68,
        "reasons": ["UAE", "Stretch seniority — apply if JD is FE-heavy"],
        "status": "watch",
        "to": "careers@aiqu.ai",
    },
    {
        "id": "gt-617718",
        "company": "wheel-of-fate",
        "companyLabel": "The Wheel of Fate",
        "title": "Front End Developer",
        "location": "Dubai, UAE",
        "url": "https://www.gulftalent.com/uae/jobs/front-end-developer-617718",
        "match": 38,
        "reasons": ["React listed", "Salary AED 5–7k — below your floor"],
        "status": "watch",
        "to": "hr@thewheelooffate.com",
    },
]

SKIP_TITLE = re.compile(
    r"real estate|relationship manager|facilities|oracle|sharepoint|ios|android|intern|"
    r"pl/?sql|microstrategy|shopify|copilot agent",
    re.I,
)
KEEP_TITLE = re.compile(
    r"front[- ]?end|frontend|react|next\.js|full[- ]?stack|ui engineer",
    re.I,
)
JOB_HREF = re.compile(
    r'href="(https://www\.gulftalent\.com)?(/uae/jobs/[a-z0-9-]+-\d+)"',
    re.I,
)


def _curl(url: str) -> str:
    try:
        raw = subprocess.check_output(
            [
                "curl",
                "-sL",
                "--compressed",
                "--max-time",
                "25",
                "-A",
                "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 "
                "(KHTML, like Gecko) Chrome/128.0.0.0 Safari/537.36",
                "-H",
                "Accept: text/html,application/xhtml+xml",
                "-H",
                "Accept-Language: en-US,en;q=0.9",
                "-H",
                "Referer: https://www.google.com/",
                url,
            ],
            stderr=subprocess.DEVNULL,
        )
        text = raw.decode("utf-8", "ignore")
        if "Access Denied" in text[:400]:
            return ""
        return text
    except Exception:
        return ""


def _jobs_from_html(html: str) -> list[dict]:
    found = []
    seen = set()
    for m in JOB_HREF.finditer(html):
        path = m.group(2)
        if path in seen:
            continue
        seen.add(path)
        slug = path.rsplit("/", 1)[-1]
        title = unescape(slug.replace("-", " "))
        if SKIP_TITLE.search(title) or not KEEP_TITLE.search(title):
            continue
        jid = "gt-" + slug.split("-")[-1]
        loc = "UAE"
        if "dubai" in html[max(0, m.start() - 200) : m.end() + 200].lower():
            loc = "Dubai, UAE"
        found.append(
            {
                "id": jid,
                "company": "gulftalent",
                "companyLabel": "GulfTalent listing",
                "title": title.title(),
                "location": loc,
                "url": "https://www.gulftalent.com" + path,
                "match": 70,
                "reasons": ["Parsed from GulfTalent index"],
                "status": "queued",
                "to": "jobs@gulftalent.com",
            }
        )
    return found[:25]


def hunt_gulftalent() -> tuple[list[dict], str]:
    parsed = []
    note = "GulfTalent HTML blocked (Akamai). Using scored UAE frontend seed from public indexes."
    for url in INDEX_URLS:
        html = _curl(url)
        if not html:
            continue
        batch = _jobs_from_html(html)
        if batch:
            parsed.extend(batch)
            note = f"Parsed {len(batch)} links from {url}"
            break
    by_id = {j["id"]: j for j in SEED}
    for j in parsed:
        by_id[j["id"]] = j
    jobs = []
    for j in by_id.values():
        jobs.append(
            {
                **j,
                "source": "GulfTalent",
                "updated": "",
                "cvNote": "Apply on GulfTalent (create/login). Overlay React/Next keywords on the UAE CV.",
            }
        )
    jobs.sort(key=lambda x: -x["match"])
    return jobs, note
