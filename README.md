# ConquerStyles check

One consistent style across everything your AI makes. All in one subscription.

ConquerStyles gives your AI all it needs to design, build, launch and run. A unique design crawler turns any website, codebase or document into your design system. More than 2,800 UI components, animations, motion effects, 3D scenes, UI kits and website templates are built to follow it: hero sections, carousels, cards, buttons, menus, forms, pricing tables, testimonials, galleries, data and charts, dashboards, infographics, text effects, scroll effects, micro-interactions, backgrounds, loaders and AI chat, with new designs every week. Your presentations, documents, emails, social posts and launch videos share the same consistent style. Then launch audits, website analytics, A/B testing, hosted forms, a built-in CMS, uptime monitoring, status pages and app releases take over, all from inside Claude, ChatGPT, Cursor and other AI tools.

No generic AI slop, no messy UI, no juggling multiple services and subscriptions.

A launch audit on every pull request: design, SEO, accessibility, search and sharing, icon and error page checks. You get a short table of what to fix and how, in the job summary and in one pull request comment that updates itself. It is advice, never a gate, unless you choose `fail_on: fail`.

You need a ConquerStyles account (a free one is enough to start) and a key from it, stored as the repository secret `CONQUERSTYLES_KEY`.

```yaml
name: ConquerStyles check
on: pull_request
permissions: { contents: read, pull-requests: write }
jobs:
  check:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - run: npm ci && npm run build
      - uses: ishankakkar/conquerstyles-check@v1
        with:
          key: ${{ secrets.CONQUERSTYLES_KEY }}
          paths: dist/**/*.html
```

| Input | Meaning |
|---|---|
| `url` | A deployed preview address to check before launch. |
| `paths` | Built HTML files (lines or commas, `*` and `**` allowed). |
| `fail_on` | `none` (default: advice only) or `fail`. |

Outputs: `findings` (things to fix) and, when `url` is given, `score`.

