# Visual feedback and stage direction

## Applied skills

Source: [awesome-gamedev-agent-skills](https://github.com/gamedev-skills/awesome-gamedev-agent-skills), revision `93d39af1870675611f2542b4aa417cd42b2314a0`, retrieved 2026-12-04. Installed only `router`, `game-feel`, `create-game-assets` and `performance-optimization` into `.agents/skills/`, including their references and Apache-2.0 LICENSE/NOTICE. These project-local skills are available for later turns; no engine migration, package installation or external scripts run at game runtime.

Engine binding follows the router's custom-engine guidance: native Canvas2D, `src/app.js` requestAnimationFrame loop, `Arena.step` and `drainEvents`, roster/stage manifests, `npm test`, and `node deploy/vercel/build.mjs`. Existing combat events drive feedback. Fighter coordinates, damage, combos, existing hit-stop and ultimate rules remain simulation-owned. Lu Bu keeps manual God Mode; other mounted ultimates retain mount state on hit. No story authored.

## Feedback direction

- Small / normal / final impacts remain proportional: shield parry sparks, colored hit shards, layered curved slash ribbons, narrow thrust trails, broad spin arcs and larger finishers. Capped local effects preserve the opposing fighter and health bars.
- Camera uses additive trauma squared, summed sines and real render time decay, replacing per-frame random buzzing. It returns exactly to rest and never moves physics bodies.
- Ultimate themes share a consistent light vocabulary while retaining weapon identities: feather/sword shards, ice scales, ground fractures with stone chips, thunder branches, beam cores, cavalry arcs and clone ghosts. The intro uses a diagonal portrait crop and restrained color lighting.
- Character sprites retain their drawn motions and alpha baselines. Rendering removes the persistent contrast filter; brightness is used briefly on actual hits unless reduced flashing is selected. Background scaling is cached per stage and display resolution.
- The health bar retains a short damage echo to make multi-hit damage readable. This is visual interpolation; actual HP updates immediately.
- `Hiển thị` exposes High/Low effects, camera strength, reduced movement and reduced flashes. Preferences validate local storage, survive reload and default to system reduced-motion preferences. Full-screen ultimate flash is low intensity and rate limited; reduced flashes disables it. Opening the native dialog pauses and clears held inputs; close restores the previous pause state.

## Budgets and verification

High: 280 particles, 40 transient marks, 14 impact shards. Low: 90 particles, 20 marks, 6 shards, and render scale capped at1.0. No shader dependency, bloom framebuffer, blur filter or unbounded emitter added. Actual mobile thermal behavior remains unmeasured.

Chromium automation, 1440×1000 viewport, DPR1, Canvas1376×774, same Fenrir/Nemesis training scene at Thiên môn, three90-frame runs beginning with ultimate. RAF frame intervals before: mean44.16/42.99/42.17ms, p95≈50.10ms. After: mean36.54/31.12/30.88ms, p95≈50ms. Combined mean43.11→32.85ms (about24% lower). The p95 did not improve materially; this constrained browser run does not establish GPU timing or a60FPS hardware guarantee.

`tests/presentation.test.js` verifies overlapping trauma/decay, validated preference fallbacks, canvas state balance and finite drawing coordinates for all26 actual ultimate sequences at both quality levels. Original combat/solo/crossover checks remain separate. See `docs/QA.md` for browser evidence and build results.

## Backgrounds

Added three character-free fighting stages: Thiên cảng (orbital mecha dock), Tuyết quan (winter mountain fortress) and Lôi khư (violet storm temple ruins). Painted environment detail recedes behind a continuous flat foreground fighting lane; feet align with the existing606/720 ground baseline. Snow/rain/motes use the stage's atmosphere profile and honor reduced motion. Six stages are selectable; Arcade/Survival rotate them while existing campaign scenes retain their authored route.

Generated assets, native dimensions and checks are recorded in `references/stages-v22/asset-manifest.json`. Product/character wallpapers were not added after the user's clarification.
