#!/usr/bin/env python3
"""Scout UAE/frontend roles from public Greenhouse APIs. Does not log into job boards."""
from __future__ import annotations

import json
import re
import subprocess
from datetime import datetime, timezone
from pathlib import Path
import sys

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(Path(__file__).resolve().parent))
from gulftalent import SEARCH_URL, hunt_gulftalent  # noqa: E402

OUT_JS = ROOT / "command-center" / "data" / "state.js"
OUT_JSON = ROOT / "command-center" / "data" / "state.json"
DECISIONS = ROOT / "command-center" / "data" / "decisions.json"
PASTED = ROOT / "command-center" / "data" / "pasted.json"

BOARDS = [
    "careem",
    "thoughtworks",
    "stripe",
    "checkout",
    "remotecom",
]

TITLE_HIT = re.compile(
    r"front[- ]?end|frontend|react|typescript|ui engineer|web engineer|full[- ]?stack|staff software|software engineer",
    re.I,
)
TITLE_SKIP = re.compile(r"sales|account executive|recruiter|backend only|data scientist|designer", re.I)
LOC_BOOST = re.compile(r"dubai|uae|united arab|abu dhabi|middle east|remote|anywhere", re.I)

PROFILE = {
    "name": "Raqib Rasheed",
    "title": "Senior Frontend Engineer",
    "stack": ["React", "TypeScript", "Next.js", "Module Federation"],
    "years": 5.3,
    "notice_days": 60,
    "visa": "employer sponsorship",
    "base": "Bengaluru",
    "target": "Dubai / Abu Dhabi / remote-UAE",
    "ask_aed": "18–24k",
}


def curl_json(url: str):
    try:
        raw = subprocess.check_output(
            ["curl", "-sL", "-A", "RaqibJobHQ/1.0", "--max-time", "20", url],
            stderr=subprocess.DEVNULL,
        )
        return json.loads(raw)
    except Exception:
        return None


def score(title: str, location: str, company: str) -> tuple[int, list[str]]:
    reasons = []
    n = 40
    t = title.lower()
    loc = location.lower()
    if "react" in t or "frontend" in t or "front-end" in t or "front end" in t:
        n += 25
        reasons.append("Frontend/React title")
    if "typescript" in t or "full" in t:
        n += 8
        reasons.append("TS/fullstack overlap")
    if any(x in loc for x in ("dubai", "uae", "abu dhabi", "united arab")):
        n += 22
        reasons.append("UAE location")
    elif "remote" in loc or loc in ("n/a", ""):
        n += 6
        reasons.append("Remote/unspecified (possible)")
    else:
        n -= 12
        reasons.append("Location is not UAE")
    if company == "careem":
        n += 10
        reasons.append("Priority Dubai product company")
    if "staff" in t or "senior" in t:
        n += 6
        reasons.append("Seniority match")
    if "backend" in t and "front" not in t and "full" not in t:
        n -= 18
        reasons.append("Backend-leaning")
    return max(8, min(99, n)), reasons


TO_ADDRESSES = {
    "careem": "join@careem.com",
    "stripe": "jobs@stripe.com",
    "thoughtworks": "careers@thoughtworks.com",
    "remotecom": "careers@remote.com",
}


def email_for(job: dict) -> dict:
    company = job.get("companyLabel") or job["company"].title()
    to_addr = job.get("to") or TO_ADDRESSES.get(job["company"], "jobs@gulftalent.com")
    subject = f"Application: {job['title']} — Raqib Rasheed, Senior Frontend Engineer"
    body = f"""Hello {company} recruiting team,

I am Raqib Rasheed, a senior frontend engineer (React, TypeScript, micro-frontends) with 5 years 4 months of experience. I currently lead frontend architecture at Deloitte on the Edward Jones wealth platform (7M+ advised clients, Module Federation, 22+ repos).

I am applying for {job['title']} ({job['location'] or 'location on JD'}).
Job link: {job.get('url') or 'see Greenhouse posting'}

I am an Indian national based in Bengaluru, need employer visa sponsorship, and have a 60-day notice (earlier with buyout). I am targeting Dubai / Abu Dhabi product or fintech teams.

Happy to share a UAE-format CV and join a video interview in GST.

Raqib Rasheed
+91 99611 23488
raqib.dev@gmail.com
https://raqibabdulrasheed.com
https://www.linkedin.com/in/raqib-abdul-rasheed/
"""
    return {
        "id": f"mail-{job['id']}",
        "jobId": job["id"],
        "to": to_addr,
        "toHint": to_addr,
        "subject": subject,
        "body": body.strip(),
        "status": "queued",
    }


