# ConquerStyles check

Plain advice on every pull request: accessibility, search and sharing, icons, error pages and design rules. You get a short table of what to fix and how, in the job summary and in one pull request comment that updates itself. It is advice, never a gate, unless you choose `fail_on: fail`.

You need a ConquerStyles account (a free one is enough to start) and a key from it, stored as the repository secret `CONQUERSTYLES_KEY`.

```yaml
name: ConquerStyles check
on: pull_request
permissions: { pull-requests: write }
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

It sends the preview address, or each built HTML file (up to 2 MB), and your key to mcp.conquerstyles.com, and nothing else. [Privacy](https://conquerstyles.com/legal/privacy/), [terms](https://conquerstyles.com/legal/terms/), [support](https://conquerstyles.com/support/).
