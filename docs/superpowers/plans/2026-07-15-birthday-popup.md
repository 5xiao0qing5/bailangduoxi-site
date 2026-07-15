# Birthday Popup Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 增加每年 7 月 15 日显示的薛祺昱生日票券弹窗，包含生成海报、动态年龄、两种关闭行为和移动端适配。

**Architecture:** 新建 `birthday-popup.js`，把日期与存储判断保留为可测试的纯函数，并由同一模块初始化 DOM 交互。弹窗结构挂在页面根级，样式沿用现有组件层和响应式层，海报作为独立位图使用，不参与主场景定位。

**Tech Stack:** HTML5、CSS、原生 ES modules、Node.js `node:assert`、浏览器 `localStorage`、内置图像生成工具。

---

### Task 1: Repository Hygiene

**Files:**
- Modify: `.gitignore`
- Delete: `主项目/birthday-layout-options.html`
- Delete: `主项目/birthday-type-options.html`

- [ ] **Step 1: Write the failing ignore check**

Run: `git check-ignore .superpowers/birthday-layout-options.png`

Expected: exit 1 because `.superpowers/` is not ignored yet.

- [ ] **Step 2: Add the ignore rule and remove temporary previews**

Append this repository-local rule to `.gitignore`:

```gitignore
# Agent 视觉讨论草图与会话状态
.superpowers/
```

Delete the two temporary HTML mockups created during design discussion.

- [ ] **Step 3: Verify repository hygiene**

Run: `git check-ignore -v .superpowers/birthday-layout-options.png`

Expected: `.gitignore` reports the `.superpowers/` rule.

Run: `git status --short`

Expected: `.superpowers/` and both temporary HTML files are absent from untracked output.

- [ ] **Step 4: Commit**

```powershell
git add -- '.gitignore'
git commit -m 'chore: 忽略视觉讨论临时文件'
```

### Task 2: Date And Persistence Logic

**Files:**
- Create: `主项目/scripts/birthday-popup.js`
- Create: `主项目/tests/birthday-popup.test.mjs`
- Modify: `主项目/package.json`

- [ ] **Step 1: Write failing unit tests**

Create tests that import `isBirthdayDate`, `getBirthdayAge`, `getDismissalKey`, and `wasDismissedToday` and assert:

