# Personal site plan

**Status** — The site builds as seven independent pages. GitHub Pages publishes the repository root on `master`. Run the release checks below before each push.

## Current content

- [x] Home displays Yusuf Can Bayrak with the title “Builder”. Center ©, the current year and Yusuf Can Bayrak in the home footer.
- [x] About shows only “Under construction” beneath the heading. The former `/resume/` URL redirects to `/about/`.
- [x] Articles lists linked titles only. The reader shows the full text and diagrams without dates or reading times.
- [x] Chronicles links to separate 2026 and 2025 pages. Both show “Under construction” until entries are ready.

**Goal** — A reader can open, refresh, share or print any page directly. An author can add an article by creating a folder with a Markdown file and its images.

## How folders become URLs

Use Jekyll to generate static HTML for GitHub Pages. Each public directory has one source file named `index.md` or `index.html`. At build time Jekyll writes an `index.html` in the matching output directory. For example, GitHub Pages serves `_site/articles/word-embeddings/index.html` at `/articles/word-embeddings/`.

| Source in the repository | Public path | Purpose |
| --- | --- | --- |
| `index.html` | `/` | Home and section links |
| `about/index.md` | `/about/` | Under construction |
| `articles/index.html` | `/articles/` | Article list, newest first |
| `articles/word-embeddings/index.md` | `/articles/word-embeddings/` | Existing RAG article |
| `chronicles/index.html` | `/chronicles/` | Year links, newest first |
| `chronicles/2026/index.md` | `/chronicles/2026/` | 2026 entry |
| `chronicles/2025/index.md` | `/chronicles/2025/` | 2025 entry |

Use short, stable, lowercase folder names with hyphens. Keep a folder name when its title changes so existing links continue to work. Use fragments only for locations within a document, such as `/articles/word-embeddings/#key-terms`.

## Navigation and presentation

- Store the three section names, paths and order in `_data/navigation.yml`. Generate the home list and section footer links from this file. Every page has a Home icon at the top left. Detail pages also link back to their section.
- Put the shared document shell in `_layouts/default.html` and the toolbar and footer in `_includes/`. Use standard links with trailing slashes. Apply Jekyll’s `relative_url` filter to site paths so links and shared assets work from nested pages.
- Fill the viewport with the warm paper background. Keep the text column narrow and responsive. Leave out bookmarks, numbering and the skyline.
- Keep CSS, fonts, their license and optional scripts in `assets/`. Use JavaScript for appearance settings, swiping and keyboard shortcuts. All navigation, text, images and article outlines must work with JavaScript disabled.

## Adding an article

Create `articles/<slug>/index.md` and keep any images alongside it. Use the existing article as a model. Copy the front matter below, change its values, then write the article under the closing line. The publication date is used only for sorting.

```markdown
---
layout: article
kind: article
title: Demystifying RAGs with Word Embeddings
published_on: "2025-07"
---

## Key Terms

![Retrieval and embedding flows](rag-architecture.png)
```

The layout supplies the title and a link back to Articles. Only individual entries set `kind`. The index filters `site.pages` by `kind` and sorts by `published_on` descending, then by folder name for ties. Use quoted ISO dates such as `"2025-07"` or `"2025-07-14"`. A new entry appears on the next build without manual edits to the list or JavaScript.

## Adding a year

Create `chronicles/YYYY/index.md` with `layout: article`, `kind: chronicle` and the quoted year as its title. The index lists these pages automatically, newest first.

## Implementation checklist

The migration is complete. Repeat the checks in section 3 when adding content or changing the design.

### 1. Prove folder navigation

- [x] Set up Ruby and Bundler for local builds. Add `_config.yml`, a Gemfile using the GitHub Pages gem, and build exclusions for `PLAN.md`, test files and demo assets. Ignore generated `_site/` and local caches.
- [x] Extract the shared layout and navigation. Build `/` and `/about/` first. Use a normal link between them and verify direct loads, refresh, Back and printing with JavaScript disabled.
- [x] Compare the static home page and sections with the original prototype.

### 2. Migrate content

- [x] Build the Articles and Chronicles pages. Move the word embeddings article and its diagrams together. Preserve heading IDs, the collapsible outline, code, tables, references and source credit.
- [x] Verify that adding a temporary second article generates its own page and updates the article list. Remove the fixture after the check.
- [x] Keep the About and annual Chronicles pages free of sample content.
- [x] Remove the hidden sections, `showPage()`, hash routing and JavaScript-generated footer links.

### 3. Verify and release

- [x] From the repository root, run `bundle install`, `bundle exec jekyll build --strict_front_matter` and `bundle exec jekyll serve`. Preview the generated site at `http://localhost:4000/`.
- [x] Check every route and nested asset on a plain static server. Test a fresh tab, refresh, browser history, in-article anchors and a missing URL that returns 404.
- [x] Check mobile and desktop, enlarged text, night mode, keyboard navigation and image alternatives.
- [x] Confirm that GitHub Pages builds from `master` at `/`. Push the source when ready. Keep `_site/` out of Git.

After a push, check the [Pages deployment](https://github.com/yusufcanb/yusufcanb.github.io/actions) and open the [home page](https://yusufcanb.github.io/) and [article](https://yusufcanb.github.io/articles/word-embeddings/) directly.
