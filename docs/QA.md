# Playable prototype validation — 2026-12-02

## Nemesis combat-facing support stance — 2026-12-04

- Replaced the ambiguous front-view idle stance: Nemesis now looks toward the enemy with both swords held forward. Six support poses follow the same right-facing direction as the run and attack sheets. Runtime continues to mirror by fighter facing; combat direction and projectile logic unchanged.
- New versioned PNG and alpha-derived boot baselines avoid stale cached artwork. Updated the crossover calibration script to reproduce the active source and bumped the module graph to `facing23`.
- Chromium screenshots visually inspected for both Nemesis positions: `docs/images/nemesis-facing-left-fixed.png` (2P looks left at Fenrir) and `nemesis-facing-right-fixed.png` (1P looks right at Fenrir). README combat screenshot updated to the corrected stance.
- Raster report passed1536×1024 with actual transparency. Existing92 tests passed and static build succeeded. Retained all four attacks, skill and nine-stage offensive ultimate behavior.

## Visual effects, skills and six combat backgrounds — 2026-12-04

- Applied the user-supplied gamedev skill collection via four project-local skills: router, game-feel, create-game-assets and performance-optimization. Source revision/license and the Canvas integration map are in `docs/VISUAL-POLISH.md`; Apache LICENSE/NOTICE accompany `.agents/skills`. No engine change or story additions.
- Added character-free Thiên cảng, Tuyết quan and Lôi khư backgrounds, bringing selection to six stages. Actual dimensions1672×941, RGB; skill raster report passed all three. Reviewed source backgrounds and playable arena screenshots. Arcade/Survival rotate the expanded registry; existing campaign scenes retain their authored route. The user's wallpaper clarification means combat backgrounds, not character posters.
- Shared presentation now draws filled layered slash ribbons, thrust streaks, spin arcs, hit shards and separate guard sparks for all26 fighters. Ultimate themes have local charge lighting, blade/feather/ice shapes, stone fragments, thunder branches, beam cores and cavalry arcs. Diagonal portrait intros and delayed HP damage echoes improve state readability. Original damage, combo and mounting rules retained.
- Trauma-based additive camera shake replaces random buzzing. Added High/Low effects, 0–100% shake, reduced motion and reduced flashes in a native keyboard-accessible dialog with validated local persistence. Dialog opening pauses/clears input; closing restores the prior pause state. Window blur while open retains pause rather than resuming unseen combat. Low mode bounds particles/marks and display scale; reduced flashing disables the full-screen ultimate pulse and hit brightness.
- Browser keyboard runs on all three new stages: Fenrir vs Nemesis both visible at the existing floor baseline. Ma Chao on Tuyết quan completed step3, consumed all six spears and left Nemesis707HP. Wen Zhong on Lôi khư completed step5, left708HP. Huan Ci on Thiên cảng completed step1, left770HP. Lu Bu on Lôi khư retained manual mounted God Mode and expired without automatic attacks. No page errors in these runs.
- Standalone build browser at390×844: six stage buttons, scrollWidth390, actual ArenaSans available, no missing responses/page errors. Low + reduced movement/flashes completed Fenrir ultimate step3, left Nemesis813HP, all transient marks returned to zero. Mobile is emulated, not physical hardware acceptance.
- `npm test`: **92 passed** (66 combat +13 solo +8 crossover +5 presentation). New checks render all26 actual ultimate sequences at both quality tiers against a finite-coordinate/state-balanced context, validate storage, overlapping shake decay, six stage rotation and real background dimensions. Static build: **173 runtime files, ~281.5MiB**; installed skills/references/tests stay outside runtime output.
- Same-scene browser RAF means improved43.11→32.85ms (~24%), while p95 remained≈50ms. Detailed samples and limits in `docs/VISUAL-POLISH.md`. This does not establish60FPS or a hardware GPU profile; prolonged mobile thermal/balance acceptance remains untested.
- Evidence: `polish-selection.png`, `polish-stage-{orbital,frost,storm}.png`, `polish-hit.png`, `polish-ultimate-{lubu,huanci}.png`, `polish-settings.png`, `polish-mobile.png` under `docs/images/`. GitHub push handoff; user handles Vercel deployment.

## Fenrir and Nemesis crossover — 2026-12-04

- Added two playable fighters, total 26; manufacturer filters, original WebP portraits, radars and complete move guides. Sixteen independent 1536×1024 RGBA sheets contain 96 drawn support/run/attack/skill/ultimate poses. Alpha crops and boot baselines measured with `scripts/calibrate_crossover.py`; source pixels remain untouched. Reviewed the complete sheet gallery, desktop lobby/battle and 390px layout.
- Fenrir: four distinct J attacks (horizontal sword, rising reverse sword, segmented-tail sweep, overhead cleave), simultaneous three-pellet shotgun with limited lifetime, three-impact ultimate with real approach and different weapon clips.
- Nemesis: four distinct J attacks, frontal claw-shield hit that pulls only clean living non-mounted targets, eight actual blade projectiles followed by a melee rush execution. Guarding, misses and Lu Bu immunity prevent pulling; mounted targets retain their position/state. New offensive ultimates allow guard and interruption.
- Browser keyboard evidence: Fenrir JJJJ produced combo4 and Nemesis HP1100→830; shotgun then HP830→768; ultimate completed step3 and HP768→481. Nemesis skill pulled Fenrir to125px separation and HP1080→1006; ultimate completed step9, combo9 and HP1006→662. Running used `nemesisRun`; casts used their own high-resolution sprites. P2 controls remain limited to two-player mode, as before.
- New fighters enter Arcade, Survival, training, challenges and selected matchups. Their campaign tab is disabled and solo opens Arcade instead; no new story or campaign authored. Existing 24 campaigns retained.
- `npm test`: 87 passed (66 combat, 13 solo, 8 crossover), including all676 player/opponent combinations, both player slots, six-phase attack playback, guard/interruption, shotgun lifetime/spread, clean-hit pull rules, eight blades plus actual melee finish, and unsupported-campaign rejection.
- Standalone Vercel build: 167 runtime files, approximately274.4MiB. Source and standalone Chromium runs loaded both fighters without missing requests or page errors. 390px document width390, real `ArenaSans` font available. Product photos, generation intermediates and tests excluded from runtime output. GitHub handoff only; no Vercel deployment performed.
- Evidence: `docs/images/crossover-selection.png`, `crossover-battle.png`, `crossover-mobile.png`, `fenrir-ultimate.png`, `nemesis-ultimate.png`. Mobile check uses browser emulation, not a physical device. Competitive balance and extended play remain user acceptance work.

