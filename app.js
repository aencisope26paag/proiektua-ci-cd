'use strict';

/* ======================================================================
 *  Textos de la interfaz. Para añadir un idioma: copia este objeto en LANGS.
 * ==================================================================== */
const LANGS = {
  es: {
    post: true, // en español el modificador va detrás: "vida adicional propia"
    cooldown: 'Enfriamiento', recharge: 'Recarga', passive: 'Pasiva', cost: 'Coste', noCost: 'Sin coste',
    charges: 'Cargas', lvl: 'nv.', lastChanged: 'Último cambio: Parche', loadingChamp: 'Cargando datos de habilidades...',
    searchPlaceholder: "Buscar campeón (ej. K'Sante, Aatrox, Zed, Tahm Kench)...",
    errList: 'Error cargando la lista de campeones', errChamp: 'No se pudo cargar',
    footer: 'Datos del cliente: Parche', fallbackNote: 'Datos de respaldo (CommunityDragon): sin desglose de escalados.',
    per: 'por cada', note: 'Nota',
    merakiSpell: 'Descripción de respaldo (Meraki, en inglés): puede estar desfasada. Las líneas de fórmulas son del juego.',
    madeBy: 'Hecho por',
    menu: {
      title: 'Menú', close: 'Cerrar', legend: 'Leyenda de colores', about: 'Acerca de',
      groups: { offense: 'Ofensivas', defense: 'Defensivas', utility: 'Utilidad y recursos', effects: 'Daño y efectos' },
      effects: { phys: 'daño físico', magic: 'daño mágico', true: 'daño verdadero', cc: 'control de masas' },
      ccTitle: 'Control de masas y debilitamientos',
      ccGroups: { hard: 'Control fuerte (no puede actuar)', soft: 'Control suave', debuff: 'Debilitamientos' },
      cc: {
        hard: [['Aturdimiento', 'No puede moverse, atacar ni lanzar habilidades.'],
               ['Derribo aéreo (por los aires)', 'Queda en el aire y no puede actuar. La tenacidad no lo reduce.'],
               ['Empuje', 'Desplazamiento forzado; la tenacidad no lo reduce.'],
               ['Suspensión', 'Retenido en el aire sin poder actuar. La tenacidad y las limpiezas sí funcionan.'],
               ['Supresión', 'No puede actuar ni lanzar hechizos. Sin tenacidad ni Limpiar; solo lo quita Quicksilver.'],
               ['Estasis', 'Invulnerable y sin poder actuar. La tenacidad no lo reduce.'],
               ['Provocación', 'Obligado a ir hacia quien provoca y atacarlo; no puede lanzar.'],
               ['Encanto', 'Camina hacia quien lo encanta; no puede atacar ni lanzar.'],
               ['Miedo / Huida', 'Obligado a alejarse; no puede atacar ni lanzar.'],
               ['Frenesí', 'Obligado a atacar a la unidad más cercana; no puede lanzar.'],
               ['Sueño (Somnolencia)', 'Primero ralentiza y luego aturde; se despierta al recibir daño.'],
               ['Polimorfia', 'Ralentizado, sin poder atacar ni lanzar.']],
        soft: [['Ralentización', 'Reduce la velocidad de movimiento (la resistencia a ralentizaciones baja el %, no la duración).'],
               ['Inmovilización', 'No puede moverse, pero sí atacar y lanzar (bloquea movilidad y Flash).'],
               ['Atadura', 'Libre hasta salir de su rango; romperla activa su efecto final.'],
               ['Anclado', 'No puede usar movilidad ni Flash; sí atacar y lanzar.'],
               ['Silencio', 'No puede lanzar habilidades (incluye Flash y teletransportes).'],
               ['Ceguera', 'Sus ataques básicos fallan.'],
               ['Miopía', 'Reduce su rango de visión.'],
               ['Desarme', 'No puede hacer ataques básicos.'],
               ['Incapacitación', 'Reduce su velocidad de ataque.']],
        debuff: [['Heridas graves', 'Reduce un 40% la curación y regeneración que recibe (no se acumula).']],
      },
      statHelp: {
        ad: 'Daño de ataque. El adicional es lo que dan objetos, runas y habilidades; el base es el propio del campeón.',
        ap: 'Poder de habilidad: mejora el daño mágico, las curaciones y los escudos de sus habilidades.',
        as: 'Velocidad de ataque: ataques por segundo (tope de 2,5 salvo efectos concretos).',
        crit: 'Probabilidad de golpe crítico (por encima del 100% se pierde, salvo excepciones como Yasuo, Yone o Zeri).',
        critdmg: 'Daño de golpe crítico: base 175% del daño de ataque.',
        lethality: 'Penetración de armadura plana: 1 de letalidad ignora 1 de armadura.',
        armorpen: 'Penetración de armadura porcentual: ignora ese % de la armadura; no baja de 0.',
        magicpen: 'Penetración mágica (plana o %): ignora esa parte de la resistencia mágica; no baja de 0.',
        hp: 'Vida. Máxima = base + adicional; faltante = máxima − actual.',
        hpregen: 'Regeneración de vida (se aplica cada 0,5 s).',
        armor: 'Armadura: cada punto es +1% de vida efectiva contra el daño físico.',
        mr: 'Resistencia mágica: cada punto es +1% de vida efectiva contra el daño mágico.',
        tenacity: 'Reduce la duración de casi todo el control de masas (mínimo 0,3 s). No afecta a aéreos, supresión ni estasis.',
        mana: 'Maná: recurso que gastan las habilidades.',
        energy: 'Energía: recurso de algunos campeones; se regenera rápido.',
        haste: 'Aceleración de habilidades: enfriamiento = base × 100 / (100 + aceleración).',
        ms: 'Velocidad de movimiento (con topes suaves por encima de 415).',
        range: 'Alcance de ataque.',
        vamp: 'Omnisucción: cura un % de todo el daño infligido. El robo de vida solo cura del daño físico de ataques.',
        heal: 'Poder de curación y escudo: aumenta las curaciones y los escudos que das.',
        shield: 'Escudo: absorbe daño después de aplicar armadura o RM; se consume antes el que caduca antes.',
        onhit: 'Al impacto: efecto extra de cada ataque básico (no se multiplica con críticos).',
        phys: 'Daño físico: lo reduce la armadura.',
        magic: 'Daño mágico: lo reduce la resistencia mágica.',
        true: 'Daño verdadero: ignora armadura, resistencia mágica y casi toda reducción de daño.',
        cc: 'Control de masas: mira la lista de abajo.',
      },
      scopesTitle: 'Qué significa cada modificador',
      scopes: {
        base: 'valor base del campeón, sin objetos ni bonus',
        bonus: 'solo lo que añaden objetos, runas, habilidades y mejoras externas',
        total: 'base + adicional (sin etiqueta)',
        max: 'valor máximo (p. ej. vida máxima)',
        missing: 'lo que falta hasta el máximo',
        current: 'valor en este momento',
      },
      ownersTitle: 'De quién es la estadística',
      owners: { self: 'del propio campeón que lanza la habilidad', target: 'del objetivo que recibe el efecto' },
      aboutText: 'Consulta rápida de las habilidades de League of Legends, inspirada en los tooltips ampliados del juego (tecla Shift). Las cifras y fórmulas se leen de los ficheros del juego (CommunityDragon); Meraki Analytics solo se usa como respaldo.',
      disclaimer: 'Proyecto no oficial: no está afiliado ni respaldado por Riot Games.',
      source: 'Código fuente',
    },
    merakiForm: 'Forma alternativa (datos de Meraki, en inglés): pueden estar desfasados.',
    merakiChamp: 'Datos de respaldo (Meraki): pueden estar desfasados varios meses. No se pudieron leer los datos del juego.',
    behind: live => `el parche en vivo es el ${live}; los datos del juego pueden ir un parche por detrás`,
    units: { second: 's', seconds: 's', units: 'uds.' },
    attrs: {
      'damage': 'Daño', 'magic damage': 'Daño mágico', 'physical damage': 'Daño físico', 'true damage': 'Daño verdadero',
      'total damage': 'Daño total', 'bonus damage': 'Daño adicional', 'minimum damage': 'Daño mínimo',
      'maximum damage': 'Daño máximo', 'bonus magic damage': 'Daño mágico adicional',
      'bonus physical damage': 'Daño físico adicional', 'bonus true damage': 'Daño verdadero adicional',
      'total magic damage': 'Daño mágico total', 'total physical damage': 'Daño físico total',
      'damage per second': 'Daño por segundo', 'damage reduction': 'Reducción de daño',
      'heal': 'Curación', 'healing': 'Curación', 'total heal': 'Curación total', 'increased healing': 'Curación aumentada',
      'heal amount': 'Cantidad de curación', 'bonus healing': 'Curación adicional',
      'shield': 'Escudo', 'shield strength': 'Fuerza del escudo', 'shield amount': 'Cantidad de escudo',
      'total shield': 'Escudo total', 'slow': 'Ralentización', 'cooldown': 'Enfriamiento',
      'cooldown reduction': 'Reducción de enfriamiento', 'cooldown refund': 'Reembolso de enfriamiento',
      'mana cost': 'Coste de maná', 'energy cost': 'Coste de energía', 'cost': 'Coste', 'mana restored': 'Maná restaurado',
      'range': 'Alcance', 'cast range': 'Alcance de lanzamiento', 'duration': 'Duración',
      'stun duration': 'Duración del aturdimiento', 'slow duration': 'Duración de la ralentización',
      'shield duration': 'Duración del escudo', 'root duration': 'Duración de la inmovilización',
      'movement speed': 'Velocidad de movimiento', 'bonus movement speed': 'Velocidad de movimiento adicional',
      'attack speed': 'Velocidad de ataque', 'bonus attack speed': 'Velocidad de ataque adicional',
      'attack damage': 'Daño de ataque', 'bonus attack damage': 'Daño de ataque adicional',
      'ability power': 'Poder de habilidad', 'armor': 'Armadura', 'bonus armor': 'Armadura adicional',
      'magic resistance': 'Resistencia mágica', 'bonus magic resistance': 'Resistencia mágica adicional',
      'armor reduction': 'Reducción de armadura', 'magic resistance reduction': 'Reducción de resistencia mágica',
      'health': 'Vida', 'bonus health': 'Vida adicional', 'maximum health': 'Vida máxima',
      'critical strike chance': 'Prob. de golpe crítico', 'critical strike damage': 'Daño de golpe crítico',
      'damage amplification': 'Amplificación de daño', 'bonus damage amplification': 'Amplificación de daño adicional',
    },
    owner: { self: 'propia', target: 'del objetivo' },
    scope: { base: 'base', bonus: 'adicional', total: 'total', max: 'máx.', missing: 'faltante', current: 'actual' },
    stat: {
      ad: 'AD', ap: 'AP', as: 'vel. de ataque', crit: 'prob. crítico', critdmg: 'daño crítico', lethality: 'letalidad',
      armorpen: 'pen. de armadura', magicpen: 'pen. mágica',
      hp: 'vida', hpregen: 'reg. de vida', armor: 'armadura', mr: 'RM', tenacity: 'tenacidad', mana: 'maná',
      energy: 'energía', haste: 'celeridad', ms: 'vel. de mov.', range: 'alcance', vamp: 'robo de vida',
      heal: 'poder de curación y escudo', shield: 'escudo', onhit: 'on-hit',
    },
  },
  en: {
    post: false,
    cooldown: 'Cooldown', recharge: 'Recharge', passive: 'Passive', cost: 'Cost', noCost: 'No cost',
    charges: 'Charges', lvl: 'lvl', lastChanged: 'Last changed: Patch', loadingChamp: 'Loading ability data...',
    searchPlaceholder: "Search champion (e.g. K'Sante, Aatrox, Zed, Tahm Kench)...",
    errList: 'Error loading champion list', errChamp: 'Could not load',
    footer: 'Client data: Patch', fallbackNote: 'Fallback data (CommunityDragon): no scaling breakdown.',
    per: 'per', note: 'Note',
    madeBy: 'Made by',
    menu: {
      title: 'Menu', close: 'Close', legend: 'Color legend', about: 'About',
      groups: { offense: 'Offensive', defense: 'Defensive', utility: 'Utility & resources', effects: 'Damage & effects' },
      effects: { phys: 'physical damage', magic: 'magic damage', true: 'true damage', cc: 'crowd control' },
      ccTitle: 'Crowd control & debuffs',
      ccGroups: { hard: 'Hard CC (cannot act)', soft: 'Soft CC', debuff: 'Debuffs' },
      cc: {
        hard: [['Stun', 'Cannot move, attack or cast.'],
               ['Knock up (airborne)', 'Lifted into the air and unable to act. Tenacity does not reduce it.'],
               ['Knock back', 'Forced displacement; tenacity does not reduce it.'],
               ['Suspension', 'Held in the air, unable to act. Tenacity and cleanses work on it.'],
               ['Suppression', 'Cannot act or cast spells. No tenacity or Cleanse; only Quicksilver-type effects remove it.'],
               ['Stasis', 'Invulnerable and unable to act. Tenacity does not reduce it.'],
               ['Taunt', 'Forced to walk toward and attack the taunter; cannot cast.'],
               ['Charm', 'Walks toward the charmer; cannot attack or cast.'],
               ['Fear / Flee', 'Forced to run away; cannot attack or cast.'],
               ['Berserk', 'Forced to attack the nearest unit; cannot cast.'],
               ['Sleep (Drowsy)', 'First slows, then stuns; wakes up when damaged.'],
               ['Polymorph', 'Slowed, unable to attack or cast.']],
        soft: [['Slow', 'Reduces movement speed (slow resist lowers the %, not the duration).'],
               ['Root (snare)', 'Cannot move, but can still attack and cast (blocks movement abilities and Flash).'],
               ['Tether', 'Free until you leave its range; breaking it triggers its final effect.'],
               ['Grounded', 'Cannot dash or Flash; can still attack and cast.'],
               ['Silence', 'Cannot cast abilities (including Flash and teleports).'],
               ['Blind', 'Basic attacks miss.'],
               ['Nearsight', 'Vision range reduced.'],
               ['Disarm', 'Cannot basic attack.'],
               ['Cripple', 'Attack speed reduced.']],
        debuff: [['Grievous Wounds', 'Reduces the healing and regeneration received by 40% (does not stack).']],
      },
      statHelp: {
        ad: "Attack damage. Bonus is what items, runes and abilities add; base is the champion's own.",
        ap: 'Ability power: increases the magic damage, healing and shields of abilities.',
        as: 'Attack speed: attacks per second (capped at 2.5 unless an effect says otherwise).',
        crit: 'Critical strike chance (anything above 100% is lost, except for Yasuo, Yone, Zeri and similar).',
        critdmg: 'Critical strike damage: 175% of attack damage by default.',
        lethality: 'Flat armor penetration: 1 lethality ignores 1 armor.',
        armorpen: "Percent armor penetration: ignores that % of the target's armor; cannot reduce it below 0.",
        magicpen: "Magic penetration (flat or %): ignores that part of the target's magic resistance; cannot reduce it below 0.",
        hp: 'Health. Max = base + bonus; missing = max − current.',
        hpregen: 'Health regeneration (applied every 0.5 s).',
        armor: 'Armor: each point is +1% effective health against physical damage.',
        mr: 'Magic resistance: each point is +1% effective health against magic damage.',
        tenacity: 'Reduces the duration of most crowd control (never below 0.3 s). Airborne, suppression and stasis ignore it.',
        mana: 'Mana: the resource abilities spend.',
        energy: 'Energy: the resource of some champions; regenerates quickly.',
        haste: 'Ability haste: cooldown = base × 100 / (100 + haste).',
        ms: 'Movement speed (soft caps above 415).',
        range: 'Attack range.',
        vamp: 'Omnivamp heals a % of all damage dealt. Life steal only heals from physical damage of attacks.',
        heal: 'Heal and shield power: increases the healing and shields you give.',
        shield: 'Shield: absorbs damage after armor or MR; the one expiring soonest is used first.',
        onhit: 'On-hit: extra effect of each basic attack (does not multiply with crits).',
        phys: 'Physical damage: reduced by armor.',
        magic: 'Magic damage: reduced by magic resistance.',
        true: 'True damage: ignores armor, magic resistance and most damage reduction.',
        cc: 'Crowd control: see the list below.',
      },
      scopesTitle: 'What each modifier means',
      scopes: {
        base: "the champion's own value, without items or bonuses",
        bonus: 'only what items, runes, abilities and external upgrades add',
        total: 'base + bonus (shown without a label)',
        max: 'the maximum value (e.g. maximum health)',
        missing: 'what is missing up to the maximum',
        current: 'the value right now',
      },
      ownersTitle: 'Whose stat it is',
      owners: { self: 'the champion casting the ability', target: 'the target receiving the effect' },
      aboutText: 'Quick reference for League of Legends abilities, inspired by the in-game extended (Shift) tooltips. Numbers and formulas are read from the game files (CommunityDragon); Meraki Analytics is only used as a fallback.',
      disclaimer: 'Unofficial project: not affiliated with or endorsed by Riot Games.',
      source: 'Source code',
    },
    merakiForm: 'Alternate form (Meraki data): may be outdated.',
    merakiChamp: 'Fallback data (Meraki): may be several months out of date. The game data could not be read.',
    behind: live => `live patch is ${live}; the game data may be one patch behind`,
    merakiSpell: 'Fallback description (Meraki): may be outdated. Formula lines come from the game data.', units: {}, attrs: {},
    owner: { self: 'own', target: "target's" },
    scope: { base: 'base', bonus: 'bonus', total: 'total', max: 'max', missing: 'missing', current: 'current' },
    stat: {
      ad: 'AD', ap: 'AP', as: 'attack speed', crit: 'crit chance', critdmg: 'crit damage', lethality: 'lethality',
      armorpen: 'armor pen', magicpen: 'magic pen',
      hp: 'health', hpregen: 'health regen', armor: 'armor', mr: 'MR', tenacity: 'tenacity', mana: 'mana',
      energy: 'energy', haste: 'haste', ms: 'move speed', range: 'range', vamp: 'vamp', heal: 'heal & shield power',
      shield: 'shield', onhit: 'on-hit',
    },
  },
};
const DEFAULT_LANG = 'en';
let currentLang = DEFAULT_LANG;
let T = LANGS[DEFAULT_LANG];
function setLang(code) {
  currentLang = LANGS[code] ? code : DEFAULT_LANG;
  T = LANGS[currentLang];
}

