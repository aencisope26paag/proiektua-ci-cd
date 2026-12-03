import pytest

import gamedata as g
from conftest import calc, named, number, stat_by_dv


# ------------------------------------------------------------ números
@pytest.mark.parametrize('value, decimals, expected', [
    (10.0, None, '10'), (52.49999, None, '52.5'), (0.1 + 0.2, None, '0.3'), (-0.0, None, '0'),
    (1.23456, 1, '1.2'), (7, 0, '7'),
])
def test_num_redondea_y_quita_ceros(value, decimals, expected):
    assert g.num(value, decimals) == expected


def test_num_list_colapsa_valores_iguales():
    assert g.num_list([5, 5, 5]) == '5'
    assert g.num_list([10, 20, 30]) == '10 / 20 / 30'


def test_ranks_salta_el_indice_cero():
    assert g.ranks([0, 10, 20, 30, 40, 50, 60], 5) == [10, 20, 30, 40, 50]
    assert g.ranks([1, 2, 3], 5) == [1, 2, 3]          # lista corta: se usa tal cual


# ------------------------------------------------------------ cálculos
def ctx_for(mini_bin, slot='Q'):
    return g.parse_bin(mini_bin)[slot]


def test_calculo_base_mas_estadistica(mini_bin):
    ctx = ctx_for(mini_bin)
    base, stats = g.eval_calc(ctx['calcs']['qdamage'], ctx)
    assert base == ('r', [10, 20, 30, 40, 50])
    assert stats[0]['stat'] == 'ad' and stats[0]['scope'] == 'bonus'
    assert stats[0]['val'] == ('r', [.5, .6, .7, .8, .9])


def test_calculo_modificado_multiplica_base_y_estadisticas(mini_bin):
    ctx = ctx_for(mini_bin)
    base, stats = g.eval_calc(ctx['calcs']['qedgedamage'], ctx)
    assert base[1] == [15, 30, 45, 60, 75]
    assert stats[0]['val'][1][0] == pytest.approx(.75)


def test_interpolacion_por_nivel_cubre_18_niveles(mini_bin):
    ctx = ctx_for(mini_bin, 'P')
    kind, vals = g.eval_calc(ctx['calcs']['pcooldown'], ctx)[0]
    assert kind == 'l' and len(vals) == 18
    assert vals[0] == pytest.approx(22) and vals[-1] == pytest.approx(10)


def test_breakpoints_son_escalones():
    ctx = {'dv': {}, 'calcs': {}, 'n': 5, 'effects': []}
    part = {'__type': 'ByCharLevelBreakpointsCalculationPart', 'mLevel1Value': .55,
            'mBreakpoints': [{'mLevel': 6, 'mAdditionalBonusAtThisLevel': .05},
                             {'mLevel': 11, 'mAdditionalBonusAtThisLevel': .05}]}
    _kind, vals = g.eval_part(part, ctx)
    assert vals[0] == pytest.approx(.55) and vals[4] == pytest.approx(.55)
    assert vals[5] == pytest.approx(.60) and vals[10] == pytest.approx(.65)


def test_multiplicador_a_nivel_de_calculo():
    ctx = {'dv': {'base': [0, 16, 16, 16, 16, 16], 'ratio': [0, .013] * 3}, 'calcs': {}, 'n': 5, 'effects': []}
    c = calc([named('Base'), stat_by_dv('Ratio', 12, formula=2)], mMultiplier=number(0.01))
    base, stats = g.eval_calc(c, ctx)
    assert base[1][0] == pytest.approx(.16)
    assert stats[0]['stat'] == 'hp' and stats[0]['val'][1][0] == pytest.approx(.00013)


def test_parte_desconocida_lanza_unsupported():
    with pytest.raises(g.Unsupported):
        g.eval_part({'__type': 'AlgoRaroCalculationPart'}, {'dv': {}, 'calcs': {}, 'n': 5})


