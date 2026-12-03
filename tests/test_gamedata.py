import pytest

import gamedata as g


# ------------------------------------------------------------ cálculos
def ctx_for(mini_bin, slot='Q'):
    return g.parse_bin(mini_bin)[slot]


def test_calculo_base_mas_estadistica(mini_bin):
    ctx = ctx_for(mini_bin)
    base, stats = g.eval_calc(ctx['calcs']['qdamage'], ctx)
    assert base == ('r', [10, 20, 30, 40, 50])
    assert stats[0]['stat'] == 'ad' and stats[0]['scope'] == 'bonus'
    assert stats[0]['val'] == ('r', [.5, .6, .7, .8, .9])


def test_interpolacion_por_nivel_cubre_18_niveles(mini_bin):
    ctx = ctx_for(mini_bin, 'P')
    kind, vals = g.eval_calc(ctx['calcs']['pcooldown'], ctx)[0]
    assert kind == 'l' and len(vals) == 18
    assert vals[0] == pytest.approx(22) and vals[-1] == pytest.approx(10)


# ------------------------------------------------------------ variables y plantillas


def test_render_var_calculo_genera_marcas(mini_bin):
    out = g.render_var('QDamage', ctx_for(mini_bin))
    assert out == '10 / 20 / 30 / 40 / 50 (+ {{S|ad|bonus|50 / 60 / 70 / 80 / 90}})'


def test_render_template_convierte_etiquetas_y_saltos():
    ctx = {'dv': {}, 'calcs': {}, 'n': 5, 'effects': [], 'cooldown': None, 'mana': None}
    out = g.render_template('A <status>Stun</status><br>B <foo>x</foo> <keywordMajor>All <i>Out</i></keywordMajor>', ctx)
    assert out == 'A {{t:cc}}Stun{{/t}}\nB x {{t:kw}}All Out{{/t}}'


# ------------------------------------------------------------ campeón completo
def test_build_champion_estructura(mini_bin, mini_cd):
    data = g.build_champion(mini_bin, mini_cd, lambda p: 'ICON:' + p.split('/')[-1])   # icon_url simulado
    assert data['_source'] == 'gamedata' and data['name'] == 'Mini'
    assert set(data['abilities']) == {'P', 'Q', 'W'}
    q = data['abilities']['Q'][0]
    assert q['icon'] == 'ICON:Q.png' and q['damageType'] == 'PHYSICAL_DAMAGE'
    assert q['cooldown']['modifiers'][0]['values'] == [10, 9, 8, 7, 6]
    assert q['cost']['modifiers'][0]['values'] == [50, 55, 60, 65, 70] and q['costType'] == 'Mana'
    assert q['ttNotes'] == ['Range grows with size.']
    assert '{{t:phys}}' in q['effects'][0]['description']


def test_campeon_sin_habilidades_lanza_error(mini_cd):
    doc = {'Characters/X/CharacterRecords/Root': {'spellNames': []}}
    with pytest.raises(g.Unsupported):
        g.build_champion(doc, mini_cd, lambda p: p)
