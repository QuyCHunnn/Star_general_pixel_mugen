"""Fetch the public product images named in the reviewed roster manifest."""
import json
from pathlib import Path
from urllib.request import Request, urlopen
from concurrent.futures import ThreadPoolExecutor

root = Path(__file__).resolve().parents[1]
manifest = json.loads((root / 'references/roster24/sources.json').read_text())

def fetch(item):
 id, p = item
 with urlopen(Request(p['image'], headers={'User-Agent':'Mozilla/5.0'}), timeout=40) as response:
  data = response.read()
 (root / p['file']).write_bytes(data)
 return id, len(data)
if __name__ == '__main__':
 with ThreadPoolExecutor(max_workers=5) as pool:
  for id, size in pool.map(fetch, manifest.items()): print(id, size)