## Four-fighter selection and bow-origin revision

- Reproduced the standing bow-origin problem: the hardcoded projectile height (164 above floor) was below the bow hand in the release frame. Inspected that frame at enlarged scale and calibrated the bow grip to normalized cell coordinate (0.75, 0.36).
- Shared sprite size/anchor metrics between rendering and muzzle computation. Normal Lu Bu bow origin is now 249.4 above the feet and 120.4 forward from the actor anchor. Direction, jumping and mounted mode are applied consistently. The rotated arrow shaft tail begins at the muzzle, not its center. Triple arrows use staggered releases from the same point instead of appearing behind the bow.
- Exact-frame screenshots: `v4-bow-origin-fixed.png` (right-facing) and `v4-bow-left-fixed.png` (left-facing). Left-facing browser readback: actor x930, bow origin x809.6/y356.6, release frame4. Full screenshot and shaft alignment were visually inspected.
- New independent player/opponent selection screen: four illustrated cards, large previews, real HP/speed values, move descriptions and three playable modes. Explicit opponent and mirror selection are supported. Help now describes all four fighters.
- Dian Wei and Ma Chao are playable with separate character art, 30-frame action/support atlases and six-frame ultimate art per character. No placeholder recolor or reuse of another fighter's sprites.
- Dian Wei browser: J/J/K produced combo3 and reduced Ma Chao from950 to688. At the correct melee range, claw rush advanced and hit for136, reducing Ma Chao from950 to814. Rage uses its own atlas, not mounted art. AI Dian Wei moved and hit player Ma Chao from950 to893.
- Ma Chao browser: normal javelin reduced Dian Wei from1200 to1117. Ultimate then produced six hit combo for366 total, leaving751HP, and expired. No horse rendering was used.
- `npm test`: **30 passed**, including all16 player/opponent pairs across round resets, unknown selection rejection, different maximum HP timeout fairness, six-phase new animations, claw hit/movement, rage damage/armor/speedup, six javelin launches, and arrow-tail alignment in both directions at ground/air/mounted positions.
- Syntax checks passed for app, selection, animation, combat and roster modules. Chromium console: zero errors.
- Selection screenshots at1440,768,390 pixels inspected; four cards within stage bounds and no horizontal document overflow. Existing standalone taste-inspector limitation below still applies; no automatic visual score is claimed.
- Separate mobile/touch browser context at390×844: tapped Ma Chao for P1 and Dian Wei for opponent, entered training, tapped ULT and read back Ma Chao ultimate3.2s with six launches remaining. This is emulated touch QA, not a physical-phone acceptance claim.
- Remaining limits: AI-generated art has small frame-to-frame design/alignment differences, new guard/hurt are individual poses, no controller or online multiplayer. Balance is prototype tuning.

Current source/prompt record: `assets/animation/PROMPTS-v4.md`. `v4-character-select-desktop.png`, `v4-select-{1440,768,390}.png`, `v4-dianwei-ultimate.png`, and `v4-machao-ultimate.png` show the delivered revision. Older sections below are historical checkpoints.

## Mounted rendering fix and character revision

- Root cause of the user's horizontal cut: `drawFighter` cropped the old mounted sprite to a lower band, while `sprite` independently clipped a standing action pose to an upper band. Their boundaries did not meet, so the torso and horse were visibly disconnected.
- Removed both composition paths. `animationFor` now chooses a complete mounted frame for every ultimate state; `sprite` draws that whole cell once with no torso/horse clipping. Separate 6×2 action atlases keep mounted attack artwork sharper than the first 6×6 proof sheet.
- Lu Bu J/J/K: sweep → rising slash → overhead chop, three distinct six-frame melee rows. Slash effects follow the selected swing direction and impact timing.
- Zhao Yun now has a blue white-lined cape in walking, attacks, skills, guard/hurt and mounted art. Old assets are retained but not used for these states.
- Mounted arrows now start at rider bow height and aim down toward a standing opponent instead of appearing at horse-belly height.
- `npm test`: **22 passed**, including distinct slash sequence selection, all mounted attack/skill/guard/hurt paths remaining complete, planned-character selection rejection, and mounted arrow origin/aim/hit regression.
- Actual browser inputs confirmed sweep/rising/overhead rows 0/1/2. Captured the exact mounted light/heavy impact frame and bow-release frame while paused through the normal Escape input. Images: `v3-mounted-slash-fixed.png`, `v3-mounted-heavy-fixed.png`, `v3-mounted-bow-fixed.png`, `v3-zhao-cape.png`. Full rider/horse silhouettes were visually inspected; no horizontal split remains. Browser console had zero errors.
- Prepared Điển Vi / Dian Wei and Mã Siêu / Ma Chao: local product-reference images, source-linked draft briefs and upcoming metadata. Neither is claimed playable.
- Final browser capture: `mockups/mounted-fix-v3.webm` shows Lu Bu's three slash types, mounted melee and bow, with Zhao Yun's cape visible. Character-menu panels fit inside the arena at 1440, 768 and 390 px, with no horizontal document overflow after adding the upcoming roster line.

