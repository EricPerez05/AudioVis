# Audio Visualizer — Tech Stack Spec

Nov 16, 2026

## Overview

The visualizer is a browser app that draws music and microphone audio as live graphics. It is built with TypeScript, Vite, the Web Audio API, Canvas 2D and React, and hosted on GitHub Pages. The main goal is learning: every choice favors understanding the fundamentals over shortcuts.

**Goals**

- Play an audio file or listen to the microphone, and draw it in real time at 60 frames per second
- Offer at least two visual modes: frequency bars and a waveform
- Let the user tweak settings (sensitivity, colors, smoothing) live
- Publish it at a public URL anyone can open

**Non-goals (for now)**

- 3D graphics or shaders
- Streaming services (Spotify, YouTube) as audio sources
- Accounts, a backend or saving data to a server
- Mobile-first design (it should work on phones, but desktop comes first)

## Stack summary

| Layer | Choice | Purpose |
| --- | --- | --- |
| Language | TypeScript | Typed JavaScript that catches mistakes before the code runs |
| Build tool | Vite | Dev server with instant reload; bundles the app for production |
| Audio | Web Audio API | Plays audio and provides frequency and waveform data each frame |
| Rendering | Canvas 2D | Draws the visuals onto a single canvas element |
| UI | React | Controls, menus and app layout around the canvas |
| Hosting | GitHub Pages | Free static hosting straight from the repository |

## Reasoning for each choice

### TypeScript

**Why:** Audio code passes around typed arrays, audio nodes and canvas contexts, and a mix-up between them is easy to make. TypeScript flags these errors in the editor before the app runs. The editor also autocompletes Web Audio and Canvas methods, which makes learning those APIs faster.

**Alternatives considered:** Plain JavaScript needs no setup but only shows mistakes at runtime.

**Trade-off:** A small learning curve and a build step, which Vite handles.

### Vite

**Why:** Vite starts in under a second and reloads the page on every save, so you see changes to visuals right away. It supports TypeScript and React out of the box with an official template. It also produces the static build that GitHub Pages hosts.

**Alternatives considered:** Webpack (heavy configuration), Parcel (smaller community), no build tool (no TypeScript or React without workarounds).

**Trade-off:** Adds Node.js and npm to the project. One setting (the base path) must match the GitHub Pages URL.

### Web Audio API

**Why:** It is built into every modern browser, so there is nothing to install. Its AnalyserNode gives exactly what a visualizer needs: frequency data for bars and time-domain data for waveforms. Working with it directly teaches how audio data actually works. The same setup handles both audio files and the microphone.

**Alternatives considered:** Tone.js (built for making sound, more than needed), Howler.js (playback only, no analysis), Meyda (advanced audio features, a possible add-on later).

**Trade-off:** More low-level code than a library would need. Browsers also block audio until the user clicks something, so playback must start from a user action.

### Canvas 2D

**Why:** It is built in, simple to learn and fast enough for hundreds of bars or a smooth waveform at 60 frames per second. It teaches the core ideas of graphics programming: the render loop, coordinates and clearing and redrawing each frame.

**Alternatives considered:** p5.js (hides the fundamentals), PixiJS (GPU power not needed yet), Three.js (3D, out of scope), SVG or D3 (too slow for 60fps animation).

**Trade-off:** Slows down with thousands of particles. If that becomes a limit, the drawing layer can move to PixiJS or WebGL without changing the audio code.

### React

**Why:** The app needs controls around the visualizer: play and pause, file upload, a microphone toggle, mode switches and sliders. React keeps that UI organized as components with clear state, and it is one of the most useful skills for future web projects.

**Rule:** React owns the UI, but not the animation. The render loop runs outside React and draws straight onto the canvas. React renders only when a setting changes, not 60 times a second.

**Alternatives considered:** Plain HTML controls (fine early on but harder to organize as features grow), lil-gui or Tweakpane (quick but look like developer tools), Svelte or Vue (also good, smaller job market).

**Trade-off:** More setup and concepts to learn. Putting audio data in React state would cause slow re-renders every frame, which the rule above prevents.

### GitHub Pages

**Why:** It is free, hosts static sites straight from the repository and pairs naturally with version control. The app has no backend, so static hosting is all it needs. A GitHub Actions workflow can rebuild and deploy on every push.

**Alternatives considered:** Netlify and Vercel (easier setup, but another account and service to manage).

**Trade-off:** The site lives under a sub-path (username.github.io/repo-name), so Vite's base path must be set to match. GitHub Pages serves over HTTPS, which the microphone requires.

## Architecture

The app has three separate parts: an audio engine, a renderer and a React UI. They share settings but never block each other, so the animation stays smooth while the UI updates.

**Audio path**

