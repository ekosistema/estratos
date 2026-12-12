"""Verificación opcional de los PDF: genera cada ruta de dist/ con Chrome sin interfaz y comprueba que
todas las hojas llevan cabecera, pie y licencia, y que ningún enlace apunta a localhost.
Requiere Chrome y PyMuPDF (pip install pymupdf). Uso: sirve dist/ (npm run preview -- --port 4399) y
ejecuta: python scripts/check-pdf.py [puerto]"""
import os, subprocess, sys, tempfile, pathlib
from concurrent.futures import ThreadPoolExecutor
import pymupdf

PUERTO = sys.argv[1] if len(sys.argv) > 1 else '4399'
DIST = pathlib.Path(__file__).resolve().parent.parent / 'dist'
CHROME = os.environ.get('CHROME', r'C:\Program Files\Google\Chrome\Application\chrome.exe')
OBLIGATORIO = ['Guía en línea', 'proyecto de', 'Licencia']
OMITIR = {'.', '', '404'}  # la portada y el 404 no se exportan

rutas = sorted(str(p.parent.relative_to(DIST)).replace(os.sep, '/') for p in DIST.rglob('index.html'))
rutas = [r for r in rutas if r not in OMITIR and not r.startswith('_')]
tmp = pathlib.Path(tempfile.mkdtemp())

def probar(ruta):
    pdf = tmp / (ruta.replace('/', '_') + '.pdf')
    subprocess.run([CHROME, '--headless=new', '--disable-gpu', '--no-pdf-header-footer', f'--print-to-pdf={pdf}',
                    f'http://localhost:{PUERTO}/{ruta}/'], capture_output=True, timeout=120)
    if not pdf.exists():
        return ruta, ['no se generó el PDF']
    d = pymupdf.open(pdf)
    fallos = []
    sin = [i + 1 for i, p in enumerate(d) if not all(t in p.get_text() for t in OBLIGATORIO)]
    if sin:
        fallos.append(f'hojas sin cabecera, pie o licencia: {sin}')
    enlaces = [l['uri'] for p in d for l in p.get_links() if 'uri' in l]
    if any('localhost' in u for u in enlaces):
        fallos.append('enlaces a localhost')
    return ruta, fallos

with ThreadPoolExecutor(4) as ex:
    resultados = list(ex.map(probar, rutas))
malas = [(r, f) for r, f in resultados if f]
print(f'{len(rutas)} rutas, {len(malas)} con problemas')
for r, f in malas:
    print(' ', r, '→', '; '.join(f))
sys.exit(1 if malas else 0)
