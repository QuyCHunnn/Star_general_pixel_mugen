# Four-hit combo additions

Generated using built-in imagegen with transparent_background=true. Identity/style references: existing fighter atlases; Zhao mounted final uses zhao-gallop-v3.png. Character-specific third/fourth attack descriptions: references/combo-v13-directions.json.

Foot brief: exactly 12 articulated poses, 4 columns × 3 rows, right facing, full silhouette and weapon, transparent background, no effects/text/ground. First six poses third J move; last six fourth J finisher. Each sequence: anticipation, coil, accelerate, contact, follow through, recovery. Six results supplied 16 poses instead; those use 4×4 geometry with explicit six-pose selections per eight-pose move. See scripts/calibrate_combo_atlases.py and combo-layout.js.

Mounted brief: 18 poses, 6 columns × 3 rows. Every frame includes whole rider and horse/bike; row1 overhead strike, row2 reverse butt/close strike, row3 turning sweep. Zhao regenerated with horse reference after first result omitted horse; second edit removed background residue and borders while preserving all mounted poses.

Final PNGs copied into assets/animation/combos. Original generated outputs retained in Codex image storage. No raster manipulation through Python: calibration reads alpha to produce source rectangles, ground baselines and display-size metadata only.
