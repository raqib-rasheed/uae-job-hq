# Paid job-search platforms (Aug 2026) — what to buy vs skip

Research for Raqib Rasheed: Senior Frontend (React/TS), 5.4 YOE, Deloitte, targeting Dubai/Abu Dhabi, employer visa, ~60 min/weekday.

**Hard constraint:** LinkedIn, Indeed, Bayt, and NaukriGulf **forbid bots that log into your account and click Apply**. That includes most Chrome “auto-apply” extensions (LazyApply, FastApply, Magic App, BulkApply). Penalty is restriction or a permanent ban of the identity recruiters use to find you. I will not build that.

What *is* automatable: **hunt → score → tailor CV → draft recruiter email → one-click approve**. Submit stays a human click (or a paid human VA).

## What actually works for UAE frontend

| Priority | Product | ~Cost | What you get | Customization | Use it? |
| --- | --- | --- | --- | --- | --- |
| 1 | **LinkedIn Premium Career** | ~USD 40/mo or 240/yr | InMail, Top Applicant, AI Apply Assistant (drafts, **you still submit**), who viewed profile | Headline, Open to Work UAE, saved searches | **Yes. First paid buy.** |
| 2 | **Bayt Premium / Elite** | Check bayt.com/premium (credits vary) | Auto CV refresh, application promotion (email to employer), Featured CV (Elite), BaytGPT matches | Gulf-native CV, nationality, visa | **Yes if you apply on Bayt weekly.** BaytGPT does **not** auto-apply. |
| 3 | **GulfTalent** (free + alerts) | Free | Higher-signal senior roles, often salary | Saved searches | **Yes. No need to pay first.** |
| 4 | **NaukriGulf** | Free / optional paid boosts | South-Asian hiring pipeline | UAE CV upload | Use, don’t live there |
| 5 | **Simplify** (autofill extension) | Free / Copilot ~USD 80/mo | Fills forms **while you are on the page** | Profile vault | Optional **fill-only**. Do not buy Copilot auto-submit. |
| 6 | **Teal+** | ~USD 29/mo | Best-in-class tracker + resume keywords | Chrome grab JD | Skip — this repo is the tracker |
| 7 | **Huntr** | Free / paid | Kanban tracker | — | Skip |
| 8 | **Jobscan** | ~USD 50/mo | ATS keyword score vs JD | — | Skip — Cursor does this |
| 9 | **LoopCV** | Free 10 apps; ~€29/100; ~€49/300 | Server-side apply + **email to employer**, filters, A/B CVs, exclusions | Title, location, blacklist | **Maybe later** for email channel. EU-weighted. Mixed Trustpilot (zero matches, refund fights). Does not need your LinkedIn password if you stay off Easy Apply bots. |
| 10 | **Jobloo** | Freemium | Tailored CV into Greenhouse / Lever / Workday / Ashby **APIs** | Swipe UI | **Useful for product companies** (Careem-class). Weak on Bayt/GulfTalent. |
| 11 | **Scale.jobs** (human VA) | USD 199 / 250 apps; 299/500; 399/1000 | Humans apply with custom CV, WhatsApp proof | Brief + exclusions | **Only if** you refuse even 35 min apply blocks. Brief them: UAE visa, 60-day notice, no agency spray, AED 18k+ roles only. |
| 12 | **JobCopilot** | ~€10/mo or ~USD 9–13/wk | Autofill 500k career pages | — | Weak UAE coverage; billing complaints. Skip. |
| 13 | **LazyApply / Massive / BulkApply / FastApply** | Cheap–mid | High volume LinkedIn/Indeed/Bayt bots | Almost none | **No.** Ban risk + ~2–4% callback. |
| 14 | **Sonara** | — | — | — | Dead (2024). Ignore. |
| 15 | **Apollo.io / Hunter** | Free–paid | Recruiter emails | Sequences | Draft in this HQ; send from Gmail. Don’t blast. |
| 16 | **Webinar “Magic App”** | Unknown | Mass apply | — | **No.** |

## Customization that matters (and who has it)

- **Role/title filters, location Dubai + remote, salary floor, company blacklist:** LoopCV, LinkedIn saved search, this HQ agent.
- **Per-job CV rewrite:** Jobloo, Scale.jobs humans, Cursor + Overleaf (you already have this).
- **Recruiter email, not Easy Apply:** LoopCV, JobCopilot (paid), this HQ drafts.
- **Gulf fields (nationality, visa, photo, notice):** Bayt/GulfTalent profiles — US tools ignore these.
- **ATS used by Dubai product companies:** Greenhouse, Lever, Workday, Taleo. Jobloo/Scale.jobs help; Bayt is a different universe.

## Recommended spend (minimal supervision, not zero)

**Monthly ~USD 40–70**

1. LinkedIn Premium Career.
2. Bayt Premium if you actually use Bayt (otherwise skip).
3. This command center + `python3 scripts/agent/hunt.py` (Greenhouse public API — legal, no login).
4. You approve a queue of 3–8 jobs (2 minutes). HQ opens the posting and copies the email. You click Apply / Send.

**Do not stack** LoopCV + LazyApply + FastApply. One apply path.

## What this repo’s agent is allowed to do

| Step | Automatic | Your click |
| --- | --- | --- |
| Scan Greenhouse boards + saved portal searches | Yes | — |
| Score vs React/TS/micro-frontends/fintech/UAE | Yes | — |
| Draft UAE-positioned email | Yes | — |
| Queue CV keyword overlay notes | Yes | Overleaf compile if you want a variant |
| Open job URL + copy email | On **Approve** | Apply / Send |
| Log into LinkedIn/Bayt and submit | Never | You |

Run hunt: `python3 scripts/agent/hunt.py` then refresh `command-center/index.html`.
