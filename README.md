# virajkumar.github.io

**Live:** [virajkumar.github.io](https://virajkumar.github.io)

![React](https://img.shields.io/badge/React-61DAFB?logo=react&logoColor=black) ![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white) ![Vite](https://img.shields.io/badge/Vite-646CFF?logo=vite&logoColor=white)

Personal portfolio of Viraj Binod Kumar: an animated "tide" network background,
projects, experience, achievements, live GitHub activity and an interactive
Algorithms Lab.

## Run locally

Requires Node.js 18+.

```bash
npm install
npm run dev        # http://localhost:5173
```

## Deploy to GitHub Pages

```bash
npm run deploy     # builds to dist/ and pushes it to the gh-pages branch
```

In the repo's **Settings → Pages**, set the source to the `gh-pages` branch.
The site uses hash URLs (`/#/lab`) so deep links work on GitHub Pages.

## Where things live

| What | File |
|---|---|
| All text: bio, experience, projects, achievements, skills | `src/data/profile.ts` |
| Tide background (canvas, 50% opacity) | `src/components/TideBackground.tsx` |
| Colours, spacing, components | `src/styles/global.css` |
| Algorithms Lab (sorting, stack/queue, LCS, graphs) | `src/lab/` |
| Résumé PDF | `public/Viraj_Binod_Kumar_Resume.pdf` |

## Keyboard shortcuts

- `⌘K` / `Ctrl+K` or `/`: search pages, projects and algorithms
- In the lab: `Space` play/pause, `←` `→` step backwards and forwards
