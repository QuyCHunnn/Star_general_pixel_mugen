"""Read alpha only; store source rectangles for each drawn combo pose."""
from pathlib import Path
import json
from statistics import median
from PIL import Image
from calibrate_roster_atlases import measure

ROOT = Path(__file__).resolve().parents[1]
cache_path = ROOT / 'references/combo-v13-measurements.json'
cache = json.loads(cache_path.read_text()) if cache_path.exists() else {}
for path in sorted((ROOT / 'assets/animation/combos').glob('*-v13.png')):
    name = path.stem.removesuffix('-v13')
    mounted = name.endswith('-mounted')
    key = name.removesuffix('-mounted') + ('MountedCombo' if mounted else 'Combo')
    four_rows = name in ('lubu','aobing','longqie','huoqubing','weiyuan','huanci')
    stamp = path.stat().st_mtime_ns + (3 if name == 'lubu' else 2 if four_rows else 1)
    if cache.get(key, {}).get('stamp') == stamp:
        continue
    try:
        columns, rows = (6, 3) if mounted else (4, 4 if four_rows else 3)
        layout, warnings = measure(path, columns=columns, rows=rows)
        if warnings:
            raise ValueError(', '.join(warnings))
        layout['columns'], layout['rows'] = columns, rows
        layout['clips'] = [[0,1,2,3,5,7],[8,9,10,11,13,15]] if four_rows else None
        # Match the apparent height of the existing idle pose, not the atlas cell.
        id = name.removesuffix('-mounted')
        if id == 'lubu':
            source, cols, count, idle_row = 'lubu-slash-v1', 6, 3, 0
        elif id == 'zhao':
            source, cols, count, idle_row = 'zhao-support-v3', 3, 2, 0
        else:
            source, cols, count, idle_row = id + ('-v1' if id in ('dianwei','machao') else '-v10'), 6, 5 if id in ('dianwei','machao') else 6, 4
        if mounted:
            if id == 'zhao': source, cols, count, idle_row = 'zhao-gallop-v3', 3, 2, 0
            elif id == 'lubu': source, cols, count, idle_row = 'mounted-combat-v2', 6, 6, 0
            else: idle_row = 5
        original = Image.open(ROOT / 'assets/animation' / (source + '.png')).getchannel('A')
        sw, sh = original.size
        box = original.crop((0, round(idle_row * sh/count), round(sw/cols), round((idle_row+1)*sh/count))).point(lambda a: 255 if a > 200 else 0).getbbox()
        target_height = (565 if mounted else 430) / (sw/cols) * (box[3]-box[1])
        if name == 'lubu': target_height *= .84  # Match rendered helmet/torso scale; new plumes are taller.
        atlas = Image.open(path).getchannel('A')
        heights = []
        for row in range(rows):
            for col in range(columns):
                top, end, baseline = layout['frames'][row][col]
                box = atlas.crop((round(col*layout['width']/columns),top,round((col+1)*layout['width']/columns),end)).point(lambda a: 255 if a > 200 else 0).getbbox()
                heights.append(box[3]-box[1])
        layout['size'] = round(target_height / median(heights) * layout['width']/columns, 3)
        cache[key] = {'stamp': stamp, 'layout': layout}
        print(key, layout['width'], layout['height'], flush=True)
    except ValueError as error:
        print('REJECT', key, error, flush=True)
cache_path.write_text(json.dumps(cache, indent=2))
(ROOT / 'src' / 'combo-layout.js').write_text('// Alpha-measured whole-body crop regions; artwork untouched.\nexport const COMBO_LAYOUT = ' + json.dumps({key: value['layout'] for key, value in cache.items()}, separators=(',', ':')) + ';\n')