Active revised assets and built-in image-generation prompts: `assets/animation/PROMPTS-v3.md`.

## Animation revision

- Replaced static run/attack rendering with 60 newly drawn frames across three transparent atlases in `assets/animation/`.
- Each fighter: six-frame run, six-frame light attack, six-frame heavy attack, six-frame skill. Each mount: six-frame gallop.
- Added `animation.js`; action frames are tied to combat elapsed time. Melee impact uses frame 3, Lu Bu bow release uses frame 4. Swing VFX now start at the hit frame, rather than at button press.
- `npm test`: all 18 tests passed, including animation loops/reversal, six attack phases, impact synchronization, paused/hit-stop clocks and mounted row selection.
- `node --check app.js` and `node --check animation.js`: passed.
- Actual Chromium playback sampled on requestAnimationFrame: Lu Bu run, heavy attack, skill and gallop each visited all frames 0–5. Screenshots: `animation-run-v2.png`, `animation-gallop-v2.png`.
- Zhao Yun browser playback also visited frames 0–5 for run, heavy attack, skill and gallop. Light attack sampling observed frames 1–5 (the immediate initial guard frame elapsed before sampling began); the unit test covers all six phases. Pause preserved the animation frame. Browser console: zero errors.
- Recorded actual canvas gameplay in `mockups/animation-preview-v2.webm`: forward/backward run, light/heavy attack, bow and mounted ultimate. This is a browser capture, not a generated animation video.
- Earlier evidence below describes the initial playable revision; the single-pose movement limitation has been superseded for run, attacks, skills and gallop. Guard/hurt remain single poses and jump reuses selected run frames. Generated frame alignment and fine armor details are not perfectly invariant.

## Executed

- `npm test`: 13 combat tests passed. Countdown/pause, range, damage/energy, J J K finisher, buffered combo, block, skill cooldown/projectiles, jumping, dash/arena edges, God Mode expiration, five Zhao Yun ultimate pulses, best-of-three, timeout/draw, training reset and AI are covered.
- `node --check app.js`: passed.
- Chromium via connected Playwright: five local image assets loaded, ready menu rendered, no console errors observed.
- Actual keyboard inputs in training: approached opponent, J J K produced three hits and reduced HP to 779; bow hit then reduced HP to 701. Ultimate activated and pause froze remaining ultimate duration.
- Actual keyboard inputs with Zhao Yun selected: ultimate summoned mounted sprite and damaged opponent; returned to normal after its duration.
- Two-player mode: arrow key moved player 2; key 3 launched Lu Bu's bow and reduced player 1 HP from 1000 to 922.
- AI mode in browser: CPU moved and used a dragon projectile, reducing player HP to 907.
- Menu screenshots inspected at 1440, 768 and 390 px; no horizontal document overflow at those widths.
- Separate 390 px mobile/touch browser context: touch controls visible, tapping ULT activated Lu Bu God Mode, no horizontal overflow.
- Screenshots retained in `mockups/`: `playable-final-desktop.png`, `playable-combo.png`, `playable-zhao-ultimate.png`, `playable-touch-390.png`, and `menu-{1440,768,390}.png`.

## Visual review and limitations

The direction follows the user-approved mockup: full arena canvas, large anime mecha, purple/cyan fighter identity, gold arcade HUD and sunset fortress. No random design direction was drawn because the user already selected this visual reference. The mounted sprite was replaced with a dedicated seated rider-and-horse image after the first composite looked disconnected.

The standalone taste inspector could not launch the installed Snap Chromium (sandbox runtime-directory error, then launch timeout after escalation). Therefore no automated taste-inspector pass or numeric visual score is claimed. The connected Playwright browser supplied the screenshots, overflow checks and interaction evidence above.

The initial playable used six action poses, transforms and effects. The animation revision above replaces this for the main locomotion and attack clips. Product-reference identity and weapon shapes are approximate. Mobile portrait keeps the full arena visible but scales the HUD small; desktop or landscape is preferable. Physical phone and controller QA were not performed.

## Artwork generation

Built-in image generation was used, not an API/CLI fallback. Final runtime assets are local under `assets/`:

- `lubu.png`: transparent 3×2 atlas: idle, thrust, overhead attack, guard, bow, hurt; preserve MNQ-XH05 black/purple/gold armor, crimson cape, fur collar and red plumes from approved character concept.
- `zhaoyun.png`: transparent 3×2 atlas of the same six action categories, using MNP-XH05 white/cobalt/cyan dragon armor reference; spear/dragon pose replaces bow.
- `horses.png`: two riderless mechanical horses, Red Hare and White Dragon Horse, side profile facing right, transparent background.
- `mounted.png`: two complete mounted fighters facing right, Lu Bu with cape/fur/halberd on Red Hare and Zhao Yun with spear on White Dragon Horse, seated in saddles, transparent background.
- `arena.png`: environment-only 16:9 painted Chinese celestial fortress courtyard at sunset; flat stone ground in lower 28%, clouds, distant mountains, no fighters or HUD.

