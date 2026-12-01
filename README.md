# my-blog

A minimal Jekyll-powered personal blog.

**Site:** https://yangzeelong.github.io/my-blog/

## Writing posts

There are two supported ways to write articles. Both save the same Markdown files in `_posts/`, so you can switch between them at any time.

### Option A: Blog admin

Open https://yangzeelong.github.io/my-blog/admin/, sign in, and create or edit a post. The editor uses Markdown source. Saving a draft creates or updates its GitHub draft pull request; publish it through the CMS workflow.

### Option B: VS Code

1. Open this repository in VS Code.
2. Create or edit a file in `_posts/`, named `YYYY-MM-DD-short-title.md`.
3. Follow the front matter fields used by nearby posts (`layout`, `title`, `date`, `description`, `categories`, `series`, and `tags`).
4. Write the body in Markdown. Use fenced code blocks with a language name, such as ```cpp, and standard Markdown tables.
5. Preview locally if desired:

   ```bash
   bundle install
   bundle exec jekyll serve
   ```

   Open the local URL printed by Jekyll (normally http://127.0.0.1:4000/my-blog/).

6. When ready, commit your changes on a branch, push it to GitHub, and open a pull request to `main`. Merge the pull request to publish the article.

## One format, one renderer

Whether an article is written in the admin or VS Code, its source remains Markdown with Jekyll front matter. Jekyll is responsible for rendering the published article, and GitHub Actions deploys changes merged into `main`.