```js
assert.equal(isBirthdayDate(new Date(2026, 6, 15)), true);
assert.equal(isBirthdayDate(new Date(2026, 6, 14)), false);
assert.equal(isBirthdayDate(new Date(2026, 6, 16)), false);
assert.equal(getBirthdayAge(new Date(2026, 6, 15)), 22);
assert.equal(getDismissalKey(new Date(2026, 6, 15)), '2026-07-15');
assert.equal(wasDismissedToday({ getItem: () => '2026-07-15' }, new Date(2026, 6, 15)), true);
assert.equal(wasDismissedToday({ getItem: () => { throw new Error('blocked'); } }, new Date(2026, 6, 15)), false);
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `node tests/birthday-popup.test.mjs`

Expected: FAIL because `scripts/birthday-popup.js` does not exist.

- [ ] **Step 3: Implement the pure functions**

Implement constants for July 15, birth year 2004, and the storage key. `wasDismissedToday` must catch storage errors and return `false`; a matching date string suppresses the popup only for that date.

- [ ] **Step 4: Add the unit test to the test command**

Set `package.json` test script to run the existing two tests followed by `node tests/birthday-popup.test.mjs`.

- [ ] **Step 5: Verify and commit**

Run: `npm test`

Expected: all three test scripts exit 0 and print their pass messages.

```powershell
git add -- '主项目/package.json' '主项目/scripts/birthday-popup.js' '主项目/tests/birthday-popup.test.mjs'
git commit -m 'test: 覆盖生日弹窗日期规则'
```

### Task 3: Birthday Poster Asset

**Files:**
- Create: `主项目/assets/birthday/xue-qiyu-birthday-poster.png`

- [ ] **Step 1: Generate one final poster**

Use the built-in image generation tool with this production prompt:

```text
Use case: illustration-story
Asset type: portrait birthday poster background for a hand-drawn island website popup
Primary request: a cheerful summer birthday scene on a tiny island, with friendly white seabirds celebrating beside the sea
Scene/backdrop: turquoise ocean, pale aqua sky, warm sunlight, small sandy island, tiny lighthouse, bunting flags, wrapped gifts and a simple birthday cake
Style/medium: polished hand-painted children's picture-book illustration, visible watercolor and colored-pencil texture, matching a warm Japanese stationery aesthetic
Composition/framing: portrait 4:5 composition, all subjects fully visible, main celebration in the center, generous clear sky near the top for overlaid website title
Color palette: seafoam green, turquoise, warm cream, muted coral and honey yellow
Constraints: no written words, no letters, no numbers, no logos, no watermark, no cropped birds or props, no transparent subjects, no dark vignette
```

- [ ] **Step 2: Inspect and persist the selected output**

Verify that birds, cake and island are complete; the top has usable negative space; no generated text is present. Copy the selected image into `主项目/assets/birthday/xue-qiyu-birthday-poster.png`.

- [ ] **Step 3: Verify file properties and commit**

Run a PowerShell image-property check and confirm the file is a non-empty portrait PNG. Then commit only the selected final image.

```powershell
git add -- '主项目/assets/birthday/xue-qiyu-birthday-poster.png'
git commit -m 'feat: 添加生日手绘海报'
```

### Task 4: Popup Markup And Styling

**Files:**
- Modify: `主项目/index.html`
- Modify: `主项目/styles/components.css`
- Modify: `主项目/styles/responsive.css`
- Modify: `主项目/tests/mvp-structure.test.mjs`
- Modify: `主项目/tests/layout-css.test.mjs`

- [ ] **Step 1: Write failing structure and CSS assertions**

Assert that HTML contains `birthday-popup`, `role="dialog"`, `aria-modal="true"`, the exact title, both button labels, the age output id, and the poster path. Assert that combined CSS contains `.birthday-popup`, `.birthday-ticket`, `max-height: calc(100svh`, safe-area variables, a 44px button minimum, and reduced-motion coverage.

- [ ] **Step 2: Run tests to verify failure**

Run: `npm test`

Expected: FAIL on the first missing birthday popup token.

- [ ] **Step 3: Add semantic markup**

Add a hidden root-level overlay after `.island-scene`. Use a dialog container labelled by the title, an `<img>` with the generated asset, `<p id="birthday-age">`, and buttons with ids `birthday-dismiss-today` and `birthday-close`.

- [ ] **Step 4: Add ticket and responsive styles**

Implement a fixed high-z-index overlay, a `min(34rem, calc(100vw - 2rem))` ticket, `object-fit: contain` poster, the approved original title effect, internal overflow for low viewports, mobile button wrapping, safe-area padding, and motion reduction. Keep selectors isolated under `.birthday-popup`.

- [ ] **Step 5: Verify and commit**

Run: `npm test`

Expected: all structure, CSS and date tests pass.

```powershell
git add -- '主项目/index.html' '主项目/styles/components.css' '主项目/styles/responsive.css' '主项目/tests/mvp-structure.test.mjs' '主项目/tests/layout-css.test.mjs'
git commit -m 'feat: 添加响应式生日票券弹窗'
```

### Task 5: Runtime Interaction And Accessibility

**Files:**
- Modify: `主项目/index.html`
- Modify: `主项目/scripts/birthday-popup.js`
- Modify: `主项目/tests/birthday-popup.test.mjs`

- [ ] **Step 1: Extend failing behavior tests**

Add tests for `dismissForToday`: it writes the exact local date under the fixed storage key, and catches write failures without throwing. Assert the HTML loads `scripts/birthday-popup.js` as `type="module"`.

- [ ] **Step 2: Run tests to verify failure**

Run: `npm test`

Expected: FAIL because the dismissal writer and module script reference are absent.

- [ ] **Step 3: Implement browser initialization**

On `DOMContentLoaded`, show only on July 15 when no matching dismissal exists. Populate age, save and restore focus, lock body scrolling, close on `Escape`, make “仅关闭” ephemeral, and make “今天不再显示” call the guarded storage writer before closing. Do not close on backdrop click.

- [ ] **Step 4: Load the module and verify**

Add `<script type="module" src="scripts/birthday-popup.js"></script>` after `main.js`.

Run: `npm test`

Expected: all tests pass.

Run: `node --check scripts/main.js` and `node --check scripts/birthday-popup.js`

Expected: both commands exit 0.

- [ ] **Step 5: Commit**

```powershell
git add -- '主项目/index.html' '主项目/scripts/birthday-popup.js' '主项目/tests/birthday-popup.test.mjs'
git commit -m 'feat: 实现生日弹窗日期与关闭交互'
```

### Task 6: Cross-Viewport Verification

**Files:**
- Modify if needed: only files already listed above

- [ ] **Step 1: Start the local preview and force a July 15 browser date path**

Use a temporary query-parameter or DevTools evaluation hook only for verification; do not ship a public date override.

- [ ] **Step 2: Capture desktop screenshots**

Verify at 1920×1080 and 2560×1440 that the ticket is centered, fully visible, independent of the island scene, and the poster is uncropped.

- [ ] **Step 3: Capture mobile screenshots**

Verify at 390×844 and 360×800 that the title fits, poster stays complete, buttons have 44px targets and no horizontal scroll appears.

- [ ] **Step 4: Verify both close paths and keyboard behavior**

Confirm “仅关闭” reappears after refresh, “今天不再显示” does not, `Escape` closes, focus returns, and reduced motion removes the entrance animation.

- [ ] **Step 5: Run final verification**

Run: `npm test`

Run: `node --check scripts/main.js`

Run: `node --check scripts/birthday-popup.js`

Run: `git diff --check`

Expected: every command exits 0; screenshots show no clipping or overlap.

- [ ] **Step 6: Commit any verification fixes**

If verification required changes, commit only those focused files with `fix: 完善生日弹窗视口适配`.
