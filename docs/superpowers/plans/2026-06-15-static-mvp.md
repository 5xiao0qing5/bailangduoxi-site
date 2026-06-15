# Static Island MVP Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the first static MVP for `百浪多息の小站`, matching the preview's soft island, bird, wooden-sign and paper-panel feeling.

**Architecture:** Use a plain static site under `主项目`. Keep HTML, CSS and JavaScript separate so the project can later migrate to Astro with minimal reshuffling.

**Tech Stack:** HTML, CSS, vanilla JavaScript, Node.js built-in test runner style through a small assertion script.

---

## File Structure

- Create `主项目/index.html` as the single-page MVP shell.
- Create `主项目/styles/global.css` for scene illustration, layout, responsive behavior and animation.
- Create `主项目/scripts/main.js` for nav selection, keyboard-friendly interaction, parallax and year rendering.
- Create `主项目/tests/mvp-structure.test.mjs` for automated structure and behavior checks.
- Create `.gitignore` for common local artifacts.
- Keep `docs/总开发进度大纲.md` as the project roadmap.

## Tasks

### Task 1: RED Test

- [x] Create `主项目/tests/mvp-structure.test.mjs`.
- [x] Run `node 主项目/tests/mvp-structure.test.mjs`.
- [x] Confirm it fails because MVP files do not exist yet.

### Task 2: Static Page Shell

- [ ] Create `主项目/index.html` with semantic sections: top sign, side navigation, main paper panel, diary list, scenic decoration and footer dock.
- [ ] Include links to `styles/global.css` and `scripts/main.js`.
- [ ] Run `node 主项目/tests/mvp-structure.test.mjs` and confirm remaining failures point to missing CSS/JS behavior.

### Task 3: Visual Layout And Animation

- [ ] Create `主项目/styles/global.css`.
- [ ] Implement sky, sea, islands, lighthouse, house, clouds, gulls, paper panel, wood signs, buttons and responsive layout.
- [ ] Define `cloud-drift`, `gull-fly`, `wave-shift`, `float-soft` and `panel-rise` keyframes.
- [ ] Run the structure test.

### Task 4: Interaction Script

- [ ] Create `主项目/scripts/main.js`.
- [ ] Implement nav active states, content card switching, mouse parallax custom properties and current-year rendering.
- [ ] Run the structure test.

### Task 5: Verification And Commit

- [ ] Run `node 主项目/tests/mvp-structure.test.mjs`.
- [ ] Run `git status --short`.
- [ ] Review `git diff --stat`.
- [ ] Commit the initial MVP if verification passes.

