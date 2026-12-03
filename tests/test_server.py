"""Pruebas de la API del servidor. No usan internet: `server.fetch_json` se sustituye por datos de ejemplo."""
import json
import threading
import urllib.error
import urllib.request
from http.server import ThreadingHTTPServer

import pytest

import server


def test_fetch_json_reintenta_una_vez_los_timeouts(monkeypatch):
    calls = []

    def slow(*a, **k):
        calls.append(1)
        raise TimeoutError('lento')
    monkeypatch.setattr(server.urllib.request, 'urlopen', slow)
    with pytest.raises(TimeoutError):
        server.fetch_json('http://x')
    assert len(calls) == 2


# ------------------------------------------------------------ API HTTP con servidor real en un hilo
SUMMARY = [{'id': 1, 'alias': 'Mini', 'name': 'Mini'}, {'id': 2000, 'alias': 'Skin', 'name': 'No campeón'}]
MERAKI_MINI = {'name': 'Mini', 'title': 'Meraki', 'abilities': {'Q': [{'name': 'Q', 'effects': [
    {'description': 'Meraki text', 'leveling': []}]}]}}


@pytest.fixture
def api(monkeypatch, mini_bin, mini_cd):
    state = {'bin_ok': True, 'urls': []}

    def fake_fetch(url, timeout=30, retries=1):
        state['urls'].append(url)
        if url.endswith('champion-summary.json'):
            return SUMMARY
        if url.endswith('content-metadata.json'):
            return {'version': '16.22.1.1'}
        if url.endswith('/mini/mini.bin.json'):
            if not state['bin_ok']:
                raise urllib.error.HTTPError(url, 404, 'nf', {}, None)
            return mini_bin
        if '/champions/1.json' in url:
            return mini_cd
        if 'merakianalytics' in url and url.endswith('/Mini.json'):
            return json.loads(json.dumps(MERAKI_MINI))
        raise urllib.error.HTTPError(url, 404, 'nf', {}, None)

    monkeypatch.setattr(server, 'fetch_json', fake_fetch)
    httpd = ThreadingHTTPServer(('127.0.0.1', 0), server.Handler)
    threading.Thread(target=httpd.serve_forever, kwargs={'poll_interval': 0.01}, daemon=True).start()
    base = f'http://127.0.0.1:{httpd.server_address[1]}'

    def get(path):
        try:
            with urllib.request.urlopen(base + path, timeout=5) as r:
                return r.status, r.read()
        except urllib.error.HTTPError as e:
            return e.code, e.read()

    get.state = state
    yield get
    httpd.shutdown()
    httpd.server_close()


def test_lista_filtra_ids_que_no_son_campeones(api):
    status, body = api('/api/list?lang=en')
    data = json.loads(body)['data']
    assert status == 200 and list(data) == ['Mini'] and data['Mini']['numId'] == 1


def test_campeon_desde_datos_del_juego(api):
    status, body = api('/api/champion/Mini_1?lang=en')
    data = json.loads(body)
    assert status == 200 and data['_source'] == 'gamedata'
    assert set(data['abilities']) == {'P', 'Q', 'W'}


def test_campeon_se_cachea(api):
    api('/api/champion/Mini_1')
    n = len(api.state['urls'])
    api('/api/champion/Mini_1')
    assert len(api.state['urls']) == n                          # la segunda vez no hay descargas nuevas


def test_respaldo_en_meraki_si_fallan_los_datos_del_juego(api):
    api.state['bin_ok'] = False
    data = json.loads(api('/api/champion/Mini_1')[1])
    assert data['_source'] == 'meraki'


@pytest.mark.parametrize('path, status', [
    ('/api/champion/Mini', 400),            # falta el id numérico
    ('/api/champion/../etc_1', 400),        # intento de salirse de la ruta
    ('/api/nope', 404),
    ('/', 200),                             # sirve index.html
    ('/app.js', 200),
])
def test_rutas_y_errores(api, path, status):
    assert api(path)[0] == status
