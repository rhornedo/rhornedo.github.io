# Ricardo Hornedo

[Portfolio](https://rhornedo.github.io/) · Toronto, Canada

Start with [Back in CAD](https://rhornedo.github.io/back-in-cad/) or [Two more hours?](https://rhornedo.github.io/two-more-hours/). Both let you change one assumption and inspect how the answer moves. My [solar cooling case study](https://rhornedo.github.io/wattwise/investment/) is available separately. The portfolio also includes a SQLite example with fictional product data.

| Project | Try it | Source |
| --- | --- | --- |
| Back in CAD | [Compare investments in Canadian dollars](https://rhornedo.github.io/back-in-cad/) | [Currency model and benchmark](https://github.com/rhornedo/back-in-cad) |
| Two more hours? | [Check an annual storage upgrade quote](https://rhornedo.github.io/two-more-hours/) | [Dispatch model and tests](https://github.com/rhornedo/two-more-hours) |
| Wattwise Ontario | [Compare three plans and test overnight charging](https://rhornedo.github.io/wattwise/) | [Data pipeline and planner](https://github.com/rhornedo/wattwise) |
| Target Check | [Create subtitles from ordinary text and compare translations](https://rhornedo.github.io/target-check/) | [Go, WebAssembly and React](https://github.com/rhornedo/target-check) |
| Paircheck | [Score model responses blind](https://rhornedo.github.io/paircheck/) | [Review tool and test cases](https://github.com/rhornedo/paircheck) |
| Cancha | [Update a pickup game](https://rhornedo.github.io/cancha/) | [Bilingual scheduling rules](https://github.com/rhornedo/cancha) |

The [subtitle timing test](https://github.com/rhornedo/target-check/blob/main/ALIGNMENT.md) compares two matching methods on 100 synthetic pairs per condition. The earlier [Chile policy experiment](https://rhornedo.github.io/target-check/policy/) and [Python files](public/target-check.zip) are available in a separate section under Target Check.

## Local use

Use Node 24 and pnpm 11 in this directory. The SQL checks use the standard SQLite library in Python.

```sh
pnpm install --frozen-lockfile --ignore-scripts
pnpm build
pnpm test
pnpm check
python3 -B scripts/check_score.py
python3 -m http.server 4317 --bind 127.0.0.1 --directory dist
```

Open [the local site](http://127.0.0.1:4317/). For development use `pnpm dev`. The browser example is a four-product fictional dataset. Its two scores can be reproduced from [score-review.sql](public/score-review.sql), which also handles conflicting and missing reference labels. Neither the dataset nor the SQL came from an employer.

## GitHub Pages

Run `pnpm pages` and commit the updated `docs/` folder with the source changes. GitHub Pages serves that directory from `main`. Fonts, scripts and the photo are local assets. The app URLs are in `src/data/projects.json`.

The interactive examples on the homepage use fixed snapshots from the two project repositories. Run `node scripts/project-examples.mjs` from the portfolio root with both repositories alongside it to reproduce them.

For an offline copy, clone all seven repositories side by side, run `pnpm build` here and then `python3 -B scripts/offline.py`. The resulting `Offline preview/index.html` opens the tools locally. External sources and profile links still need a connection.