All assets were requested as crisp 2D cel-shaded anime game art. Character, weapon, horse and AI-generated accessory references are documented in `references/character-direction.md` and prior mockups. No external font, stock image, network API or runtime asset download is required.

### Ground alignment correction (v5)

- Mã Siêu and Điển Vi use per-frame alpha-measured boot baselines and source row boundaries in `sprite-layout.js`, including ultimate frames. PNGs unchanged.
- Crops recover poses extending across nominal grid rows and exclude neighbouring poses. Dash trails reuse the correct character animation. Idle breathing no longer lifts these fighters off the floor.
- Ma Chao's javelin origin uses the same release-frame baseline adjustment.
- Validation: 32 Node tests pass; browser screenshots inspected for both idle poses, Ma Chao running/skill, Dian Wei attack/jump. Genuine simulation jumps remain above the floor.
- Evidence: `mockups/v5-ground-{idle,run,skill,dianwei-attack,jump}.png`.

### Selection and arenas v7

- Replaced selection sprites with local promotional/product images for all four characters; retained independent player/opponent picks and mirror matches.
- Added three-stage selector: existing Thiên môn, new Trúc lâm and Xích luyện. Selection updates HUD/location and background, survives return to menu and rematch; combat plane unchanged.
- Browser verified: Trúc lâm/training/Mã Siêu, Xích luyện/two players/Điển Vi, Thiên môn/AI/Lữ Bố; each started a fight and retained arena after returning to menu. All nine selection images loaded.
- Inspected desktop and 390px mobile screenshots; no horizontal overflow. Evidence `mockups/v7-select-{desktop,mobile}.png`, `mockups/v7-stage-{tianmen,bamboo,forge}.png`.
- 32 combat tests passed. Dedicated taste inspector cannot launch this environment's Snap Chromium; rendered validation used connected Playwright instead.
- Existing charcoal/gold/Arial art direction retained: the skill's randomly dealt editorial workspace direction conflicts with this fighting-game screen.

### Selection v9 — light background

Replaced black page and selection surfaces with warm light surfaces. Selection background follows the chosen arena, behind an 80% light overlay; text/buttons/cards use dark foregrounds. User-supplied Lu Bu and Dian Wei art remains unchanged. Inspected desktop screenshot and checked mobile horizontal overflow (none). Evidence `mockups/v9-light-select.png`, `mockups/v9-light-mobile.png`.

### Roster 24 — completed v10

- 24 playable slots: existing four plus 20 dedicated new fighters. 21 Star General entries, 3 expanded-line entries. Filters and accent-insensitive search are functional; no horizontal overflow at 390px.
- All 20 new RGBA PNG atlases exist, contain transparent pixels, and have measured six-by-six layouts (720 new drawn frames). No rejected concept-board images are referenced by runtime.
- `npm test`: 39/39 pass. Coverage includes all 576 player/opponent combinations, round retention, AI landing hits for every fighter, new skills causing damage and enforcing cooldown, configured ultimate pulse counts and expiry, ice slow vs guard, Wukong side-switch, armor vs immunity, projectile spawn geometry, real PNG/layout consistency and all frame boot/wheel baselines.
- Browser: selected each of 24 fighters, entered training, reached fight phase and activated ultimate. Dedicated gameplay screenshots: `v10-baiqi-aobing-idle.png`, `v10-baiqi-ultimate.png`, `v10-guanyu-mounted.png`, `v10-whitetiger-bike.png`. Gallery review: `v10-all-idle.png`, `v10-all-ultimate.png` (all 20 new atlases loaded).
- Search `ngao binh` returns one fighter; expanded filter returns three. Mobile menu evidence `v10-roster-mobile.png`; expanded menu `v10-roster-expanded.png`.
- Regression for reported loading failure: intercepted/aborted Quan Vũ atlas request. Menu stayed accessible, loading overlay stayed hidden, start buttons re-enabled. Retried after removing interception and successfully started Quan Vũ. New atlases load on demand for the selected pair; an optional atlas failure no longer blocks initial game loading. The deliberate aborted request is the expected console error in that isolated QA run.
- Snapshot/visual review is separate from simulation tests. Sprite anatomy/details remain an AI interpretation of product photos, not exact CAD assets. Existing artwork and earlier character mechanics retained.
- Final clean navigation to `?v=roster24final`: ready=true, 24 roster cards, no horizontal overflow at 390px, zero console errors. Final screenshots `v10-roster-desktop.png`, `v10-roster-mobile.png`.

### Arcade selection and Zhao Yun high-resolution redraw (v11)

