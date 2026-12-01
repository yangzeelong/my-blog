# HARNESS.md

Operational guide for agents and maintainers working on this repository.

## 1. Repository and runtime

- Repository: `yangzeelong/my-blog`
- Default branch: `main`
- Site: https://yangzeelong.github.io/my-blog/
- Generator: Jekyll
- Hosting and deployment: GitHub Pages via GitHub Actions
- Primary content: Markdown posts in `_posts/`
- Content management: Pages CMS (hosted at https://app.pagescms.org), configured by `.pages.yml`
- There is currently no `package.json` or Node-based build pipeline. Do not invent npm commands.

Read `AGENTS.md` for product, design, scope, and collaboration rules.

## 2. Important project structure

Common locations (inspect the current tree before relying on this list):

- `_posts/` — dated blog articles
- `_layouts/` — Jekyll page and post layouts
- `_includes/` — reusable page fragments
- `_data/` — structured site data, including topic metadata
- `assets/css/` — site styles
- `assets/js/` — site interactions
- `assets/images/` — illustrations and other image assets
- `topics/`, `series/`, `archive/` — topic, series, and archive pages
- `_config.yml` — Jekyll configuration
- `.pages.yml` — Pages CMS content editor configuration
- `.github/workflows/pages.yml` — GitHub Pages build and deployment workflow

Do not create a parallel structure when an existing location already serves the purpose.

## 3. Local setup and commands

Requirements: Ruby, Bundler, and the dependencies declared by the repository's Gemfile/Gemfile.lock.

Install dependencies:

```bash
bundle install
```

Build the site:

```bash
bundle exec jekyll build
```

Run a local development server:

```bash
bundle exec jekyll serve
```

Then open the local URL printed by Jekyll (normally http://127.0.0.1:4000/my-blog/).

If dependencies or Ruby are unavailable, do not pretend the build passed. Perform the checks that are possible and report the limitation.

## 4. Content conventions

- New posts belong in `_posts/` and use the filename convention `YYYY-MM-DD-short-title.md`.
- Include valid Jekyll front matter. Inspect recent posts and follow their current fields and formatting rather than inventing a new schema.
- Use the existing topic and series taxonomy in `_data/topics.yml` and the current post layout.
- Keep article titles, descriptions, dates, categories, tags, and permalinks consistent.
- Use fenced code blocks with an appropriate language identifier.
- For tables, keep headers meaningful and avoid unnecessarily wide layouts.
- Do not change an existing post's date or permalink casually; those may be public URLs.

### Editing and publishing with Pages CMS

- Open https://app.pagescms.org, sign in with GitHub, install/authorize the Pages CMS GitHub App for `yangzeelong/my-blog`, then select this repository.
- The root `.pages.yml` exposes the `_posts/` collection and the blog's existing front-matter fields.
- Pages CMS writes Markdown changes as Git commits. GitHub Actions then builds and deploys the site; Pages CMS itself does not deploy it.
- Do not add a GitHub token, OAuth secret, or other credential to this repository.
- If the CMS does not show the expected fields or collection, validate `.pages.yml` in Pages CMS before changing the Jekyll content model.

## 5. Frontend implementation checks

When changing HTML, Liquid, CSS, or JavaScript:

1. Inspect the affected page, shared includes, and related styles/scripts before editing.
2. Check Liquid syntax and Jekyll build output.
3. Check project-site asset URLs with the `/my-blog` base path in mind.
4. Consider desktop and mobile layouts.
5. For interactions, check keyboard access, focus behavior, and reduced-motion preferences.
6. Avoid adding libraries for effects that can be implemented cleanly with the existing stack.

For visual changes, inspect the actual rendered page when possible. Do not treat a source-code-only inspection as proof that the design looks correct.

## 6. Git workflow

- Work on the intended branch and inspect `git status` before editing.
- Keep each commit focused on one logical change.
- Use imperative, descriptive commit messages, for example:
  - `Add article topic navigation`
  - `Improve mobile post layout`
  - `Fix companion pose rotation`
- Review the diff before committing. Do not include unrelated user changes.
- Prefer normal commits and fast-forward updates. Never rewrite shared history unless the user explicitly approves it.
- Do not push directly to `main` if the user or repository workflow asks for a branch/PR. Otherwise follow the established repository workflow and the user's instruction.

## 7. Deployment and verification

The workflow in `.github/workflows/pages.yml` runs on pushes to `main` and on manual dispatch. It builds the Jekyll site and deploys it to GitHub Pages.

After a change intended for production:

1. Confirm the intended commit is on `main`.
2. Check the corresponding GitHub Actions run.
3. If the run fails, inspect the failing job and logs; do not report deployment success.
4. If the run is still queued or in progress, say deployment is pending.
5. Only report the site as deployed after the workflow completes successfully.

A successful local build is not the same as a successful GitHub Pages deployment.

## 8. Completion report

Keep the handoff concise and include:

- Summary of files or behavior changed.
- Validation performed and its result.
- Commit or pull request reference, when applicable.
- GitHub Actions / deployment state (success, pending, failed, or not triggered).
- Any known limitation or follow-up that genuinely remains.
