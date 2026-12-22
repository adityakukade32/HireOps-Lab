# HireOps Lab

[Open the demos](https://adityakukade32.github.io/HireOps-Lab/) · [FunnelLens](https://adityakukade32.github.io/HireOps-Lab/pulse/) · [Playbook QA](https://adityakukade32.github.io/HireOps-Lab/guide/)

Two independent prototypes for recruiting operations. All data and procedures are fictional. These demos are unaffiliated with any employer. No candidate ranking, ad account changes or messages are performed.

## 1. FunnelLens | Customer success

A CSM preparing a weekly client call needs to explain where spend went and what to try next. Import a six-column aggregate export, compare costs and download a dated brief. Previously generated briefs remain in this browser until site storage is cleared.

**Try it.** On the sample, ₹190,000 buys 332 qualified applications and 47 hires. Compare Social with Referrals. A 10% transfer moves ₹3,600. At historical efficiency the estimated change is +10.8 qualified applications. That assumes referrals can absorb incremental spend. Discuss saturation and downstream hires with the client before proposing a pilot.

- Cost per qualified application equals total spend divided by total qualified applications. Zero denominators are omitted from the chart.
- CSV input accepts one row per channel, up to 100 rows, single-line quoted fields and whole INR. Headers may be reordered. Use [the sample](docs/pulse/sample.csv).
- The simulator preserves total spend. The change equals transferred spend times the difference in qualified applications per rupee.
- Customer discovery question: which spreadsheet checks consume most of the weekly reporting time? Measure time to an accepted brief against the old process.

## 2. Playbook QA | Operations

An analyst needs an approved troubleshooting procedure or an explicit escalation. The public demo runs locally. It matches tokens from the ticket against titles and curated keywords, weights rare terms more heavily, and returns up to three sources. A match needs two overlapping terms and a runner-up below 80% of the best score. Bars are relative scores. Review decisions retain the date, procedure ID and outcome locally.

**Try it.** Open Tracking and inspect OPS-01. Switch to Unclear request and escalate. Run evaluation to see each expected and actual route, including ambiguous inputs. These 18 authored examples are regression checks, not estimates of production accuracy.

**Optional Claude integration.** FastAPI sends the query and at most three server-owned procedures to the Messages API. A forced tool call selects an ID. The server rejects invalid sources and maps unsupported outputs to REVIEW. The UI renders the original steps so generated instructions cannot alter the checklist. The backend tests stub the provider. Live model quality and cost have not been measured.

## Run and verify

Use Python 3.12 and Node 24. No npm dependencies are required. The compiled browser files are checked in.

    python -m venv .venv
    source .venv/bin/activate
    pip install -r requirements.txt
    npm run build
    npm test
    python -m unittest discover -s tests
    uvicorn api:app --host 127.0.0.1 --port 8000

Open http://127.0.0.1:8000/. Edit src/*.ts and rerun npm run build to refresh the browser engines. For Docker use docker build -t hireops . followed by docker run --rm -p 127.0.0.1:8000:8000 hireops. GitHub Pages publishes docs on main and does not run Python.

To enable Claude, set ANTHROPIC_API_KEY, CLAUDE_MODEL (a tool-capable model available to your account) and ACCESS_CODE (a separate random secret of at least 20 characters) on the server before launch. Restart and select Use Claude. Enter only the access code. Provider charges may apply. No credentials belong in the browser bundle or Git. The public demos collect no central analytics. The optional server stores anonymous feedback votes in SQLite at DB_PATH, default feedback.sqlite. Use persistent storage for Docker.

- GET /api/health exposes configuration status.
- POST /api/route requires a bearer access code. Example JSON is {"query":"Daily budget cap exceeded","ids":["OPS-02"]}.
- POST /api/feedback accepts {"app":"guide","helpful":true}.
- GET /api/metrics requires the bearer code and returns seven-day vote counts, not unique users.

This is a sandbox. Use synthetic inputs only. Pattern checks cannot reliably remove all personal information. A shared code and per-process request limits suit a private pilot. Before wider release add SSO, tenant isolation, abuse protection for votes, centralized quotas, monitoring and a retention policy. No production customers or measured time savings are claimed.

## 10-minute enablement session

1. Spend two minutes asking the CSM to explain their latest handoff and biggest delay.
2. Spend three minutes comparing two channels, testing a transfer and downloading a brief. Ask which assumption could break.
3. Spend three minutes routing a clear ticket and an incomplete ticket. Have the analyst verify the citation and escalate the unclear case.
4. Spend two minutes recording feedback. Capture the task, elapsed minutes, correction needed and one improvement request. Repeat weekly. Convert failures into regression cases before changing the scoring rule.

**Pilot launch draft.** “You can now test a recruiting report and an operations checklist in HireOps Lab. Use the sample data, try one workflow, and share the step where you needed help. Please keep client details out of the sandbox.”