- User-supplied Street Fighter screen drives the new composition: blue/violet field, two large promotional portraits, central vector globe with three arena markers, all 24 portraits in one grid (8×3 desktop / 6×4 mobile), red 1P/yellow 2P frames and shared-slot mirror selection. No black selection background. Original Lu Bu/Dian Wei user images preserved.
- Roster filters/search moved into a disclosure beneath the grid. Added arrow-key/Home/End navigation between visible fighter buttons; selection updates the active player slot. Arena buttons update the active globe marker and actual battle stage.
- Zhao Yun redrawn into eight dedicated transparent 1536×1024 sheets, six 512×512 poses each. Standing, run, light, heavy, cast, guard, hurt, jump/fall, gallop, mounted melee and mounted cast now use the sharper art. Existing blue cape with white lining/gold trim retained. Complete rider-and-horse frames; no torso splicing. Source baselines calibrated in `zhao-layout.js`; dragon origins calibrated against actual new release frames.
- Tests: 41/41 pass, including 576 matchups and new checks for 512px source detail, support/jump poses and foot/mounted dragon-release geometry. Syntax checks passed.
- Browser validation: all 24 promotional portraits decoded; arrow-right from Lu Bu selects Zhao Yun, opponent changes independently, Xích luyện updates map marker. Desktop and 390px mobile screenshots inspected; no horizontal overflow.
- Actual combat screenshots inspected: `v11-zhao-idle.png`, `v11-zhao-run.png`, `v11-zhao-skill.png`, `v11-zhao-mounted.png`. Menu screenshots: `v11-arcade-desktop.png`, `v11-arcade-mobile.png`.
- The explicit arcade reference supersedes the skill's earlier neutral-workspace styling: saturated blue, globe gradient and gold/red display lettering are intentional reference matches. Text uses Arial with Vietnamese accent room.

### Resume verification — 2026-12-03

- Final `arcade11final` build verified after resuming: 41/41 tests passed.
- All 24 portrait images decoded; desktop and 390px mobile menu reviewed. Mobile: 24 visible cards, no horizontal overflow. Evidence: `mockups/v11-final-desktop.png`, `mockups/v11-final-mobile.png`.
- Entered two-player mode on Xích luyện as Zhao Yun and cast Long Nha from the new `zhaoSkill` sheet. Entered training and activated mounted ultimate using `zhaoGallop`. Evidence: `mockups/v11-final-zhao-skill.png`, `mockups/v11-final-zhao-mounted.png`.
- Browser console: zero errors/warnings on clean final navigation and smoke run. Returned to character selection.

### Selection v12 — redesign after user rejected oversized layout

- Removed the crude globe, purple gradient, red text shadows and oversized display text. Two portrait columns now flank a center arena preview and complete 8×3 roster grid. Header/action controls reduced; no changes to combat or sprite assets.
- At 1160×560 the short-window layout places arena and mode controls on one bottom row; start-button bottom measured 438px, within the viewport. This checks the user-reported problem where the selection grid fell below the fold.
- Desktop 1440×900 and mobile 390×844 inspected. All 24 cards visible, no horizontal overflow on mobile. Search `ngao binh` returned one result; arrow navigation selected Zhao Yun, opponent independently changed to Dian Wei, and training entered fight successfully.
- Arena preview now uses the actual selected arena image. Versioned selection-module import (`arena12b`) fixed stale-module caching seen during verification. Trúc lâm preview URL confirmed `assets/stages/bamboo-v1.png`.
- Evidence: `mockups/v12-desktop.png`, `mockups/v12-short-viewport.png`, `mockups/v12-mobile.png`. Console clean during selection/training smoke run.

### Combat/dossier v13 — 2026-12-03

- 46/46 Node tests passed after final assets and source changes. Added tests exercise all 24 fighters on BOTH sides: four rapid J inputs, four different named attacks, four actual hits with configured damage, bounded queue, final launch, timeout/reset, interruption clearing queued actions, JJ-L cooldown/queue rules, radar raw values and inverse cooldown, 28 real RGBA atlases, six distinct drawn poses per added move, and four unique attack clips including all four mounts. Existing JJK and all earlier combat/grounding/ultimate regressions still pass.
- Browser keyboard runs: Lu Bu, Ma Chao and Dian Wei each reached 4 HIT with different J1/J2/J3/J4 sprite clips. Lu Bu dealt 265 unbuffed damage (48+48+64+105). Actual final hit IDs/steps exposed read-only by `arenaState()` for inspection.
- Mounted J3 visually inspected for Lu Bu, Zhao Yun, Guan Yu and White Tiger. Every added mounted clip includes the complete rider/horse or rider/bike. Zhao's first generated mounted atlas incorrectly depicted foot attacks; it was replaced with actual cavalry artwork, background cleaned with imagegen, and metadata recalibrated.
- Atlas overview review detected six 4×4 sheets (Lu Bu, Ao Bing, Long Qie, Huo Qubing, Wei Yuan, Huan Ci). Added explicit row counts and six-frame selections from each eight-pose attack. Other foot sheets are 4×3; mounted sheets 6×3. Alpha-measured baselines and per-sheet sizing avoid interpreting extra rows as sliced bodies; Lu Bu's new plume/torso scale also adjusted after rendered comparison. Metadata only: calibration script does not alter artwork.
- Both selection radar charts and active-side move guide update with 1P/2P picks. JiHu skill showed 3 missiles / 42 damage per missile; Cao Ren showed 119-damage rush and 60% ultimate damage reduction, matching runtime configuration. Six axes disclose raw HP, multiplier, speed, melee range, cooldown and ultimate duration. Mobile additionally lists readable numeric stats below charts.
- Final screenshots at 1440×900, 1160×560, 390×844: 24 cards, 2 radar charts, no horizontal overflow. Short desktop start-button bottom 541.875px, within 560px. Mobile is a scrolling selection screen. Evidence `mockups/v13-final-{1440,1160,390}.png`.
- All 28 added atlas URLs decoded in the browser. Injected a failed Huan Ci combo-image request: selection remained visible, retry remained enabled, unblocked request and retried successfully into fight. Final clean navigation/decode/responsive run captured zero console or page errors. The aborted-request error belongs only to this deliberate recovery test.
- Version `arena13final` is applied to the full modified JS import graph and page assets; an earlier browser run exposed stale animation-module caching despite a fresh app module. Final keyboard run verified new `lubuCombo` clips rather than old repeated slashes.
- Remaining artistic limit: generated six-pose sequences are prototype artwork; continuous hand-authored animation and full manual playtesting of every move in every matchup are not claimed. The standalone taste inspector remains unavailable under Snap Chromium in this environment; real browser screenshots above were used for visual checks.

