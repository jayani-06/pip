# Repaints public/art/land-0..7.webp from landscape.js (needs Playwright).
import base64, pathlib
from playwright.sync_api import sync_playwright
here = pathlib.Path(__file__).parent
with sync_playwright() as p:
    page = p.chromium.launch().new_page(); page.set_content('<p>'); page.add_script_tag(content=(here / 'landscape.js').read_text())
    for i in range(8):
        d = page.evaluate(f'paintLand({i}, 900)'); (here.parent / f'public/art/land-{i}.webp').write_bytes(base64.b64decode(d.split(',')[1]))
