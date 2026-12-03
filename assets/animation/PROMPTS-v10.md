# Roster 24 animation generation

20 dedicated atlases for the new fighters. Existing four fighters retain their earlier artwork. Each new atlas is intended as a 6 by 6 transparent sheet: run, light, heavy, skill, support, ultimate. References are local files in `references/roster24/`, with source URLs in `sources.json`.

The image generator returned some concept boards in the first pass. Those were rejected and are not runtime assets. Final files are named `<id>-v10.png`. No Python image editing or raster compositing was performed; `calibrate_roster_atlases.py` measures alpha and writes source-rectangle/baseline metadata only.

## Shared prompt

Create ONE professional 2D fighting-game transparent sprite atlas. Exactly 6 columns by 6 rows = 36 FULL BODY drawings in a strict equally spaced grid. 3072x3072 canvas if possible, no labels or grid lines. Reference image is CHARACTER IDENTITY ONLY: preserve its distinctive armor shapes, helmet, colors and weapons, reinterpret as crisp detailed hand-drawn cel shaded anime mecha, NO logos, writing, scenery, stands, UI or shadows. Every sprite faces RIGHT in a 3/4 side fighting view, same camera and same scale. Each full body fits inside its cell with 10% clear transparent margin all sides; lowest planted foot at 90% cell height, pelvis at horizontal center. NO overlap between cells and NO cropped weapons. ALL BACKGROUND truly alpha transparent, NOT opaque checkerboard.
ROW 1: six sequential RUN cycle poses, legs alternating and bent with clearly changing arms, feet and cloth.
ROW 2: six sequential LIGHT attack poses anticipation, windup, extension, impact, follow-through, recovery.
ROW 3: six sequential HEAVY attack poses with a distinct wide overhead weapon arc and deep torso/leg motion.
ROW 4: six sequential SPECIAL skill cast/attack poses, weapon preparation, charge, release on frame4, followthrough, reset.
ROW 5: six support poses: 1 grounded neutral idle, 2 grounded guarding, 3 hurt, 4 jump rising knees tucked, 5 jump falling, 6 neutral idle.
ROW 6: six sequential ULTIMATE animation poses, dramatic opening, powerup, weapon raised, strike/cast, followthrough, ready.
Draw REAL anatomical articulated changes for each frame, not repeated static figures with effects. Match body silhouette and armor detail consistently across all36 frames. Normal biped only unless explicitly specified. The character specifics follow:

Character-specific identity, colors, weapons, attack motion and ultimate direction follow `extended-roster.js` and the associated product photograph. Cao Ren is XH02CE red/copper. Quan Yu row six contains the entire horse and rider in each frame. White Tiger row six contains the entire motorcycle and rider in each frame. Final retry prompts explicitly require a sprite sheet, no text, no concept board, no background, no particle haze outside the characters.