### Ultimate v14 — 2026-12-03

- Final build `ultimate14final`: **60/60 Node tests passed**. New coverage exercises all 23 offensive ultimates from both player slots, real damage without manual attacks, windup/contact timing, six distinct drawn poses per cast, one final release, recovery/expiry, no refund on interruption, guard/chip and launch prevention, charged-beam jump evasion, warned lightning position locks, physically moving rushes, intro/pause/time/projectile freeze, round cleanup, and Lu Bu preserving manual God Mode. The original four-J/JJK/JJL, grounding and skill regressions still pass.
- Converted former buff-only ultimates (Dian Wei, Cao Ren, Niu Mo Wang, Xiang Yu, Tie Fu Tu) to active three-strike sequences; their configured buffs remain after a completed sequence until duration ends. Non-Lu-Bu ongoing sequences cancel on a clean incoming hit. Existing projectiles are not recalled.
- Ma Chao implements the user's requested cavalry idea: three through-and-return passes, two spears per pass, six separately drawn rear-rack weapons. Browser samples recorded left→right / right→left / left→right crossings with inventory 6→4→2→0, followed by dismount. Tests verify exact six release events, alternating direction, interruption clearing the rack and finite bounded movement at both arena edges. Rear-rack origins are shared between rendering and projectile launch.
- Lu Bu retains eight seconds of God Mode after the intro, immunity, ×1.65 damage, manual combo and triple arrows. Five new 1536×1024 RGBA atlases cover Lu Bu summon/gallop/bow and Ma Chao gallop/charge. All five decoded in the final browser run. New Lu Bu summon and gallop each traverse six poses; the new mounted bow release is logical frame 3, while foot bow retains frame 4. Whole rider/horse geometry and hoof baselines are calibrated in `ultimate-layout.js`.
- Rendered inspection found the new mounted bow's muzzle can extend past a point-blank opponent. Collision now sweeps from the caster through the muzzle on first travel, preserving the visible grip origin. Both-direction unit tests pass; final browser shot at <110px range reduced target HP from 1000 to 871 using the actual new bow release pose.
- Live browser keyboard inspections covered Lu Bu, Ma Chao, Dian Wei, Niu Mo Wang, Bai Qi, Wen Zhong, Huan Ci, Wukong, Zhao Yun, Guan Yu and White Tiger. Captured actual impact clips and HP changes. P2 earned 100 energy through two four-hit combos in versus and activated Ma Chao with 5; mirrored cut-in, mounted model, six rack spears and paused intro verified. Evidence: `mockups/v14-*-impact.png`, `v14-lubu-{summon,god-bow}.png`, `v14-p2-machao-intro.png`, `v14-machao-six-spears-final.png`.
- Final menu screenshots at 1440×900, 1160×560 and 390×844 show 24 roster cards and no horizontal overflow. Short desktop start-button bottom 545.875px remains inside the 560px viewport. Full ultimate rules/stages expand through Cách thi triển; mobile scrolls. Evidence: `mockups/v14-final-{1440,1160,390}.png`.
- Optional-art recovery verified on a fresh page by deliberately aborting Ma Chao's charge PNG: menu remained visible, retry remained enabled, unblocking and retrying entered fight. The first harness attempt reused an already-loaded character and therefore made no network request; it was rerun from a fresh page to exercise actual failure handling. Final clean navigation/art decode/selection/keyboard run reported zero console or page errors.
- New visual effects include per-attack ground/path/aim warnings, short portrait cut-ins, lightning, ground shockwaves, clone afterimages, ranged formations and a charged cannon beam. Old centered ultimate banner removed so it no longer covers the attack after intro. Reduced-motion mode omits new clone ghosts and intro flash/shake.
- Art remains a six-pose fan prototype. Existing character-specific attack/ultimate artwork is choreographed for the other fighters; the five mounted HD sheets are new. Full manual artistic review of every attack against every opponent is not claimed. Standalone taste inspector remains unavailable; real-browser screenshots and gameplay were used.

### Model correction and mounted-hit behavior v15 — 2026-12-03