def test_estadistica_desconocida_se_etiqueta_con_su_codigo():
    ctx = {'dv': {'r': [0, 1, 1, 1, 1, 1]}, 'calcs': {}, 'n': 5, 'effects': []}
    _b, stats = g.eval_calc(calc([stat_by_dv('R', 99)]), ctx)
    assert stats[0]['stat'] == 'stat99'


@pytest.mark.parametrize('stat, coefs, expected_vals, per', [
    ('ad', [.6, .7], [60, 70], False),               # coeficiente normal -> porcentaje
    ('hp', [.00013], [1.3], True),                   # diminuto -> "por cada 100"
    ('ap', [.0004], [4.0], True),
])
def test_stat_display(stat, coefs, expected_vals, per):
    vals, is_per = g.stat_display(stat, coefs)
    assert is_per is per
    assert vals == pytest.approx(expected_vals)


# ------------------------------------------------------------ variables y plantillas
def test_render_var_lista_multiplicador_y_decimales(mini_bin):
    ctx = ctx_for(mini_bin)
    assert g.render_var('QBaseDamage', ctx) == '10 / 20 / 30 / 40 / 50'
    assert g.render_var('QSlow*-100', ctx) == '20 / 25 / 30 / 35 / 40'
    assert g.render_var('QADRatio*100', ctx) == '50 / 60 / 70 / 80 / 90'
    assert g.render_var('QADRatio.1*100', ctx) == '50.0 / 60.0 / 70.0 / 80.0 / 90.0'   # ".1" = un decimal


def test_render_var_calculo_genera_marcas(mini_bin):
    out = g.render_var('QDamage', ctx_for(mini_bin))
    assert out == '10 / 20 / 30 / 40 / 50 (+ {{S|ad|bonus|50 / 60 / 70 / 80 / 90}})'


def test_render_var_nivel_genera_rango(mini_bin):
    assert g.render_var('PDamage*100', ctx_for(mini_bin, 'P')) == '{{L|4|10}}'


def test_variable_sin_resolver_devuelve_interrogante_y_se_registra(mini_bin):
    ctx = ctx_for(mini_bin)
    assert g.render_var('NoExiste', ctx) == '?'
    assert 'NoExiste' in ctx['unresolved'][0]


def test_modificadores_internos_se_eliminan(mini_bin):
    assert g.render_var('SpellModifierDescriptionAppend', ctx_for(mini_bin)) == ''


def test_render_template_convierte_etiquetas_y_saltos():
    ctx = {'dv': {}, 'calcs': {}, 'n': 5, 'effects': [], 'cooldown': None, 'mana': None}
    out = g.render_template('A <status>Stun</status><br>B <foo>x</foo> <keywordMajor>All <i>Out</i></keywordMajor>', ctx)
    assert out == 'A {{t:cc}}Stun{{/t}}\nB x {{t:kw}}All Out{{/t}}'


def test_split_template_separa_notas_y_ambientacion(mini_bin, mini_cd):
    raw = mini_cd['spells'][0]['dynamicDescription']
    main, rules, flavor = g.split_template(raw, ctx_for(mini_bin))
    assert 'Range grows' not in main and 'Hello' not in main
    assert rules == ['Range grows with size.']
    assert flavor == '"Hello."'


# ------------------------------------------------------------ etiquetas y filas
@pytest.mark.parametrize('name, dmg, expected', [
    ('QEdgeDamage', 'PHYSICAL_DAMAGE', 'Edge Physical Damage'),
    ('Calc_Passive_Damage', 'MAGIC_DAMAGE', 'Passive Magic Damage'),
    ('MagicDamageReduction', 'MAGIC_DAMAGE', 'Magic Damage Reduction'),     # no duplica "Magic"
    ('TotalWShield', None, 'Shield'),                                        # sin 'Total' ni letra de tecla
    ('Calc_Minion_Execute_Amp', None, 'Minion Execute Amp'),
])
def test_calc_label(name, dmg, expected):
    assert g.calc_label(name, dmg) == expected


