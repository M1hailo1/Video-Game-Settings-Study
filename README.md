# Settings Lab

**Learn what every video game graphics setting actually does, by trying it yourself.**

Every PC game has an options menu full of terms like _anti-aliasing_, _anisotropic filtering_, _ambient occlusion_ or _bloom_. Most players change them at random, or just pick "High" and hope for the best. Settings Lab is an interactive website that explains these settings one by one:

- **See it:** each setting has its own live 3D scene, built to show off that effect. Change the setting and the scene re-renders instantly.
- **Compare it:** drag a split slider over the scene to see _off_ on one side and _on_ on the other.
- **Feel the cost:** an FPS meter shows how much performance each setting costs.
- **Understand it:** a short explanation covers what the setting does, how it works under the hood, and when it's worth turning on.

> This project is being built as a college assignment. It is a work in progress, and the checklists below show what is done.

## Features

- [ ] Interactive 3D demo for each setting (rotate and zoom the camera)
- [ ] Setting levels (Off / Low / Medium / High / Ultra, 2x / 4x / 8x…), not just on/off
- [ ] Optional before/after comparison slider
- [ ] FPS / performance indicator
- [ ] Theory section for each setting: what it is, how it works, performance cost, when to use it
- [ ] English and Serbian (Latin) language switch
- [ ] Dark theme (default) and light theme
- [ ] Playground: combine many settings in one scene

## Settings covered

The first release focuses on **graphics settings**.

| Setting                                                                | Status  |
| ---------------------------------------------------------------------- | ------- |
| Resolution / render scale                                              | Planned |
| Anti-aliasing (FXAA, SMAA, MSAA)                                       | Planned |
| Texture filtering (bilinear → 16x AF)                                  | Planned |
| Shadow quality                                                         | Planned |
| Bloom                                                                  | Planned |
| Ambient occlusion, depth of field, motion blur, fog, LOD, reflections… | Later   |
| Upscalers (DLSS / FSR), ray tracing                                    | Later   |

## Tech stack

| Tool                                                       | Why                                                |
| ---------------------------------------------------------- | -------------------------------------------------- |
| [React](https://react.dev)                                 | UI components                                      |
| [Vite](https://vite.dev)                                   | Fast dev server and build tool                     |
| [Three.js](https://threejs.org)                            | 3D rendering in the browser (WebGL)                |
| [React Three Fiber](https://r3f.docs.pmnd.rs)              | Lets you write Three.js scenes as React components |
| [oxlint](https://oxc.rs) + [Prettier](https://prettier.io) | Linting and consistent code formatting             |
| [GitHub Pages](https://pages.github.com)                   | Free static hosting                                |

The site is fully static: there is no backend or database. Preferences such as language and theme are stored in the browser.

## Getting started

Requirements: [Node.js](https://nodejs.org) 20 or newer.

```bash
git clone <repo-url>
cd <repo-folder>
npm install
npm run dev
```

Then open the URL that Vite prints (usually http://localhost:5173).

### Scripts

| Command                | What it does                            |
| ---------------------- | --------------------------------------- |
| `npm run dev`          | Start the local development server      |
| `npm run build`        | Build the production site into `dist/`  |
| `npm run preview`      | Serve the production build locally      |
| `npm run lint`         | Check the code for problems             |
| `npm run format`       | Format all files with Prettier          |
| `npm run format:check` | Check formatting without changing files |

## Project structure

```
├── public/            Static files copied as-is (favicon, later: textures, models)
├── src/
│   ├── main.jsx       Entry point, mounts React into index.html
│   ├── App.jsx        Root component
│   └── index.css      Global styles
├── index.html         HTML shell
└── vite.config.js     Vite configuration
```

_This section will grow as the project does._

## Assets and credits

Only assets that are free to use (CC0 / public domain) or made for this project are used, so the project has no copyright issues. Every third-party asset will be listed here with its source.
