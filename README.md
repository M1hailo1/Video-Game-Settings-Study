# Settings Lab

**Learn what every video game setting actually does, by trying it yourself.**

**Live site: [m1hailo1.github.io/Video-Game-Settings-Study](https://m1hailo1.github.io/Video-Game-Settings-Study/)**

Every PC game has an options menu full of terms like _anti-aliasing_, _anisotropic filtering_, _ambient occlusion_ or _bloom_. Most players change them at random, or just pick "High" and hope for the best. Settings Lab is an interactive website that explains these settings one by one:

- **See it:** each setting has its own live 3D scene, built to show off that effect. Change the setting and the scene re-renders instantly.
- **Compare it:** drag a split slider over the scene to see _off_ on one side and _on_ on the other.
- **Feel the cost:** an FPS meter shows how much performance each setting costs.
- **Understand it:** a short explanation covers what the setting does, how it works under the hood, and when it's worth turning on.

> This project is being built as a college assignment. It is a work in progress, and the checklists below show what is done.

## Features

- [x] 3D viewer: rotate, zoom and pan the camera, reset view
- [ ] Interactive 3D demo tailored to each setting
- [ ] Setting levels (Off / Low / Medium / High / Ultra, 2x / 4x / 8x…), not just on/off (done for render scale, anti-aliasing, texture filtering, shadows, bloom, motion blur, depth of field, volume mix, speaker setup, spatial audio and dynamic range)
- [x] Optional before/after comparison slider
- [x] FPS / frame time indicator
- [ ] Theory section for each setting: what it is, how it works, performance cost, when to use it (done for render scale, anti-aliasing, texture filtering, shadows, bloom, motion blur, depth of field, volume mix, speaker setup, spatial audio and dynamic range)
- [x] English and Serbian (Latin) language switch, remembered between visits
- [x] Dark theme (default) and light theme, remembered between visits
- [ ] Playground: combine many settings in one scene

## Settings covered

The site covers the settings found in the options menu of most PC and console games, grouped the same way games group them. Each one gets its own page with an interactive demo and an explanation.

- **Display** (6): Resolution & Render Scale ✅, Display Mode, V-Sync, Frame Rate Limit, Brightness & Gamma, HDR
- **Graphics** (12): Anti-Aliasing ✅, Upscaling (DLSS / FSR / XeSS), Frame Generation, Texture Quality, Texture Filtering ✅, Shadow Quality ✅, Ambient Occlusion, Reflections, Global Illumination, Ray Tracing, Draw Distance & Level of Detail, Volumetric Fog & Lighting
- **Effects** (8): Bloom ✅, Motion Blur ✅, Depth of Field ✅, Lens Flare, Chromatic Aberration, Film Grain, Vignette, Sharpening
- **Audio** (4): Volume Mix ✅, Speaker Setup ✅, Spatial Audio ✅, Dynamic Range ✅
- **Controls** (6): Mouse Sensitivity, Mouse Acceleration, Invert Y-Axis, Stick Dead Zone, Aim Assist, Vibration
- **Gameplay** (4): Field of View, Camera Shake & Head Bob, HUD, Difficulty
- **Accessibility** (4): Subtitles, Colorblind Mode, UI & Text Size, Hold or Toggle

✅ = finished (demo and theory). The others are listed in the menu and will be built one by one.

## Tech stack

| Tool                                                                      | Why                                                |
| ------------------------------------------------------------------------- | -------------------------------------------------- |
| [React](https://react.dev)                                                | UI components                                      |
| [React Router](https://reactrouter.com)                                   | Page navigation                                    |
| [i18next](https://www.i18next.com) + react-i18next                        | Translations (English / Serbian)                   |
| [Vite](https://vite.dev)                                                  | Fast dev server and build tool                     |
| [Three.js](https://threejs.org)                                           | 3D rendering in the browser (WebGL)                |
| [React Three Fiber](https://r3f.docs.pmnd.rs)                             | Lets you write Three.js scenes as React components |
| [drei](https://drei.docs.pmnd.rs)                                         | Ready-made R3F helpers (camera controls…)          |
| [react-markdown](https://github.com/remarkjs/react-markdown) + remark-gfm | Renders the theory text written in Markdown        |
| [oxlint](https://oxc.rs) + [Prettier](https://prettier.io)                | Linting and consistent code formatting             |
| [GitHub Pages](https://pages.github.com)                                  | Free static hosting                                |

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
├── .github/workflows/       Automatic deployment to GitHub Pages
├── public/                  Static files copied as-is (favicon, later: textures, models)
├── src/
│   ├── main.jsx             Entry point, mounts React into index.html
│   ├── App.jsx              Routes (which URL shows which page)
│   ├── index.css            Global styles and theme colors (design tokens)
│   ├── settings/
│   │   └── registry.js      List of all settings: the site is generated from it
│   ├── i18n/
│   │   ├── index.js         Translation setup and the list of languages
│   │   └── locales/         en.json and sr.json, all text on the site
│   ├── viewer/              The 3D demo frame shared by every setting (canvas, camera, FPS)
│   ├── demos/               One interactive scene per setting (+ a generic preview scene)
│   ├── theory/              Theory text per setting and language (resolution.en.md, resolution.sr.md…)
│   ├── pages/               One component per page (Home, Setting, Playground, 404)
│   ├── components/          Reusable UI pieces (theme toggle, language switch…)
│   │   ├── home/            The home page options menu (tabs, setting rows, preview pane)
│   │   └── layout/          Side navigation rail and the shared page frame
│   └── hooks/               Reusable logic (e.g. useTheme)
├── index.html               HTML shell
└── vite.config.js           Vite configuration
```

### How it fits together

- **Settings registry:** every setting (its id, badge, category and status) is defined once in `src/settings/registry.js`, together with the list of categories (Display, Graphics, Effects, Audio, Controls, Gameplay, Accessibility). The home page menu and the `/settings/:id` pages are generated from it, so adding a setting starts with one new entry there, plus its name, summary and level names in each language file. Finished settings get a "Live demo" tag in the menu; the rest open a placeholder scene until their demo is built.
- **Navigation rail:** instead of a header across the top, the site has a narrow bar of icons on the right (Settings, Playground, language, theme and the GitHub link), so pages get the full screen height. The arrow button at the top opens it to show labels. The open rail slides over the page instead of pushing it aside, so nothing on the page resizes, and a click outside or Escape closes it again. Closed, each icon has a tooltip and its text stays readable for screen readers.
- **Home page:** styled like the options screen of a game. The menu fills the whole screen next to the rail, edge to edge, so the menu and its preview get all the space; if a category has more rows than fit, the list scrolls inside the menu. The page title sits in the menu's top bar next to the tabs, and the short intro sits in its bottom bar next to the key hints, so the home page fits on one screen without scrolling. Categories are tabs (switch with the Q / E keys, like the bumper buttons in console menus), each setting is a row with a `‹ value ›` picker, and the pane on the right shows the hovered or focused setting. Everything works with the keyboard, like in a game, without clicking into the menu first: ↑ ↓ moves between rows, ← → changes the level and Enter opens the setting (these keys are ignored while another control on the page has focus or the menu is scrolled out of view). All tab panels are stacked in the same grid cell with the hidden ones made invisible and `inert`, so the menu always has the height of the tallest tab and doesn't jump when switching. The tabs follow the ARIA tabs pattern so screen readers announce them correctly.
- **Menu previews:** the preview pane shows a small picture of each setting that changes with the selected level. They are drawn with the 2D canvas API (`src/components/home/previews/`), using simplified versions of the real techniques: render scale draws the picture smaller and stretches it, anti-aliasing shows a zoomed-in pixel grid where each pixel's color comes from 1, 2, 4 or 8 sample points (8x uses the standard Direct3D sample pattern), texture filtering calculates how many texels each pixel covers and blurs the checkerboard by that amount, shadows are drawn into a tiny shadow map that gets stretched (Ultra averages nine shifted copies, like PCF filtering), bloom keeps only the bright parts, shrinks them a few times and adds the blurry copies back, motion blur averages 16 sideways-shifted copies of the background behind a sharp car, like a camera following it, and depth of field blurs the background behind sharp chess pieces (Low by shrinking and stretching it, High by drawing the lights as large bokeh discs), and spatial audio is a dummy head seen from above with sound waves that sit on the head when it's off and come from a drone behind it when it's on, and dynamic range draws the demo's whispers and explosions as a waveform whose quiet parts grow closer to the loud ones from Wide to Night, with the gap in dB, and volume mix is a row of mixer faders that move to each preset's levels, and speaker setup shows a head from above with the speakers of each layout around it (headphones, two, 5.1 with a subwoofer, 7.1). Until you pick a level yourself, the selected setting cycles through its levels every 1.4 s (turned off if your system asks for reduced motion).
- **Translations:** components never contain text directly. They call `t('some.key')`, and the text comes from `src/i18n/locales/en.json` or `sr.json`. English is the default, and the chosen language is saved in `localStorage`. To add a language, add a JSON file and one entry in `src/i18n/index.js`.
- **Routing:** the site uses a _hash router_, so URLs look like `/#/settings/bloom`. GitHub Pages only serves real files, so a normal `/settings/bloom` URL would return a 404 on refresh. With the hash, the browser always loads `index.html` and React picks the page.
- **Styling:** each component has its own [CSS Module](https://vite.dev/guide/features#css-modules) (`*.module.css`), so class names never clash. All colors come from CSS variables in `index.css`, and switching theme just changes the `data-theme` attribute on `<html>`.
- **Theme:** dark by default. The choice is saved in `localStorage`, and a tiny script in `index.html` applies it before the page appears, so there is no flash of the wrong theme.
- **3D viewer:** `src/viewer/DemoViewer.jsx` is the frame every demo lives in: a React Three Fiber `<Canvas>` with orbit camera controls, a "Reset view" button, an FPS meter and the options panel on the right. Since the visuals are the point, setting pages are laid out like the home menu: a slim top bar with the name and summary, the viewer edge to edge filling the rest of the screen (flexbox instead of a fixed size or aspect ratio), and a bottom bar with the camera hints. The theory text sits below the first screen, so the bottom bar has a "Read the theory below" button with a small bouncing arrow (still if your system asks for reduced motion) that scrolls down to it. It scrolls with JavaScript because a normal `#theory` link would clash with the hash router. A demo only provides its scene (as children) and its controls (the `panel` prop), so every setting page looks and behaves the same. An optional `overlay` prop puts something on top of the viewer, like the spatial audio demo's start button.
- **Comparison slider:** a demo can pass a `compare` prop describing the "off" version of its scene. A "Compare" button then shows both versions side by side, split by a line you can drag (or move with the arrow keys). It uses two separate canvases stacked on top of each other, and the top one is cut with CSS `clip-path`. Two canvases are needed because some settings, like MSAA or render resolution, are fixed per canvas and can't differ inside one image. Only the top canvas has camera controls; the bottom one copies its camera every frame, so both halves always show the same view. While comparing, the scene is drawn twice, so the FPS meter is hidden to avoid showing a misleading number.
- **Options panel:** demos build their controls from `src/viewer/OptionGroup.jsx`, a row of buttons that is really a group of radio inputs underneath, so it works with the keyboard and screen readers out of the box.
- **Render scale demo:** the canvas has a _device pixel ratio_ (DPR), the number of real pixels drawn per CSS pixel. 100% render scale uses the screen's own ratio, 50% halves it, so the GPU draws a smaller image and the browser stretches it to fill the canvas. The "Sharp" upscaling filter is the CSS property `image-rendering: pixelated`, which turns that stretching from smooth blending into big square pixels. The scene is built to show the difference: an eye chart (letters get smaller each row), a chain-link fence, thin power line wires and a checkerboard floor. All of its textures are drawn in code with the 2D canvas API, so nothing is downloaded.
- **Anti-aliasing demo:** the canvas's own anti-aliasing is turned off, and the demo renders the scene itself with Three.js post-processing (`EffectComposer`). MSAA renders into an off-screen image with 2, 4 or 8 samples per pixel. FXAA and SMAA are passes that run on the finished image. TAA is a small custom pass (`TaaPass.js`): every frame the camera is shifted by a fraction of a pixel (a Halton sequence), and the new frame is blended into the previous result. Real games also use _motion vectors_ to follow moving objects; this one doesn't, so it keeps only colors close to the current frame's neighbouring pixels (_neighbourhood clamping_) to limit the ghost trails. Jagged edges are tiny on high-resolution screens, so a "Pixel zoom" option lowers the canvas pixel ratio and shows each pixel as a 2×2 or 4×4 block. The scene has diagonal edges (a tilted slab, stairs), thin wires, a slowly spinning windmill (moving thin lines show flickering and TAA smearing) and a chain-link fence made from a cut-out texture, which MSAA can't smooth.
- **Texture filtering demo:** a long, straight road seen from a low camera, so the surface quickly runs off at a steep angle, which is where filtering matters. Its textures (road with markings and painted text, checkerboard, bricks) are drawn in code, and the demo builds their _mipmaps_ (the chain of smaller copies, each half the size of the one before) itself instead of letting the GPU do it. That makes the "Mipmap colours" view possible: a second chain with every level tinted its own colour, so you can see which level the GPU reads at each distance. The four filters map directly to WebGL's texture settings: Point uses `NEAREST` with no mipmaps, Bilinear `LINEAR_MIPMAP_NEAREST`, Trilinear `LINEAR_MIPMAP_LINEAR`, and Anisotropic adds the `EXT_texture_filter_anisotropic` extension with 2x to 16x. The panel warns when your GPU supports less than the chosen level. "Driving" scrolls the texture towards the camera, because shimmering is easiest to see in motion.
- **Shadows demo:** a small garden with a pergola, a picket fence and trees spread out up to 50 m away. The sun is a directional light that renders the scene from its own point of view into a _shadow map_, a depth texture of 512 to 4096 pixels per side. The quality presets (Low to Ultra) set two things you can also change on their own: the map size and the filtering. Hard uses Three.js's `BasicShadowMap` (one lookup, so every texel shows), PCF and Soft both use `PCFShadowMap`, with the lookups spread over 1 or 4 texels. "Shadow distance" sets how large an area the map covers (10, 25 or 60 m around the garden): the same pixels over a bigger area means blurrier shadows, and anything outside it gets no shadow at all. The panel shows the map's memory use and how many centimetres one texel covers. The pergola's thin slats make the jagged edges easy to see, and a slowly moving sun shows how low resolution shadow edges crawl. The compare view always puts the Low preset on the left.
- **Bloom demo:** a street at night with lamps, lit windows, a neon sign, a car's headlights and the moon. The light sources use emissive materials brighter than 1, the brightest white a screen can show. The scene is drawn into a half-float texture, which can keep those values instead of cutting them off at 1, and Three.js's `UnrealBloomPass` then does what bloom does in games: it keeps only the pixels above the _threshold_, blurs them at 5 sizes (each half the one before, starting at half the screen's resolution), mixes those blurred copies (the _radius_ decides how much weight the bigger, blurrier ones get) and adds the result back on top of the image, scaled by the _intensity_. The "Glow only" view switches that last step from adding to replacing, so you see just the glow layer. Off removes the pass entirely, so it costs nothing. The panel shows the size of the first glow texture and how much extra video memory the bloom textures take at your window size. The compare view always shows bloom off on the left.
- **Motion blur demo:** a car laps a circular race track with striped kerbs, posts, trees and billboards, so there is plenty of detail to smear. The camera either follows the car (the world blurs, the car stays sharp except its spinning wheels) or stands by the track (only the car blurs). It works like per-object motion blur in modern games (`MotionBlur.jsx`, `shaders.js`). After drawing the image, the scene is drawn again into a _velocity buffer_ with an override material that compares each vertex's position now and in the previous frame (the previous object matrices are kept per mesh and set in `material.onBeforeRender`, which three.js calls just before it uploads the uniforms). The blur itself is the _reconstruction filter_ by McGuire et al. (2012): the fastest motion is found per 32 × 32 tile and spread to the neighbouring tiles, so a moving object can smear past its own outline over the still background, and every pixel then averages 4 to 32 samples along that motion, weighted by depth and speed. _Strength_ scales the motion like a camera shutter (25 to 100% of the frame). The "Motion vectors" view shows the velocity buffer (colour = direction, brightness = speed). "30 FPS" skips drawing frames while the car keeps moving, so the blur becomes twice as long, and the FPS meter shows the real 30. The compare view always shows motion blur off on the left.
- **Depth of field demo:** a garden-size chess board at dusk (the pieces are 0.6 to 1.1 m tall, so the orbit camera's limits still fit), with string lights and lanterns behind it whose bulbs are much brighter than white, so they turn into bokeh discs. The scene is drawn into a half-float texture together with its depth (`DepthOfField.jsx`, `shaders.js`). A first pass turns depth into the _circle of confusion_, the blur radius of each pixel, using the thin-lens formula: it grows with the difference between 1/distance and 1/focus, and shrinks with the f-number (the lens is about 2.5× stronger than a real 35 mm camera, otherwise the blur would barely show at these distances). Low is the cheap version: the image is blurred with a Gaussian at half resolution and mixed back in by blur size. High is a bokeh gather based on Dennis Gustafsson's single-pass method, run at half resolution: each pixel reads 192 samples on a golden-angle spiral and averages those whose own blur reaches it, so a bright bulb spreads evenly over a disc (or a hexagon, when the spiral is stretched to a hexagon's edge). The half-size copy keeps the nearest pixel's blur in every 2×2 block, otherwise a bulb's edge would blur further than the bulb. A last full-size pass puts the bokeh back where blur reaches, so in-focus pixels stay crisp. Clicking the scene focuses on the clicked point (its distance along the camera's view direction) with an autofocus-like transition. The "Focus map" view shows the circle of confusion (orange in front of the focus, blue behind it). The compare view always shows depth of field off on the left.
- **Volume mix demo:** a village square at dusk with one visible source per channel: a villager talking to you (dialogue, with subtitles), a lute player (music) and a blacksmith at an anvil next to a fountain (effects). All sounds are made in code (`sounds.js`). The voice is made-up speech (`src/demos/audio/speech.js`, shared with the speaker setup demo): a buzz of harmonics at the speaking pitch, each harmonic shaped by the formants (mouth resonances) of a vowel that glides from syllable to syllable, with short hisses for consonants, so it sounds like talking without real words; the subtitles carry the meaning. The lute uses the Karplus-Strong algorithm (a burst of noise circulating in a short delay line sounds like a plucked string), playing an A minor, F, C, G arpeggio over a bass. The hammer is a few out-of-tune metal partials plus a thump, and the fountain is filtered noise looped without a seam. All loops start together on the audio clock and their lengths divide 16 s, so the hammer swings, sparks, strumming and subtitles in the scene stay in time with the sound (`script.js`). In `audioGraph.js` each source goes into its channel's gain and the channels into the master gain, like buses on a mixing desk; each channel and the master have a meter. The sliders square their value before using it as a gain, so 50% is about 12 dB quieter, which sounds roughly half as loud; the panel shows each slider's value in % and dB. The source levels were measured in a headless browser and evened out, so at 100% the three channels peak at about the same level and only the sliders decide the balance. Presets (Balanced, Music, Dialogue) set the sliders, and any other combination shows as a custom mix. Rings above the three sources grow and brighten with their channel's level.
- **Speaker setup demo:** a living room seen from above, with a player on the couch, a TV, and the speakers of the chosen layout standing at their usual angles (front ±30°, center 0°, 5.1 surrounds ±110°, 7.1 sides ±90° and backs ±150°, subwoofer in a corner). You choose two things: what the game sends (Headphones, Stereo, 5.1, 7.1) and what you actually have (the same four). A helicopter circles the couch every 12 seconds and a teammate talks on the radio, with subtitles under the TV. The game side (`layouts.js`, `audioGraph.js`) pans the helicopter between the two neighbouring speakers with constant power, or in stereo only between left and right, so behind lands in the middle; dialogue goes to the center channel, or evenly to left and right without one; the subwoofer channel gets the helicopter through a 120 Hz low-pass; headphones mode filters the helicopter for each ear with an HRTF `PannerNode` instead. The gear side sends each channel either straight to one ear (headphones) or to an HRTF `PannerNode` standing where that speaker is in the room, so on headphones you hear the speakers around you. A channel the gear has no speaker for is dropped instead of mixed down, to show what it carried. The panel lists every channel as playing, lost or silent, with a meter, and explains the combination; lost channels appear in the room as red wireframe speakers. The speakers' drivers and the headphone cups glow with their channel's level.
- **Spatial audio demo:** a dark room with a door behind and a window in front (so front and back are easy to tell apart), a dummy head in the middle and a small drone flying around it. Nothing is downloaded: the three sounds (a drone, footsteps and a ticking clock) are short mono loops drawn sample by sample in `sounds.js`, mixing tones and filtered noise (the helpers for that are shared by the audio demos in `src/demos/audio/synth.js`). The sound runs through the browser's Web Audio API (`audioGraph.js`): a `PannerNode` places it at the drone's position and the `AudioListener` sits in the head, facing the same way as the camera, so the left of the screen is always the left ear. The three modes only change the panner: Mono squeezes the mix into one channel, Stereo panning uses the `equalpower` model (only the level in each ear changes, like most games with spatial audio off), and Spatial uses the browser's built-in `HRTF` model. Two `AnalyserNode`s measure the loudness reaching each ear for the meters. Positions are eased over 20 ms so the sound doesn't click when they jump between frames. Drone paths: a circle at ear height, a loop over the head (where stereo panning barely changes) or a spot you click in the room. Distance falloff uses the inverse model and can be turned off to hear only the direction. A volume control (25 to 100%) changes only the final output, after the meters, so the meters always show the same levels. Browsers only allow sound to start after a click, so the viewer shows a start button first (`src/viewer/AudioStart.jsx`, shared by the audio demos).
- **Dynamic range demo:** a trench at night where two soldiers whisper while explosions and gunfire go off in the distance, the classic case where whispers are too quiet and explosions too loud. A 16-second script in `timeline.js` drives both the sound and the picture: `audioGraph.js` schedules each sound a little ahead on the audio clock, and the scene reads the same clock to time the fireballs, muzzle flashes and whisper subtitles (`src/viewer/ScreenLabel.jsx`, a page element placed over a point in the scene every frame; drei's `<Html>` lost its content when React's development mode mounted it twice), so they stay in sync and freeze together on pause. The sounds (whispers, explosions, gunfire, wind) are generated in `sounds.js`; before any compression the whispers sit about 30 dB below the explosions. Everything is mixed into one bus that goes either straight through (Wide) or through a `DynamicsCompressorNode`, a makeup gain and a limiter (Medium and Night). The preset values were tuned by measuring the result in a headless browser: the gap between the loudest explosion and the whispers is about 30 dB on Wide, 15 dB on Medium and 8 dB on Night, and the demo measures and shows this gap live. A scrolling graph (`LoudnessGraph.jsx`, drawn straight to a canvas every frame) shows the level before the compressor and what you hear, next to how much the compressor is turning the sound down. The fireballs are additive sprites brighter than white with tone mapping turned off, so they still glow at night.
- **Theory text:** each setting's explanation is a Markdown file per language in `src/theory/` (e.g. `resolution.en.md` and `resolution.sr.md`), so long text is easy to write and review. Vite's `import.meta.glob` finds the files, and only the one for the current page and language is downloaded. `react-markdown` turns it into React elements (no raw HTML is injected), and `remark-gfm` adds table support. If a translation is missing, the English file is shown.
- **"At a glance" card:** next to the theory, a card sums up each setting: its performance and video memory cost on a scale of 1 to 5 (kept in `costs` in `src/settings/registry.js`), what it improves, a recommendation and the other names games use for it (in the locale files under `settings.<id>.glance`). On wide screens it sits in a column on the right and stays in view while you scroll (`position: sticky`); on narrower ones it moves above the text.
- **FPS meter:** counts rendered frames every half second (only frames that actually drew something, so a demo that skips frames shows its real rate) and shows frames per second and milliseconds per frame. It writes the number straight into the page instead of using React state, because re-rendering React on every frame would itself cost performance. The FPS is capped by your monitor's refresh rate (e.g. 60 or 144), so the _frame time_ is the more honest number for comparing settings.
- **Lazy loading:** Three.js is large (~250 kB gzipped), so demos are loaded with `React.lazy` only when a setting page is opened. The home page stays light. Each setting's demo is registered in `src/demos/index.js`; settings without one show a generic preview scene.

## Deployment

The site is deployed to GitHub Pages automatically by a GitHub Actions workflow (`.github/workflows/deploy.yml`). On every push to `master` it:

1. installs the dependencies (`npm ci`)
2. runs the linter and the formatting check, so broken or unformatted code never goes live
3. builds the site (`npm run build`)
4. publishes the `dist/` folder to GitHub Pages

Vite's `base` is set to `'./'` (relative paths), so the build works under the `/Video-Game-Settings-Study/` sub-path without hard-coding the repository name. This only works because of the hash router: every page is served from the same `index.html`.

## Assets and credits

Only assets that are free to use (CC0 / public domain) or made for this project are used, so the project has no copyright issues. Every third-party asset will be listed here with its source.

So far no third-party assets are used: all textures (eye chart, fence, checkerboard) are generated in code.

## License

The code is released under the [MIT License](LICENSE).
