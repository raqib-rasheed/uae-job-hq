# UAE frontend CV — Overleaf

## Setup

1. Create a new Overleaf project. Paste `main.tex` (and later `photo.jpg` if you use a photo).
2. Overleaf → Menu → **Git**. Copy the git URL.
3. Locally:

```bash
# from repo root, if you want Overleaf as a second remote for this folder
# simpler: keep this folder as the source of truth and copy/push to Overleaf git
```

Recommended: this GitHub repo is canonical. After Cursor edits `main.tex`, paste or git-push to Overleaf, compile, **Share → read-only link** for phone.

## Which file to compile

| File | Use when |
| --- | --- |
| `main.tex` | Pure frontend / UI Engineer JDs |
| `variants/fullstack-frontend-heavy.tex` | Most UAE “Full Stack” JDs that are React/TS first + Node/API ownership |
| `variants/{company-role}.tex` | One high-match JD overlay |

Do not retitle the CV “Full Stack Engineer.” Job titles stay Senior Frontend Engineer. Headline and skills carry Node.js, REST, GraphQL.

## Rules for Dubai ATS

- 2 pages max.
- Keywords from the JD in Skills and last two jobs.
- Nationality, location, visa need, notice period in header.
- Metrics in bullets.
- PDF only. No tables that confuse parsers if you can avoid nested ones. This template uses simple tabular header.

Photo: common in Gulf, not required for tech. Keep `includephoto` false until you add a file.
