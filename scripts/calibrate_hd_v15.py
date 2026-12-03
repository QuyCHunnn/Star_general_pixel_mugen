"""Measure alpha-only source regions for HD fighter clips; never modify pixels."""
from pathlib import Path
import json
from calibrate_roster_atlases import measure
ROOT=Path(__file__).resolve().parents[1]
names={
    **{f'yuefei-{name}':f'yueHd{name.title()}' for name in ['support','run','light','heavy','skill','ultimate','combo3','combo4']},
    'lubu-summon':'lubuSummon','lubu-gallop':'lubuGallop','lubu-bow':'lubuGodBow',
    **{f'lubu-melee{i}':f'lubuHdMelee{i}' for i in range(1,5)},
}
layouts={}
for file,key in names.items():
    path=ROOT/'assets/animation/hd-v15'/f'{file}.png'
    if not path.exists(): continue
    layout,warnings=measure(path,columns=3,rows=2)
    if warnings: raise ValueError(f'{key}: {warnings}')
    # Keep the same display scale, while each source cell has over twice the detail.
    layout['size']=565 if file.startswith('lubu') else 430
    layouts[key]=layout
    print(key,layout['width'],layout['height'],flush=True)
(ROOT / 'src' / 'hd-layout.js').write_text('// HD v15 whole-body source crops and ground baselines.\nexport const HD_LAYOUT = '+json.dumps(layouts,separators=(',',':'))+';\n')
