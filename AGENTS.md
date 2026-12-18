# Job Radar — maintenance contract

Static GitHub Pages project; no build step, npm dependencies, or paid AI API. Do not introduce frameworks unless requested.
Application tracker is browser-local. Never commit notes, profile identifiers, CVs, API keys, tokens or application history. Public hosting does not become private from noindex or a hidden URL.
Routine scheduled job discovery writes only data/jobs.json and reads config.json. Use stable IDs; preserve historical records where useful. Do not overwrite live source data with dummy jobs. Clearly distinguish uncertain evidence. Do not apply automatically or bypass source restrictions.

## Feed schema
Root: {schemaVersion:1, updatedAt: ISO timestamp, jobs:[...]}.
Each job has:
- id (unique stable ASCII identifier <=120 chars; platform + public listing ID preferred)
- title, company, source, category (strings)
- url (original HTTPS application URL, no credentials or secret parameters)
- eligibility ("verified" or "needs_confirmation")
- availability ("open", "unknown", "closed")
- eligibilityEvidence, scheduleEvidence (source-based text; mandatory for verified; verified also requires open)
- payMinUsd, payMaxUsd (number or null; hourly USD only, do not convert unsupported monthly pay into invented hourly rate)
- hoursMin, hoursMax (number or null)
- score (0–100 estimate), matchReason, summary, effort, pitch (strings; score numeric)
- postedAt, verifiedAt (YYYY-MM-DD or empty if unknown)
Use real URLs directly as sources. Do not insert duplicate IDs/canonical URLs. Never insert HTML into data.
Validate with node --test tests/model.test.mjs and node tests/validate-feed.mjs or equivalent parsing and schema inspection before writing. The browser renders all input as text and only allows HTTPS application links. 
