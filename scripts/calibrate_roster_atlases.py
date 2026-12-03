"""Measure alpha regions; write source rectangles only. Does not edit artwork."""
from pathlib import Path
from collections import deque
import json
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]

def measure(path, columns=6, rows=6):
    im = Image.open(path).convert('RGBA')
    width, height = im.size
    frames = [[] for _ in range(rows)]
    warnings = []
    for col in range(columns):
        x0, x1 = round(col * width / columns), round((col + 1) * width / columns)
        w = x1 - x0
        raw = im.getchannel('A').crop((x0, 0, x1, height)).tobytes()
        mask = bytearray(v > 200 for v in raw)
        components = []
        for k in range(len(mask)):
            if not mask[k]: continue
            mask[k] = 0
            queue = deque([k]); n = 0; top = height; bottom = 0
            while queue:
                p = queue.popleft(); y, x = divmod(p, w)
                n += 1; top = min(top, y); bottom = max(bottom, y)
                for yy in range(max(0, y - 1), min(height, y + 2)):
                    for xx in range(max(0, x - 1), min(w, x + 2)):
                        q = yy * w + xx
                        if mask[q]: mask[q] = 0; queue.append(q)
            if n > 250: components.append((n, top, bottom + 1))
        # Select the body around each expected grid position. Effects are smaller islands.
        bodies = []
        for row in range(rows):
            center = (row + .5) * height / rows
            candidates = [c for c in components if abs((c[1] + c[2]) / 2 - center) < height / (rows * 2)
                          and c[2] - c[1] < height / rows * 1.3]
            if not candidates:
                raise ValueError(f'{path.name}: no isolated body at {row}:{col}')
            body = max(candidates)
            bodies.append(body)
        for row, (_, top, bottom) in enumerate(bodies):
            start = 0 if row == 0 else (bodies[row - 1][2] + top) // 2
            end = height if row == rows - 1 else (bottom + bodies[row + 1][1]) // 2
            if not start <= top < bottom <= end:
                warnings.append(f'overlap {row}:{col}')
                start, end = max(0, top - 2), min(height, bottom + 2)
            frames[row].append([start, end, bottom])
    return {'width': width, 'height': height, 'frames': frames}, warnings

def main():
    layouts = {}
    cache_path = ROOT / 'references/roster24/atlas-measurements.json'
    cache = json.loads(cache_path.read_text()) if cache_path.exists() else {}
    for path in sorted((ROOT / 'assets/animation').glob('*-v10.png')):
        key = path.name.replace('-v10.png', '') + 'Animation'
        try:
            stamp = path.stat().st_mtime_ns
            saved = cache.get(key, {})
            if saved.get('stamp') == stamp:
                layouts[key], warnings = saved['layout'], saved['warnings']
            else:
                layouts[key], warnings = measure(path)
                cache[key] = {'stamp': stamp, 'layout': layouts[key], 'warnings': warnings}
            print(path.name, layouts[key]['width'], layouts[key]['height'], warnings)
        except ValueError as error:
            print('REJECT', error)
    cache_path.write_text(json.dumps(cache, indent=2))
    lines = ['// Alpha-measured crop regions and boot/wheel baselines: [top, end, ground].',
             'export const EXTENDED_LAYOUT = {']
    for key, layout in layouts.items():
        lines.append(f'  {key}: {{ width: {layout["width"]}, height: {layout["height"]}, frames: [')
        lines += ['    ' + json.dumps(row, separators=(',', ':')) + ',' for row in layout['frames']]
        lines.append('  ] },')
    lines.append('};')
    (ROOT / 'src' / 'extended-layout.js').write_text('\n'.join(lines) + '\n')

if __name__ == '__main__': main()
