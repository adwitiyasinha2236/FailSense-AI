# FailSense AI

**What could break your idea?**

## Startup comparisons

Submit an idea and open Overview → Startup comparisons. The server reads a separate [research database](research/ventures.sqlite). No network request or private analysis is used for training.

The 29 December 2026 import contains 8,246 observations including 644 student team records. Records from separate sources can overlap. See [directory URLs](research/sources.json) and [case references and suggested experiments](research/events.json). This derived local index stores factual fields and extracted topics. Check source terms before redistribution. The [YC mirror](https://github.com/yc-oss/api) is unofficial. Fields labelled country describe source location, programme location or directory region, not founder nationality. University programmes can include alumni or faculty.

Run `npm run research:refresh` to rebuild the snapshot from public pages and the reviewed case file. Check the counts and run `npm test` and `npm run research:evaluate` before restarting the server. A changed site may require updating the parser. The importer validates minimum row counts before replacing the snapshot. The optional argument after `--` points to a folder of cached research-SOURCEKEY files. Refresh uses no private data.

The logistic model uses product topic indicators with a separate intercept per directory and cohort year. It compares inactive against active, acquired or public listings in Waterloo Velocity, Tech Launch Arizona and YC. The model uses 3,926 eligible 2011–2022 records after approximate name deduplication, including 410 from university programmes. Funding, participation, individual case reports, missing dates and unlabelled ventures are excluded. A single snapshot gives unequal follow-up time. Descriptions can change after launch and the selection is biased.

For evaluation, 1,686 earlier listings through 2018 trained the model and 2,240 later listings tested it. Within-directory, within-year ranking AUC was 0.576 overall and 0.454 for 133 university records. The comparison is exploratory. There is no validated student-specific forecast. The displayed direction uses the refitted topic contribution relative to the mean with a ±0.25 log-odds neutral band and at least 12 matches. Counts show at most 30 closest topic matches. Curated examples include separate suggestions that can change the critic, pilot checks and validation experiment. The numeric risk score remains rules-based.

FailSense AI runs a public pre-mortem dashboard. Clerk provides optional identity. Reports are independent of accounts. The core analysis runs locally.

## How it works

1. A user enters an idea, target audience, budget, team size and timeline.
2. The server cleans the text and validates the request.
3. The server loads SQLite rules or falls back to the bundled rule definitions.
4. The local analysis engine matches the input against those rules, combines the matches with the stated constraints and creates risk scores, expert views, failure scenarios, SWOT analysis, an improved idea and a 24-hour validation experiment.
5. On a writable single-server installation, the complete report is saved in the `analyses` table and returned to the browser.

The scores are directional risk indices. They are not failure probabilities and they do not claim verified market statistics.

## What is stored

SQLite creates two tables automatically.

- `analysis_rules` stores the rule catalog used by the local engine.
- `analyses` stores the cleaned input, the structured report and the creation time.

The private database is ignored by Git. The default location is `./data/failsense.sqlite`. Set `FAILSENSE_DB_PATH` when a different local path is needed. Keep it separate from the research database.

## Features

- Responsive Next.js, TypeScript, Tailwind CSS and Lucide interface
- Day and night modes
- Structured local analysis with four risk metrics
- Critic, Investor and Technical Mentor perspectives
- Failure simulator with warning signs and prevention strategies
- Interactive SWOT analysis
- Editable improved idea with re-analysis
- Measurable 24-hour validation experiment
- SQLite persistence for analysis records and rule data
- Clear empty state before the first analysis
- Input cleaning, request-size checks, rate limiting and generic error responses
- PDF export, session history and mobile layouts
- Optional Google OAuth and email OTP sign-in through Clerk

## Run locally

Requirements include Node.js 20 or newer.

```powershell
npm install
if (-not (Test-Path .env.local)) { Copy-Item .env.example .env.local }
npm run dev
```

Open `http://localhost:3000`.

No API key is required. The SQLite file and its tables are created on the first completed analysis. Use **Try an example** to fill the form, then submit the idea to generate a new local report.

### Optional authentication

Create a Clerk application, enable Google and email code sign-in, then add the two Clerk values to `.env.local`:

```env
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_your-key
CLERK_SECRET_KEY=sk_test_your-key
```

## Production check

```bash
npm run lint
npm run build
npm run start
```

SQLite is suitable for local use or one persistent Node.js server. A multi-instance or serverless deployment should use a managed database adapter, such as a hosted SQLite-compatible service or PostgreSQL, so that every instance shares the same database. The analysis engine can keep the same report shape and rule table.

## Security and privacy

- Only enable Gemini on a server with appropriate quotas. The public endpoint accepts opt-in requests.
- User text is cleaned on the server and field lengths are capped.
- Requests are limited to five analysis attempts per client key per minute.
- The API returns generic errors with a request ID.
- SQLite uses parameterized statements for stored values.
- Private SQLite files in data/ and local environment files are excluded from Git. The reference database ships with the app.
- The existing security headers remain enabled, including content-type protection, frame protection, a strict referrer policy, a permissions policy and HSTS in production.
- The page shows a storage warning if saving fails.

The app stores submitted ideas and reports in the local database. Do not paste passwords, secrets or confidential personal information into the form. Important decisions still need real-world validation and a human security review before production use.

## API behavior

`POST /api/analyze` accepts:

```json
{
  "idea": "...",
  "targetAudience": "...",
  "budget": "...",
  "teamSize": "...",
  "developmentTime": "..."
}
```

The response includes a local report, normalized input and a nullable analysisId. A notice identifies unsaved reports. Optional assist=true requests Gemini writing assistance. report.assisted is true only after validation.

## Project structure

```text
app/
  api/analyze/route.ts       # server-side local analysis endpoint
  globals.css                # responsive visual system
  page.tsx                   # workspace state, requests and history
  idea-form.tsx              # idea input form
  report-view.tsx            # report tabs, source label and PDF export
  analysis-panels.tsx        # experts, simulator, SWOT, improver and test
  theme-toggle.tsx           # day and night mode
lib/
  database.ts                # SQLite connection, schema, seeds and persistence
  local-analysis.ts          # transparent rules-based report generator
  report.ts                  # shared types and validation shape
  report-validation.ts       # report shape checks used by the interface
  security.ts                # input cleanup and rate limiting
data/
  failsense.sqlite           # created locally and ignored by Git
```

## AI tools disclosure

OpenAI Codex helped implement and test the application. The historical logistic model ranks topic associations. Local scoring uses keyword rules, separate from that model. The four categories start at 32 technical, 38 market, 40 financial and 34 resources. Add matched rule boosts and team, timeline, audience and budget adjustments in lib/local-analysis.ts. Clamp each to 8–96 and round the weighted sum using 26%, 28%, 25% and 21% respectively. Severity changes at 40, 68 and 86. Zero means unscored.

Optional Gemini assistance requires GEMINI_API_KEY on the server. GEMINI_MODEL defaults to gemini-3.1-flash-lite. Check quota and pricing before enabling. Restart or rebuild after configuring. Selecting the checkbox sends normalized idea fields to Google. The server validates JSON fields for the draft, three expert actions and two SWOT observations. Invalid output, timeout or quota failure retains local results. Validation checks structure and basic content only. Review claims independently. Profiles are keyword heuristics. Unrecognized ideas get a generic prototype plan. Capacity parsing requires explicit units and unambiguous labels like the fixture in tests/workspace.test.ts. It excludes taxes, fuel and other unstated costs.

## Deployment and demo

Run npm test and npm run build. Push source, lockfile and research snapshot to GitHub after checking staged files for secrets. Exclude .env.local and data/*.sqlite. Import the repository in Vercel as Next.js and set optional keys in the deployment environment. Use production Clerk keys for the production domain. Restart after changing keys. Clerk sign-in methods are managed in its dashboard. The CSP derives the allowed Clerk host from the public key. The analysis API remains public. Use a shared rate limiter for multi-instance deployments.

Vercel skips private SQLite writes. History lasts only in the open page. The immutable research snapshot and sql.js WASM are included by Next file tracing. Verify historical matches after deployment. For durable history use a persistent single Node server with a writable FAILSENSE_DB_PATH. Browser history is limited to ten reports.

For a demo enter “A grocery delivery service for college students” with ₹3,000, two people and four weeks. Expand the highest score, filter historical peers, play the failure timeline, then edit the proposed pilot. Re-analyse, compare with History and tick a validation task. Export PDF from the report heading.
