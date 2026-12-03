"""Calibrate 3x2 high-resolution Zhao Yun sheets; leave PNG pixels untouched."""
from pathlib import Path
import json
from calibrate_roster_atlases import measure

root = Path(__file__).resolve().parents[1]
names = {'run':'zhaoRun', 'light':'zhaoLight', 'heavy':'zhaoHeavy', 'skill':'zhaoSkill',
         'support':'zhaoSupport', 'gallop':'zhaoGallop', 'mounted-melee':'zhaoMountedMelee', 'mounted-skill':'zhaoMountedSkill'}
layouts = {}
for file, key in names.items():
    path = root / f'assets/animation/zhao-{file}-v3.png'
    if not path.exists():
        print('PENDING', file); continue
    layout, warnings = measure(path, columns=3, rows=2)
    print(key, layout['width'], layout['height'], warnings)
    layouts[key] = layout
lines = ['// High-resolution Zhao Yun source regions and boot/hoof baselines.', 'export const ZHAO_LAYOUT = {']
for key, layout in layouts.items():
    lines.append(f'  {key}: {{ width: {layout["width"]}, height: {layout["height"]}, frames: [')
    lines += ['    '+json.dumps(row, separators=(',', ':'))+',' for row in layout['frames']]
    lines.append('  ] },')
lines.append('};')
(root / 'src' / 'zhao-layout.js').write_text('\n'.join(lines)+'\n')
