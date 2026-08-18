# Tailor CV

You are helping me apply to a UAE (usually Dubai) frontend or frontend-heavy fullstack role.

Read:
- `profile/profile.yaml`
- `cv/uae-frontend/main.tex` (pure frontend JDs)
- `cv/uae-frontend/variants/fullstack-frontend-heavy.tex` (fullstack JDs that are React/TS first)
- `tracker/applications.json`

I will paste a job description.

Do:
1. Extract keywords, must-haves, nice-to-haves, salary/visa clues.
2. Update a copy at `cv/uae-frontend/variants/{company-role-slug}.tex` (do not destroy master until I say so). Start from the fullstack variant when the JD says Full Stack / Node / APIs; start from `main.tex` for UI-only roles.
3. Mirror keywords honestly. Never invent employers, degrees, or metrics. Do not add NestJS, FastAPI, Express, Postgres, Mongo, or SQL unless they are already in the source CV.
4. Add a row to both `tracker/applications.json` and `tracker/applications.js` (`window.JOB_APPLICATIONS`).
5. Give me a 120-word LinkedIn/Bayt message and 5 interview stories mapped to this JD.
6. List gaps vs the JD and whether I should skip the application.
