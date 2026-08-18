# Cursor + MCP + connectors

Goal: you paste a job URL or JD in Cursor; agent updates Overleaf CV, logs the application, and the phone tracker sees the new PDF.

## What to connect (priority)

| Connector | Why | How |
| --- | --- | --- |
| **GitHub** | Source of truth, mobile PDFs, Pages tracker | Official GitHub MCP or `gh` CLI. Private repo. |
| **Overleaf via Git** | Compile UAE CV in the cloud, share PDF link | Overleaf Project → Menu → Git. Add remote. Cursor edits `.tex` locally; you pull in Overleaf to compile. |
| **Gmail** | Application confirmations, recruiter mail | Google MCP / Gmail labels: `UAE/Applied`, `UAE/Recruiter`. |
| **Google Calendar** | The ICS file is enough; optional Calendar MCP for interviews | Import `reminders/dubai-job-search.ics`. |
| **Linear** (you already have MCP) | If you prefer issues over JSON | One project: Job Search UAE. States: Backlog / Applied / Interview / Offer / Rejected. |
| **LinkedIn** | No trustworthy official MCP. Do not scrape. | Manual + saved searches. Agent drafts posts/messages; you send. |
| **Browser** | Fill Bayt/GulfTalent forms | Cursor browser if you use it; still human-submit. |
| **Notion / Drive** | Optional duplicate of tracker | Only if you already live there. Prefer GitHub Pages to avoid a third system. |

## Do not connect

- Mass-apply “Magic App” style tools.
- Unofficial LinkedIn scrapers.
- Any MCP that stores passport scans in chat logs. Keep KYC files off this repo.

## Recommended Cursor workflow

1. New chat: `Tailor CV for this JD` + paste JD + link.
2. Agent reads `profile/profile.yaml` + `cv/uae-frontend/main.tex`.
3. Agent writes `cv/uae-frontend/variants/{slug}.tex` and a PDF note in `tracker/applications.json`.
4. You compile on Overleaf (or local `latexmk`).
5. Commit. Phone: GitHub app → `cv/exports/{slug}.pdf`.

Project rules live in `.cursor/rules/dubai-job-search.mdc`.

## MCP servers to add in Cursor Settings

Add only what you will authenticate:

1. **GitHub** — PRs, file contents, Pages.
2. **Linear** — already configured (`user-linear`).
3. **Google** (if you use Workspace) — Gmail + Calendar.
4. **Filesystem** — this repo (default).
5. Optional **Brave/web search** — for company research before applying.

There is **no first-party Overleaf MCP**. Git sync is the integration.

Direct Overleaf writes from the HTML tracker are **impossible** (no Overleaf write API in the browser; an edit-share URL in the page would let anyone overwrite the CV).

Workarounds:

1. **Copy button** on `tracker/index.html` (after `python3 scripts/embed-cv.py`) → paste in Overleaf. Works on free Overleaf.
2. **Git push** if you have Overleaf Git (paid): copy `.env.example` to `.env`, add `olp_` token from Account Settings → Git Integration, run `scripts/push-overleaf.sh`. Then I can push `main.tex` for you.
3. Optional community MCP: [Overleaf-Connector](https://github.com/NVCLong/Overleaf-Connector) using the same `olp_` token — still not the share link.

Never commit the `#......` invite hash. Treat it like a password; turn off link sharing if this chat is forwarded.

## Automations later (when profile is filled)

Cursor Automations can run: “Sunday 20:00 — summarize new GulfTalent-like titles from a jobs inbox label and open a draft PR.” Keep a human in the loop for send.