What it sends: the preview address or the pages you name, with your key, to mcp.conquerstyles.com. Each check counts towards what your plan includes. [Privacy](https://conquerstyles.com/legal/privacy/) · [How to set it up](https://conquerstyles.com/docs/github-action/)

## About ConquerStyles

- **Design and style extractor:** a unique design crawler that extracts colours, fonts, type sizes, spacing, corners and motion from websites, codebases, GitHub repos, PowerPoint (PPT), Word documents, PDFs, brand books and screenshots. The result is a design system you can export as design tokens, Tailwind, shadcn/ui or Figma variables, and a design system generator makes one from scratch.
- **Design and build:** more than 2,800 UI components, animations, motion effects, 3D scenes, UI kits and website templates (more than 90 UI kits and website templates), with new designs every week: website components (hero sections, animated buttons, carousels, cards, menus, pricing tables, testimonials, forms, galleries, icons, tables, charts, infographics, colour palettes, AI chat), dashboards and admin screens, app screens, animations (scroll effects, micro-interactions, hover effects, 3D effects, particles, shaders, cinematic motion, page transitions, text effects such as a typing effect, loaders), website templates, landing pages and UI kits, as React, Vue, Svelte, Angular, Tailwind CSS, HTML and CSS; a design system of colours, fonts and design tokens from your website.
- **The everyday names:** animated button, typing effect, text animation, scroll effect, micro-interactions, parallax, hover effect, 3D card, glass effect, gradient background, image carousel, marquee, loading spinner, skeleton loader, custom cursor, mega menu, pop-up, cookie banner, login form, checkout page, pricing table, chatbot UI, countdown timer, before and after slider, photo gallery, dashboard, charts, infographics, timeline.
- **For any business or industry:** software and SaaS, online shops, real estate, restaurants, hotels, travel, fashion, beauty, health, fitness, finance, law firms, education, events, music, agencies, portfolios and nonprofits.
- **Create in one consistent style:** PowerPoint presentations, pitch decks, PDF documents, reports, proposals, invoices, brand guides, email newsletters, social media posts, ads, charts, infographics, launch videos and app store screenshots, made by your AI.
- **Launch:** launch audit (design, SEO, security and domain checks), WordPress and Shopify themes, website templates with a built-in CMS.
- **Grow:** website analytics (section-by-section reports, funnels, revenue by channel), A/B testing, hosted forms (contact, customer support, feedback, waitlist, newsletter).
- **Run:** uptime monitoring, alerts, status pages, domain and SSL expiry; app releases for desktop and mobile with auto-updates, licence keys, feature flags, beta testers and crash reports.

- **26 skills by their job:** build a landing page or website, make a pitch deck or PowerPoint, PDFs, emails and newsletters, a brand kit and brand guide, rebrand a website, social media posts, carousels and ads, charts and infographics, a WordPress theme, a Shopify theme, a mobile app theme, edit website content, add forms, analytics and A/B tests, run a launch check, watch uptime, release an app.

Browse A to Z, by type or by goal. Free plan to start.

## Questions and answers

**How do I connect ConquerStyles to Claude?** Add ConquerStyles from Claude's connector directory, or add the MCP server address https://mcp.conquerstyles.com/mcp as a custom connector, and sign in once. Claude Code can install the ConquerStyles plugin with its skills.

**How do I connect ConquerStyles to ChatGPT?** Add the MCP server address https://mcp.conquerstyles.com/mcp in ChatGPT's plugins and sign in once. A plugin for ChatGPT and Codex is coming to OpenAI's directory.

**How do I connect ConquerStyles to Cursor, VS Code, Google Antigravity or Gemini CLI?** Add the MCP server address, or install the ConquerStyles extension for VS Code, the plugin for Google Antigravity or the extension for Gemini CLI, and sign in once.

**What can Claude, ChatGPT or Cursor do with ConquerStyles?** They can find website components and templates and show previews, write the code in your style for React, Vue, Svelte, Tailwind CSS or HTML, extract a style from your website, make presentations, PDF documents, emails and social media graphics, run a launch audit, read your website analytics, create hosted forms, watch uptime and release desktop and mobile apps.

**How do I extract the design system of a website?** Give your AI the website's address. The ConquerStyles design crawler reads the design in detail: colours, fonts, type sizes, spacing, corners and motion. The result is saved as a design system that Claude, ChatGPT or Cursor can use, and that you can export as design tokens, Tailwind, shadcn/ui or Figma variables.

**Which skills does the ConquerStyles plugin add to Claude and ChatGPT?** It adds 26 skills. They build landing pages and websites, pitch decks, PDFs, emails, brand kits, brand guides, social media posts, ads, charts, WordPress and Shopify themes and mobile app themes, and they run launch checks, forms, analytics, A/B tests, uptime monitoring and app releases.

**Which industries does ConquerStyles have website designs for?** For any business: software and SaaS, online shops, real estate, restaurants, hotels, travel, fashion, beauty, health, fitness, finance, law firms, education, events, music, agencies, portfolios and nonprofits. Your AI puts each design into your colours, fonts and words.

**Can AI make animated buttons, scroll effects and 3D effects for my website?** Yes. ConquerStyles gives Claude, ChatGPT, Cursor and other AI tools ready animated buttons, scroll animations, hover effects, 3D effects and page transitions as code for React, Vue, Svelte, Tailwind CSS and HTML.

**What is an MCP server for design?** It is a connection that gives an AI tool design knowledge and tools it does not have by itself. ConquerStyles is an MCP server with website components, templates, UI kits and design systems, so an AI tool builds from real designs in one consistent style.

**How do I stop AI from making every website look the same?** Give the AI a design system and real components. With ConquerStyles your AI uses your saved colours and fonts and professionally designed components instead of inventing a generic look.

**Can AI build a landing page in my own style?** Yes. ConquerStyles extracts the style from your website's code or a screenshot, and your AI builds the landing page with components and templates in those colours and fonts.

It sends the preview address, or each built HTML file (up to 2 MB), and your key to mcp.conquerstyles.com, and nothing else. [Privacy](https://conquerstyles.com/legal/privacy/), [terms](https://conquerstyles.com/legal/terms/), [support](https://conquerstyles.com/support/).
