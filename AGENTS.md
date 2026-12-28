# AGENTS.md

Repository-wide instructions for every AI coding agent working in this repository.

## 1. Read before changing anything

1. Read this file and `HARNESS.md` before making changes.
2. Inspect the existing implementation and follow its conventions. Do not assume the repository uses a framework or tool that is not present.
3. Treat the current repository state as the source of truth. Do not rely on stale chat history or assumptions.

## 2. Project identity

- This is a personal, Jekyll-powered technical blog published with GitHub Pages.
- Production URL: https://yangzeelong.github.io/my-blog/
- The site is intentionally minimal, warm, readable, and quietly playful.
- The current development version is `0.1.0-dev`. Do not bump versions unless the user explicitly asks.
- Keep the site focused on the blog. Do not add unrelated products, demos, or infrastructure.

## 3. Design and content principles

- Preserve the existing visual language: warm neutral backgrounds, restrained caramel accents, clear typography, generous whitespace, and small purposeful illustrations.
- Prefer simple, refined details over decoration, gradients, oversized mascots, excessive animation, or visual clutter.
- Keep desktop and mobile layouts usable. Check narrow-screen behavior when changing layout or navigation.
- Respect accessibility: semantic HTML, useful alt text, keyboard operation, visible focus states, sufficient contrast, and `prefers-reduced-motion` for non-essential animation.
- Keep content easy to scan. Use concise headings, meaningful links, and readable code blocks and tables.
- The primary writing language is Chinese unless the article or user request calls for another language. Preserve technical names and terminology accurately.
- Do not rewrite, remove, or materially change the meaning of existing articles without explicit instruction.

## 4. Content operations

The content store is the `_posts/` directory. Creating, reading, updating, and deleting articles means operating on Markdown files and committing them; there is no database or content API.

### 4.1 Post files

- Path: `_posts/YYYY-MM-DD-slug.md`. The date prefix must match the date part of the `date` field.
- `slug` uses lowercase letters, digits, and hyphens only. Chinese titles need an explicit English slug; do not transliterate automatically.
- Front matter fields follow `admin/config.yml`: `layout`, `title`, `date`, `description`, `categories`, `series`, `tags`.
- `layout` is always `post`.
- `date` uses `YYYY-MM-DD HH:mm:ss +0800`.
- `categories` must come from `_data/topics.yml` (`llm`, `engineering`, `thinking`, `projects`). Update that file first if a new category is genuinely needed.
- `series` and `tags` are optional and free-form.

### 4.2 Create, update, delete

Agents may operate through any available channel: GitHub API or MCP tools, a local clone, or the Decap CMS at `/admin/`. The rules below apply regardless of channel.

- Create: add a new file under `_posts/`. Never overwrite an existing file silently.
- Update: edit the existing file. Do not change `date` or the filename casually; both affect the public permalink.
- Delete: prefer soft deletion by setting `published: false`. Hard-deleting a file breaks its public URL. Remove a file only when the user explicitly asks for permanent removal.
- Read: list or search `_posts/` directly. There is no index to keep in sync.

### 4.3 Validation

- Run `ruby tools/validate-posts.rb` before committing content changes. It checks filename format, required front matter, date format, filename/date agreement, and category membership.
- CI runs the same script through `.github/workflows/validate-posts.yml` whenever `_posts/` or `_data/topics.yml` changes. A failing check blocks the pull request.
- The script uses only the Ruby standard library. Do not add gems or a build step for it.

### 4.4 Publishing

- Content reaches production only after it lands on `main` and the Pages workflow succeeds. Follow the deployment confirmation rules in `HARNESS.md`.

## 5. Technical constraints

- Use the existing Jekyll/Liquid/Markdown/CSS/JavaScript stack. Do not introduce a frontend framework, bundler, runtime dependency, or external service without a clear need and user approval.
- Keep dependencies and generated files out of commits unless the task requires them.
- Respect the configured `url`, `baseurl`, permalink structure, timezone, and existing layouts.
- For links and assets, account for the GitHub Pages project-site base path (`/my-blog`). Prefer Jekyll's `relative_url` / `absolute_url` filters where appropriate.
- Keep JavaScript small, defensive, and compatible with the site's existing loading strategy. Avoid unnecessary global state.
- Do not add secrets, tokens, private data, credentials, or machine-specific paths to the repository.

## 6. Scope and decision-making

- Make the smallest coherent change that satisfies the request.
- Do not silently expand scope, redesign unrelated sections, rename public URLs, change navigation taxonomy, or alter deployment configuration.
- Ask before making a subjective, high-impact visual or content decision when the user's intent is unclear.
- Preserve existing behavior unless the request explicitly changes it. Check related pages and shared components when editing shared styles or scripts.
- Do not claim that a change is deployed until the GitHub Actions deployment has succeeded.

## 7. Git and collaboration safety

- Use clear, descriptive commit messages.
- Never force-push, rewrite published history, delete branches, or discard user changes unless the user explicitly authorizes that exact operation.
- Do not amend or squash commits merely to make history look cleaner. Ask first when history rewriting is being considered.
- Do not commit unrelated formatting, generated output, local configuration, or temporary files.
- Report what changed, what was checked, the commit/PR reference, and any remaining deployment status honestly.

## 8. Definition of done

A change is complete only when:
- The implementation matches the request and follows the existing project conventions.
- Relevant build or validation checks have been run, or the inability to run them is clearly stated.
- Links, asset paths, responsive behavior, and accessibility implications have been considered where relevant.
- The final summary distinguishes committed, validated, and deployed work.
