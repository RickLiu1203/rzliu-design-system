# rzliu-design-system

Unified design system (tokens + components) shared across apps.

## Quickstart

```bash
npm install          # install dependencies
npm run dev           # start the Vite dev server
npm run storybook     # start Storybook (component playground/docs) on :6006
```

## Common commands

| Command | What it does |
| --- | --- |
| `npm run dev` | Run the app locally with HMR |
| `npm run build` | Typecheck (`tsc -b`) then production build with Vite |
| `npm run preview` | Serve the production build locally |
| `npm run lint` | Run Oxlint |
| `npm run storybook` | Run Storybook locally for developing/reviewing components in isolation |
| `npm run build-storybook` | Build a static Storybook site |

## Project structure

```
src/
  index.css     # Tailwind entry point
  App.tsx       # app shell (not part of the design system itself)
  stories/      # Storybook stories
.storybook/     # Storybook config
```

## Stack

- [Vite](https://vite.dev/) + React + TypeScript
- [Tailwind CSS v4](https://tailwindcss.com/) (via `@tailwindcss/vite`)
- [Storybook](https://storybook.js.org/) for component development and docs