def test_pct_used_detecta_variables_multiplicadas_por_100():
    assert g.pct_used('x @PhysReduction*100@% y @Other@ z @Spell.A:B.1*100@') == {'physreduction', 'b'}


def test_build_leveling_omite_hashes_y_agrega_filas_de_tabla(mini_bin):
    rows = g.build_leveling(ctx_for(mini_bin), 'PHYSICAL_DAMAGE')
    labels = [r['attribute'] for r in rows]
    assert 'Physical Damage' in labels and 'Edge Physical Damage' in labels
    assert not any(l.startswith('{') for l in labels)
    slow = next(r for r in rows if r['attribute'] == 'Slow')          # fila de la tabla no cubierta por cálculos
    assert slow['modifiers'][0]['values'] == [20, 25, 30, 35, 40]
    dmg = next(r for r in rows if r['attribute'] == 'Physical Damage')
    assert dmg['modifiers'][1]['units'] == ['% bonus AD']


def test_porcentaje_por_nombre_con_fraccion():
    ctx = {'dv': {'x': [0, .125, .15, .175, .2, .225]}, 'calcs': {}, 'n': 5, 'effects': [],
           'own_calcs': {'physicaldamagereduction': calc([named('X')])},
           'calc_names': {'physicaldamagereduction': 'PhysicalDamageReduction'}, 'rows': []}
    row = g.calc_rows(ctx, None)[0][0]
    assert row['modifiers'][0]['values'][:2] == [12.5, 15.0] and row['modifiers'][0]['units'] == ['%']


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


def test_pasiva_con_enfriamiento_por_nivel(mini_bin, mini_cd):
    p = g.build_champion(mini_bin, mini_cd, lambda p: p)['abilities']['P'][0]
    values = p['cooldown']['modifiers'][0]['values']
    assert len(values) == 18 and values[0] == 22 and values[-1] == 10


def test_huecos_sin_resolver_quedan_registrados(mini_bin, mini_cd):
    data = g.build_champion(mini_bin, mini_cd, lambda p: p)
    assert 'W' in data['_unresolved'] and 'Nope' in data['_unresolved']['W'][0]
    assert 'Q' not in data['_unresolved']


def test_campeon_sin_habilidades_lanza_error(mini_cd):
    doc = {'Characters/X/CharacterRecords/Root': {'spellNames': []}}
    with pytest.raises(g.Unsupported):
        g.build_champion(doc, mini_cd, lambda p: p)


# ------------------------------------------------------------ nombres con hash (campeones nuevos)
def test_fnv1a_valores_estandar():
    assert g.fnv1a('') == 0x811c9dc5 and g.fnv1a('a') == 0xe40c292c
    assert g.fnv1a('QDamage') == g.fnv1a('qdamage')           # se calcula sobre minúsculas


def test_variable_con_nombre_hash_se_resuelve_y_etiqueta(mini_bin):
    """CommunityDragon aún no conoce el nombre: el .bin trae '{hash}' y la plantilla el nombre real."""
    spell = mini_bin['Characters/Mini/Spells/MiniQ']['mSpell']
    spell['mSpellCalculations'][g.hash_key('QNuevoDanio')] = spell['mSpellCalculations'].pop('QDamage')
    ctx = g.parse_bin(mini_bin)['Q']
    assert g.render_var('QNuevoDanio', ctx).startswith('10 / 20 / 30 / 40 / 50 (+ {{S|ad|bonus|')
    labels = [r['attribute'] for r in g.build_leveling(ctx, 'PHYSICAL_DAMAGE')]
    assert 'Nuevo Physical Damage' in labels or 'Nuevo Danio' in labels   # etiqueta con el nombre real, no con el hash
    assert not any(l.startswith('{') for l in labels)


def test_datavalue_con_hash_tambien_se_encuentra(mini_bin):
    spell = mini_bin['Characters/Mini/Spells/MiniQ']['mSpell']
    for dvx in spell['DataValues']:
        if dvx['name'] == 'QBaseDamage':
            dvx['name'] = g.hash_key('QBaseDamage')
    ctx = g.parse_bin(mini_bin)['Q']
    assert g.render_var('QBaseDamage', ctx) == '10 / 20 / 30 / 40 / 50'


