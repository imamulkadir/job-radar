# Job Radar

A lightweight, account-independent dashboard with two isolated job search profiles: remote secondary work and local accounting/finance vacancies. Plain HTML, CSS and JavaScript. No frameworks, build pipeline, external API keys, database, browser extension, or ChatGPT API billing.

## Profiles

- Profile 1 (default): existing `data/jobs.json` and `config.json`; original browser tracker key is preserved.
- Profile 2: `data/jobs-profile2.json` and `config.profile2.json`; a separate browser tracker key, monthly BDT salary and verified commute bands. Use `?profile=2` to open it directly. Each profile has separate export/import and rejects a feed or tracker from the other profile. No applicant names, CVs or private home pins are committed. Publicly visible distance bands are conservative ceilings, not exact distances.

## What's included

- Search, category, source, eligibility, minimum USD hourly pay, maximum weekly hours, sorting, and closed-lead filters.
- Job source links, estimated fit, evidence details, draft pitches.
- Saved, applied, interview, offered, rejected and dismissed statuses; notes and JSON export/import.
- Two real public search-index leads as of 18 Dec 2026, explicitly **needs confirmation** and availability unknown. Not fabricated jobs or guaranteed active opportunities.
- An account-independent feed file and reusable scheduled task prompt.

## 1. Preview on Windows

Extract the ZIP. Open PowerShell in the extracted job-radar folder:

```powershell
py -m http.server 8080
```

Open http://localhost:8080. Stop it with Ctrl+C when done. If Python is unavailable, deploy directly; alternatively use the in-app Load job feed feature where browser modules are supported. Opening index.html directly may fail because browsers restrict module/fetch access on file://. The app requires no Python when hosted.

## 2. Deploy to GitHub Pages

**Privacy warning:** normal GitHub Pages hosting is public including jobs.json, config.json, README and repository source. A private repository is not equivalent to private Pages. Private Pages access control requires qualifying GitHub Enterprise Cloud. Noindex only discourages indexing. If confidentiality is necessary, use a genuinely private static hosting service or run locally. Don't publish CVs, personal history, tokens, or sensitive business information.

1. Create a new repository on GitHub, e.g. job-radar. Check name availability and choose **Public** if using free GitHub Pages.
2. From the repository, choose Add file > Upload files and upload the contents of the extracted job-radar folder (index.html at repository root, not inside another job-radar directory). Include css/, js/, data/, tests/, config.json, README.md, AGENTS.md, AUTOMATION.md. The .nojekyll marker is optional for these files; include it if your file manager shows hidden files.
3. Commit to main (or your chosen default branch).
4. Open repository Settings > Pages. Under Build and deployment, pick Deploy from a branch, main, /(root), then Save.
5. Wait for GitHub to finish, then use the displayed Visit site link. Typical URL: https://YOUR_USERNAME.github.io/job-radar/
6. Load the site on desktop/mobile. Click Details, then Save, choose Applied, refresh and confirm status persisted. Export a tracker backup. Click Open application only after checking role evidence.

Alternative Git setup (run inside extracted folder, replace the URL and use a new empty repository):
```bash
git init
git add .
git commit -m "Initial job radar"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/job-radar.git
git push -u origin main
```

No custom GitHub Action required: GitHub Pages branch deployment handles pushes. GitHub Actions commits made using GITHUB_TOKEN generally don't trigger a branch Pages build; use documented Pages deployment workflow if switching to that mode.

Official docs: https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site
Private Pages: https://docs.github.com/en/enterprise-cloud@latest/pages/getting-started-with-github-pages/about-privately-published-github-pages-sites

## 3. Connect ChatGPT

This app does not directly use your ChatGPT login as an API. The authorized ChatGPT automation discovers listings and updates a single JSON file in GitHub. A GitHub connector with repository write access is needed; its availability and unattended permissions depend on account/workspace policy.

1. In ChatGPT Settings > Apps/Connectors (label may vary), connect GitHub and authorize access only to this repository if possible.
2. Open AUTOMATION.md and replace OWNER/REPO and BRANCH.
3. Follow its interactive read/write test steps. Ensure the actual repository file changes and the hosted dashboard shows the new update time after Pages publishes.
4. Edit the existing Remote Side Job Radar automation (already scheduled at 09:00 Bangladesh time) with the portable task prompt, adding your actual repository/branch. Do not create a duplicate task unless necessary.
5. Confirm the scheduled task's first unattended run and resulting GitHub file update. A saved automation alone is not evidence that it can write to your repository.

**Fallback:** if unattended GitHub writing isn't supported, ask the existing task to produce merged jobs.json. Replace data/jobs.json on GitHub manually (Edit file, paste valid JSON, commit) or import the feed in the dashboard for a temporary preview. No additional AI API key is required. A local feed import affects that page session only.

## 4. Switch ChatGPT accounts

Disable the old task to prevent concurrent writes. Sign into the replacement ChatGPT account, connect authorized GitHub access, copy the same AUTOMATION.md prompt, configure the same repository and branch, and re-run the read/write test. Schedule once daily. Verify unattended access. Withdraw the old account's access if appropriate. No frontend or URL change is needed.

## 5. Tracking and privacy

Tracking statuses and notes are stored via localStorage on the website origin in the current browser. They persist across refreshes but are not synced to other devices or ChatGPT accounts. Export tracker downloads a local JSON backup; import merges by timestamp. Opening links does not automatically mark applications submitted. Keep backups private. Never commit them. Dismissed jobs are excluded from All jobs; use Dismissed to restore. Closed leads can be shown with Include closed leads or in their tracked status tabs.

## 6. Validation

Run these optional development checks (Node.js, no external dependencies):
```bash
node --test tests/model.test.mjs
node tests/validate-feed.mjs
```
The tests cover filters, sorting, URL safety, duplicate detection, evidence checks, tracker sanitization, and the starter data. For a new feed, it must pass validation before publishing. A direct GitHub update can still contain bad data, so the UI reports validation failure and retains currently loaded data. Refresh fetches the hosted feed with no-store; GitHub Pages may take a few minutes to publish.
