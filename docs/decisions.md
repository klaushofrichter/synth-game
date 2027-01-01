# Decision log: FM-1 Synth for Game Table

Decisions for the Game Table game in this repository (`games/fm1-synth`), newest last. Platform decisions live in
games-service `docs/decisions.md`. "Klaus" marks product decisions; "Claude" marks implementation choices, which Klaus
can overrule. The emulator itself (crates/, web/) keeps its own history in the README and the commits.

Format: **E-nnn · date · decided by** — decision. *Why:* reason.

Records are history: an older record is not edited when a newer one changes it. Where that happened:

| Earlier | Changed by | What changed |
| --- | --- | --- |
| E-006 | E-011 | The firmware window's device tabs switch the board at once |
| E-032 | E-033 | The apt retry of the browser's system packages: dpkg's lock waited for 2 minutes, not 5; dpkg finishes an ended try's work before a retry; no wait after the last try; a 20-minute step |

- **E-001 · 2026-11-12 · Klaus** — The emulated FM-1 and SMK-37 become one game for Game Table, in this repository's
  `games/` folder (an extra game repository, like extra-games): one player, sitting at the table on South, no AI
  players, no remote player. The board shows only the device's front panel and the platform's own controls (seat
  plate, settings, lobby); the page's other controls become a bar and windows on the board. The board is touch only:
  no keyboard and no external MIDI. *Why:* the emulator as a "game" on the table's screen, with the platform's lobby,
  seats and ready status.
- **E-002 · 2026-11-12 · Claude** — The emulator runs in the board's browser (`board.js`, `assets/synth.js`, the web
  page's own worklet and wasm in `assets/emu/`), and only on the table's own board for the player at the table
  (`info.controlSeats`); a remote board (a watcher) shows a note instead. The rules keep only what the table shares:
  the device, the firmware chosen, how the board says it runs, and the end. *Why:* the machine is far too large and
  fast-changing for game state, and a second emulator on a remote board would play out of step with its own sound.
  Its AudioWorklet needs a secure page, which the table's board at localhost is.
- **E-003 · 2026-11-12 · Claude** — A firmware is chosen by an intent (`firmware`) from the player's phone or the board
  (a board intent); the board reports how it runs (`status`, naming the choice it is about, so a late report about an
  earlier firmware is dropped) and does not report "loading", which the rules set themselves. The phone shows the
  status, the firmware list and **Finish**; it is kept modest (settings like volume may move to it later). *Why:* the
  platform's way for both screens to act on one game, and the status on the phone without a channel of its own. Every
  report counts as a move in the platform's statistics, so there are as few as possible.
- **E-004 · 2026-11-12 · Claude** — Volume and the emulated clock are display choices in the board's settings window
  (`settings()`, `setPrefs`), next to **Choose a firmware…** and **Restart**; the table's sound switch mutes the synth.
  The built files (wasm, worklet, catalogs without M-VAVE's own firmware) are committed in `assets/emu/`, made by
  `tools/build_game.sh`. *Why:* a table gets the game folder as it is, with no build step. No simulation and no
  awards: there is nothing to simulate or to win; the result names the firmwares played and for how long.
- **E-005 · 2026-11-12 · Claude** — The SMK-37's catalog is refreshed from genkigenki's install page
  (`tools/smk37_catalog.mjs`, fixed for the page's new layout: it also lists FM-1 builds now, and its cards changed):
  22 SMK-37 ports, each downloaded, booted and played in the emulator. The game starts the SMK-37 on Erik37 (a grand
  piano written for it); the FM-1 on the page's default (Felucca). *Why:* the old catalog named packages the site had
  replaced (Snoop37 2.6.5 and others: 404), and a piano that is silent until played is a better first sound at a table
  than a groovebox that plays by itself.
- **E-006 · 2026-11-12 · Klaus** — The device can be switched during the game, not only before it: an FM-1 | SMK-37
  tab in the board's firmware window (picking another device's firmware switches the board to it), a **Device** choice
  in the game's part of the board's settings window, and two buttons on the phone. The game setting before the start
  stays, as **Device to start with**. *Why:* the platform locks a game's settings once it runs (a running game's
  settings are fixed for its log and replay), so a switch during the game is the game's own intent (`device`, or
  `firmware` with a `device`), with no platform change. A firmware is known by its device and id together (AMB-1 has
  an FM-1 and an SMK-37 build); the result names each firmware with its device.
- **E-007 · 2026-11-12 · Klaus** — When the board's turn button makes the game face north, the game's parts turn
  180° in place instead of the whole game layer turning: the bar (firmware, status, Restart, Firmware…) stays on the
  north edge with its text facing north, the panel turns within its frame (touches mapped back), and the firmware window
  and a watcher's note turn in place. The seat plate stays on South. *Why:* turning the whole layer put the bar on the
  south edge, over the platform's buttons and beside the seat plate; the game stays one player's, whose plate does not
  move.
- **E-008 · 2026-11-12 · Klaus** — Facing north, the player's seat plate turns in place on South too (it is drawn by
  the game through the board kit's `seatPlates()`). The platform's Lobby button turns only on a remote board turned to a
  north seat (games-service D-157), not on the table's own board; turning it there is asked of games-service as a
  generic change, not done from the game. The settings and turn buttons stay as they are. *Why:* everything the north
  reader uses reads the right way up, while nothing moves; a game does not reach into the platform's page.
