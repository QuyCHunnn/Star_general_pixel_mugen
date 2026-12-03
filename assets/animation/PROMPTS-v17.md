# v17 art direction and sources

Generated through the built-in image tool from existing local references; no web downloads. Original generated PNGs remain in Codex generated_images, with local portrait PNG copies ignored by Git. Runtime portraits are WebP quality90, encoded with FFmpeg without cropping or resizing.

Portraits: one bespoke illustrated bust per fighter. Sharp painted anime mecha, readable helmet/eyes, cool blue mist background, gold rim lighting, characteristic armor colors and shoulder silhouettes. No package text, marketing logos or photo composition. Reference sources were each fighter's existing local box art. Zhao Yun's final portrait instead uses `zhao-support-v3.png` for humanoid helmet identity and the new Lu Bu portrait for shared painting style; this avoids confusing the horse in the old advertisement with the pilot robot.

Guan Yu: emerald green, gold and black robot armor, red waist panels, green cape and green crescent guandao. Clearly separated crown/helmet, humanoid black faceplate, bright eyes and visible neck above shoulders. Seven 1536×1024 transparent sheets, each3 columns×2 rows: support poses (idle,guard,hurt,jump-rise,jump-fall,land), run cycle, horizontal sweep, rising slash, forward thrust, overhead cleave, crescent skill release. Full-body silhouettes inside cells; no painted floor or background. Support and melee2 received a dedicated background-extraction pass after alpha inspection.

Na Zha base and Yue Fei heavy/ultimate: background extraction only, preserving original dimensions, cell positions, armor, weapons and six-pose motion. Actual alpha and boot bounds measured by `scripts/calibrate_quality_v17.py`; runtime metadata in `guan-layout.js`.

## v18 companion portrait

Built-in image edit using the final humanoid Zhao Yun portrait plus the existing local horse box-art reference: add Bạch Long Mã alongside Zhao Yun; retain humanoid helmet, blue crest, silver/gold armor, spear and blue cape. Two distinct complete heads, humanoid robot left-center and white armored horse at right; both readable in a square portrait. Same sharp painted anime style, cool blue mist and warm rimlight, no package text or logo. Final runtime image: `assets/portraits/v18/zhao-horse.webp`, WebP quality90, no crop/resize.
