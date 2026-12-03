// Pruebas de la lógica pura de app.js (sin navegador). Ejecutar con:  node --test tests/js
const test = require('node:test');
const assert = require('node:assert');
const app = require('../../app.js');

test.beforeEach(() => { app.setLang('en'); app.setIcons(new Set(['ad', 'hp', 'ap', 'onhit', 'lethality', 'crit', 'critdmg', 'magicpen', 'armor'])); });

test('classifyStat distingue vida de curación y respeta el orden de reglas', () => {
  assert.strictEqual(app.classifyStat('bonus health'), 'hp');
  assert.strictEqual(app.classifyStat('healing'), 'heal');
  assert.strictEqual(app.classifyStat('armor penetration'), 'armorpen');   // % de penetración
  assert.strictEqual(app.classifyStat('lethality'), 'lethality');          // plana
  assert.strictEqual(app.classifyStat('critical strike damage'), 'critdmg');
  assert.strictEqual(app.classifyStat('crit chance'), 'crit');
  assert.strictEqual(app.classifyStat('magic resistance'), 'mr');
  assert.strictEqual(app.classifyStat('palabra cualquiera'), null);
});

test('classifyAttribute usa el tipo de daño de la habilidad cuando el nombre es genérico', () => {
  assert.strictEqual(app.classifyAttribute('Physical Damage'), 'phys');
  assert.strictEqual(app.classifyAttribute('Damage', 'MAGIC_DAMAGE'), 'magic');
  assert.strictEqual(app.classifyAttribute('Damage', ''), 'base');
  assert.strictEqual(app.classifyAttribute('Bonus Attack Damage'), 'ad');
});

test('formatValues: iguales, listas y rangos por nivel', () => {
  assert.deepStrictEqual(app.formatValues([5, 5, 5]), { text: '5', levels: 0 });
  assert.deepStrictEqual(app.formatValues([10, 20, 30]), { text: '10 / 20 / 30', levels: 0 });
  const lv = app.formatValues(Array.from({ length: 18 }, (_, i) => 22 - i));
  assert.deepStrictEqual(lv, { text: '22–5', levels: 18 });
  assert.strictEqual(app.formatValues([1.23456]).text, '1.23');
});

test('parseUnit: vida del objetivo, propia y escalados "por cada 100"', () => {
  const target = app.parseUnit("% of target's maximum health", true);
  assert.deepStrictEqual([target.type, target.scope, target.owner], ['hp', 'max', 'target']);
  const own = app.parseUnit('% bonus health', true);
  assert.deepStrictEqual([own.type, own.scope, own.owner], ['hp', 'bonus', 'self']);
  const per = app.parseUnit('% AP per 100 bonus health');
  assert.strictEqual(per.type, 'ap');
  assert.deepStrictEqual([per.per.n, per.per.type, per.per.scope], ['100', 'hp', 'bonus']);
});

test('parseUnit extrae el escalado entre paréntesis', () => {
  const u = app.parseUnit("% (+ 7% per 100 AP) of the target's maximum health", true);
  assert.strictEqual(u.type, 'hp');
  assert.strictEqual(u.inner.length, 1);
  assert.deepStrictEqual([u.inner[0].value, u.inner[0].per.n, u.inner[0].type], ['7', '100', 'ap']);
});

