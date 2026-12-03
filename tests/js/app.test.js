// Pruebas de la lógica pura de app.js (sin navegador). Ejecutar con:  node --test tests/js
const test = require('node:test');
const assert = require('node:assert');
const app = require('../../app/app.js');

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

test('formatValues: iguales, listas y rangos por nivel', () => {
  assert.deepStrictEqual(app.formatValues([5, 5, 5]), { text: '5', levels: 0 });
  assert.deepStrictEqual(app.formatValues([10, 20, 30]), { text: '10 / 20 / 30', levels: 0 });
  const lv = app.formatValues(Array.from({ length: 18 }, (_, i) => 22 - i));
  assert.deepStrictEqual(lv, { text: '22–5', levels: 18 });
  assert.strictEqual(app.formatValues([1.23456]).text, '1.23');
});

test('renderRich convierte marcas del servidor en HTML', () => {
  const html = app.renderRich('{{t:phys}}10 (+ {{S|ad|bonus|60}}){{/t}} y {{L|4|10}}% <script>');
  assert.match(html, /<span class="phys">/);
  assert.match(html, /stat-chip ad scope-bonus/);
  assert.match(html, /4–10% <span class="lvl-tag">\(lvl 1-18\)<\/span>/);
  assert.match(html, /&lt;script&gt;/);                      // el texto se escapa
});

test('highlightDescription: tipo de daño, control de masas y vida del objetivo', () => {
  const html = app.highlightDescription("Deals 100 (+15% of the target's maximum health) magic damage and stuns.");
  assert.match(html, /<strong class="magic">magic damage<\/strong>/);
  assert.match(html, /<span class="cc">stuns<\/span>/);
  assert.match(html, /stat-chip magic[^"]*owner-target/);
});
