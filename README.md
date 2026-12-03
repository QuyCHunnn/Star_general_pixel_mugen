# Star General Arena

Playable local browser fighter with 24 selectable characters/units: 21 Star General entries and three expanded-line units. Select player and opponent independently, including mirror matches. The complete roster, reference models, stats and abilities are listed in [GAMEPLAY.md](references/roster24/GAMEPLAY.md).

## Screenshots

Actual browser captures from the playable game:

![Desktop character selection screen](screenshots/character-select-desktop.png)

![Ma Chao and Zhao Yun in combat](screenshots/gameplay-ma-chao-ultimate.png)

<details>
<summary>Mobile character selection</summary>
<img src="screenshots/character-select-mobile.png" width="320" alt="Character selection screen on a mobile viewport">
</details>

## Run

Requires Python 3; no package installation, build step, API key, database or external service.

```bash
cd ~/motor-nuclear-fighter
python3 -m http.server 8785 --bind 0.0.0.0
```

Open http://localhost:8785 in Chrome, Chromium, Edge or Firefox. Keep the command running while playing. Ctrl+C stops it. This serves the game locally; it does not publish the game to the internet.

Choose **Bạn / Player 1** or **Đối thủ / Player 2 / CPU**, then click a character portrait. Search by name (with or without Vietnamese accents), ID or model number; use the Star General / expanded filters to browse the roster. Choose Thiên môn, Trúc lâm or Xích luyện before starting. Both large previews, names, HP, movement speed and abilities update immediately. Start **Đấu với máy**, **Luyện tập** or **Hai người**. The game loads only the two selected new atlases when entering a match. A failed fighter-image request returns to selection with a retryable message and does not block the whole game. Training has unlimited energy and a passive opponent. In normal matches, win two rounds; each round lasts 99 seconds. Timeouts compare remaining health percentages because maximum HP differs by fighter; equal percentages draw.

## Controls

| Action | Player 1 | Player 2 |
| --- | --- | --- |
| Move | A / D | Left / Right |
| Jump | W | Up |
| Block, on ground | Hold S | Hold Down |
| Light attack | J | 1 |
| Heavy attack | K | 2 |
| Skill | L | 3 |
| Dash | I | 4 |
| Ultimate | U | 5 |
| Pause | Esc | Esc |
| Restart match | R | R |

Player 2 accepts both the top digit row and numpad. Touch controls are available on touch devices. Fullscreen is available where supported. Leaving the window pauses gameplay automatically; resume from the pause screen. Sound starts muted and can be enabled from the header.

**Combo:** J → J → K / 1 → 1 → 2. Connect attacks at melee distance and press the next attack during recovery or soon after it ends. The third attack becomes a heavier launching finisher. Each attack has startup, recovery, range and height checks. Jumping can avoid horizontal projectiles. Blocking causes chip damage. Dash briefly evades attacks, then has a cooldown.

Lu Bu's first J is a horizontal sweep, the next J is a rising diagonal slash, and K is an overhead chop. These use three separate six-frame slash sequences. Mounted attacks use complete rider-and-horse frames, including the bow release; there is no upper/lower body clipping or splicing. Mounted projectiles start at rider weapon height and aim toward the opponent.

## Abilities

- **Lu Bu — Xuyên Vân Tiễn:** bow projectile; three-second cooldown.
- **Lu Bu — Chiến Thần Giáng Thế:** requires 100 energy. Summons Red Hare, grants eight seconds of God Mode: immune to damage, 1.65× damage and faster movement. Bow skill becomes a three-arrow volley with a shorter cooldown. Cannot restart while active.
- **Zhao Yun — Long Nha:** dragon-energy projectile; three-second cooldown.
- **Zhao Yun — Bạch Long Phá Trận:** requires 100 energy. Summons White Dragon Horse and executes five tracking charge pulses over 3.5 seconds, with dragon projectiles. Attacks can be blocked; Lu Bu's God Mode remains immune.
- **Dian Wei — Lang Trảo:** short advancing claw strike, blocked like other melee attacks; four-second cooldown. Has 1200 HP, heavier damage and slower movement than the other fighters.
- **Dian Wei — Ác Lai Cuồng Nộ:** eight seconds of rage: 40% more damage, 50% less incoming damage, shorter attack startup/recovery. Does not grant immunity or summon a horse.
- **Ma Chao — Phá Trận Lao:** throws a javelin; three-second cooldown. Has 950 HP, faster movement and longer melee reach.
- **Ma Chao — Lục Thương Phá Trận:** six automatic javelin launches over 3.2 seconds, with 65 base damage per javelin before character damage scaling. Can still move, attack and block. Does not summon a horse.
- Energy starts at 30 in a match, builds on hits and blocks, and resets to 30 each round. In training it refills automatically, so ultimate can be tried immediately.