/** Orden de la leyenda de colores del menú. */
const LEGEND_GROUPS = [
  ['offense', ['ad', 'ap', 'as', 'crit', 'critdmg', 'lethality', 'armorpen', 'magicpen']],
  ['defense', ['hp', 'hpregen', 'armor', 'mr', 'tenacity']],
  ['utility', ['mana', 'energy', 'haste', 'ms', 'range', 'vamp', 'heal', 'shield', 'onhit']],
  ['effects', ['phys', 'magic', 'true', 'cc']],
];
const SCOPE_ORDER = ['base', 'bonus', 'total', 'max', 'missing', 'current'];

/** Nombre de atributo de Meraki en el idioma activo (si no hay traducción, se deja tal cual). */
function attrLabel(attr) {
  const key = String(attr || '').trim().replace(/:$/, '').toLowerCase();
  return (T.attrs && T.attrs[key]) || attr;
}

/* ======================================================================
 *  Clasificación de estadísticas (una única tabla para todo)
 *  El ORDEN importa: lo más específico va primero
 *  (p. ej. "armor penetration" antes que "armor", "health regen" antes que "health").
 * ==================================================================== */
const STAT_RULES = [
  ['magicpen', String.raw`magic\s+pen(?:etration)?`],
  ['armorpen', String.raw`armou?r\s+pen(?:etration)?`],   // penetración de armadura (%)
  ['lethality', 'lethality'],                                // letalidad (plana)
  ['hpregen', String.raw`health\s+regen(?:eration)?`],
  ['mana', String.raw`mana\s+regen(?:eration)?`],
  ['critdmg', String.raw`crit(?:ical)?(?:\s+strike)?\s+damage`],
  ['crit', String.raw`crit(?:ical)?(?:\s+strike)?(?:\s+chance)?`],
  ['as', String.raw`attack\s+speed`],
  ['ap', String.raw`ability\s+power|AP`],
  ['ad', String.raw`attack\s+damage|AD`],
  ['haste', String.raw`ability\s+haste`],
  ['ms', String.raw`move(?:ment)?\s+speed`],
  ['range', String.raw`attack\s+range`],
  ['vamp', String.raw`omnivamp|life\s?steal|physical\s+vamp|spell\s+vamp`],
  ['onhit', String.raw`on-hit`],
  ['tenacity', 'tenacity'],
  ['mr', String.raw`magic\s+resist(?:ance)?|MR`],
  ['armor', String.raw`armou?r`],
  ['hp', String.raw`health|HP`],          // "bonus health" -> hp, nunca heal/vamp
  ['mana', 'mana'],
  ['energy', 'energy'],
  ['heal', String.raw`heal(?:ing|ed|s)?`], // después de hp: "health" no casa con \bheal\b
  ['shield', String.raw`shield(?:s|ing)?`],
];

