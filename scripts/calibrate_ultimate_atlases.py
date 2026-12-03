"""Read sprite alpha; write source regions only, never edit artwork."""
import json
from pathlib import Path
from calibrate_roster_atlases import measure
ROOT = Path(__file__).resolve().parents[1]
layouts = {}
for key, filename in [('lubuSummon','lubu-summon-v14'), ('lubuGallop','lubu-gallop-v14'), ('lubuGodBow','lubu-bow-v14'), ('machaoGallop','machao-gallop-v14'), ('machaoCharge','machao-charge-v14')]:
    path = ROOT / 'assets/animation/ultimates' / (filename + '.png')
    if not path.exists(): continue
    layout, warnings = measure(path, columns=3, rows=2)
    if warnings: raise ValueError(f'{key}: {warnings}')
    layout['size'] = 565
    layouts[key] = layout
    print(key, layout['width'], layout['height'], flush=True)
(ROOT / 'src' / 'ultimate-layout.js').write_text('// Whole rider-and-horse source bounds and hoof baselines.\nexport const ULTIMATE_LAYOUT = ' + json.dumps(layouts,separators=(',',':')) + ';\n')
