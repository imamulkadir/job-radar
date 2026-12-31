# Job Radar — maintenance contract

Static GitHub Pages project; no build step, npm dependencies, or paid AI API. Do not introduce frameworks unless requested.
Application tracker is browser-local. Never commit notes, profile identifiers, CVs, API keys, tokens or application history. Public hosting does not become private from noindex or a hidden URL.
Profile 1 (remote side jobs) routine discovery writes only data/jobs.json and reads config.json. Profile 2 (local accounting jobs) routine discovery writes only data/jobs-profile2.json and reads config.profile2.json. Never merge the two feeds or overwrite the other profile. Use stable IDs; preserve historical records where useful. Do not overwrite live source data with dummy jobs. Clearly distinguish uncertain evidence. Do not apply automatically or bypass source restrictions.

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

## Profile 2 local accounting feed
Use the same schemaVersion 1 and required base job fields, with root feedKind: local-accounting. Each job additionally has location (actual public office address), area, employmentType, deadlineAt (YYYY-MM-DD or empty), salaryMinBdt and salaryMaxBdt (advertised monthly BDT number or null), commuteBandKm (3, 5, 8 or 10), roundTripBandKm (twice commuteBandKm), commuteEvidence. Use null payMinUsd/payMaxUsd for monthly BDT; use payDisplay for salary wording. Verify both road directions are no greater than 10 km and total no greater than 20 km before including; use a conservative distance band rounded up from the larger leg. Do not infer route from neighborhood name or geocoder centroid. The actual private origin is supplied only within the private scheduled prompt. Never commit it, exact route lengths, coordinates, route geometry, CV, applicant contact details, applicant identity or references. Mark expired jobs closed and needs_confirmation; omit dubious leads. Validate both profiles with tests before publishing. No automatic application or registration.
