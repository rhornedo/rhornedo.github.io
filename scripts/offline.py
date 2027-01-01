"""Export the portfolio and six standalone apps for offline review."""
from pathlib import Path
import json
import re
import shutil

root = Path(__file__).resolve().parents[1]
source = root / 'dist'
out = root.parent / 'Offline preview'
links = json.loads((root / 'src/data/projects.json').read_text())
apps = {'cad':'Back-in-CAD','battery':'Research/Battery-duration','grid':'energy-claims','pair':'meal-edit-evals','solar':'solar-cooling','match':'matchday-voice'}
shutil.copytree(source, out, dirs_exist_ok=True)
page = (source / 'index.html').read_text()
for key,dirname in apps.items():
    repo = root.parent / links[key].rstrip('/').split('/')[-1]
    if not (repo / 'docs').is_dir():
        repo = root.parent / dirname
    shutil.copytree(repo / 'docs', out / 'tools' / key, dirs_exist_ok=True)
    assert links[key] in page
    # Resolve nested projects before rewriting their shared URL prefix.
    archive = {'solar': 'investment', 'grid': 'policy'}.get(key)
    if archive:
        assert (repo / 'docs' / archive / 'index.html').is_file()
        page = page.replace(links[key] + archive + '/', f'./tools/{key}/{archive}/index.html')
    page = page.replace(links[key],f'./tools/{key}/index.html')
page = re.sub(r'(href|src)="/(?!/)',r'\1="./',page)
(out / 'index.html').write_text(page)
for asset in (source / '_astro').glob('*.css'):
    (out / '_astro' / asset.name).write_text(asset.read_text().replace('url(/','url(../'))
print(out / 'index.html')