- User requested a better Lu Bu riding pose, a reference-correct Yue Fei helmet and sharper models. Added 15 six-pose HD RGBA atlases, each 1536×1024 (512px source cells), in `assets/animation/hd-v15/`: eight Yue Fei clips covering every action/support state, seven complete Lu Bu rider/horse clips covering summon, gallop, bow and four distinct melee attacks. Reference sources and generation intent are in `assets/animation/PROMPTS-v15.md`. Earlier art remains available as reference.
- Yue Fei's white/red forked crown, narrow cyan visor, gold facial framing and white-tipped red wings were compared with the supplied local product photograph. Lu Bu now sits proportionately on a longer-legged, slimmer mechanical horse with an equine head/neck; the red cape/fur collar/plumes remain. Reviewed source sheets and actual rendered idle/ultimate/finisher scenes. New art is still interpreted 2D artwork, not a claim of exact official model geometry.
- Canvas backing follows rendered CSS width × device pixel ratio, capped at 2× logical resolution; simulation remains 1280×720. DPR-2 browser proof measured a 2480×1395 backing for a 1240px-wide canvas, with fighter x still 350 and no page errors. High-quality resampling and modest per-sprite contrast apply to all fighters. Other fighters retain their existing source resolution; this change does not invent additional details in their old source art.
- User explicitly chose to keep ultimate and remain mounted when hit. Zhao Yun, Ma Chao, Guan Yu and White Tiger now retain duration, pending cast, queued releases and spear inventory while receiving normal damage/hit reaction. Casting pauses during stun and resumes; the duration clock still counts down. Grounded living riders cannot be launched by ordinary melee finishers, ultimate melee finishers or finisher projectiles. KO and normal expiry/reset still clear the mount. Lu Bu God Mode immunity remains unchanged.
- **64/64 Node tests passed**. New cases cover mounted damage/state retention on both sides, cast resumption, normal/ultimate/projectile launch prevention, KO cleanup, all 15 real HD PNGs/source grids/ground baselines, and complete Yue Fei HD state coverage. Previous four-hit combo, skill, ultimate, mount, projectile and grounding regressions pass with updated HD clip expectations.
- Actual versus-keyboard test: Ma Chao earned meter through two four-J chains, activated U, was hit by P2's 1, and dropped from 950 to 902 HP while remaining on `machaoCharge`, with 3.05 seconds of ultimate, pending cast and all six spears retained. Clean test run reported no browser errors. Evidence: `mockups/v15-mounted-survives-hit.png`.
- Actual Yue Fei keyboard combo reached 4 HIT with `yueHdLight`, `yueHdHeavy`, `yueHdCombo3`, `yueHdCombo4`; U used `yueHdUltimate`. Lu Bu mounted finisher used `lubuHdMelee4`. Evidence: `mockups/v15-yuefei-hd-ultimate.png`, `v15-lubu-hd-finisher.png`, `v15-yuefei-retina-2x.png`. Selected current screenshots copied to `screenshots/lubu-mounted-hd.png` and `screenshots/yuefei-hd.png` for the repository README.
- Generated Vercel static output rebuilt successfully: 131 runtime files, 226.0 MiB. No live Vercel deployment requested or performed. An early local preview server terminated and produced connection-refused image errors; restarting the preview and retrying loaded the HD files successfully. These were server-lifetime failures, not missing committed assets.

### Single-player expansion v16

- 77/77 Node checks passed: 64 combat regressions plus 13 solo checks. New coverage validates all 24 three-stage campaigns, actual four-J/JJK/JJL/JJJK hit recognition, whiffs/guards, interrupted chains, unique five-match Arcade opponents, Survival health/meter carry and healing, difficulty escalation, timeout draw loss, per-fighter/difficulty records, checkpoint reload, stars, advanced unlock, invalid selections and corrupt/quota-blocked storage.
- An additional integration test completes all six rounds across three campaign matches using movement and light attacks through the engine (no HP/winner assignment), then verifies campaign completion. Transition/storage edge cases use isolated unit fixtures. Difficulty reaction intervals differ while actual light-hit damage stays equal.
- Real browser keyboard runs completed JJJJ and JJK challenges and displayed results; the JJJJ best time survived a page reload. Campaign created its starting checkpoint; Campaign, Arcade and Survival entered their expected live modes. Focus returned to Canvas after closing the native mode dialog. No page errors in the final clean browser batch.
- Rendered menu checked at 1440×1000, 1160×560 and 390×844. Mobile document width remained 390px, with a scrollable dialog inside the viewport. Evidence: `screenshots/solo-menu.png`, `screenshots/solo-mobile.png`.
- `node deploy/vercel/build.mjs` passed: 136 runtime files, 226.0 MiB. `git diff --check` passed. No live Vercel deployment performed.
- Full manual playthrough of every campaign, all challenge/character combinations and long Survival balance remains unverified. Scenario text is original fan content, not an official Motor Nuclear storyline. Local records are browser-specific; campaign checkpoints are the only resumable runs.

### Original portrait set and roster art audit v17

- 79/79 Node checks pass: 66 combat/art checks and 13 solo checks. Coverage includes all 24 unique WebP portrait paths/headers/download budgets, Guan Yu's complete HD support/run/four-attack/skill routing and six-frame playback, whole-body crops, grounded baselines, mounted ultimate retention and all previous combat/solo regressions. Old tests now resolve the active runtime crop metadata rather than retired atlas metadata.
- Visual review rendered all 24 fighters in eight representative states: 192 samples. Evidence during review: `mockups/roster-audit-0.png` through `-3.png`; repaired Guan Yu/Yue Fei comparison: `mockups/roster-fixed-2.png`. These are diagnostic browser renders using actual `animationFor` and `spriteGeometry`, not manually fabricated character cutouts. Full per-frame manual review of every fighter is not claimed.
- Roster findings: Guan Yu's original ~209px source cells and blended helmet/shoulders warranted new on-foot art. Na Zha's base atlas and Yue Fei's heavy/ultimate contained semiopaque rectangular backgrounds; all three were extracted again with the image tool and recalibrated. Other reviewed characters retained their art; old source resolution remains a quality limit. Existing Guan Yu mounted art is retained.
- All 88 runtime animation PNG atlases were inspected read-only for alpha coverage; none has less than 10% near-transparent pixels after repair. This catches solid/semitransparent full-sheet backgrounds, not all possible small halos or anatomy defects. Unreferenced old source files are excluded from this runtime check.
- All 24 new portraits were reviewed together for identity/readability. Zhao Yun was redrawn a second time using his actual humanoid sprite reference to remove horse-face contamination. WebP encoding preserves image dimensions and composition; complete portrait payload is approximately 9.1 MiB, compared with 66 MiB for intermediate PNGs. No downloaded product/box-art photographs ship in the generated deployment.
- Browser confirmed 24/24 selection portraits decoded, no failed requests/page errors in the clean navigation and Guan Yu run. Actual keyboard JJJJ selected the new fourth attack clip. Menu and live battle evidence: `screenshots/portraits-v17.png`, `screenshots/guanyu-v17.png`.
- Vercel static build passed: 144 files, 234.6 MiB. No Vercel deployment performed.
- Final live browser smoke test opened training for all 24 fighters and exercised skill input, with ultimate input sampled in both batches. The second 12 all reported active ultimate time; Lu Bu was separately confirmed in God Mode after waiting for summon. Movement/attack frame coverage is primarily the engine tests and diagnostic gallery; browser smoke is not a full matchup playthrough. Preview-server expiry caused connection failures during an earlier attempt; rerunning with a fresh server completed the checks.

