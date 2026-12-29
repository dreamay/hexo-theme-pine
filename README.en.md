# Pine · Hexo Theme

[简体中文](README.md) | **English**

<img src="source/pine.svg" width="72" alt="Pine logo">

Pine is a standalone Hexo theme designed for writing, organizing knowledge, and reading technical documentation. It includes a pine-forest hero, a personal homepage, an expanded blog overview, category trees with one-click expand/collapse, tables of contents, light and dark appearance, full-text search, code copying, project showcases, archives, friend links, an About page, article sharing, and optional comments, guestbook, and page views. Also available: [Pine for Hugo](https://github.com/dreamay/hugo-theme-pine).

### 1.3.10 layout fixes

Tags are sorted by name using the site locale. Article metadata and tags use separate rows, RSS sits next to the footer credits with clear spacing, metadata styles are scoped to avoid syntax highlighting collisions, and the stylesheet cache is refreshed. No additional dependencies.

### 1.3.9 reading and navigation refinements

Header search reuses the local index and distinguishes loading from empty results. Mobile navigation uses a dismissible drawer, with a separate article outline. Recent posts include newly pinned articles; cards prefer an explicit description. The footer links to the native blog-only summary RSS feed (Hugo respects the home RSS output configuration). Reading time is an estimate; an update date appears only if explicit updated or lastmod is later than publication.

## Official documentation

[Pine Documentation (English)](https://pine-docs.mxsong.com/en/) · Available in Simplified Chinese, Traditional Chinese, and English.

Explore the quick-start, installation, configuration, writing, features, deployment, upgrade, and troubleshooting guides.

## Live demo

[Explore Pine · Pinecone Blog (Hexo)](https://hexo.mxsong.com/)

See the homepage, blog navigation, projects, archives, and article reading layout.

## Other projects by the author

Pine is developed by MXSONG. Explore the author's public projects:

- [DreamBill · 星梦账单](https://dreambill.mxsong.com/): An iOS personal finance, asset management, offline receipt recognition, and to-do app.
- [KnoFlow · 知行台](https://github.com/dreamay/KnoFlow): A local personal productivity and knowledge workspace supporting macOS.
- [yuque2obsidian](https://github.com/dreamay/yuque2obsidian): A tool for migrating Yuque knowledge bases to Obsidian Markdown.
- [星木评测](https://jichang.mxsong.com/): Reviews, comparisons and selection guidance for cross-border network services.

These are also examples of project cards. The theme's default project list is empty; add, replace, or remove your own projects in the site's `_config.pine.yml`. For example:

```yaml
projects:
  - name: DreamBill
    description: Personal finance and life tracking for iOS
    url: https://dreambill.mxsong.com/
    intro_url: /projects/dreambill/ # optional
    tags: [iOS, SwiftData, iCloud]
  - name: KnoFlow
    description: Personal workspace supporting macOS
    url: https://github.com/dreamay/KnoFlow
    tags: [Python, AI, macOS]
  - name: yuque2obsidian
    description: Yuque notebook migration tool
    url: https://github.com/dreamay/yuque2obsidian
    tags: [Python, Obsidian]
  - name: 星木评测
    description: Cross-border network service comparisons
    url: https://jichang.mxsong.com/
    tags: [Networking, Reviews]
```

Projects appear in configuration order: three columns on wide screens, two on smaller screens, and one on phones. Set the optional `intro_url` per project (e.g. `/projects/dreambill/` or an HTTPS URL) to display a separate Project overview link to the left of View projects. If omitted or invalid, the original card is unchanged. Internal paths are relative to the Hexo site root, including subdirectory deployments. For a standalone introduction, create `source/projects/dreambill/index.md` with YAML front matter containing `title: DreamBill project overview` and the Markdown body; no permalink is required. It is a standalone page, not a blog post or a full-text search entry.

## Installation

From an initialized Hexo site directory, run:

```bash
git clone https://github.com/dreamay/hexo-theme-pine.git themes/pine
npm ci --prefix themes/pine
npm install hexo-renderer-ejs
```

Set the following in the site's root `_config.yml`:

```yaml
theme: pine
language: en
```

Use Node.js 22+; Hexo 8.x is recommended. Copy the theme's `_config.yml` to the site root as `_config.pine.yml` and customize the profile, logo, favicon, hero image, projects, and friend links. The site name in the header always comes from the site-level `title`. Write posts in Markdown under `source/_posts/`.

```bash
npx hexo clean
npx hexo generate
npx hexo server
```

Routes: home `/`, blog `/blog/`, projects `/projects/`, archive `/archive/`, links `/links/`, and about `/about/`. Legacy post permalinks redirect to Pine's `/blog/slug/` reading pages. Deploy the generated `public/` directory.

## Back to top

A back-to-top button appears at the lower right after scrolling. It supports mobile devices, keyboard navigation, reduced-motion preferences, and labels localized using the Hexo language setting. It is enabled by default; set `back_to_top: false` in `_config.pine.yml` to disable it.

## Light and dark appearance

Use the moon/sun toggle at the far right of the header to switch between light and dark mode. Light is the default for first-time visitors. Preferences are stored locally in the browser and remembered on the same domain; separate domains have independent preferences. The interface, code blocks, tables, search results, tags, comments, and guestbook follow the selected appearance, while images and diagrams retain their original colors. Set `color_mode: false` in `_config.pine.yml` to use light mode only.

## Collapse or expand the entire directory

On desktop blog, article, tag, archive, and standalone reading pages, the directory button beside the Expand all control in the sidebar heading collapses or expands the whole category sidebar. It is expanded by default. Collapsing leaves a narrow left rail with the expand button and frees reading space while preserving the right-hand table of contents on wide screens. The browser remembers the preference across pages on the same domain without signing in. Mobile retains its existing drawer and does not change the desktop preference. The button supports keyboard controls and all three interface languages.

## Full-text blog search

The search field in the blog sidebar searches titles, rendered article text, and code keywords in Chinese and English. Multiple space-separated keywords must all match; title matches rank first, and results show matching excerpts. Pine loads the build-generated `pine-search.json` only when needed and runs the search in the browser, without a server or third-party search service. The index includes only generated public post titles, categories, links, and rendered text, not raw Markdown, drafts, site configuration, or private maintenance documents. Set `search: false` in a post's front matter to exclude it from the full-text index; its title remains in the navigation. Network errors fall back to title-only search, and clearing the query restores the category tree. For title-only search, set `search_full_text: false` in `_config.pine.yml`.

## Optional comments, guestbook, and page views

These are disabled by default. Pine does not automatically enable third-party analytics or comments and ships with no personal blog account configuration. To use Giscus, create your own public comment repository, enable Discussions, install the Giscus app, and obtain your repository and category IDs from https://giscus.app/. Configure the `comments` section in `_config.pine.yml`. Visitors can comment after signing in.

The About page also supports a separate guestbook. Once Giscus is configured, add:

```yaml
guestbook:
  enable: true
```

The guestbook is disabled by default. When enabled, it appears below the About page and uses the configured comment repository, discussion category, and GitHub authentication. Its fixed discussion identifier, `pine-guestbook:about`, keeps the same discussion across site domains and separate from article comments. Do not use this identifier as a post slug. Giscus and GitHub Discussions handle display and moderation. Visitors must sign in to GitHub; this is not an anonymous form.

Enable article views and site-wide page views (PV) independently in `_config.pine.yml`. Both switches are off by default:

```yaml
pageview:
  enable: true       # Article views
  site_enable: true  # Site views in the footer
```

With both enabled, a single report returns both real counters. Non-article pages are counted only when site views are enabled; 404 and redirect pages are excluded. Pine uses the Busuanzi-compatible service at `https://bsz.iirose.cn/api`, sending the page domain and path without a query string, fragment, or credentials. Counts are separate per visiting domain. The third-party service has no long-term service-level guarantee. On failure, Pine only tries a read-only lookup; unavailable counts are shown as unavailable, without another reporting request or fabricated values. No key is required. When both switches are disabled, no counter request is sent.

## Design and licensing

Pine uses independently written layouts, CSS, SVG assets, and front-end interactions. It focuses on document-oriented reading and runs independently on Hexo without another theme. Its source does not contain blog articles, personal comments, or credentials.

Pin posts via `pinned_articles` (an ordered list of post slugs), or by adding `pin: true` or `pin: 10` to the post front matter; larger numbers have higher priority.

Current stable release: **1.3.10**. See the [latest release](https://github.com/dreamay/hexo-theme-pine/releases/latest) and the [MIT license](LICENSE). The theme code is MIT-licensed; the author's other projects and demo blog content are not relicensed by the theme license.

## Homepage profile and customization

In `_config.pine.yml`, set `profile.enable: true`. Set `avatar` to an image path, `bio` to a short description, and `contacts` to a list of name/url pairs (web and mailto links are supported). Empty contacts are omitted. The profile is disabled by default and falls back to the Pine logo if no avatar is configured.

Set `pinned_limit` and `recent_limit` to between 3 and 6; both default to 6. Fewer posts are displayed when appropriate.

Friend links support an optional `icon` field (favicon or local image), alongside name, URL, and description. Otherwise, the first character of the name is shown. Friend links use compact cards; technical resources have a separate three-column layout.

The archive lists the same pinned posts first, followed by other posts ordered by year and date without duplicates.

Categories default to locale-aware name order (pinyin in Simplified Chinese, uncategorized last); posts within each category are newest first. Optional `group_order` and `article_order` specify priorities.

Optional settings include `article_order`, `featured_labels`, `project_categories`, `projects_title`, `projects_intro`, `about_title`, `about_intro`, `about_custom_layout`, `profile.hero_eyebrow`, and `profile.hero_status`. Enable `legacy_routes` for old `/knowledge/` routes. Sitemap.xml and robots.txt are generated when indexing remains enabled. Untitled posts, tags, Markdown excerpt separators, and photo galleries are supported; standalone custom pages share the reading layout.

## 1.0.0 updates

- Improved standalone pages, excerpt delimiters, and duplicate article identifiers.
- Improved mobile table reading, keyboard navigation, and share/copy feedback.
- Generated page description metadata while preserving existing article paths and canonical URLs.
- Improved public theme configuration and installation documentation.

## Markdown extensions and directory structure

Supports standard Markdown, GFM tables, task lists, code blocks, images, footnotes, KaTeX formulas, and Mermaid diagrams with Hexo's default Marked renderer. Formula and diagram resources are generated only for pages using those features; Mermaid falls back to source code if browser rendering fails. Disable individual extensions with `markdown.footnotes`, `markdown.math`, or `markdown.mermaid`. Configure other Markdown plugins according to their own documentation.

- `layout/`: EJS page layouts and shared components
- `languages/`: localized interface strings
- `scripts/`: generators, link compatibility, and Markdown extensions
- `source/css/`, `source/js/`, `source/images/`: styles, interactions, and icons
- Your own posts live in the site's `source/_posts/`; deploy only the generated `public/` directory.

## 1.2.0: Post tags

Use `tags: [Database, Performance]` in Markdown front matter. Tags are independent from categories, and a post can have several tags. The header, blog overview, and sidebar provide access to `/tags/`; click a tag to see related posts. Tags below article titles are clickable. Tag pages are generated as static HTML and included in the sitemap. Category navigation remains unchanged; the Tags item follows Blog. The tag overview uses three columns on desktop and two on narrower screens.

- `tag_nav: false` hides only the header Tags menu; `tag_pages: false` disables tag index and detail pages; `article_tags: false` hides post tags.
- `tag_exclude: [yuque]` hides internal or imported tags; by default no tags are excluded.

## 1.3.0: Interface languages

Pine supports Simplified Chinese, Traditional Chinese, and English. Choose a language in the site's root `_config.yml`:

```yaml
language: en       # English
# language: zh-CN  # Simplified Chinese
# language: zh-TW  # Traditional Chinese
```

Rebuild with `npx hexo clean && npx hexo generate`. Aliases such as `en-US`, `zh-Hant`, and `zh-HK` map to built-in locales. Unknown languages fall back to Simplified Chinese. Hexo's language priority list (for example, `language: [en, zh-CN]`) is also supported.

Navigation, contents, pinned posts, tags, archives, search, sharing, code copying, page-view messages, comments, and the 404 page use translations in `languages/`. The site name, articles, categories, tags, profile, and other user-defined content remain as written. Leave custom homepage and project titles empty to use the built-in translations. Contribute additional translations in `languages/`.


**Optional footer copyright:** Set `footer_copyright` to your own text and optionally `footer_copyright_url` to an HTTP(S) link in `_config.pine.yml`. Both default to empty; without a valid URL the copyright is plain text.
