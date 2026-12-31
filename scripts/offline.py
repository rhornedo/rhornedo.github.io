"""Export the portfolio and four standalone apps for offline review."""
from pathlib import Path
import json
import re
import shutil

root = Path(__file__).resolve().parents[1]
source = root / 'dist'
out = root.parent / 'Offline preview'
links = json.loads((root / 'src/data/projects.json').read_text())
apps = {'grid':'energy-claims','pair':'meal-edit-evals','solar':'solar-cooling','match':'matchday-voice'}
shutil.copytree(source, out, dirs_exist_ok=True)
page = (source / 'index.html').read_text()
for key,dirname in apps.items():
    repo = root.parent / links[key].rstrip('/').split('/')[-1]
    if not (repo / 'docs').is_dir():
        repo = root.parent / dirname
    shutil.copytree(repo / 'docs', out / 'tools' / key, dirs_exist_ok=True)
    assert links[key] in page
    if key == 'solar':
        page = page.replace(links[key]+'investment/', './tools/solar/investment/index.html')
    page = page.replace(links[key],f'./tools/{key}/index.html')
page = re.sub(r'(href|src)="/(?!/)',r'\1="./',page)
(out / 'index.html').write_text(page)
for asset in (source / '_astro').glob('*.css'):
    (out / '_astro' / asset.name).write_text(asset.read_text().replace('url(/','url(../'))
print(out / 'index.html')