1. **Source:** an audio file (through an audio element) or the microphone (through getUserMedia)
2. **AnalyserNode:** reads the sound passing through and exposes frequency and waveform data
3. **Destination:** the speakers (skipped for the microphone, to avoid feedback)

**Each animation frame**

1. requestAnimationFrame calls the render loop
2. The loop asks the AnalyserNode for the latest data
3. The renderer clears the canvas and draws the current mode (bars or waveform) with the current settings
4. Repeat about 60 times per second

**Responsibilities**

| Part | Owns | Does not touch |
| --- | --- | --- |
| Audio engine | AudioContext, sources, AnalyserNode, play and pause | Canvas, React state |
| Renderer | Canvas, render loop, drawing modes, resize and high-DPI handling | React state, audio sources |
| React UI | Buttons, file picker, mic toggle, mode switch, sliders | Per-frame audio data |
| Settings | Mode, colors, sensitivity, smoothing, bar count | Nothing; it is shared, read-only data for the renderer |

**Key rule:** per-frame audio data never goes into React state. React updates the shared settings, and the renderer reads them on its next frame.

## React integration

React sets things up, and plain TypeScript runs them. Anything that changes every frame stays outside React; anything that changes because the user did something can live in React state.

**How it works**

1. **The audio engine and renderer are plain TypeScript modules.** The engine holds the AudioContext, the source and the AnalyserNode, with actions like play, pause, load file and use microphone. The renderer holds the canvas and the animation loop. Neither one imports React.
2. **React holds them in refs, not state.** A ref keeps a value between renders without causing a re-render when it changes. The canvas element, the audio engine and the renderer are each held in a ref and created once.
3. **An effect starts and stops the loop.** When the visualizer component mounts, an effect starts the renderer. Its cleanup stops the loop and closes the audio when the component unmounts, so no loop keeps running in the background.
4. **Audio data goes straight from the analyser to the canvas.** Each frame, the renderer reads the analyser into a reused array and draws it. React is not involved.
5. **Settings go one way: React to renderer.** Sliders and toggles live in React state. When one changes, React passes the new value to the renderer (through an update-settings call or a shared settings object), and the renderer uses it on its next frame.

**Where each kind of data lives**

| Data | Changes how often | Lives where |
| --- | --- | --- |
| Frequency and waveform data | About 60 times per second | Inside the renderer, never in React |
| Settings (mode, colors, sensitivity) | When the user clicks or drags | React state, then passed to the renderer |
| Canvas, audio engine, renderer | Created once | React refs |
| Playback status (playing, paused, mic on) | Occasionally | React state, so the buttons update |

**Signs this rule is being broken**

- React DevTools shows components re-rendering constantly while music plays
- The animation stutters when the settings panel is open
- Two animation loops run at once after the component remounts (a missing effect cleanup)

## Milestones

Each milestone ends with something working on screen. Finish one before starting the next, so any bug is in the newest piece.

- [ ] **1. Project setup:** create the Vite + React + TypeScript project, push it to a GitHub repository, and show a full-screen canvas
- [ ] **2. Deploy early:** set up GitHub Pages (with the correct base path) so the empty app is live from day one
- [ ] **3. Audio playback:** pick an audio file and play or pause it from a React button
- [ ] **4. Analyser:** connect the AnalyserNode and confirm in the console that its numbers move with the music
- [ ] **5. Render loop:** draw frequency bars on the canvas with requestAnimationFrame
- [ ] **6. Waveform mode:** add a second drawing mode and a React control to switch between them
- [ ] **7. Settings panel:** add React sliders for sensitivity, smoothing, bar count and colors
- [ ] **8. Microphone input:** add a toggle that switches the source to the microphone
- [ ] **9. Polish:** logarithmic frequency grouping, smoothing, color by loudness, motion trails, resize and high-DPI handling
- [ ] **10. Stretch goals:** beat detection, particles that react to beats, circular layouts

## Risks and open questions

| Risk | Impact | Mitigation |
| --- | --- | --- |
| Audio data stored in React state | Slow re-renders, choppy animation | Keep the render loop outside React; React holds settings only |
| Browser autoplay policy | No sound, or a suspended AudioContext | Create or resume the AudioContext from a click |
| Microphone permission | Mic input fails without HTTPS or user consent | GitHub Pages and the Vite dev server (localhost) both qualify; show a message if access is denied |
| Wrong Vite base path | Blank page after deploying to GitHub Pages | Set the base path to the repository name in milestone 2 |
| Blurry canvas on high-DPI screens | Fuzzy visuals | Scale the canvas by the device pixel ratio |
| Bass takes up most of the bars | Linear bins look lopsided | Group bins on a logarithmic scale |

**Open questions**

- Should the app ship with a sample track, and is there a royalty-free one to use?
- Is a styling approach needed for the UI (plain CSS, CSS Modules or Tailwind)?
- Should settings be remembered between visits (browser storage)?
