"""Bundle TimeLog so opening one HTML document grants access to the entire UI."""
from base64 import b64encode
from hashlib import sha256
from pathlib import Path
import re
import sys
import zipfile

root = Path(__file__).resolve().parents[1]
src = root / 'src'
stage = Path(sys.argv[1])
web = root / 'web'
license_text = (root / 'LICENSE').read_text(encoding='utf-8')


def encoded(data):
    return b64encode(data).decode('ascii')


def page(installable):
    html = (src / 'index.html').read_text(encoding='utf-8')
    html = html.replace('<!doctype html>', '<!doctype html>\n<!--\n' + license_text + '-->')
    logo = 'data:image/svg+xml;base64,' + encoded((src / 'tempo.svg').read_bytes())
    css = (src / 'style.css').read_text(encoding='utf-8')
    scripts = re.findall(r'<script defer src="([^"]+)"></script>', html)
    assert scripts == ['i18n.js', 'storage.js', 'app.js']
    js = '\n;\n'.join((src / name).read_text(encoding='utf-8') for name in scripts)
    js = js.replace('src="tempo.svg"', 'src="' + logo + '"')
    html = html.replace('href="tempo.svg"', 'href="' + logo + '"')
    if installable:
        js += '\n;\n' + (web / 'register.js').read_text(encoding='utf-8')
        html = html.replace('</head>', '  <link rel="manifest" href="manifest.webmanifest">\n</head>')
    assert '</script' not in js.lower() and '</style' not in css.lower()
    digest = encoded(sha256(js.encode('utf-8')).digest())
    html = html.replace("default-src 'self';", "default-src 'self'; img-src data: 'self'; "
                        "worker-src 'self'; script-src 'sha256-" + digest + "';")
    html = re.sub(r'  <script defer src="[^"]+"></script>\n', '', html)
    html = html.replace('<link rel="stylesheet" href="style.css">', '<style>' + css + '</style>')
    html = html.replace('<p>TimeLog…</p>',
        '<h1>TimeLog</h1><p>Se questa schermata resta visibile, apri il file in Chrome o in un altro browser con JavaScript attivo, fuori dall’anteprima.</p>'
        '<p lang="en">If this screen stays visible, open the file in a browser with JavaScript enabled, outside the file preview.</p>')
    html = html.replace('</body>', '<script>' + js + '</script>\n</body>')
    return html.encode('utf-8')


(stage / 'TimeLog.html').write_bytes(page(False))
files = {'index.html': page(True), 'LICENSE.txt': license_text.encode('utf-8')}
for name in ['manifest.webmanifest', 'LEGGIMI.txt', 'README.txt']:
    files[name] = (web / name).read_bytes()
for name in ['icon-192.png', 'icon-512.png']:
    files[name] = (stage / name).read_bytes()
worker = (web / 'sw.js').read_bytes()
version = sha256(b''.join(files.values()) + worker).hexdigest()[:16]
files['sw.js'] = worker.replace(b'BUILD_ID', version.encode('ascii'))
with zipfile.ZipFile(stage / 'TimeLog-Web.zip', 'w', compression=zipfile.ZIP_DEFLATED) as archive:
    for name, data in files.items():
        archive.writestr('TimeLog-Web/' + name, data)