Ability names and balance are game-design choices for this prototype, not claims about official character lore.

## Files and validation

- `combat.js`: independent combat simulation and AI.
- `app.js`: Canvas rendering, effects, keyboard/touch input, sound and UI.
- `animation.js`: six-frame clip playback, reversed movement and impact timing.
- `roster.js`, `extended-roster.js`: 24 playable character definitions, asset paths and individual combat kits.
- `sprite-layout.js`, `extended-layout.js`: per-frame source rectangles and measured boot/wheel baselines.
- `stages.js`: three local arena backgrounds and their palettes.
- `selection.js`: 24-character selection, independent player/opponent slots, search, series filters, local promotional art and arena selection.
- `assets/animation/`: drawn run/action/slash/cape atlases, complete mounted combat frames, and generation prompts; previous revisions are preserved.
- `assets/`: local generated character atlases, mounted fighters and arena.
- `mockups/`: concept images and browser screenshots.
- `references/character-direction.md`: source references and agreed visual direction.

Run combat tests with Node 22+:

```bash
npm test
```

The browser exposes a read-only snapshot through `window.arenaState()` for QA, including selected fighters, animation frames, ultimate launch count and projectile origins. It does not expose a state mutation or an energy cheat. The bow origin uses a calibrated point in the release frame and the same sprite size/anchor as rendering; its shaft tail starts at that point even when mirrored or aimed down. Triple arrows use delayed releases from one bow point.

## Current scope

This is a local fan prototype. Character artwork is AI-interpreted from product references and is not an exact official reproduction. Every fighter has six-frame run/attack/skill sequences. The 20 added fighters each have a dedicated 36-frame atlas: six rows for run, light, heavy, skill, support and ultimate. Quan Vũ has six complete horse-and-rider frames for his ultimate; White Tiger has six complete motorcycle-and-rider frames. Existing Lu Bu/Zhao Yun keep their earlier mounted atlases and mounted attacks. Lu Bu has an additional rising-slash clip for his second light attack. Run/gallop loops play at 12 frames per second; attack playback is synchronized to startup, impact and recovery in the combat simulation. Lu Bu, Zhao Yun, Dian Wei and Ma Chao reverse the run cycle for backward movement. Pause and hit stop also freeze animation clocks.

Guard and hurt use single poses. Lu Bu/Zhao Yun jump reuses run poses; Dian Wei/Ma Chao have dedicated jump/support poses, 30-frame main atlases and separate ultimate frames. Combo finishers share each fighter's heavy-attack animation. Zhao Yun's blue cape is present in moving/action, static and mounted art. Generated frames can have small design/alignment variations; this is not commercial-game level animation. Online multiplayer and controller support are not included.

## Character references

All 24 roster entries are selectable for either player and AI. The source URL/image manifest for the 20 new entries is `references/roster24/sources.json`; generation directions are in `assets/animation/PROMPTS-v10.md`. Original moves and balance are documented in `references/roster24/GAMEPLAY.md`. Source-linked briefs and product-reference images for Dian Wei and Ma Chao remain in `references/next-characters/` as provenance. New artwork/prompt records are in `assets/animation/PROMPTS-v4.md`. The implementation is a fan-game interpretation, not official game assets or canonical move lists.

Character designs and Motor Nuclear branding belong to their respective owners. Product references are linked in `references/character-direction.md`; no official game assets or endorsement are implied.

Màn chọn phong cách arcade dùng nền xanh tím, hai chân dung hai bên, ảnh đấu trường và lưới đủ 24 ảnh nhân vật ở giữa và cho phép chọn Thiên môn, Trúc lâm hoặc Xích luyện trước khi vào trận. Nhấn tab Bạn/Đối thủ rồi chọn thẻ nhân vật; chọn ảnh đấu trường bên dưới, sau đó chọn chế độ chơi. Ảnh nằm trong dự án, không cần tải từ cửa hàng lúc chơi. Hai nền mới là tranh AI tạo riêng cho bản game; ảnh nhân vật chưa phải bộ box art chính thức đầy đủ.

The agreed roster does not count recolors as separate fighters. Cao Ren currently follows the red/copper XH02CE reference; Wei Yuan uses the XH06 trainee configuration. XH07/XH08/XH13 variants are not separate playable skins in this revision. Three expanded entries are Huan Ci, JiHu-II and White Tiger.

## Arcade selection and Zhao Yun redraw

