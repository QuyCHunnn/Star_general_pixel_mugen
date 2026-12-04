"""Read alpha components for six-cell crossover clips. Does not edit images."""
from pathlib import Path
import json
from calibrate_roster_atlases import measure
ROOT=Path(__file__).resolve().parents[1]
layouts={}
for path in sorted((ROOT/'assets/animation/crossover').glob('*.png')):
    fighter,clip=path.stem.split('-',1)
    if fighter=='nemesis' and clip=='support':
        path=ROOT/'assets/animation/crossover-v23/nemesis-support.png'
    layout,warnings=measure(path,columns=3,rows=2)
    if warnings: raise ValueError(f'{path.name}: {warnings}')
    layout['size']=460 if fighter=='fenrir' else 490
    layouts[fighter+clip[0].upper()+clip[1:]]=layout
    print(path.name,layout['width'],layout['height'])
if len(layouts)!=16: raise ValueError(f'Expected 16 clips, got {len(layouts)}')
(ROOT/'src/crossover-layout.js').write_text('// Measured alpha crops and boot baselines.\nexport const CROSSOVER_LAYOUT='+json.dumps(layouts,separators=(',',':'))+';\n')