const COMPILED_RULES = STAT_RULES.map(([type, src]) => [type, new RegExp(String.raw`\b(?:${src})\b`, 'i')]);

function classifyStat(text) {
  for (const [type, re] of COMPILED_RULES) if (re.test(text)) return type;
  return null;
}

// Modificadores: base / bonus / total / max / missing / current
const SCOPE_WORD = String.raw`(?:base|bonus|total|max(?:imum)?|missing|current)`;
const SCOPE_WORD_RE = new RegExp(String.raw`\b${SCOPE_WORD}\b`, 'gi');
const SCOPE_PRIORITY = ['missing', 'current', 'max', 'bonus', 'base', 'total'];

function scopeOf(text) {
  const found = new Set((text.match(SCOPE_WORD_RE) || []).map(w => {
    w = w.toLowerCase();
    return w.startsWith('max') ? 'max' : w;
  }));
  return SCOPE_PRIORITY.find(s => found.has(s)) || null;
}

const ATTR_CC_RE = /\b(slow|stun|root|snare|silence|fear|charm|taunt|suppress|knock|airborne|sleep)/i;

/** 'phys' | 'magic' | 'true' | null a partir de un texto ("Magic Damage", "MAGIC_DAMAGE"...). */
function damageKind(text) {
  const a = String(text || '').toLowerCase();
  if (/true/.test(a)) return 'true';
  if (/physical/.test(a)) return 'phys';
  if (/magic/.test(a)) return 'magic';
  return null;
}