The character screen uses a compact arcade lobby with portraits flanking the arena preview and 24-character grid. Choose the 1P/2P slot, then click a portrait or use arrow keys/Home/End while a portrait is focused. All 24 portraits fit the grid without an internal scroll pane. Filters/search are inside “Tìm chiến tướng / Lọc dòng”. The center arena preview follows the arena buttons; the earlier globe has been removed. The short-viewport layout keeps stage and start controls on one bottom row.

Zhao Yun now uses eight separate 3×2 RGBA sheets with 512×512 source frames (twice the prior linear resolution), including full mounted gallop/melee/cast poses. Layouts are in `zhao-layout.js`; `scripts/calibrate_zhao.py` measures source alpha without editing PNG pixels. Original artwork files are preserved. The arcade styles live in `arcade.css`.

### Combat update v13

Open `http://localhost:8785/?v=ultimate14final`. Refresh an already open tab with Ctrl+F5.

All 24 fighters now chain **J → J → J → J** into four named moves with different drawn attacks. Rapid taps queue at most the rest of the four-hit chain. The fourth move launches and pushes the opponent; a clean hit interrupts the opponent's queued attacks. Stopping for a second resets the chain. **J J K** remains an early heavy finisher; **J J L** queues a skill if it is ready. P2 uses **1 1 1 1**, **1 1 2**, **1 1 3**. Holding a key does not generate extra attacks.

The selection screen compares both picks with six actual stats: HP, damage multiplier, movement speed, first-light melee range, normal skill cooldown, and ultimate duration. Axes are normalized against the 24-character roster; shorter cooldown extends its axis. Duration is uptime, not ultimate power. The selected 1P/2P dossier lists four attacks, skill damage/effects/cooldown, and ultimate effects/duration. Skill numbers are unguarded base damage before temporary buffs or armor.

28 transparent combo atlases live in `assets/animation/combos/`. Sixteen-pose sheets use an explicit six-pose selection per move; mounted sheets contain complete rider and horse/vehicle. Their crop bounds, boot/wheel baselines and display sizes are in `combo-layout.js`. Rebuild metadata after replacing artwork with `python3 scripts/calibrate_combo_atlases.py` (Pillow required; reads pixels without modifying images). New sheets load only for the selected fighters; failed downloads keep selection usable and can be retried.

### Ultimate update v14

Press **U** with 100 energy (P2: **5**). Training refills energy automatically. The 0.65-second intro pauses combat, projectiles and round time; the active duration starts after it. Escape pauses the intro too. Open **Cách thi triển** in the selected fighter's dossier for the full choreography.

Lu Bu keeps eight seconds of player-controlled God Mode, immunity, boosted damage and triple arrows. New six-pose HD sheets animate Xích Thố rearing on summon, galloping, and the mounted bow draw/release. His normal four-J combo remains available after the summon.

The other 23 fighters commit to automatic windup/contact/recovery sequences. Each impact follows the drawn contact pose; repeated casts finish with a stronger knockback/launch. Multi-hit finishers deal ×1.6 base damage; the single charged cannon shot keeps its configured damage. Rushes move through space, Wukong changes sides, lightning warns and locks a position, and cannon fire locks its aim during charge. Guard reduces hits to chip; jumping or leaving the warned area can evade attacks. A clean hit interrupts unmounted sequences without refunding energy. Living mounted fighters still take damage and react, but keep their mount, remaining ultimate time and pending sequence; finishers do not knock them off. Already released projectiles remain active.

Ma Chao mounts a white/green mechanical horse for **three passes through the opponent and back**, firing **two rear-rack spears per pass**. All six spears are drawn separately and disappear from the rack as they launch. The HUD shows passes and remaining spears. He dismounts after the last pass. At arena edges the route stays inside the playable bounds.

Dian Wei, Cao Ren, Niu Mo Wang, Xiang Yu and Tie Fu Tu now attack as part of their ultimates; their buffs remain for the remaining duration after a completed attack sequence. Their ongoing sequence can still be interrupted.

New artwork: five 1536×1024 transparent atlases in `assets/animation/ultimates/`. Rebuild their crop/baseline metadata with `python3 scripts/calibrate_ultimate_atlases.py`; the script reads alpha only. Combat choreography/specs live in `ultimate-data.js`; Canvas telegraphs, cut-in and impacts live in `ultimate-fx.js`. No additional runtime dependencies.


### Model quality and mounted reactions v15