# ------------------------------------------------------------ estadísticas 8/9, etiquetas, iconos y costes
def test_codigos_de_critico_conocidos():
    ctx = {'dv': {'r': [0, 1, 1, 1, 1, 1]}, 'calcs': {}, 'n': 5, 'effects': []}
    assert g.eval_calc(calc([stat_by_dv('R', 9)]), ctx)[1][0]['stat'] == 'critdmg'
    assert g.eval_calc(calc([stat_by_dv('R', 8)]), ctx)[1][0]['stat'] == 'crit'


@pytest.mark.parametrize('tag, cls', [
    ('scaleLethality', 'lethality'), ('scaleArmorPen', 'armorpen'), ('OnHit', 'onhit'), ('scaleBonusAD', 'ad'),
    ('scaleHealth', 'hp'), ('physicalDamage', 'phys'), ('etiquetaRara', None),
])
def test_tag_class(tag, cls):
    assert g.tag_class(tag) == cls


def test_icono_en_linea_de_la_plantilla():
    ctx = {'dv': {}, 'calcs': {}, 'n': 5, 'effects': [], 'cooldown': None, 'mana': None}
    assert g.render_template('%i:OnHit% On-Hit and %i:Zzz%x', ctx) == '{{i:onhit}} On-Hit and x'


def _con_coste(mini_bin, **cambios):
    spell = mini_bin['Characters/Mini/Spells/MiniQ']['mSpell']
    spell.update(cambios)
    return g.parse_bin(mini_bin)['Q']


def test_coste_en_vida_desde_un_calculo(mini_bin):
    spell = mini_bin['Characters/Mini/Spells/MiniQ']['mSpell']
    spell['mana'] = [0, 0, 0, 0, 0, 0, 0]
    spell['mSpellCalculations']['HealthCostTooltip'] = calc([{'__type': 'StatByCoefficientCalculationPart',
                                                              'mStat': 14, 'mCoefficient': 0.08}])
    cost = g.health_cost(g.parse_bin(mini_bin)['Q'])
    assert cost['modifiers'][0]['values'] == [8.0] and cost['modifiers'][0]['units'] == ['%']


def test_coste_en_vida_desde_un_valor_plano(mini_bin):
    spell = mini_bin['Characters/Mini/Spells/MiniQ']['mSpell']
    spell['DataValues'].append({'name': 'HealthCost', 'values': [0, 30, 40, 50, 60, 70, 70]})
    assert g.health_cost(g.parse_bin(mini_bin)['Q'])['modifiers'][0]['values'] == [30, 40, 50, 60, 70]


def test_champion_con_coste_en_vida_y_sin_mana(mini_bin, mini_cd):
    spell = mini_bin['Characters/Mini/Spells/MiniQ']['mSpell']
    spell['mana'] = [0, 0, 0, 0, 0, 0, 0]
    spell['DataValues'].append({'name': 'HealthCost', 'values': [0, 30, 40, 50, 60, 70, 70]})
    q = g.build_champion(mini_bin, mini_cd, lambda p: p)['abilities']['Q'][0]
    assert q['costType'] == 'Health' and q['cost']['modifiers'][0]['values'][0] == 30


def test_recurso_sin_arType_es_mana(mini_bin, mini_cd):
    mini_bin['Characters/Mini/CharacterRecords/Root']['primaryAbilityResource'] = {}     # el 0 no se guarda
    q = g.build_champion(mini_bin, mini_cd, lambda p: p)['abilities']['Q'][0]
    assert q['costType'] == 'Mana'