/** Color de un valor "propio" (daño, curación, escudo...) a partir del nombre del atributo. */
function classifyAttribute(attr, spellDamageType = '') {
  const a = attr.toLowerCase();
  if (/true\s+damage/.test(a)) return 'true';
  if (/physical\s+(?:damage|dmg)/.test(a)) return 'phys';
  if (/magic(?:al)?\s+(?:damage|dmg)/.test(a)) return 'magic';
  const stat = classifyStat(a);
  if (stat) return stat;
  if (/damage/.test(a)) return damageKind(spellDamageType) || 'base';  // "Damage" a secas: usa el tipo de la habilidad
  if (ATTR_CC_RE.test(a)) return 'cc';
  return 'base';
}

/* ---- ¿De quién es la vida? propia (self) vs del objetivo (target) ---- */
const OWNER_TARGET_RE = /\b(?:target|enemy|enemies|victim)['\u2019]?s?\b/i;
const OWNER_SELF_RE = /\b(?:his|her|its|own|your)\b/i;   // "their" es ambiguo: se decide por contexto
const OWNER_STRIP_RE = /\b(?:of|the|target['\u2019]?s|enemy['\u2019]?s|his|her|their|its|your|own)\b/gi;

/* ======================================================================
 *  Formato de números
 * ==================================================================== */
const round2 = n => Math.round(n * 100) / 100;

function formatValues(values) {
  const vals = (values || []).filter(v => v !== null && v !== undefined && v !== '');
  if (!vals.length) return { text: '', levels: 0 };
  const nums = vals.map(Number);
  const shown = nums.every(Number.isFinite) ? nums.map(round2) : vals.map(String);
  if (new Set(shown).size === 1) return { text: String(shown[0]), levels: 0 };
  if (shown.length >= 10) return { text: `${shown[0]}–${shown[shown.length - 1]}`, levels: shown.length };
  return { text: shown.join(' / '), levels: 0 };
}

const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

/** "AP per 100 bonus health" -> { main:'AP', n:'100', scope:'bonus', type:'hp' };  "per 100 AP" -> main vacío */
const PER_RE = /^(.*?)\s*\bper\s+(\d+)\s+(.+)$/i;
function parseDriver(text) {
  const m = text.match(PER_RE);
  if (!m) return null;
  const type = classifyStat(m[3].replace(OWNER_STRIP_RE, ''));
  return type ? { main: m[1], n: m[2], scope: scopeOf(m[3]), type } : null;
}

const cleanStat = t => t.replace(OWNER_STRIP_RE, '').replace(SCOPE_WORD_RE, '').replace(/\s+/g, ' ').trim();

/** Escalado entre paréntesis dentro de una unidad: "+ 7% per 100 AP", "+ 1.25% AP per 100 bonus health" */
function parseInner(body) {
  const m = body.match(/^\s*\+?\s*(\d+(?:\.\d+)?(?:\s*\/\s*\d+(?:\.\d+)?)*)\s*(%)?\s*(.*)$/i);
  if (!m) return null;
  const base = { value: m[1].replace(/\s+/g, ' '), symbol: m[2] || '' };
  const d = parseDriver(m[3]);
  if (d) {
    const mainType = d.main.trim() ? classifyStat(cleanStat(d.main)) : null;
    return { ...base, type: mainType || d.type, scope: mainType ? scopeOf(d.main) : null,
             per: { n: d.n, scope: d.scope, type: d.type, colored: !!mainType } };
  }
  const type = classifyStat(cleanStat(m[3]));
  return type ? { ...base, type, scope: scopeOf(m[3]), per: null } : null;
}

/** "% (+ 7% per 100 AP) of target's maximum health" ->
 *  { symbol:'%', scope:'max', owner:'target', type:'hp', inner:[...], per:null } */
function parseUnit(unit, isDamage = false) {
  const m = String(unit || '').match(/^\s*(%)?\s*(.*)$/);
  const symbol = m[1] || '';
  const inner = [];
  // los paréntesis con un escalado propio se extraen para que no contaminen la estadística principal
  const raw = m[2].replace(/\(([^)]*)\)/g, (all, body) => {
    const p = parseInner(body);
    if (!p) return all;
    inner.push(p);
    return ' ';
  });
  const d = parseDriver(raw);
  const per = d ? { n: d.n, scope: d.scope, type: d.type, colored: !!d.main.trim() } : null;
  const main = d ? d.main : raw;
  const scope = scopeOf(main);
  const statText = cleanStat(main);
  const type = statText ? classifyStat(statText) : null;
  let owner = OWNER_TARGET_RE.test(main) ? 'target' : OWNER_SELF_RE.test(main) ? 'self' : null;
  if (type === 'hp' && !owner) owner = scope === 'bonus' ? 'self' : (isDamage ? 'target' : 'self');
  return { symbol, scope, owner, type, inner, per, extra: type || per ? '' : statText };
}

/* ======================================================================
 *  Chips
 * ==================================================================== */
let availableIcons = new Set();

// Tipos que comparten icono con otro (penetración de armadura = letalidad)
const ICON_ALIAS = { armorpen: 'lethality' };

