# Project & Token Optimization Rules (Tri Thức Số Manga)

## 1. Source of Truth (Avoid 2x Duplicate Token Waste)
- **Frontend UI & CSS**: Read, search, and edit ONLY under `frontend/src/` (`components/`, `App.jsx`, `index.css`, `utils/`).
- **Do NOT** read or edit mirrored UI files under `frontend-next/src/components/`, `frontend-next/src/app/globals.css`, or `frontend-next/src/components/LibraryApp.jsx`. Always propagate UI changes with `node scripts/sync-ui.mjs`.
- **Backend API & DB**: Read and edit API routes/helpers under `frontend-next/src/app/api/` and `frontend-next/src/lib/`.

## 2. Search & Read Efficiency
- Always exclude from searches and recursive listings:
  `node_modules/`, `.next/`, `dist/`, `.git/`, `docker/mysql/init.sql`, `**/package-lock.json`, `**/public/banners/`, `**/public/uploads/`, `**/public/covers/`.
- For large files (`LibrarianView.jsx`, `AdminView.jsx`, `VirtualCharacterStage.jsx`, `ChatGroupsModal.jsx`, `BookDetailModal.jsx`, `Navbar.jsx`, `index.css`), grep line numbers first and read only the needed `StartLine`–`EndLine` window.
- Never inspect `docker/mysql/init.sql` in full; query live MySQL or inspect specific `CREATE TABLE` snippets only when schema work requires it.

## 3. Quick File Map (Open Directly, Skip Exploratory Greps)
- **App shell, Theme, Modals & Routes**: `frontend/src/App.jsx`, `frontend/src/api.js`, `frontend/src/index.css`
- **Core UI**: `Navbar.jsx`, `LoginGate.jsx`, `HeroBannerCarousel.jsx`, `BookDetailModal.jsx`, `RealisticFlipbookModal.jsx`, `CartModal.jsx`, `ContinueReadingBar.jsx`
- **Virtual Chibi & Gamification**: `VirtualCharacterStage.jsx`, `VirtualCharacterModal.jsx`, `VirtualCompanionWalker.jsx`, `LinhThachShopModal.jsx`, `LeaderboardModal.jsx`, `frontend/src/utils/gamification.js`
- **Role Dashboards & Chat**: `LibrarianView.jsx`, `AdminView.jsx`, `AdminShopPanel.jsx`, `AdminCharacterItemsPanel.jsx`, `ChatGroupsModal.jsx`
- **Backend Helpers (`frontend-next/src/lib/`)**: `db.js`, `auth.js`, `googleAuth.js`, `api.js`, `helpers.js`, `chat.js`, `characterDefaults.js`, `email.js`
- **Backend API Groups (`frontend-next/src/app/api/`)**: `auth/`, `books/`, `borrow-tickets/`, `orders/`, `payments/`, `shop/`, `character/`, `chat/`, `leaderboard/`, `banner-slides/`, `admin/`, `user/`, `wishlist/`, `reservations/`, `deliveries/`, `up/`
- **Infra & CI**: `compose.yml`, `compose.prod.yml`, `Caddyfile`, `scripts/sync-ui.mjs`, `tests/ci.test.mjs`, `.github/workflows/`
- **UI/UX Skill**: `uiux-designer/SKILL.md` (cài tại `../.agents/skills/uiux-designer/`) — chạy `python uiux-designer/scripts/search.py "<query>" --design-system` khi thiết kế hoặc review giao diện.

## 4. Edits, Commands & Tool Budget
- Use targeted partial edits (`edit_file`); never rewrite entire unchanged files.
- Keep shell output compact (use `git ls-files`, `-n 5`, `Select-Object -First`, or filter errors instead of dumping verbose logs).
- Chain short verification commands into a single shell call when possible instead of separate turns.
- **No unnecessary browser/subagent/vision spend**: Skip the `browser` subagent and screenshots for backend/config/logic-only edits; use `browser` only when verifying visible UI/layout changes. Do not launch subagents for simple 1–2 file lookups.
- Keep chat replies concise and direct (Vietnamese by default). Do not re-summarize artifact contents in chat.

## 5. Token & Context Efficiency (from TOKEN_OPTIMIZATION.md)
- Direct, concise output only — no filler, pleasantries, or re-summarizing artifact contents.
- Always use `StartLine`/`EndLine` windows after locating symbols; exclude build/vendor dirs (`node_modules/`, `.next/`, `dist/`, `build/`, `out/`, `.gradle/`, `.idea/`).
- Targeted chunk edits only — never rewrite whole unchanged files.
- Filter/cap verbose logs (`git log -n 5 --oneline`, `git diff --stat`, error lines/stacktrace only); ignore routine lifecycle noise.
- Never poll `manage_task(status)` in loops — rely on reactive wakeup.

## 6. Standard Verification Flow
After UI or API edits (chain in one command when clean):
1. `node scripts/sync-ui.mjs` (whenever `frontend/src/` changes)
2. `node --test tests/ci.test.mjs`
3. `npm --prefix frontend run build`
4. Restart Docker service (`docker compose restart frontend`) when verifying live on `http://localhost:5173/`.
