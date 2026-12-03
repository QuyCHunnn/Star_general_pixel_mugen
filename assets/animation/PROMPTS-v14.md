# Ultimate artwork v14

Built-in imagegen, transparent_background=true, source identity/style from the existing Motor Nuclear fighter sprites. Final PNGs copied to assets/animation/ultimates; generated originals retained.

Five atlases, each 1536×1024 / three columns × two rows / six distinct poses, facing right, complete mounted rider and horse in each cell, transparent padding, no torso splicing.

- lubu-summon-v14: Xích Thố plants feet, raises front knees, rears while Lu Bu lifts halberd, then lands and recovers; red fur collar/cape and long red plumes preserved.
- lubu-gallop-v14: six articulated leg contact/compression/push/extension/tuck/recovery phases, cape/plume motion.
- lubu-bow-v14: retrieve bow, raise/nock, pull string, release at logical frame 3, follow-through, lower bow. Reference bow from lubu-mounted-attacks-v2 and rider/horse from new gallop art. Projectiles are drawn by the game.
- machao-gallop-v14: green-white-gold Ma Chao on white/silver horse with green/gold armor; six gallop phases, same character armor/crest identity.
- machao-charge-v14: mounted spear raise/coil/forward thrust/contact/follow-through/recovery. Rider has an empty launch harness; six rear spears are drawn by Canvas and removed as they launch.

Alpha measurements and hoof baselines are in ultimate-layout.js. Python calibration only reads image pixels to write metadata; no raster editing.