test('formulaChip: daño mágico al objetivo va en celeste y sin icono de vida propia', () => {
  const html = app.formulaChip({ values: [15], units: ["% of target's maximum health"] }, 1, 'Magic Damage');
  assert.match(html, /stat-chip magic/);
  assert.doesNotMatch(html, /hp\.png/);
  assert.match(html, /target's/);
});

test('formulaChip: escalado con estadística propia lleva su icono', () => {
  const html = app.formulaChip({ values: [60, 70], units: ['% bonus AD'] }, 1, 'Physical Damage');
  assert.match(html, /^\(\+ <span class="stat-chip ad scope-bonus"><img src="\/icons\/ad\.png"/);
  assert.match(html, /60 \/ 70%/);
});

test('renderRich convierte marcas del servidor en HTML', () => {
  const html = app.renderRich('{{t:phys}}10 (+ {{S|ad|bonus|60}}){{/t}} y {{L|4|10}}% <script>');
  assert.match(html, /<span class="phys">/);
  assert.match(html, /stat-chip ad scope-bonus/);
  assert.match(html, /4–10% <span class="lvl-tag">\(lvl 1-18\)<\/span>/);
  assert.match(html, /&lt;script&gt;/);                      // el texto se escapa
});

test('renderRich pinta icono delante de on-hit', () => {
  assert.match(app.renderRich('{{t:onhit}}on-hit{{/t}}'), /<img src="\/icons\/onhit\.png"/);
});

test('highlightDescription: tipo de daño, control de masas y vida del objetivo', () => {
  const html = app.highlightDescription("Deals 100 (+15% of the target's maximum health) magic damage and stuns.");
  assert.match(html, /<strong class="magic">magic damage<\/strong>/);
  assert.match(html, /<span class="cc">stuns<\/span>/);
  assert.match(html, /stat-chip magic[^"]*owner-target/);
});

test('publicPatch solo quita la V', () => {
  assert.strictEqual(app.publicPatch('V25.05'), '25.05');
});

test('la leyenda del menú tiene etiqueta para todos sus tipos en todos los idiomas', () => {
  for (const [code, T] of Object.entries(app.LANGS)) {
    for (const [, types] of app.LEGEND_GROUPS) {
      for (const type of types) {
        assert.ok(T.stat[type] || T.menu.effects[type], `${code}: falta etiqueta para ${type}`);
      }
    }
    for (const k of ['base', 'bonus', 'total', 'max', 'missing', 'current']) assert.ok(T.menu.scopes[k], `${code}: scope ${k}`);
    assert.ok(T.madeBy && T.menu.title && T.menu.aboutText);
  }
});

test('menuHtml incluye leyenda, explicación de modificadores y Acerca de', () => {
  const html = app.menuHtml();
  assert.match(html, /legend-chip ad/);
  assert.match(html, /<img src="\/icons\/ad\.png"/);
  assert.match(html, /What each modifier means/);
  assert.match(html, /Unofficial project/);
  app.setLang('es');
  assert.match(app.menuHtml(), /Leyenda de colores/);
});

test('penetración de armadura y letalidad comparten icono; los escalados llevan icono y nombre', () => {
  const pen = app.renderRich('{{S|armorpen|total|20 / 25}}');
  assert.match(pen, /stat-chip armorpen/);
  assert.match(pen, /<img src="\/icons\/lethality\.png"[^>]*>20 \/ 25% armor pen/);
  assert.match(app.renderRich('{{S|critdmg|total|100}}'), /<img src="\/icons\/critdmg\.png"[^>]*>100% crit damage/);
});

test('sin icono disponible se muestra la palabra de la estadística', () => {
  app.setIcons(new Set());
  assert.match(app.renderRich('{{S|armorpen|total|20}}'), /20% armor pen/);
});

test('un icono en línea seguido de su etiqueta se pinta una sola vez', () => {
  const html = app.renderRich('{{i:onhit}} {{t:onhit}}On-Hit{{/t}}');
  assert.strictEqual((html.match(/onhit\.png/g) || []).length, 1);
});

test('"health health": si el texto ya nombra la estadística, el escalado solo lleva icono', () => {
  const html = app.renderRich('{{S|hp|bonus|4}} max Health');
  assert.strictEqual((html.match(/hp\.png/g) || []).length, 1);
  assert.match(html, /4% <small class="scope-tag">bonus<\/small><\/span> max Health/);
  assert.doesNotMatch(html, /health<\/span> max Health/);
});

test('curación, escudo y energía no llevan icono en texto corrido (el de curación es el de poder de curación y escudo)', () => {
  app.setIcons(new Set(['heal', 'shield', 'energy', 'mana']));
  const rich = app.renderRich('Aatrox heals for 10%, gains a shield and Energy. Costs mana.');
  assert.doesNotMatch(rich, /heal\.png|shield\.png|energy\.png/);
  assert.match(rich, /mana\.png/);                                          // el maná sí
  const meraki = app.highlightDescription('Heals for 80% and gains energy.');
  assert.doesNotMatch(meraki, /<img/);
  assert.match(meraki, /stat-chip heal/);                                    // pero conservan su color
});

test('texto suelto: "Armor Penetration" y "Magic Penetration" llevan su icono', () => {
  assert.match(app.renderRich('gains 20% Armor Penetration'), /<img src="\/icons\/lethality\.png"[^>]*>Armor Penetration/);
  assert.match(app.renderRich('Magic Penetration'), /<img src="\/icons\/magicpen\.png"[^>]*>Magic Penetration/);
});

test('texto suelto: no se repite el icono tras uno ya mostrado ni dentro de etiquetas con icono', () => {
  const afterToken = app.renderRich('{{S|hp|bonus|4}} max Health');
  assert.strictEqual((afterToken.match(/hp\.png/g) || []).length, 1);
  const inTag = app.renderRich('{{t:armor}}10 armor{{/t}}');
  assert.strictEqual((inTag.match(/armor\.png/g) || []).length, 1);
});

test('los nombres de habilidad del campeón salen con su icono (como la wiki)', () => {
  app.setSpellRefs({ Q: [{ name: 'Steel Tempest', icon: 'q.png' }], E: [{ name: 'Sweeping Blade', icon: 'e.png' }] });
  const html = app.renderRich('If Steel Tempest is cast during Sweeping Blade, it dashes. &');
  assert.match(html, /<span class="spell-ref"><img class="spell-ref-icon" src="q\.png"[^>]*>Steel Tempest<\/span>/);
  assert.match(html, /src="e\.png"[^>]*>Sweeping Blade/);
  assert.match(html, /&amp;$/);
  app.setSpellRefs({});
});

test('la leyenda incluye los distintos controles de masas y las heridas graves', () => {
  assert.match(app.menuHtml(), /<dt class="cc">Blind<\/dt>.*Grievous Wounds/s);
  for (const cc of ['Suspension', 'Stasis', 'Berserk', 'Tether', 'Cripple', 'Sleep \\(Drowsy\\)']) assert.match(app.menuHtml(), new RegExp(cc));
  app.setLang('es');
  assert.match(app.menuHtml(), /Ceguera.*Heridas graves/s);
});

test('la leyenda explica cada estadística al pasar el ratón y llama a la curación "poder de curación y escudo"', () => {
  app.setIcons(new Set(['heal', 'shield']));
  const html = app.menuHtml();
  assert.doesNotMatch(html, /legend-chip shield">[^<]*<img/);          // el escudo no usa el icono de poder de curación
  assert.match(html, /<li title="Heal and shield power[^"]*"><span class="legend-chip heal">[^<]*<img[^>]*>Heal &amp; shield power/);
  assert.match(html, /title="Flat armor penetration/);
});