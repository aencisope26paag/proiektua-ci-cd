"""Comprobaciones de coherencia entre index.html, app.js y style.css (sin navegador)."""
import re
from pathlib import Path

APP = Path(__file__).resolve().parent.parent / 'app'
HTML = (APP / 'index.html').read_text(encoding='utf-8')
JS = (APP / 'app.js').read_text(encoding='utf-8')
CSS = (APP / 'style.css').read_text(encoding='utf-8')


def test_todos_los_ids_que_usa_app_js_existen_en_index_html():
    used = set(re.findall(r"getElementById\('([\w-]+)'\)", JS))
    declared = set(re.findall(r'id="([\w-]+)"', HTML))
    assert used and used <= declared, f'faltan en index.html: {used - declared}'