// Palabras que NO llevan icono en texto corrido: el de curación es el de "poder de curación y escudo" (no el de cada
// curación o escudo) y el de energía es el del recurso Energy (no cada vez que aparece la palabra "energy").
const NO_TEXT_ICON = new Set(['heal', 'shield', 'energy']);

function iconHtml(type) {
  if (type === 'shield') return '';           // shield.png es el icono de poder de curación y escudo: solo se usa para 'heal'
  const file = ICON_ALIAS[type] || type;
  return availableIcons.has(file) ? `<img src="/icons/${file}.png" class="stat-icon" alt="">` : '';
}

/** icon: false | true (icono del propio tipo) | 'tipo' (icono de otro tipo) */
function chip(inner, type, { scope = null, icon = false, owner = null } = {}) {
  const cls = ['stat-chip', type, scope ? `scope-${scope}` : '', owner ? `owner-${owner}` : ''].filter(Boolean).join(' ');
  const iconType = icon === true ? type : icon;
  return `<span class="${cls}">${iconType ? iconHtml(iconType) : ''}${inner}</span>`;
}

/** Orden natural según idioma: "bonus AD" / "AD adicional"; "target's max health" / "vida máx. del objetivo". */
function statPhrase({ owner = null, scope = null, stat = '' }) {
  const o = owner ? T.owner[owner] : '';
  const sc = scope ? `<small class="scope-tag">${T.scope[scope]}</small>` : '';
  return (T.post ? [stat, sc, o] : [o, sc, stat]).filter(Boolean).join(' ');
}

/** " per 100 bonus health" (la estadística-motor, coloreada si el chip ya tiene otra estadística principal) */
function perHtml(per) {
  const phrase = statPhrase({ scope: per.scope, stat: T.stat[per.type] });
  return ` ${T.per} ${esc(per.n)} ${per.colored ? `<span class="${per.type}">${phrase}</span>` : phrase}`;
}

function formulaChip(mod, idx, attribute, spellDamageType = '') {
  const unit = (mod.units && mod.units[0]) || '';
  const u = parseUnit(unit, /damage/i.test(attribute));
  const attrType = classifyAttribute(attribute, spellDamageType);
  // Valor propio (idx 0): color por tipo de daño/efecto. Escalados: color por la estadística de origen.
  const mainType = u.type || (u.per ? u.per.type : null);
  let type = mainType || (idx === 0 ? attrType : 'base');
  // % de la vida del OBJETIVO: se pinta como el daño que causa (mágico = celeste), no como vida propia
  const targetHp = u.type === 'hp' && u.owner === 'target';
  if (targetHp) type = ['phys', 'magic', 'true'].includes(attrType) ? attrType : 'target';
  const { text, levels } = formatValues(mod.values);

  let inner = esc(text) + esc(u.symbol);
  u.inner.forEach(p => {
    const label = `${esc(p.value)}${esc(p.symbol)} ${statPhrase({ scope: p.scope, stat: T.stat[p.type] })}`
      + (p.per ? perHtml(p.per) : '');
    inner += ` (+ ${chip(label, p.type, { scope: p.scope, icon: true })})`;
  });
  if (u.type) {
    const showOwner = u.owner && (u.type === 'hp' || u.owner === 'target') ? u.owner : null;
    inner += ' ' + statPhrase({ owner: showOwner, scope: u.scope, stat: T.stat[u.type] });
  } else if (u.extra) {
    inner += ` ${esc(T.units[u.extra.toLowerCase()] ?? u.extra)}`;
  }
  if (u.per) inner += perHtml(u.per);
  if (levels) inner += ` <span class="lvl-tag">(${T.lvl} 1-${levels})</span>`;

  const html = chip(inner, type, {
    scope: u.scope, owner: u.type ? u.owner : null,
    icon: mainType && !targetHp ? mainType : false,
  });
  return idx === 0 ? html : `(+ ${html})`;
}

/* ======================================================================
 *  Descripciones: una sola pasada (sin re-procesar HTML ya generado)
 * ==================================================================== */
const STAT_SRC = STAT_RULES.map(r => r[1]).join('|');
const NUM = String.raw`\d+(?:\.\d+)?`;
const NUM_LIST = String.raw`${NUM}(?:\s*\/\s*${NUM})*%?`;
const OWNER = String.raw`(?:of\s+(?:his|her|their|its|your|the\s+target's|target's|the\s+enemy's|an\s+enemy's)\s+)?`;
const SCOPES = String.raw`(?:${SCOPE_WORD}\s+)*`;
const CC_SRC = String.raw`knock(?:s|ed|ing)?\s+(?:back|up|aside|airborne)|knockback|knockup|stun(?:s|ned|ning)?|root(?:s|ed|ing)?|snare[sd]?|slow(?:s|ed|ing)?|silenc(?:e|es|ed|ing)|fear(?:s|ed|ing)?|flee(?:s|ing)?|charm(?:s|ed|ing)?|taunt(?:s|ed|ing)?|suppress(?:es|ed|ion|ing)?|sleep(?:s|ing)?|airborne|polymorph(?:s|ed)?|disarm(?:s|ed)?|blind(?:s|ed|ing)?|nearsight(?:ed)?|grievous\s+wounds|cripple[sd]?|immobiliz(?:e|es|ed|ing)|ensnare[sd]?|stasis|berserk|drowsy|tether(?:ed|s)?|suspen(?:d|ds|ded|sion)`;

const DESC_RE = new RegExp([
  String.raw`(?<![\w.])(${NUM_LIST}\s*${OWNER}${SCOPES}(?:${STAT_SRC}))\b`,            // 1: escalado con número
  String.raw`\b((?:bonus\s+)?(?:physical|magic|true)\s+damage)\b`,                      // 2: tipo de daño
  String.raw`\b(${SCOPES}(?:${STAT_SRC}))\b`,                                           // 3: estadística suelta
  String.raw`\b(${CC_SRC})\b`,                                                          // 4: control de masas
  String.raw`(?<![\w.])(${NUM}(?:\s*\/\s*${NUM})+%?)`,                                  // 5: lista de números
].join('|'), 'gi');

/** Tipo/propietario de un escalado de la descripción. La vida "máxima/actual/faltante" sin dueño
 *  explícito es del objetivo si la frase habla de daño, y propia en el resto (curas, escudos). */
function descChip(scaled, after) {
  const type = classifyStat(scaled) || 'base';
  if (type !== 'hp') return { type, owner: null };
  const scope = scopeOf(scaled);
  const sentence = after.split(/[.\n]/)[0].slice(0, 90);
  const kind = (sentence.match(/\b(physical|magic|true)\s+damage\b/i) || [])[1];
  const owner = OWNER_TARGET_RE.test(scaled) ? 'target'
    : OWNER_SELF_RE.test(scaled) ? 'self'
    : scope === 'bonus' ? 'self'
    : kind ? 'target' : 'self';
  return owner === 'target' ? { type: damageKind(kind) || 'target', owner } : { type, owner };
}

