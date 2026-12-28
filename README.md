# virajkumar.github.io

Personal portfolio and an **interactive data structures and algorithms visualizer**, built with React, TypeScript and Redux.

**Live:** [virajkumar.github.io](https://virajkumar.github.io)

![React](https://img.shields.io/badge/React-61DAFB?logo=react&logoColor=black) ![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white) ![Redux](https://img.shields.io/badge/Redux-764ABC?logo=redux&logoColor=white) ![D3](https://img.shields.io/badge/D3.js-F9A03C?logo=d3dotjs&logoColor=white)

## DSA visualizer

Step-by-step animations with an explanation panel for each algorithm:

| Category | Algorithms / structures |
|---|---|
| Sorting | Insertion sort, merge sort, heap sort, quick sort |
| Graphs | BFS, DFS, Kruskal's MST, Prim's MST, Bellman-Ford, Floyd-Warshall |
| Dynamic programming | Longest common subsequence (table with arrows) |
| Data structures | Stack (push / pop / overflow), queue (enqueue / dequeue / overflow) |

Animation state is managed in a **Redux** store with typed reducers. The algorithms are written from scratch in TypeScript (`src/pages/Dsapage/AlgorithmInterface`).

## Run locally

```bash
npm install
npm start          # dev server on http://localhost:3000
npm run deploy     # build and publish to GitHub Pages
```

## Structure

```
src/
  NavBar/                 site navigation
  pages/Dsapage/          visualizer: algorithms, UI controls, animations
  pages/Blog/             blog page
```
