"""Measure new art alpha bounds and boot baselines without editing image pixels."""
from pathlib import Path
import json
from calibrate_roster_atlases import measure
ROOT=Path(__file__).resolve().parents[1]
names={f'guanyu-{n}':(f'guanHd{n[0].upper()+n[1:]}',3,2,430) for n in ['support','run','melee1','melee2','melee3','melee4','skill']}
names.update({'nezha-base':('nezhaAnimation',6,6,430),'yuefei-heavy':('yueHdHeavy',3,2,430),'yuefei-ultimate':('yueHdUltimate',3,2,430)})
layouts={}
for name,(key,columns,rows,size) in names.items():
 layout,warnings=measure(ROOT/'assets/animation/hd-v17'/f'{name}.png',columns,rows)
 if warnings: raise ValueError(f'{key}: {warnings}')
 layout['size']=size;layouts[key]=layout
 print(key,layout['width'],layout['height'],flush=True)
(ROOT / 'src' / 'guan-layout.js').write_text('// Alpha-measured v17 sprite repairs.\nexport const GUAN_LAYOUT = '+json.dumps(layouts,separators=(',',':'))+';\n')
