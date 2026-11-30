"""Comprobaciones de coherencia entre index.html, app.js y style.css (sin navegador)."""
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
HTML = (ROOT / 'index.html').read_text(encoding='utf-8')
JS = (ROOT / 'app.js').read_text(encoding='utf-8')
CSS = (ROOT / 'style.css').read_text(encoding='utf-8')


def test_todos_los_ids_que_usa_app_js_existen_en_index_html():
    used = set(re.findall(r"getElementById\('([\w-]+)'\)", JS))
    declared = set(re.findall(r'id="([\w-]+)"', HTML))
    assert used and used <= declared, f'faltan en index.html: {used - declared}'


def test_boton_de_menu_a_la_izquierda_e_idioma_a_la_derecha():
    assert re.search(r'\.menu-btn\s*{[^}]*left:\s*12px', CSS)
    assert re.search(r'\.lang-select\s*{[^}]*right:\s*12px', CSS)


def test_el_pie_incluye_el_nick():
    assert 'Hechisu' in HTML and 'Hechisu' in JS


def test_clases_de_color_usadas_en_la_leyenda_existen_en_css():
    types = {t for group in re.findall(r"\['\w+', \[([^\]]+)\]\]", JS.split('const LEGEND_GROUPS')[1].split('];')[0])
             for t in re.findall(r"'(\w+)'", group)}
    missing = [t for t in types if not re.search(rf'\.{t}\s*{{', CSS)]
    assert types and not missing, f'sin color en style.css: {missing}'