### Larger selection previews and Zhao Yun's horse v18

- Removed all compact-height overrides that compressed character covers to 90–130px. Covers now keep a square aspect ratio, contain the complete illustration, and the selection page can scroll vertically instead of clipping/shrinking the portraits.
- Added a bespoke Zhao Yun + Bạch Long Mã companion portrait. The original humanoid helmet is retained; the white mechanical horse has a separate head and neck. New versioned WebP path prevents reusing the old cached asset.
- Real browser checks: square covers approximately 251×251 at1890×796, 257×257 at1160×560, and165×165 at390×844. No horizontal overflow, selection content stays within its shell, correct new horse image decoded and no page errors. Screenshots: `screenshots/portrait-size-1890.png`, `-1160.png`, `-390.png`.
- 79/79 existing combat/art/solo checks passed; static Vercel build passed (144 files,234.7MiB). No live deployment performed.

### Repository layout and README cleanup

- Root now holds the entry HTML, README and minimal package/deployment configuration. JS moved intact to `src/`, CSS to `src/styles/`, QA to `docs/QA.md`, and screenshots to `docs/images/`. Existing local artwork and references were preserved.
- Updated HTML paths, static build imports, test imports and all calibration-script output paths. Added `npm run build` as the existing builder's package command. Technical structure/commands are documented separately in `docs/DEVELOPMENT.md`; root README only introduces the game with screenshots and explains local setup/Vercel deployment.
- 79/79 checks passed after the moves; standalone static build passed (144 files,234.7MiB). Browser opened source and generated deployment independently, decoded all24 selection portraits and completed JJJJ challenge through actual keyboard input on the built copy. No failed requests/page errors in that batch. Current gameplay image captured from the reorganized source in `docs/images/gameplay.png`.

### Fighting-game selection redesign v19

- Rebuilt the lobby stylesheet instead of stacking another visual override. Larger full square portraits, six-column desktop roster, coral/cyan player identity, bigger Vietnamese text, stage-aware illustrated background, grouped stage/mode dock and clearer kit keycaps. Native search/filter disclosure now sits by the roster; choosing a fighter closes it. Full names remain in accessible labels/tooltips.
- Preserved six-stat radars; phone summaries expand them on demand. Mode buttons stay visible at the bottom on phones/tablets/short desktops and disappear when entering a match. Menu focus no longer scrolls the document to an offscreen button. P2 dossier now shows1/2/3/5 instead of P1 keys. Search and skill data still derive from the existing roster.
- Real browser checks covered accented search (Quan Vũ), no-result feedback, expanded roster filter (3 entries), arrow navigation by actual column count, independent slots, changed arena/backdrop, Training/Versus/AI entry, mobile stats disclosure and solo challenge completion with actual JJJJ input. Standalone Vercel output also completed a challenge; no failed requests/page errors in those clean batches. Fixed selection dock was absent during combat.
- No horizontal overflow at1440,1160,768 or390px. Large portraits remain square, including348px at1440 and166px at390 before the final phone gutter adjustment. Mode dock remains inside phone and short-desktop viewport. Evidence: `images/lobby-desktop.png`, `images/lobby-compact.png`, `images/lobby-mobile.png`.
- Design skill inspector completed outside sandbox:0FAIL,1WARN (36px game title). Deliberate game-specific allowances: stronger player-selection borders, illustrated blue palette and24 portrait tiles (the dashboard classifier calls these icon chips). Initial sandbox launch failed on Snap Chromium; escalated inspection succeeded. Actual screenshots reviewed separately from measured checks.
- Existing79 simulation/art/solo tests passed. Final static build:144 files,234.7MiB. Existing combat logic/art retained. No Vercel deployment performed. Reference links and design decisions are in `UI-DIRECTION.md`.

### Vietnamese font consistency v20

- Bundled Noto Sans regular400/bold700 with its SIL OFL license; preloaded local font assets and applied the same family to HTML, radar labels and Canvas text. Disabled font synthesis, replaced900-weight headings with real700 and restored normal tracking/more line height on fighter names. No external font service is required.
- Chromium CDP confirmed `NotoSans-Bold` as the actual custom font rendering “Lữ Bố” (all5 glyphs), rather than merely a declared CSS family. Both font faces loaded in the standalone build. Checked Lữ Bố, Điển Vi, Tôn Ngộ Không, Ma Lễ Thanh and Động Uyên Chủ at1440px, plus mobile Lữ Bố; names use700weight, normal tracking and no text overflow. Desktop/mobile screenshots refreshed.
- Existing79 tests passed; standalone static build passed (147 files,235.7MiB), including font binaries and license.