def test_energia_con_coste_variable_conserva_el_tipo(mini_bin, mini_cd):
    mini_bin['Characters/Mini/CharacterRecords/Root']['primaryAbilityResource'] = {'arType': 1}
    mini_bin['Characters/Mini/Spells/MiniQ']['mSpell']['mana'] = [0, 110, 100, 90, 80, 70, 70]
    q = g.build_champion(mini_bin, mini_cd, lambda p: p)['abilities']['Q'][0]
    assert q['costType'] == 'Energy' and q['cost']['modifiers'][0]['values'] == [110, 100, 90, 80, 70]


# ------------------------------------------------------------ robustez y casos de Akali/Shen/Yasuo/Zac/Yunara
def test_datavalue_sin_values_no_rompe_el_campeon(mini_bin, mini_cd):
    mini_bin['Characters/Mini/Spells/MiniQ']['mSpell']['DataValues'].append({'name': 'SinCifras'})
    data = g.build_champion(mini_bin, mini_cd, lambda p: p)             # antes: KeyError 'values'
    assert 'Q' in data['abilities']
    ctx = g.parse_bin(mini_bin)['Q']
    assert g.render_var('SinCifras', ctx) == '?' and 'sin cifras' in ctx['unresolved'][0]


def test_una_habilidad_con_datos_rotos_no_tumba_al_campeon(mini_bin, mini_cd, monkeypatch):
    original = g.build_leveling

    def roto(ctx, dmg=None):
        if ctx['dv'].get('wshield'):
            raise RuntimeError('datos raros')
        return original(ctx, dmg)
    monkeypatch.setattr(g, 'build_leveling', roto)
    data = g.build_champion(mini_bin, mini_cd, lambda p: p)
    assert set(data['abilities']) == {'P', 'Q', 'W'}
    assert data['abilities']['W'][0]['name'] == 'Wall'
    assert 'RuntimeError' in data['_unresolved']['W'][0]


def test_lectura_de_estadistica_no_genera_linea_de_formula(mini_bin):
    """'CurrentCritDamage' = 100% de la estadística: no es un escalado, solo ruido en las fórmulas."""
    spell = mini_bin['Characters/Mini/Spells/MiniQ']['mSpell']
    spell['mSpellCalculations']['CurrentCritDamage'] = calc([{'__type': 'StatByCoefficientCalculationPart',
                                                              'mStat': 9, 'mCoefficient': 1.0}])
    labels = [r['attribute'] for r in g.build_leveling(g.parse_bin(mini_bin)['Q'], None)]
    assert not any('Crit' in l for l in labels)


def test_un_solo_icono_con_icono_en_linea_y_etiqueta():
    ctx = {'dv': {}, 'calcs': {}, 'n': 5, 'effects': [], 'cooldown': None, 'mana': None}
    assert g.render_template('%i:OnHit% <OnHit>On-Hit</OnHit>', ctx) == '{{t:onhit}}On-Hit{{/t}}'
    assert g.render_template('<OnHit>%i:OnHit% On-Hit</OnHit>', ctx) == '{{t:onhit}}On-Hit{{/t}}'


def test_coste_en_vida_actual_como_zac(mini_bin):
    spell = mini_bin['Characters/Mini/Spells/MiniQ']['mSpell']
    spell['mana'] = [0, 0, 0, 0, 0, 0, 0]
    spell['mSpellCalculations']['HealthCostTooltip'] = calc([{'__type': 'StatByCoefficientCalculationPart',
                                                              'mStat': 14, 'mCoefficient': 0.08}])
    cost = g.health_cost(g.parse_bin(mini_bin)['Q'])
    assert cost['scope'] == 'current' and cost['modifiers'][0]['values'] == [8.0]


def test_campeon_con_valores_incompletos_conserva_la_redaccion_de_main(mini_bin, mini_cd):
    assert g.build_champion(mini_bin, mini_cd, lambda p: p)['_legacyText'] is False
    mini_bin['Characters/Mini/Spells/MiniQ']['mSpell']['DataValues'].append({'name': 'SinCifras'})
    assert g.build_champion(mini_bin, mini_cd, lambda p: p)['_legacyText'] is True