function highlightDescription(text) {
  if (!text) return '';
  return linkSpellNames(esc(text).replace(DESC_RE, (m, scaled, dmg, stat, cc, list, offset, str) => {
    if (scaled) {
      const d = descChip(scaled, str.slice(offset + m.length));
      return chip(scaled, d.type, { scope: scopeOf(scaled), icon: d.owner !== 'target', owner: d.owner });
    }
    if (dmg) {
      const k = damageKind(dmg);
      return `<strong class="${k}">${dmg}</strong>`;
    }
    if (stat) { const st = classifyStat(stat) || 'base'; return chip(stat, st, { scope: scopeOf(stat), icon: PLAIN_TEXT_ICONS && st !== 'base' && !NO_TEXT_ICON.has(st) }); }
    if (cc) return `<span class="cc">${cc}</span>`;
    if (list) return `<strong class="base">${list}</strong>`;
    return m;
  }).replace(/\n/g, '<br>'));
}

/* ======================================================================
 *  Texto "rico": marcas {{t:clase}}, {{S|stat|ámbito|valor}} y {{L|a|b}} generadas por el servidor
 *  a partir de las plantillas de Riot. No depende del idioma del texto.
 * ==================================================================== */
// Etiquetas de Riot que en el juego llevan icono delante (estadísticas y on-hit)
const ICON_TAGS = new Set(['ad', 'ap', 'armor', 'mr', 'hp', 'mana', 'as', 'vamp', 'onhit', 'ms', 'lethality',
                           'armorpen', 'magicpen', 'crit', 'critdmg', 'hpregen', 'haste', 'tenacity', 'range']);

// Interruptor: iconos delante de las palabras de estadística en texto corrido ("Armor Penetration", "mana"...).
// Ponlo a false para que las descripciones se vean solo con los chips de escalado de siempre.
const PLAIN_TEXT_ICONS = true;

// Palabras de estadística en texto suelto ("Armor Penetration", "Magic Penetration"): icono delante, como la wiki.
const STAT_WORD_RE = new RegExp(String.raw`(?<![\w])(?:${STAT_SRC})(?![\w])`, 'gi');
const SCOPE_PREFIX_RE = /^\s*(?:(?:max(?:imum)?|bonus|current|missing|base|total)\s+)*$/i;

/** ¿El texto que sigue vuelve a nombrar la misma estadística? (evita "4% health max Health") */
const REPEAT_RE = new RegExp(String.raw`^\s*(?:(?:max(?:imum)?|bonus|current|missing|base|total)\s+)*(${STAT_SRC})(?![\w])`, 'i');
function repeatsStat(rest, type) {
  const m = rest.replace(/^(?:\{\{[^}]*\}\})+/, '').match(REPEAT_RE);
  return !!m && classifyStat(m[1]) === type;
}

function iconifyPlain(s) {
  const open = [];        // etiquetas {{t:}} abiertas (true = ya traen su propio icono)
  let lastStat = null;    // estadística del último icono, para no repetirla ("4% ❤ max Health")
  return s.split(/(\{\{[^}]*\}\})/).map(part => {
    let m;
    if (part.startsWith('{{')) {
      if ((m = part.match(/^\{\{t:(\w+)\}\}$/))) { open.push(ICON_TAGS.has(m[1])); lastStat = ICON_TAGS.has(m[1]) ? m[1] : null; }
      else if (part === '{{/t}}') open.pop();
      else if ((m = part.match(/^\{\{S\|(\w+)\|/)) || (m = part.match(/^\{\{i:(\w+)\}\}$/))) lastStat = m[1];
      return part;
    }
    if (open.some(Boolean)) return part;
    let first = true;
    const out = part.replace(STAT_WORD_RE, (word, offset) => {
      const type = classifyStat(word);
      const atStart = first && SCOPE_PREFIX_RE.test(part.slice(0, offset));
      first = false;
      if (!type || NO_TEXT_ICON.has(type) || !availableIcons.has(ICON_ALIAS[type] || type) || (atStart && lastStat === type)) return word;
      return `{{i:${type}}}${word}`;
    });
    lastStat = null;
    return out;
  }).join('');
}

// Nombres de las habilidades del campeón mostrado: en las descripciones salen con su icono.
let spellRefs = new Map();
let spellRefRe = null;

function setSpellRefs(abilities) {
  spellRefs = new Map();
  Object.values(abilities || {}).forEach(forms => (forms || []).forEach(sp => {
    if (sp && sp.name && sp.icon && sp.name.length >= 3) spellRefs.set(esc(sp.name), sp.icon);
  }));
  const names = [...spellRefs.keys()].sort((a, b) => b.length - a.length)
    .map(n => n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  spellRefRe = names.length ? new RegExp(String.raw`(?<![\w])(?:${names.join('|')})(?![\w])`, 'g') : null;
}

/** Solo toca el texto (no las etiquetas HTML), así que no rompe atributos ni chips. */
function linkSpellNames(html) {
  if (!spellRefRe) return html;
  return html.split(/(<[^>]*>)/).map(part => part.startsWith('<') ? part : part.replace(spellRefRe, name =>
    `<span class="spell-ref"><img class="spell-ref-icon" src="${esc(spellRefs.get(name))}" alt="" onerror="this.style.display='none'">${name}</span>`)).join('');
}

function renderRich(text) {
  if (!text) return '';
  const stash = [];
  const keep = html => `\u0000${stash.push(html) - 1}\u0000`;
  let s = esc(text)
    .replace(/\{\{i:(\w+)\}\}\s*(\{\{t:\1\}\})/g, '$2')
    .replace(/(\{\{t:(\w+)\}\})\s*\{\{i:\2\}\}/g, '$1');
  if (PLAIN_TEXT_ICONS) s = iconifyPlain(s);
  s = s.replace(/\{\{S\|(\w+)\|(\w*)\|([^|}]*)(?:\|(\d+))?\}\}/g, (m, type, scope, val, per, offset, whole) => {
    const sc = scope && scope !== 'total' ? scope : null;
    // icono + nombre de la estadística (como siempre); si el texto que sigue ya la nombra ("4% ❤ max Health"), solo el icono
    const word = repeatsStat(whole.slice(offset + m.length), type) ? '' : (T.stat[type] ?? type);
    const label = `${val}% ${per ? `${T.per} ${per} ` : ''}${statPhrase({ scope: sc, stat: word })}`;
    return keep(chip(label, type, { scope: sc, icon: true }));
  });
  s = s.replace(/\{\{L\|([^|}]*)\|([^|}]*)\}\}(%?)/g, (m, a, b, pct) =>
    keep(`${a}–${b}${pct} <span class="lvl-tag">(${T.lvl} 1-18)</span>`));
  s = s.replace(/\{\{i:(\w+)\}\}/g, (m, cls) => iconHtml(cls));
  s = s.replace(/\{\{t:(\w+)\}\}/g, (m, cls) => `<span class="${cls}">${ICON_TAGS.has(cls) ? iconHtml(cls) : ''}`)
       .replace(/\{\{\/t\}\}/g, '</span>');
  return linkSpellNames(s.replace(/\u0000(\d+)\u0000/g, (m, i) => stash[i]).replace(/\n/g, '<br>'));
}