Lu Bu has a redesigned athletic Xích Thố with a proportionate seated rider, red fur-collared cape and separate HD summon, gallop, bow and four melee clips. Yue Fei's helmet, cyan eyes, white/red crest and feather wings were redrawn against the product reference across support, run, four attacks, skill and ultimate. These 15 new RGBA atlases use six 512px source cells each. Source frames for other fighters retain their previous artwork; Canvas now follows screen pixel density (capped at 2×), uses high-quality resampling and modest sprite contrast instead of stretching a low-resolution whole frame on high-DPI displays.

Mounted ultimates now survive incoming hits while the rider is alive: HP decreases, hit reaction pauses casting briefly, and the remaining sequence resumes without discarding the mount or spear inventory. Ultimate time still counts down normally. Grounded riders cannot be launched by normal or ultimate finishers. KO, timeout and round reset end the mounted state. Lu Bu keeps his original God Mode immunity.

The HD registry and measured crops are in `hd-roster.js` and `hd-layout.js`; rebuild metadata using `python3 scripts/calibrate_hd_v15.py` after replacing artwork. PNG pixels are not modified by calibration.

<img src="screenshots/lubu-mounted-hd.png" width="640" alt="Redesigned Lu Bu seated on an athletic mechanical horse">
<img src="screenshots/yuefei-hd.png" width="640" alt="Yue Fei with corrected white and red helmet and sharper armor">

### Single-player journeys v16

Choose a fighter, then **CHƠI ĐƠN**. All 24 fighters and all three arenas remain immediately available.

- **Campaign:** a short original fan scenario for each fighter, three best-of-three matches with different rivals. Each match has two optional goals alongside the win (up to three stars). Goals add score without blocking progression. Checkpoints resume the next uncleared match for that fighter/difficulty; starting a new campaign resets only the active run, preserving personal bests.
- **Arcade:** five opponents, including a final boss, full health at each new match. Score rewards wins, combos, remaining health and time.
- **Survival:** one round per opponent, carry health and meter forward, heal 15% of maximum health after a win. AI difficulty increases every three opponents, capped at Hard; every fifth opponent is a boss. A timeout draw ends the run. Restarting during a wave starts a fresh run.
- **Combo challenges:** four immediate exercises (JJJJ, JJK, JJL and three successful guards). Completing any campaign opens three additional exercises: JJJK, a clean four-hit chain against AI, and ultimate damage against AI. Challenges count actual combat hits/guards rather than key presses. Practice restores health on defeat and supplies energy.

Easy/Normal/Hard change AI reactions and decisions, without hidden health/damage bonuses. Records are per fighter and selected difficulty. Campaign checkpoints, stars, scores and completed exercises use localStorage key `star-general.solo.v1`; they belong to the current browser/site, with no account sync or online leaderboard. Arcade and Survival runs do not resume after reloading. If storage is blocked or corrupt, the UI warns and keeps progress only for the current session; existing corrupt data is preserved.

`solo-content.js` defines scenarios, goals and AI profiles; `solo.js` tracks encounters and real combat events; `solo-progress.js` validates and persists records. `npm test` runs combat and solo suites. The existing Vercel build automatically includes these modules and `solo.css`.

<img src="screenshots/solo-menu.png" width="720" alt="Single-player mode selection with campaign route, difficulty and personal records">

### Original portraits and sprite repairs v17

All 24 selection cards, large fighter portraits, solo-mode headers, match HUD avatars and ultimate cut-ins now use bespoke illustrated portraits in `assets/portraits/v17/`. Existing local images supplied identity references; no new internet photographs were downloaded. The deployed build contains the new illustrations instead of package/product photographs. WebP quality 90 keeps the complete portrait set around 9 MiB without resizing; raw generation PNGs remain local and ignored by Git.

Guan Yu's on-foot model has seven new 1536×1024 RGBA atlases (42 poses, 512px source cells): support, running, four different melee attacks and crescent skill. The helmet, face and neck are visibly separated from the shoulders. Mounted ultimate art retains its previous frames. Na Zha's base atlas and Yue Fei's heavy/ultimate atlases have corrected transparent backgrounds. Their source crop and boot baselines were recalibrated with `python3 scripts/calibrate_quality_v17.py`, which only reads image alpha and writes layout metadata.

The roster review covered 24 fighters × eight representative states (idle, run, four combo attacks, skill, ultimate), plus runtime PNG transparency and existing frame/grounding regressions. This is not a claim that every existing sprite was redrawn in HD or matches official CAD geometry.

<img src="screenshots/portraits-v17.png" width="720" alt="All 24 fighters with original illustrated selection portraits">
<img src="screenshots/guanyu-v17.png" width="720" alt="Guan Yu's repaired helmet and sharper on-foot model in battle">