- **E-009 · 2026-11-12 · Klaus** — The repository goes public, aligned with the cluster repository's baseline
  (kube-setup `docs/repository-baseline.md`) and with extra-games. It stays a full copy of the emulator that keeps
  merging upstream (joakimeriksson/fm1-emu, MIT, its author credited; upstream's files left as they are), with the game
  in its own folders. Upstream's README becomes `FM1-EMU.md` unchanged and `README.md` describes the game. Upstream's
  four workflows (its Pages site, app and plugin releases, plugin tests, the firmware catalog run) are not carried:
  this repository publishes only the game. *Why:* one place that shows what this repository is for, no second copy of
  upstream's site and releases under another account, and upstream merges that stay simple.
- **E-010 · 2026-11-12 · Claude** — The checks follow extra-games: `test` (game versions, the tests, the typecheck,
  `npm audit --audit-level=high`), `e2e` (a real Table Host, the board and a phone in Chromium, from the lobby to the
  result; it downloads firmwares from their authors' sites, as a table does), and `codeql` (the extra-games gate and
  accepted-findings file), plus `emulator` (upstream's Rust and browser tests, which no other workflow runs here now).
  CodeQL covers this repository's own code (`games/`, `scripts/`, `tests/`, `.github/`); upstream's code is scanned
  upstream. Dependabot covers npm, pip and the actions, not cargo: the emulator's Rust dependencies arrive with
  upstream merges. The committed emulator build carries a fingerprint of the source it was built from
  (`assets/emu/build.json`, `scripts/emu-source.mjs`), and `tests/assets.test.ts` fails when the source, the copied web
  files or the catalogs have moved on. *Why:* rebuilding the wasm in CI and comparing bytes would fail on paths and
  toolchain versions a build embeds; a fingerprint is exact about the source and cheap.
- **E-011 · 2026-11-12 · Klaus** — The FM-1 and SMK-37 tabs in the board's firmware window switch the board to that
  device at once, on its first firmware, as the phone's two buttons do; the window stays open on that device's list to
  pick another, and follows the device when the phone switches it. The tabs are framed in the platform's green
  (`--jade`). Changes E-006, where a tab only showed the other device's list and the board switched when a firmware was
  picked from it. *Why:* on a table the tabs looked broken next to the phone's buttons, which switch at once.
- **E-012 · 2026-11-12 · Klaus** — The game offers the platform's one-seat layout (`seatLayouts: [1]`, games-service
  D-282) instead of the two-seat one: the lobby shows it as a solo game, its single seat at the south, and the player
  count in words ("needs exactly one player"). *Why:* the game is for one player at the board (E-001); a second, empty
  North seat only suggested otherwise. The platform did not offer a one-seat layout before D-282.
- **E-013 · 2026-11-12 · Klaus** — Favorites: the player stars firmwares, on the board's firmware window or on the
  phone; starred ones come first in both lists, newest star first, then the catalog's order. A list's order is taken
  when it opens (the board's window, a device's list on the phone), so a star does not move the card under the
  finger. The stars live in the player's phone browser (`localStorage`), not on the board and not in games-service:
  the phone sends its list once per game (`favorites`), the game keeps it in its state (`star` changes it, from the
  board or the phone), and the phone stores the game's list back. Another person taking the seat starts without stars
  and their phone sends theirs. *Why:* the table PC's kiosk browser is incognito and forgets its storage on every
  restart, while a phone keeps it; a file saved to and loaded from the table PC (Klaus's first idea) needs a file
  picker on a touch-only kiosk. The board keeps no copy, so one player's stars never show for the next.
- **E-014 · 2026-11-12 · Klaus** — **Finish** on the phone asks first ("End the session?", with **Keep playing** and
  **Finish**). *Why:* it sits at the end of the firmware list and ends the game for good: the platform has no way back
  into a finished game, only the board's **Play again** (and the phone's Ready) for a new one.
- **E-015 · 2026-11-13 · Klaus** — Firmwares that cannot be had are handled, not just reported. Authors replace or
  remove packages without notice (Erik37 1.2 and Snoop37 2.7.2 went on 2026-11-13, Ketch left the Firmware Hub), so:
  - a package that cannot be downloaded says so in words ("… can't be downloaded from its author's site right now");
  - when it is the device's first firmware, which the board chose itself, the board plays the next one it can
    download and names the one it passed over; when none can be downloaded, it says to check the table's internet;
  - the firmware window marks such a firmware (dimmed, "Tap to try again"), and a tap on the chosen one after it
    failed tries again;
  - a firmware list or the emulator that cannot be loaded says so on the board (Restart tries again), the phone says
    so in its list and asks again by itself, and stars of firmwares no longer listed are passed over;
  - `scripts/check-packages.mjs` tries every listed package (and the Hub's newer one where upstream falls back to
    it): a warning on a pull request, a failure on the weekly run (only warnings since E-016).
  *Why:* a table found out first: its SMK-37 started on a firmware whose package had gone, and stayed silent.

- **E-016 · 2026-11-14 · Klaus** — Firmwares whose packages are gone are left out, found by asking, not by a list.
  The board and the phone ask about every listed firmware's package once per page, in the background
  (`assets/packages.js`: upstream's download with its fallbacks, a HEAD request per package, eight at a time, the
  device's first firmware first). A firmware whose site says its package is not there, with no fallback that has it,
  is left out of the board's window and the phone's list (also when starred); the board's own choice of a device's
  first firmware passes over it without a word. No answer at all (no internet) leaves a firmware listed, and one
  that is listed but then fails to download is still handled as in E-015. The game's code and its browser check
  name no firmware (the check reads them from the catalogs); the catalogs stay upstream's, and the SMK-37's
  first firmware (Erik37, E-005) stays the one deliberate choice. `scripts/check-packages.mjs` says which ones are
  left out, as a warning only, also on the weekly run (it no longer fails it). *Why:* Ketch's package left the
  Firmware Hub (2026-11-13); Klaus wanted it gone from the list without anyone keeping a list of such firmwares.
  Known gap: when an SMK-37 package goes, upstream's fallback scrapes the shared install page and may take another
  firmware's package (issue #11), so such a firmware stays listed until that is fixed upstream.
- **E-017 · 2026-11-14 · Klaus** — The firmware versions are kept current by merging upstream, not by running the
  catalog tools here. Upstream refreshes its catalogs every day (`tools/catalog_refresh.py`): it plays each new or
  moved package in the emulator and holds back what fails (VIBE FM Link 0.4 crashes), which a raw `hub_catalog.mjs`
  run here would not; the game's catalogs are made from upstream's (`tools/build_game.sh`). In between, an FM-1
  firmware whose package the Hub replaced is still played in its newer version (upstream's Hub fallback). Added to
  E-016: a firmware whose site gives the browser no answer while other sites do is left out too (MIKU-FM's package is
  on GitHub's release downloads, which refuse other sites' pages: no browser can download it, upstream's page
  neither); with no answer from any site (no internet) nothing is left out. *Why:* Klaus: "We need to keep the
  versions of the firmware current." The merge of 2026-11-14 took the FM-1 list from 157 to 201 firmwares.
- **E-018 · 2026-11-16 · Klaus** — The board shows how the emulator keeps up, and the settings name its version.
  Beside the firmware's status, while it runs, the bar shows the speed and the load as upstream's page has them
  ("22x real time · load 5%": emulated time per time spent emulating, and the share of the audio thread's time the
  emulation takes), measured once a second from the worklet's frames (`assets/synth.js`). It turns red at 1x or
  below, where the sound breaks up. It is this computer's figure, so it stays on the board: not in the game's state,
  not on the phone. The settings window names the emulator, "fm1-emu 0.5.1": upstream's workspace version from
  `Cargo.toml`, written into `assets/emu/build.json` by `tools/build_game.sh` (a test keeps it current). *Why:* Klaus
  asked for upstream's performance indicator, to see whether a table's computer is fast enough.
- **E-019 · 2026-11-17 · Klaus** — The firmware window is made for a finger on the table's touchscreen. Its four
  columns of cards shrink to the window's width (no sideways scroll; long names and words break). The list scrolls
  by dragging it, with a finger or the mouse (a table's touchscreen may reach the browser as a mouse, where the
  browser's own touch scrolling does nothing), and by a bar of its own, 44 px wide instead of the browser's thin
  one: drag its thumb, or tap above or below it for a page. A drag is never a tap on the card it started on; a flick
  runs on. The FM-1 / SMK-37 tabs are two buttons, each framed in the platform's green, the chosen one brass (the
  green frame around both, from E-011, looked odd). *Why:* Klaus, on the table's touchscreen: the list scrolled
  sideways, and its scrollbar was too thin to use.
- **E-020 · 2026-11-17 · Klaus** — **Unlike, and the stars move from the phone to the table.** "Users should be able to
  favorite firmwares that are then shown on top, followed by all others, newest favorites first. I also want to add an
  unlike; these should be shown at the bottom of the list, possibly even greyed out until the unlike is going away."
  And, for where such things are kept: "per game PC … not per authentication code" (games-service D-302).
  - **Unlike:** a 👎 beside the ☆, on the board's firmware window and on the phone. An unliked firmware is greyed and,
    the next time the list opens, at the end (newest unlike last); it can still be played; the 👎 again takes it off.
    A firmware has a star or an unlike, not both: giving one takes the other off. Starred ones stay first, newest star
    first (E-013), then the catalog's order, then the unliked. As with a star, the order is taken when a list opens,
    so nothing moves under the finger. Rules: intent `unlike { device, id, on }`, state `unliked`.
  - **Kept by the table:** the game's manifest says `storage: true`; the lists are the table's game data (`favorites`
    and `unliked`, each `{ fm1: [...], smk37: [...] }`), shared by everyone who plays there. The board that plays
    brings them to the game once (`favorites { list, unliked, shared: true }`) and writes the game's lists back to the
    table whenever they change; the rules never read the store. They stay when the seat changes hands (E-013 reset
    them: they were one player's). This replaces E-013's "the stars live in the player's phone browser".
  - **The move:** a phone that kept stars sends them once after the table's lists have come (`merge: true`); they
    are added behind the table's, and the phone notes that it has moved them (`fm1-synth.favorites.moved`). Its old
    copy is left in place, unused.
  - **An older table** (no `ctx.store`): as before, the phone keeps the lists (now the unlikes too) and they are one
    player's.
  *Checks:* `tests/fm1-synth.test.ts` (unlike, the table's lists, the merge, a seat change), `tests/ui.test.ts` (the
  board with a store, a watching board, the phone's move, unlike on both).
- **E-021 · 2026-11-17 · Klaus** — A second simplify pass ("do a /simplify … over games-service and all *-game
  repos"; games-service D-303), over the game only (not the emulator). The board keeps the table's copy of each list
  as its own string instead of parsing and re-stringifying both to see which changed; the rules reuse what they had
  worked out (`tables`); `playOut` goes from the test harness (copied from another repository, never used here).
- **E-022 · 2026-11-17 · Klaus** — Fixes from the code review of all game repositories (games-service D-304), in how
  the board keeps the table's stars and unlikes (E-020).
  - **A table that could not be asked was taken for one without stars.** If the board's connection was not up when
    the game started, the read gave nothing, the game began with no stars "from the table", and the first star wrote
    that single one over the table's lists. The platform's read now throws when the table gives no answer; the board
    asks again (with the next update, or after three seconds) and brings nothing until it has an answer.
  - **A write the table refused was never tried again,** and went unnoticed: the board noted a list as saved before
    it was. It now notes it once the table has it and tries again, also when nothing else changes.
  *Check:* `tests/ui.test.ts` ("never takes a table it could not ask for one without stars…").
- **E-023 · 2026-11-18 · Klaus** — The firmware window's scroll bar is 28 px wide, not 44 (E-019): the width of the
  platform's bar in the settings windows (games-service D-306), which was made after this one and at two thirds of
  its width. *Why:* Klaus: twice the browser's bar is enough for a finger, and one width for both reads as one table.
- **E-024 · 2026-11-23 · Klaus** — Fixes from a code review of the whole repository.
  - **Kept packages are per device and per catalog package.** Twelve ids (amb, dub, zen, …) are in both catalogs
    with different packages, and the board kept a package under its id alone, so the SMK-37 could boot the FM-1's.
    A catalog that moved a firmware to a new package also kept booting the old one this browser had kept. The key is
    now `game.<device>.<id>@<package>`; the flash a firmware saved stays, since it is kept per package hash.
  - **After a failed download the board only moves on to a firmware whose site answered** (E-015). On a table
    without internet every answer is "unknown", and the board walked the whole list, each one a move and an entry in
    what was played. It now says once that nothing can be downloaded.
  - **A board that stops playing** (the seat plays elsewhere) keeps the synth's flash and pauses it; it boots again
    when the seat comes back.
  - **A finished game still writes the table its last stars** (E-020); a phone's first `favorites` that was not
    taken is sent again; a press let go outside the firmware list no longer blocks the next one.
  *Check:* `tests/ui.test.ts` ("keeps listing every firmware when no site answers at all").
- **E-025 · 2026-11-24 · Klaus** — **The settings window's device, firmware and Restart come from the running board**
  (games-service D-326, "do this optimization, but for all games for consistency"). The object `mount` returns has
  `settings()`, which adds the items that act on that board (*Device*, *Choose a firmware…*, *Restart the
  firmware*); the module's export still gives the volume and the emulated clock before the game is on the table. The
  file-level `live` goes. A table with a games-service from before D-326 shows only the volume and the clock during
  the game. Check: `scripts/e2e/fm1_synth.py` (the settings window during the game).
- **E-026 · 2026-11-29 · Klaus** — **The unlike is a down arrow, the playing firmware is rated in the bar, and the
  ratings go to a file and back.** "Instead of a Thumbs down I want an arrow down … red when selected"; "the star
  and arrow down should be shown on the board when the firmware is selected, to the right of the title"; "make sure
  that the ratings system can gracefully handle changes in the firmware list"; "a save and load button on the window
  with the firmware list".
  - **↓ replaces 👎**, on the board's cards and the phone's rows: pale when off, red when on. What it does is
    unchanged (E-020): the firmware is greyed and comes last. The intent and the table's key stay `unlike` /
    `unliked`, so the ratings a table already keeps stay.
  - **The bar has ☆ and ↓ for the firmware that plays**, right of its name, on the board that plays. The firmware
    keeps playing; the window's list takes the new order the next time it opens, as for a star given in the list.
  - **Save and Load in the firmware window.** Save downloads `fm1-synth-ratings-<date>.json` (`{ game, ratings: 1,
    saved, favorites, unliked }`, per device); Load reads such a file and its lists **replace** the game's (the
    intent `ratings`), which the board then writes to the table. The platform's *Advanced › Game data* still exports
    and imports everything the game keeps; this is the ratings alone, from the window where they are used.
  - **A changing catalog:** ratings are kept by firmware id, which stays when a firmware gets a new version. An id
    the catalog no longer has is kept (only not shown) and is back in place if the firmware returns; a new firmware
    simply has no rating. The limit per device goes from 200 to **400** stars and as many down arrows: the FM-1's
    catalog nears 350 with the Hub's next refresh, and ids of retired firmwares stay. Both devices' lists of the
    longest ids fit the 48 KB the table keeps an entry. A firmware the Hub renames (a new id) starts unrated.
  *Check:* `tests/ui.test.ts` ("rates the playing firmware in the bar…", "keeps the ratings of firmwares the list no
  longer has", "saves the ratings to a file and loads them back…"), `tests/fm1-synth.test.ts` ("puts a loaded file's
  ratings in place…", "keeps at most 400 stars…").
- **E-027 · 2026-11-29 · Klaus** — **Timeouts on every job and on the long steps.** "Timeouts on the tests": a hung
  job now fails in reasonable time instead of running for GitHub's default six hours. Every job in
  `.github/workflows/` has a `timeout-minutes` of about 2–3 times its longest successful run, rounded up, at least 10
  minutes; test suites, soaks, browser checks, browser installs and builds have a step limit of about 2–3 times their
  longest, at least 5 minutes. Measured from up to the last 50 successful runs of each workflow (GitHub's API: job and step
  times, the wait for a runner not counted, as GitHub does not count it either). The emulator's limit allows for a
  cold Rust cache (a full release build), which none of the measured runs had.

  | Job | Longest run (min) | Job limit (min) | Long steps: longest → limit (min) |
  | --- | --- | --- | --- |
  | test | 0.4 | 10 | npm test → 5 |
  | e2e | 4.8 | 15 | run-all.sh 0.2 → 10 (it downloads firmwares); Playwright install 4.1 → 10 |
  | emulator | 1.6 | 20 | cargo test 1.2 → 15 |
  | codeql-scan | 1.6 | 15 | analyze 0.9 → 10 |
  | codeql | 0.1 | 10 |  |

- **E-028 · 2026-12-02 · Klaus** — **Release PRs don't test the same code twice.** Klaus approved the proposal ("Do all
  except 4"): "the release PR's checks confirm that the exact same code (compared by Git tree, so squash merges count)
  already passed on main, and report green within a minute. They run the full suite only when the code differs", with
  the required check names unchanged and a summary saying "already tested on <sha> (run <link>)" so Cluster, who merges
  releases, can verify it. Cluster's condition: "'Already tested' only when all required checks passed on exactly the
  same code and test setup, otherwise the full suite runs." *Implementation (Claude):*
  `.github/scripts/already-tested.sh` is the step after checkout in `test`, `e2e` and `emulator`. Every run records, as
  a notice annotation on its check run, the Git tree it tests and its setup: the games-service commit, resolved from
  `games-service.ref` at the start of the job and handed to `scripts/games-service.sh`, so the run uses exactly the
  commit it records, plus the workflow variables that change what a run tests (`GATE_SETUP_VARS`). On a release PR (a PR
  into `production`) the step looks at the PR head, main's commits with the release's tree and the heads of the PRs that
  produced them. When every gated check last passed there with the same tree and setup, each job writes "already tested
  on <sha> with games-service <sha> (run <link>)" to its summary and skips its remaining steps; it still reports under
  its own name. Anything else runs the full suite: another tree; another games-service commit (games-service `main`
  moves several times a day, so a release after it moved is tested again); a run that recorded no setup; a check that
  failed or was cancelled last on that code; a check that branch protection requires on `production` and that the gate
  neither covers nor always runs; any API error. On an already-tested release the game-version check still runs, since
  it compares with `production`, not `main`. `codeql` always runs. The same setup means the same tree (code, workflows,
  lockfiles, the pinned Playwright and Node) and the same recorded setup; the runner image, the browser's system
  packages (`playwright install --with-deps`) and Playwright's own Python dependencies count as the runner's. PRs into
  `main` and the weekly run only record. Tests: `.github/scripts/already-tested.test.sh`, run by `test`. **Not active
  yet here:** `e2e` boots firmwares that it downloads from their authors' sites at run time, and no run records which
  packages it got, so the setup is never known to be the same and releases keep running the full suite
  (`GATE_UNPINNED`). The Rust toolchain also comes from the runner image (no `rust-toolchain` file). The gate becomes
  active once `e2e` records its firmware packages (e.g. their hashes) or runs from pinned copies.

## A firmware site that is down for a moment (2 Dec 2026)

- **E-029 · 2026-12-02 · Claude** — **The browser check takes a firmware site's 5xx as the game does: a download that
  failed.** Klaus approved: "fewer failed runs: list every failed check of the last two weeks, sorted into real bugs and
  flaky tests, and fix the flaky ones the way we did today, with a root cause and a test, not more retries." The
  production check of 23 Nov failed after every step had passed: one firmware download from an author's site answered
  503, and the board's console said so. The game handles it (any answer that is not OK is a download that failed:
  the board passes over that firmware and says so, E-015), but the check counted only a site's 404 as expected, so a
  site down for a moment failed a release. It now expects a site's 5xx as it expects its 404 (from the firmwares' sites
  only: such an answer from the table still fails it), and its download that the site refuses on purpose answers 503
  instead of 404, so the check exercises the outage every run; the package that is gone stays a 404 (E-016). Before
  this change the check fails on that 503; after it, it passes.
  *Implementation (Claude):* `scripts/e2e/fm1_synth.py`.

## A filter for the firmware window (3 Dec 2026)

- **E-030 · 2026-12-03 · Klaus** — **The firmware window filters the firmwares by name, typed on its own keyboard.**
  "for the FM-1 synth, for both FM1 and SMK-37: on the firmware selection page we will need a filter for the names of
  the firmware. we can have a filter text field (we need to use the onscreen keyboard) and it should filter the names
  of the firmware right away and also show the number of hits. I think it can be showing in the top bar next to the
  other buttons of the Firmware window. The matching should be excluding spaces and match mid-string. For example
  "ABC" matches "ABC Firmware", "FirmABCware" and "Firm A B C Ware". There should be a "clear filter" button as
  well." And: "also case insensitive."
  - **Where.** In the board's **Firmware…** window, in its top bar left of the FM-1 and SMK-37 tabs: the field
    (*Filter names*) with the number of hits at its right end ("12 of 202": the firmwares that match, of those the
    list has), and **Clear filter**. The window's title no longer carries the count. The phone's list is not filtered
    (the request is the board's window; the phone has a keyboard of its own if it is wanted there later).
  - **Matching.** All whitespace left out of both the filter and the name, then the filter anywhere in the name, upper
    and lower case alike. An empty filter, or one of spaces only, shows every firmware. The list follows every key; no
    match shows "No firmware matches “…”." The firmware that plays stays marked when it is in the list. Clear filter
    empties the field and shows every firmware.
  - **The keyboard.** games-service gives a game's board no keyboard of its own: the board's name pad (`openNamePad`)
    and its text-setting pad belong to the platform's own windows (D-148, D-252) and answer only once *OK* is tapped,
    in a window over the list, so the list could not follow each key. The window has a keyboard of its own instead,
    under the list, which shrinks to make room: digits, A–Z, `-`, space, ⌫ and *Done*. A tap on the field opens it;
    *Done*, choosing a firmware or closing the window closes it. A real keyboard types into the field too. It turns
    with the window when the board faces north. games-service is not changed.
  - **Whose.** The filter is the board's own, not the table's: it is not in the game's state, nothing is sent to the
    rules, and the rules stay as they were. It stays while the board runs, for both devices' lists (switching the tab
    keeps it), until it is cleared; a reload starts without one.
  *Implementation (Claude):* `nameMatches` in `games/fm1-synth/assets/catalog.js`; the field, the keyboard and the list
  in `board.js` and `board.css`. *Check:* `tests/fm1-synth.test.ts` ("matches the filter anywhere in the name…"),
  `tests/ui.test.ts` ("filters the window's list on its own keyboard…"), `scripts/e2e/fm1_synth.py` (`check_filter`,
  for the FM-1 and the SMK-37: typed key by key on the window's keyboard, the list and the count after each key, no
  match, Clear filter).
- **E-031 · 2026-12-03 · Claude** — **The firmware window says when its list is final; the filter check waits for that.**
  Release #62's e2e failed in `check_filter`: "timed out waiting for FM-1: the list filtered by 'A' (100 of 202)". The
  check took the list once its count had not changed for 3 s, but the board drops firmwares whose sites gave no answer
  only after every site has been asked (E-016); the run showed "201 of 202 firmwares can be downloaded", so one card
  left the list after the check had counted 202, and the filtered count could never match. Not a change in the live
  list. The window now marks `.fs-sheet` with `data-checked="1"` once every package of its device has been asked and
  the list drawn again; the check waits for that (up to 2 minutes) instead of guessing from a quiet count. No retry,
  no wider timeout on the list itself.
  *Implementation (Claude):* `games/fm1-synth/board.js` (`renderPicker`), `scripts/e2e/fm1_synth.py` (`check_filter`).

- **E-032 · 2026-12-03 · Claude** — **The browser's system packages from apt are retried, as games-service's (D-363,
  D-375).** GitHub runners' Ubuntu mirrors sometimes time out while Playwright installs the browser's system packages,
  failing the e2e job in its setup before any check runs (it happened on another game repository's release PR). Now the
  e2e job installs the browser (`python -m playwright install chromium`, from Playwright's CDN) and its system libraries
  and fonts (`python -m playwright install-deps chromium`, from apt) in two steps, and only the second is retried: the
  step "Chromium's system dependencies" writes `/etc/apt/apt.conf.d/80-ci-retries` (`Acquire::Retries "5"`, http and
  https `Timeout "30"`, `DPkg::Lock::Timeout "300"`, so apt tries each file again and waits for dpkg's lock, which an
  earlier attempt's apt-get can still hold) and runs the install up to three times (`timeout 270` each, a warning and 15
  or 30 seconds' wait between, 15 minutes in all). Only this setup is retried, never a check. The step keeps the job's
  existing conditions and order; no new cache. No game change, so no new version. *Implementation (Claude):*
  `.github/workflows/checks.yml`.

- **E-033 · 2026-12-03 · Claude** — **The apt retry of the browser's system packages, hardened (E-032).** A review of
  E-032's step "Chromium's system dependencies" found: apt waited up to 300 s for dpkg's lock, longer than a try
  (`timeout 270`), so a try waiting for the lock of the try before it could never succeed; a try ended mid-install left
  dpkg interrupted, which apt refuses until `dpkg --configure -a`; the loop also waited after its last try; it always
  used `sudo`, though a job on a self-hosted runner can run as root; and the `e2e` job's cap was below the step's worst
  case. Now apt waits at most 120 s for the lock (`DPkg::Lock::Timeout "120"`); each try is `timeout -k 10 270` (killed
  10 s after its SIGTERM); before the second and third try the step waits 15, then 30 s and, as root, runs
  `dpkg --configure -a` and `apt-get -f install -y` (within `timeout -k 5 90`, failures ignored), so dpkg finishes what
  an ended try left, and the apt-get that try started as root, which `timeout` cannot end, is bounded by apt's own
  30-second time-outs while the next try waits for its lock; `sudo` is used only when not root
  (`SUDO=$([ "$(id -u)" = 0 ] || echo sudo)`). The worst case is 3 × 280 s + 45 s + 2 × 95 s, about 18 minutes: the
  step's cap goes from 15 to 20 minutes and the `e2e` job's from 15 to 50, enough for the setup, the browser, this step
  and the browser checks with their own caps. Only this setup is retried, never a check. No game change, so no new
  version. *Implementation (Claude):* `.github/workflows/checks.yml`.

## Review of the firmware window's filter (3 Dec 2026)

- **E-034 · 2026-12-03 · Claude** — **Clear filter keeps a real keyboard in the field; the list's final mark belongs
  to the device it shows.** Two findings of a review of E-030 and E-031. (1) A tap or click on *Clear filter* took the
  focus from the field, as a button does; in Chrome the focus then ends on the page (the button turns disabled), so a
  real keyboard typed nowhere until the field was tapped again. *Clear filter* now keeps the focus where it is, as the
  window's own keys do (E-030: "A real keyboard types into the field too"). (2) `.fs-sheet`'s `data-checked` (E-031)
  stayed `"1"` from the last device while the window switched to another whose list was still on its way, so a check
  waiting for it could count the old list. It is now cleared whenever the window turns to a device, and set again once
  that device's packages have all been asked. The catalog itself records that (`settled`, beside `checked`), instead of
  the board writing it into the catalog. Nothing else changes.
  *Implementation (Claude):* `games/fm1-synth/board.js`, `games/fm1-synth/assets/catalog.js`. *Check:*
  `tests/ui.test.ts` ("marks the window's list final per device…"; fails before the change on the stale mark).

## GitHub releases (5 Dec 2026)

- **E-035 · 2026-12-05 · Klaus** — **Every release to production gets a GitHub release, whose notes start with a
  summary of the commits.** Klaus: "yes, add GitHub releases to the game repos too", following the cluster's rule that
  games-service already follows (games-service D-386, after Tasker): the notes list the commits since the previous
  release, each subject in bold with its explanation (the commit message) below it, and a link comparing the two
  versions, at the top; then "Verified at release". Existing history stays as it is; there were no releases here
  before. *Implementation (Claude):* `.github/workflows/release.yml` runs on every push to `production` (a merged
  release PR; by hand too, for a production commit without a release), on GitHub's runner whatever `CI_RUNNER` says,
  since it needs only git, jq and gh. It checks out the whole history (`fetch-depth: 0`) (and, for that section,
  fetches fm1-emu's `master`), tags production's commit `vYYYY.MM.DD.N` (UTC date; N one more than the highest of that
  day's releases and tags; a tag is never reused, and a commit that already has a release tag gets no second one) and
  titles the release with the tag and the game's version (`games/*/manifest.json`). `scripts/release-notes.sh` writes
  the notes with Tasker's `section`: "Changes to the game" (commits touching `games/`), then "Tests, documentation and
  development", oldest first; merge commits are left out, and so are the Co-Authored-By, Claude-Session and
  Signed-off-by lines, in any case (squash merges write "Co-authored-by"). Commits from fm1-emu (upstream merges,
  E-001) get a section of their own, by subject only and at most 40 of them, since one merge brought 150. Then the
  comparison with the previous release; the first release compares with production's commit before its push
  (`github.event.before`, else the merge's first parent), so it lists only its own commits. "Verified at release"
  holds what the workflow itself can see: whether production's files are exactly those of the merged release PR's
  head, and whether that head is still `main`; each game's version and whether it changed; the check runs of the
  release PR's head (name and conclusion, or "none found"); when, and by which run. The script runs locally with stub
  values (its header says how). Tested by rendering the notes of the last production merge (release PR #67) against
  the one before it. No release or tag is made by hand. No game change, so no new version.

## A pinned games-service (9 Dec 2026)

- **E-036 · 2026-12-09 · Klaus** — **games-service is pinned to one of its production releases, and a daily workflow
  proposes the next one.** Klaus approved the CI proposal to cut release time ("do 2-4"). Release PRs reran the full
  suite partly because the gate's setup (E-028) holds the games-service commit, and `games-service.ref` named
  games-service's `main`, which moves several times a day: the commit a release PR resolved was rarely the one its
  feature PR had tested, and even two jobs of one run could resolve different commits. *Implementation (Claude):* the
  first line of `games-service.ref` is a full commit of a games-service production release, now v2026.12.08.1
  (`35179005e98380c3a0ac87e7b59238c787a1d82f`); from "#" on, a line is a comment (it names the tag).
  `scripts/games-service.sh` (local runs and CI) and `.github/scripts/already-tested.sh` read it the same way;
  `GAMES_SERVICE_REF=<ref>` still overrides it for one run, and the weekly run still tests against games-service `main`.
  Every run now records that commit as its setup, so a release PR whose tree and pin passed on its feature PR has the
  same setup. Cluster's condition is unchanged: "already tested" only when all required checks passed on exactly the
  same code and test setup; anything else runs the full suite. `.github/workflows/games-service-pin.yml` runs daily
  (04:37 UTC) and by hand: `.github/scripts/games-service-pin.sh` takes games-service's highest GitHub release
  `vYYYY.MM.DD.N` (games-service makes one for every push to its production branch; other releases, such as its
  local-table download, are passed over), checks that production contains it, and when it is ahead of the pin pushes the
  branch `ci/games-service-<tag>` and opens the pull request "ci: games-service <tag>" into `main` with the repository's
  `GITHUB_TOKEN` (contents, pull-requests and actions: write). It never merges, and does nothing when the pin is that
  commit already or newer, or when a pull request from that branch exists, open or closed. A pull request opened with
  that token starts no workflow, so the script starts `checks.yml` on the branch (workflow_dispatch); those checks
  report on the pull request's head under their usual names, and closing and reopening the pull request runs them as a
  pull request. Its setup is new, so it runs the full suite against the new games-service before a release carries it.
  Tests: `.github/scripts/games-service-pin.test.sh` (a stub API and a local origin: a newer release, pinned already, a
  pull request that exists, a newer pin, a release that is not on production, no versioned release, an API error, the
  old branch pin) and a case in `.github/scripts/already-tested.test.sh` for a pinned commit with a comment; `test` runs
  both. **Release PRs still run the full suite here (E-028):** `e2e` still downloads firmwares from their authors' sites
  at run time and records none of them, so `GATE_UNPINNED` stays; the pin removes only the games-service reason.
  Releases take about 1.5 minutes (8 Dec, run 47959782809), so little is lost. No game change, so no new version.

- **E-037 · 2026-12-28 · Klaus** — **The game brings its own poster for the table's new lobby** (games-service D-509): a wide picture for the lobby facing north or south, a square one for east or west, a small one for its card, and a line, in the manifest's `poster`. Klaus: "we want the games to provide their own artwork as part of the manifest". Made with Higgsfield from a description of the game's own world; in `assets/lobby/`. A table without the new lobby ignores them.
- **E-038 · 2026-12-30 · Klaus** — **The FM-1's panel is drawn right again: a frame that changes nothing leaves the picture.** Klaus: "it shows a garbled screen at launch on both the MacBook as well as the Game table". Since 0.6.1 the emulator draws the panel only when something on it changed, and otherwise returns no picture (`panel_draw` gives null). It came with the merge of 21 December (game version 2026.12.21.1). The web page was changed for it, our `assets/synth.js` wasn't, and painted the emulator's memory from address 0 instead. It showed on the FM-1, whose panel stands still after the start, and hardly on the SMK-37, where more moves. As on the web page, a picture the browser lost is asked for again (`panel_redraw`). No roll-back: the emulator itself is right.
  *Check:* `tests/panel.test.ts` draws with the emulator's real panel code; the browser check wants every pixel of the panel solid, as the memory's colours passed the old one. **After a merge of upstream, compare the changes of `web/main.js` with `assets/synth.js`.**
- **E-039 · 2027-01-01 · Claude** — **Fixes from a code review of the whole repository.** Each has a test that fails without it.
  - **What a firmware saved after Restart was lost.** The board read the kept flash before the stopping machine had saved it, so the restarted one began from the older sounds and every later save was refused as out of date. It reads it after that now.
  - The board's two workflows of its own, the release's (E-035) and the games-service pin's (E-036), were taken away with upstream's by the merge of 21 December; no release had notes since and the pin stood still. They are back, CLAUDE.md names them, and `tests/workflows.test.ts` holds them. The pin's script also opens the pull request for a branch that an earlier run left without one.
  - When a firmware can't be had, the one before it goes quiet: it had played on behind a still picture. A session that ends while a firmware loads doesn't start it any more.
  - A tap on the chosen firmware after it failed tries again on the phone, too, as the status says (E-015 had it on the board only), and "Loading…" shows while it does.
  - A new machine gets the FM-1's MASTER knob as the panel shows it; the sound and the emulator are loaded again after a failure; a status or a first firmware the table did not take is sent again; a firmware chosen while the first one's sites are asked no longer gets their error; the firmware window closes when the session ends.
- **E-040 · 2027-01-01 · Klaus** — **Simplified after the review.** Klaus: "Do a full repository /code-review and /simplify on the games-service and all games repositories". The game plays as before. The devices, a firmware id's form and the cleaning of the stars' lists were written three times (rules, board, shared list); they live once in `assets/lists.js`, which the rules read, too. The browser check's helpers that no check here used are gone. The phone's own list for a table without game data stays as decided (E-020).