/* ======================================================================
 *  Cooldown / coste
 * ==================================================================== */
function metaValue(block) {
  const mod = block && block.modifiers && block.modifiers[0];
  return mod ? { ...formatValues(mod.values), unit: (mod.units && mod.units[0]) || '', allZero: (mod.values || []).every(v => Number(v) === 0) } : null;
}

function cooldownText(spell, key) {
  const v = metaValue(spell.cooldown);
  if (!v || !v.text || v.allZero) return key === 'P' ? T.passive : '—';
  return `${esc(v.text)}s${v.levels ? ` <span class="lvl-tag">(${T.lvl} 1-${v.levels})</span>` : ''}`;
}

function costHtml(spell) {
  const v = metaValue(spell.cost);
  if (!v || !v.text) return '';
  if (v.allZero) return '<span>${T.cost}: <strong>${T.noCost}</strong></span>';
  const type = classifyStat(spell.costType || '') || 'base';
  const scope = spell.cost && spell.cost.scope;
  const word = scope ? statPhrase({ scope, stat: esc(spell.costType) }) : esc(spell.costType);
  const label = spell.costType && !/no\s+cost/i.test(spell.costType) ? ` ${word}` : '';
  const pct = String(v.unit).startsWith('%') ? '%' : '';
  return `<span>${T.cost}: <strong>${chip(esc(v.text) + pct + label, type, { icon: type !== 'base' })}</strong></span>`;
}

/* ======================================================================
 *  Render
 * ==================================================================== */
/** Meraki ya da la versión pública ("V25.05"): solo se quita la "V". */
function publicPatch(raw) {
  return String(raw).replace(/^V/i, '');
}

function renderSpell(spell, key, badge = key) {
  const formulas = [];
  const descriptions = [];

  (spell.effects || []).forEach(eff => {
    if (eff.description) descriptions.push(`<p class="desc">${(spell.rich ? renderRich : highlightDescription)(eff.description)}</p>`);
    (eff.leveling || []).forEach(lvl => {
      const parts = (lvl.modifiers || []).map((m, i) => formulaChip(m, i, lvl.attribute || '', spell.damageType)).join(' ');
      formulas.push(`<div class="formula-line"><span class="formula-label">${esc(attrLabel(lvl.attribute))}:</span> ${parts}</div>`);
    });
  });

  const notes = (Array.isArray(spell.ttNotes) ? spell.ttNotes : []).map(n => `<p class="note"><span class="note-label">${T.note}</span>${spell.richNotes || spell.rich ? renderRich(n) : esc(n).replace(/\n/g, '<br>')}</p>`).join('');
  const flavor = typeof spell.ttFlavor === 'string' && spell.ttFlavor ? `<p class="flavor">${esc(spell.ttFlavor)}</p>` : '';
  const charges = spell.charges ? `<span>${T.charges}: <strong>${esc(spell.charges)}</strong></span>` : '';
  return `
    <div class="tooltip-card">
      <div class="tooltip-top">
        <div class="spell-id-group">
          <div class="spell-icon-wrap">
            <img src="${esc(spell.icon)}" alt="" onerror="this.style.display='none'">
            <span class="key-badge">${esc(badge)}</span>
          </div>
          <div>
            <span class="spell-name">${esc(spell.name)}</span>
            <div class="spell-meta">
              <span>${charges ? T.recharge : T.cooldown}: <strong>${cooldownText(spell, key)}</strong></span>
              ${costHtml(spell)}${charges}
            </div>
          </div>
        </div>
      </div>
      ${formulas.length ? `<div class="shift-formulas">${formulas.join('')}</div>` : ''}
      ${descriptions.join('')}
      ${spell.descSource === 'meraki' ? `<p class="source-note">${T.merakiSpell}</p>` : ''}
      ${spell.descSource === 'meraki-form' ? `<p class="source-note">${T.merakiForm}</p>` : ''}
      ${notes}${flavor}
    </div>`;
}

function renderChampion(champ, icon) {
  setSpellRefs(champ.abilities);
  const patch = champ.patchLastChanged ? ` • ${T.lastChanged} ${publicPatch(champ.patchLastChanged)}` : '';
  const source = champ._source === 'communitydragon'
    ? `<p class="source-note">${T.fallbackNote}</p>` : '';
  const descNote = champ._source === 'meraki' ? `<p class="source-note">${T.merakiChamp}</p>` : '';
  let html = `
    <div class="champ-header">
      <img src="${esc(icon)}" alt="${esc(champ.name)}">
      <div><h2>${esc(champ.name)}</h2><span>${esc(champ.title)}${patch}</span></div>
    </div>${source}${descNote}`;
  ['P', 'Q', 'W', 'E', 'R'].forEach(key => {
    const forms = champ.abilities[key] || [];
    forms.forEach((spell, i) => { html += renderSpell(spell, key, forms.length > 1 ? `${key}${i + 1}` : key); });
  });
  return html;
}

/** Contenido del panel del menú: leyenda de colores y "Acerca de". */
function menuHtml() {
  const M = T.menu;
  const cap = str => str.charAt(0).toUpperCase() + str.slice(1);
  const legend = LEGEND_GROUPS.map(([group, types]) => `
    <h4>${esc(M.groups[group])}</h4>
    <ul class="legend-grid">${types.map(t => `
      <li title="${esc(M.statHelp[t] || '')}"><span class="legend-chip ${t}">${iconHtml(t)}${esc(cap(T.stat[t] ?? M.effects[t]))}</span></li>`).join('')}
    </ul>`).join('');
  const scopes = SCOPE_ORDER.map(k =>
    `<dt><span class="scope-tag">${esc(T.scope[k])}</span></dt><dd>${esc(M.scopes[k])}</dd>`).join('');
  const owners = Object.keys(M.owners).map(k =>
    `<dt><span class="scope-tag">${esc(T.owner[k])}</span></dt><dd>${esc(M.owners[k])}</dd>`).join('');
  return `
    <div class="menu-head">
      <h3>${esc(M.title)}</h3>
      <button type="button" class="menu-close" aria-label="${esc(M.close)}">×</button>
    </div>
    <details open>
      <summary>${esc(M.legend)}</summary>
      ${legend}
      <h4>${esc(M.scopesTitle)}</h4><dl class="legend-defs">${scopes}</dl>
      <h4>${esc(M.ownersTitle)}</h4><dl class="legend-defs">${owners}</dl>
    </details>
    <details>
      <summary>${esc(M.ccTitle)}</summary>
      ${Object.keys(M.cc).map(k => `<h4>${esc(M.ccGroups[k])}</h4><dl class="legend-defs">${
        M.cc[k].map(([n, d]) => `<dt class="cc">${esc(n)}</dt><dd>${esc(d)}</dd>`).join('')}</dl>`).join('')}
    </details>
    <details>
      <summary>${esc(M.about)}</summary>
      <p>${esc(M.aboutText)}</p>
      <p class="muted">${esc(M.disclaimer)}</p>
      <p><a href="https://github.com/aencisope26paag/proiektua-ci-cd" target="_blank" rel="noopener">${esc(M.source)}</a></p>
    </details>`;
}