def hunt_greenhouse() -> list[dict]:
    jobs = []
    for board in BOARDS:
        data = curl_json(f"https://boards-api.greenhouse.io/v1/boards/{board}/jobs")
        if not data or not isinstance(data, dict):
            continue
        for raw in data.get("jobs") or []:
            title = raw.get("title") or ""
            loc = (raw.get("location") or {}).get("name") or ""
            if not TITLE_HIT.search(title):
                continue
            if TITLE_SKIP.search(title) and not re.search(r"front|react|full", title, re.I):
                continue
            if not LOC_BOOST.search(loc) and board not in ("careem", "stripe"):
                continue
            jid = f"gh-{board}-{raw.get('id')}"
            sc, reasons = score(title, loc, board)
            jobs.append(
                {
                    "id": jid,
                    "source": "Greenhouse",
                    "company": board,
                    "companyLabel": board.replace("remotecom", "Remote.com").title()
                    if board != "careem"
                    else "Careem",
                    "title": title,
                    "location": loc,
                    "url": raw.get("absolute_url") or "",
                    "updated": raw.get("updated_at") or "",
                    "match": sc,
                    "reasons": reasons,
                    "status": "queued" if sc >= 55 else "watch",
                    "cvNote": "Master UAE CV. Overlay keywords from this JD in Cursor before apply.",
                }
            )
    jobs.sort(key=lambda x: -x["match"])
    # Cap non-UAE product-company noise (Stripe boards are huge).
    uae, other = [], []
    for j in jobs:
        loc = (j.get("location") or "").lower()
        if any(x in loc for x in ("dubai", "uae", "abu dhabi", "united arab")):
            uae.append(j)
        else:
            other.append(j)
    other = [j for j in other if j["match"] >= 70][:4] + [
        j for j in other if 50 <= j["match"] < 70
    ][:4]
    return (uae + other)[:20]


SAVED_SEARCHES = [
    {
        "id": "gt-fe",
        "name": "GulfTalent · Frontend Engineer UAE",
        "url": SEARCH_URL,
        "cadence": "Every hunt (6h)",
    },
    {
        "id": "bayt-react",
        "name": "Bayt · React UAE",
        "url": "https://www.bayt.com/en/uae/jobs/react-jobs/",
        "cadence": "Mon/Thu",
    },
    {
        "id": "ng-fe",
        "name": "NaukriGulf · Front End UAE",
        "url": "https://www.naukrigulf.com/front-end-developer-jobs-in-uae",
        "cadence": "Tue",
    },
    {
        "id": "li-fe",
        "name": "LinkedIn · Senior Frontend Dubai",
        "url": "https://www.linkedin.com/jobs/search/?keywords=senior%20frontend%20engineer%20react&location=Dubai%2C%20United%20Arab%20Emirates",
        "cadence": "Daily 10 min",
    },
    {
        "id": "careem-gh",
        "name": "Careem Greenhouse board",
        "url": "https://boards.greenhouse.io/careem",
        "cadence": "Each hunt run",
    },
]


def load_json(path: Path, default):
    if not path.exists():
        return default
    try:
        return json.loads(path.read_text(encoding="utf-8"))
    except Exception:
        return default


def apply_decisions(jobs: list[dict]) -> list[dict]:
    decided = load_json(DECISIONS, {})
    out = []
    for j in jobs:
        patch = decided.get(j["id"]) or {}
        if patch:
            j = {**j, **patch}
        out.append(j)
    return out


def merge_jobs(*groups: list[dict]) -> list[dict]:
    by_id = {}
    for group in groups:
        for j in group:
            by_id[j["id"]] = j
    jobs = list(by_id.values())
    jobs.sort(key=lambda x: -int(x.get("match") or 0))
    return jobs


def main() -> None:
    gh = hunt_greenhouse()
    gt, gt_note = hunt_gulftalent()
    pasted = load_json(PASTED, [])
    jobs = apply_decisions(merge_jobs(gh, gt, pasted if isinstance(pasted, list) else []))
    emails = [email_for(j) for j in jobs]
    now = datetime.now(timezone.utc).strftime("%Y-%m-%d %H:%M UTC")
    queued = sum(1 for j in jobs if j["status"] == "queued")
    activity = [
        {
            "t": now,
            "kind": "hunt",
            "text": f"Greenhouse {len(gh)} · GulfTalent {len(gt)} · pasted {len(pasted) if isinstance(pasted, list) else 0}. Queued {queued}.",
        },
        {"t": now, "kind": "gulftalent", "text": gt_note},
        {
            "t": now,
            "kind": "guardrail",
            "text": "Links stay on this page. Copy the JD URL into Chrome — HQ does not auto-open external sites.",
        },
    ]
    for j in jobs[:8]:
        activity.append(
            {
                "t": now,
                "kind": "match",
                "text": f"{j['match']}% · {j['companyLabel']} · {j['title']}",
            }
        )
    state = {
        "generatedAt": now,
        "profile": PROFILE,
        "autonomy": "approve-to-draft",
        "jobs": jobs,
        "emails": emails,
        "activity": activity,
        "searches": SAVED_SEARCHES,
        "kpis": {
            "queued": queued,
            "watch": sum(1 for j in jobs if j["status"] == "watch"),
            "avgMatch": int(sum(j["match"] for j in jobs) / len(jobs)) if jobs else 0,
            "emailsReady": len(emails),
        },
    }
    OUT_JS.parent.mkdir(parents=True, exist_ok=True)
    OUT_JSON.write_text(json.dumps(state, indent=2), encoding="utf-8")
    OUT_JS.write_text(
        "window.HQ_STATE = " + json.dumps(state) + ";\n", encoding="utf-8"
    )
    print(f"Wrote {len(jobs)} jobs → {OUT_JS}")
    print(gt_note)


if __name__ == "__main__":
    main()