/* ======================================================================
 *  UI (solo en navegador)
 * ==================================================================== */
if (typeof document !== 'undefined') {
  const searchInput = document.getElementById('searchInput');
  const suggestionsBox = document.getElementById('suggestions');
  const content = document.getElementById('content');
  let allChamps = [];
  let matches = [];
  let activeIdx = -1;
  let loadToken = 0;
  let currentChamp = null;
  const langSelect = document.getElementById('langSelect');
  const footer = document.getElementById('patchFooter');
  const credit = document.getElementById('credit');
  const menuBtn = document.getElementById('menuBtn');
  const menuPanel = document.getElementById('menuPanel');
  const menuOverlay = document.getElementById('menuOverlay');
  let versionInfo = null;

  const normalizeText = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/['.\-\s]/g, '');
  const showError = msg => { content.innerHTML = `<p class="error">${esc(msg)}</p>`; };

  async function getJson(url) {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return res.json();
  }

  async function loadChampion(champ) {
    const token = ++loadToken;
    content.innerHTML = `<p class="loading">${T.loadingChamp}</p>`;
    try {
      currentChamp = champ;
      const data = await getJson(`/api/champion/${champ.id}_${champ.numId}?lang=${currentLang}`);
      if (token !== loadToken) return; // llegó una petición más nueva
      content.innerHTML = renderChampion(data, champ.icon);
      history.replaceState(null, '', `#${champ.id}`);
    } catch (e) {
      if (token === loadToken) showError(`${T.errChamp} ${champ.name}: ${e.message}`);
    }
  }

  function closeSuggestions() {
    suggestionsBox.style.display = 'none';
    matches = []; activeIdx = -1;
  }

  function selectChampion(champ) {
    searchInput.value = '';
    closeSuggestions();
    loadChampion(champ);
  }

  function paintSuggestions() {
    suggestionsBox.innerHTML = matches.map((c, i) =>
      `<div class="suggestion-item${i === activeIdx ? ' active' : ''}" role="option" data-i="${i}">
         <img src="${esc(c.icon)}" alt="" loading="lazy"><span>${esc(c.name)}</span></div>`).join('');
    suggestionsBox.style.display = matches.length ? 'block' : 'none';
    const active = suggestionsBox.querySelector('.active');
    if (active) active.scrollIntoView({ block: 'nearest' });
  }

  searchInput.addEventListener('input', () => {
    const q = normalizeText(searchInput.value);
    if (!q) return closeSuggestions();
    // primero los que empiezan por la búsqueda, luego los que la contienen
    const starts = [], contains = [];
    allChamps.forEach(c => {
      const n = normalizeText(c.name);
      if (n.startsWith(q)) starts.push(c); else if (n.includes(q)) contains.push(c);
    });
    matches = [...starts, ...contains].slice(0, 15);
    activeIdx = matches.length ? 0 : -1;
    paintSuggestions();
  });

  searchInput.addEventListener('keydown', e => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      if (!matches.length) return;
      e.preventDefault();
      activeIdx = (activeIdx + (e.key === 'ArrowDown' ? 1 : -1) + matches.length) % matches.length;
      paintSuggestions();
    } else if (e.key === 'Enter' && matches[activeIdx]) {
      selectChampion(matches[activeIdx]);
    } else if (e.key === 'Escape') {
      closeSuggestions();
    }
  });

  suggestionsBox.addEventListener('click', e => {
    const item = e.target.closest('.suggestion-item');
    if (item) selectChampion(matches[+item.dataset.i]);
  });

  document.addEventListener('click', e => { if (!e.target.closest('.search-box')) closeSuggestions(); });

  function renderMenu() { menuPanel.innerHTML = menuHtml(); }

  function setMenu(open) {
    menuPanel.classList.toggle('open', open);
    menuOverlay.classList.toggle('open', open);
    menuPanel.setAttribute('aria-hidden', String(!open));
    menuBtn.setAttribute('aria-expanded', String(open));
    if (open) menuPanel.querySelector('.menu-close').focus(); else menuBtn.focus();
  }

  menuBtn.addEventListener('click', () => setMenu(!menuPanel.classList.contains('open')));
  menuOverlay.addEventListener('click', () => setMenu(false));
  menuPanel.addEventListener('click', e => { if (e.target.closest('.menu-close')) setMenu(false); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && menuPanel.classList.contains('open')) setMenu(false); });

  function applyLangUi() {
    document.documentElement.lang = currentLang;
    credit.innerHTML = `${esc(T.madeBy)} <strong>Hechisu</strong>`;
    menuBtn.setAttribute('aria-label', T.menu.title);
    renderMenu();
    langSelect.value = currentLang;
    if (!searchInput.disabled) searchInput.placeholder = T.searchPlaceholder;
    if (versionInfo && versionInfo.patch) {
      footer.textContent = `${T.footer} ${versionInfo.patch} (CommunityDragon)`
        + (versionInfo.behind && versionInfo.live ? ` — ${T.behind(versionInfo.live)}` : '');
    }
  }

  async function loadList() {
    const list = await getJson(`/api/list?lang=${currentLang}`);
    allChamps = Object.values(list.data).sort((a, b) => a.name.localeCompare(b.name, currentLang));
    searchInput.disabled = false;
    applyLangUi();
  }

  langSelect.addEventListener('change', async () => {
    setLang(langSelect.value);
    try { localStorage.setItem('lang', currentLang); } catch (e) { /* sin almacenamiento */ }
    applyLangUi();
    try {
      await loadList();
      const same = currentChamp && allChamps.find(c => c.id === currentChamp.id);
      if (same) loadChampion(same);
    } catch (e) {
      showError(`${T.errList}: ${e.message}`);
    }
  });

  async function init() {
    try { setLang(localStorage.getItem('lang') || DEFAULT_LANG); } catch (e) { setLang(DEFAULT_LANG); }
    applyLangUi();
    getJson('/api/version')
      .then(v => { versionInfo = v; applyLangUi(); })
      .catch(() => {});
    getJson('/api/icons').then(list => { availableIcons = new Set(list); renderMenu(); }).catch(() => {});

    try {
      await loadList();
      const fromHash = decodeURIComponent(location.hash.slice(1));
      loadChampion(allChamps.find(c => c.id === fromHash) || allChamps.find(c => c.id === 'Aatrox') || allChamps[0]);
    } catch (e) {
      showError(`${T.errList}: ${e.message}`);
    }
  }

  init();
}

if (typeof module !== 'undefined') {
  module.exports = { setSpellRefs, LANGS, LEGEND_GROUPS, menuHtml, renderRich, attrLabel, publicPatch, setLang, parseInner, parseUnit, descChip, highlightDescription, formulaChip, classifyStat, classifyAttribute, formatValues, parseUnit, setIcons: s => { availableIcons = s; } };
}