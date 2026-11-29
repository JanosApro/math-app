/**
 * 8. osztály › Hasáb › 1. A hasáb fogalma, elemei és fajtái
 *
 * Concept and elements (alaplapok, oldallapok, oldalélek, magasság); faces / vertices / edges of an
 * n-sided prism (n + 2, 2n, 3n); right and oblique prism, regular prism, equal-edged prism;
 * space diagonal and diagonal section of right prisms: regular 4-sided (and cuboid), cube
 * (a√2, a√3), regular 6-sided; nets of prisms.
 * Notation (DECISIONS.md): a base edge, H height of the solid, D space diagonal, d base diagonal.
 */
import { choice, defineSubtopic, simplifyRoot, tex, texRoot, type Figure, type GeneratorDef, type GeoItem, type Question } from '../../../kit';

// ---------------------------------------------------------------------------------------------
// 1. Helpers
// ---------------------------------------------------------------------------------------------

/** "n-oldalú" words */
const SIDES: Record<number, string> = { 3: 'háromoldalú', 4: 'négyoldalú', 5: 'ötoldalú', 6: 'hatoldalú', 7: 'hétoldalú', 8: 'nyolcoldalú', 9: 'kilencoldalú', 10: 'tízoldalú', 12: 'tizenkétoldalú' };

/** A right and an oblique prism side by side (static drawing). */
function rightVsOblique(): Figure {
  const items: GeoItem[] = [];
  const box = (x0: number, shift: number, label: string) => {
    const b: [number, number][] = [
      [x0, 0],
      [x0 + 3, 0],
      [x0 + 4, 1],
      [x0 + 1, 1],
    ];
    const t = b.map(([x, y]) => [x + shift, y + 3.2] as [number, number]);
    items.push({ kind: 'polygon', points: b, fill: 'accent', vertexLabels: false });
    items.push({ kind: 'polygon', points: t, fill: 'accent', vertexLabels: false });
    for (let i = 0; i < 4; i++) items.push({ kind: 'segment', from: b[i], to: t[i], dashed: i === 3 });
    items.push({ kind: 'label', at: [x0 + 2 + shift / 2, -0.4], text: label, dir: 's' });
  };
  box(0, 0, 'egyenes');
  box(6, 1.4, 'ferde');
  return { type: 'geometry', items };
}

/** A regular prism figure for n = 3, 4, 6 or any n. */
function prismFigure(n: number, a: number, H: number, labels?: Record<string, string>): Figure {
  if (n === 3) return { type: 'solid', shape: 'prism', base: 'triangle', a, h: H, labels };
  if (n === 4) return { type: 'solid', shape: 'prism', base: 'square', a, h: H, labels };
  if (n === 6) return { type: 'solid', shape: 'prism', base: 'hexagon', a, h: H, labels };
  return { type: 'solid', shape: 'prism', base: 'regular', n, a, h: H, labels };
}

// ---------------------------------------------------------------------------------------------
// 2. Generators
// ---------------------------------------------------------------------------------------------

/** Faces, vertices, edges of an n-sided prism; backwards at level 2. */
const count: GeneratorDef = {
  id: 'count',
  title: 'Lapok, csúcsok, élek',
  levels: [1, 2],
  generate(rng, level): Question {
    const n = rng.pick([3, 4, 5, 6, 7, 8, 9, 10, 12]);
    const c = { faces: n + 2, vertices: 2 * n, edges: 3 * n };
    const word = { faces: 'lapja', vertices: 'csúcsa', edges: 'éle' } as const;
    const unitWord = { faces: 'lap', vertices: 'csúcs', edges: 'él' } as const;
    const ask = rng.pick(['faces', 'vertices', 'edges'] as const);
    if (level === 1) {
      return {
        prompt: tex`Hány ${word[ask]} van egy ${SIDES[n]} hasábnak?`,
        figure: n <= 8 ? prismFigure(n, 2, 3) : undefined,
        answer: { type: 'number', value: c[ask] },
        inputLabel: `${unitWord[ask]}:`,
        hint: 'Két alaplap ($n$-szög) és $n$ oldallap van. Minden alapcsúcs fölött van egy fedőlapcsúcs.',
        solution: [tex`Lapok: $n + 2 = ${n + 2}$, csúcsok: $2n = ${2 * n}$, élek: $3n = ${3 * n}$.`, tex`A keresett szám: **${c[ask]}**.`],
      };
    }
    const given = rng.pick((['faces', 'vertices', 'edges'] as const).filter((g) => g !== ask));
    const formula = { faces: 'n + 2', vertices: '2n', edges: '3n' } as const;
    return {
      prompt: tex`Egy hasábnak $${c[given]}$ ${unitWord[given]}${given === 'faces' ? 'ja' : given === 'edges' ? 'e' : 'a'} van. Hány ${word[ask]} van?`,
      answer: { type: 'number', value: c[ask] },
      inputLabel: `${unitWord[ask]}:`,
      hint: 'Előbb keresd meg, hány oldalú az alaplap!',
      solution: [tex`$${formula[given]} = ${c[given]}$, ezért $n = ${n}$: ${SIDES[n]} hasáb.`, tex`${word[ask].charAt(0).toUpperCase() + word[ask].slice(1)}: $${formula[ask]} = ${c[ask]}$.`, tex`A keresett szám: **${c[ask]}**.`],
    };
  },
};

/** Kinds of prisms (true/false). */
const KINDS: { s: string; ok: boolean; why: string }[] = [
  { s: 'Az egyenes hasáb oldallapjai téglalapok.', ok: true, why: 'Az egyenes hasáb oldalélei merőlegesek az alaplapra, így az oldallapok téglalapok.' },
  { s: 'A ferde hasáb oldallapjai téglalapok.', ok: false, why: 'A ferde hasáb oldallapjai paralelogrammák (nem derékszögűek).' },
  { s: 'A szabályos hasáb alaplapja szabályos sokszög.', ok: true, why: 'A szabályos hasáb egyenes hasáb, amelynek alaplapja szabályos sokszög.' },
  { s: 'Minden egyenes hasáb szabályos.', ok: false, why: 'Például a téglatest egyenes hasáb, de az alapja (téglalap) általában nem szabályos sokszög.' },
  { s: 'A kocka szabályos négyoldalú hasáb.', ok: true, why: 'Egyenes hasáb, alaplapja négyzet — ráadásul egyenlő élű is.' },
  { s: 'A téglatest négyoldalú hasáb.', ok: true, why: 'Két egybevágó téglalap az alaplap, és négy oldallapja van.' },
  { s: 'A hasáb két alaplapja egybevágó és párhuzamos.', ok: true, why: 'Ez a hasáb meghatározásához tartozik.' },
  { s: 'A hasáb magassága az oldalél hossza.', ok: false, why: 'A magasság a két alaplap távolsága. Csak egyenes hasábnál egyenlő az oldalél hosszával.' },
  { s: 'Az egyenlő élű hasáb minden éle ugyanolyan hosszú.', ok: true, why: 'Az alapélek és az oldalélek is egyenlők (például a kocka).' },
  { s: 'Egy hasábnak lehet 7 lapja.', ok: true, why: '$n + 2 = 7$ esetén $n = 5$: az ötoldalú hasábnak $7$ lapja van.' },
  { s: 'Egy hasábnak lehet 10 csúcsa.', ok: true, why: '$2n = 10$ esetén $n = 5$: az ötoldalú hasábnak $10$ csúcsa van.' },
  { s: 'Egy hasábnak lehet 13 éle.', ok: false, why: 'Az élek száma $3n$, mindig osztható $3$-mal.' },
  { s: 'Egy hasábnak lehet 9 csúcsa.', ok: false, why: 'A csúcsok száma $2n$, mindig páros.' },
];

const kinds: GeneratorDef = {
  id: 'kinds',
  title: 'A hasábok fajtái',
  levels: [1],
  generate(rng): Question {
    const k = rng.pick(KINDS);
    return {
      prompt: `Igaz vagy hamis?\n\n**${k.s}**`,
      answer: { type: 'truefalse', value: k.ok },
      hint: 'Gondold végig a meghatározást: alaplapok, oldallapok, egyenes vagy ferde, szabályos.',
      solution: [k.why, `Az állítás **${k.ok ? 'igaz' : 'hamis'}**.`],
    };
  },
};

/** Diagonals: cube face / space diagonal (L1), cuboid or regular 4-sided prism (L2), regular hexagonal prism (L3). */
const diagonal: GeneratorDef = {
  id: 'diagonal',
  title: 'Lapátló és testátló',
  levels: [1, 2, 3],
  generate(rng, level): Question {
    const unit = 'cm';
    if (level === 1) {
      const a = rng.int(2, 12);
      const space = rng.chance(0.6);
      return {
        prompt: tex`Egy kocka éle $${a}$ ${unit}. Milyen hosszú a ${space ? 'testátlója' : 'lapátlója'}?`,
        figure: { type: 'solid', shape: 'cube', a: 4, labels: space ? { a: `a = ${a} ${unit}`, spaceDiagonal: 'D = ?' } : { a: `a = ${a} ${unit}`, faceDiagonal: 'd = ?' }, triangle: space ? 'diagonal' : 'face' },
        answer: { type: 'root', coef: a, radicand: space ? 3 : 2, unit },
        inputLabel: space ? '$D =$' : '$d =$',
        hint: space ? 'A testátló egy derékszögű háromszög átfogója: befogói a lapátló és egy él.' : 'A lapátló egy négyzet átlója: $d = a\\sqrt{2}$.',
        solution: space
          ? [tex`$D^2 = d^2 + a^2 = 2a^2 + a^2 = 3a^2$`, tex`$D = a\sqrt{3} = ${texRoot(a, 3)}$ ${unit}`]
          : [tex`$d^2 = a^2 + a^2 = 2a^2$`, tex`$d = a\sqrt{2} = ${texRoot(a, 2)}$ ${unit}`],
      };
    }
    if (level === 2) {
      // a regular 4-sided prism (square base a, height H) or a cuboid a × b × c
      const square = rng.chance(0.5);
      const a = rng.int(2, 9);
      const b = square ? a : rng.intExcept(Math.max(2, a - 3), a + 3, [a]);
      const H = rng.intExcept(Math.max(2, a - 2), Math.min(a + 5, 2 * a + 1), [a]); // not too tall: room for the labels
      const v = a * a + b * b + H * H;
      const r = simplifyRoot(v);
      return {
        prompt: square
          ? tex`Egy szabályos négyoldalú hasáb alapéle $${a}$ ${unit}, magassága $${H}$ ${unit}. Milyen hosszú a testátlója?`
          : tex`Egy téglatest élei $${a}$, $${b}$ és $${H}$ ${unit}. Milyen hosszú a testátlója?`,
        figure: square
          ? { type: 'solid', shape: 'prism', base: 'square', a, h: H, labels: { a: `a = ${a} ${unit}`, h: `H = ${H} ${unit}`, spaceDiagonal: 'D = ?' }, triangle: 'diagonal' }
          : // the longer base edge in front, the shorter one going back: the labels have more room
            { type: 'solid', shape: 'cuboid', a: Math.max(a, b), b: Math.min(a, b), c: H, labels: { a: `${Math.max(a, b)}`, b: `${Math.min(a, b)}`, c: `${H}`, spaceDiagonal: 'D = ?' }, triangle: 'diagonal' },
        answer: { type: 'root', coef: r.coef, radicand: r.radicand, acceptDecimal: 2, unit },
        inputLabel: '$D =$',
        hint: 'Előbb az alaplap átlója, aztán egy újabb Pitagorasz-tétel a magassággal.',
        solution: [tex`Alapátló: $d^2 = ${a}^2 + ${b}^2 = ${a * a + b * b}$`, tex`$D^2 = d^2 + H^2 = ${a * a + b * b} + ${H * H} = ${v}$`, tex`$D = \sqrt{${v}}${r.coef > 1 ? ` = ${texRoot(r.coef, r.radicand)}` : ''}$ ${unit}`],
      };
    }
    // level 3: regular hexagonal prism — the long or the short space diagonal
    const a = rng.int(2, 8);
    const H = rng.int(3, 12);
    const long = rng.chance(0.5);
    const base2 = long ? 4 * a * a : 3 * a * a; // (2a)² or (a√3)²
    const v = base2 + H * H;
    const r = simplifyRoot(v);
    return {
      prompt: tex`Egy szabályos hatoldalú hasáb alapéle $${a}$ ${unit}, magassága $${H}$ ${unit}. Milyen hosszú a ${long ? 'hosszabb' : 'rövidebb'} testátlója?`,
      figure: { type: 'solid', shape: 'prism', base: 'hexagon', a, h: H, labels: { a: `a = ${a} ${unit}`, h: `H = ${H} ${unit}` } },
      answer: { type: 'root', coef: r.coef, radicand: r.radicand, acceptDecimal: 2, unit },
      inputLabel: '$D =$',
      hint: long ? 'A szabályos hatszög hosszabb átlója $2a$ (két szabályos háromszög oldala).' : 'A szabályos hatszög rövidebb átlója $a\\sqrt{3}$ (két háromszögmagasság).',
      solution: [
        long ? tex`Az alapon a hosszabb átló: $2a = ${2 * a}$ ${unit}.` : tex`Az alapon a rövidebb átló: $a\sqrt{3} = ${texRoot(a, 3)}$ ${unit}, a négyzete $${3 * a * a}$.`,
        tex`$D^2 = ${base2} + ${H}^2 = ${v}$`,
        tex`$D = \sqrt{${v}}${r.coef > 1 ? ` = ${texRoot(r.coef, r.radicand)}` : ''}$ ${unit}`,
      ],
    };
  },
};

/** The area of a diagonal section: a rectangle (base diagonal) × H. */
const section: GeneratorDef = {
  id: 'section',
  title: 'Átlós metszet',
  levels: [2, 3],
  generate(rng, level): Question {
    const unit = 'cm';
    if (level === 2) {
      const cube = rng.chance(0.4);
      const a = rng.int(2, 10);
      const H = cube ? a : rng.intExcept(Math.max(2, a - 2), a + 5, [a]);
      return {
        prompt: cube
          ? tex`Egy kocka éle $${a}$ ${unit}. Mekkora az átlós metszetének a területe?`
          : tex`Egy szabályos négyoldalú hasáb alapéle $${a}$ ${unit}, magassága $${H}$ ${unit}. Mekkora az átlós metszet területe?`,
        figure: { type: 'solid', shape: 'prism', base: 'square', a, h: H, labels: { a: `a = ${a} ${unit}`, h: `H = ${H} ${unit}` }, show: ['baseDiagonal'] },
        answer: { type: 'root', coef: a * H, radicand: 2, acceptDecimal: 2, unit: 'cm²' },
        inputLabel: '$T =$',
        hint: 'Az átlós metszet téglalap: egyik oldala az alapátló ($a\\sqrt{2}$), a másik a magasság.',
        solution: [tex`Alapátló: $d = ${texRoot(a, 2)}$ ${unit}`, tex`$T = d \cdot H = ${texRoot(a, 2)} \cdot ${H} = ${texRoot(a * H, 2)}$ cm²`],
      };
    }
    // level 3: regular hexagonal prism, through the long (2a) or short (a√3) diagonal
    const a = rng.int(2, 8);
    const H = rng.int(3, 12);
    const long = rng.chance(0.5);
    return {
      prompt: tex`Egy szabályos hatoldalú hasáb alapéle $${a}$ ${unit}, magassága $${H}$ ${unit}. Mekkora a ${long ? 'hosszabb' : 'rövidebb'} alapátlón átmenő átlós metszet területe?`,
      figure: { type: 'solid', shape: 'prism', base: 'hexagon', a, h: H, labels: { a: `a = ${a} ${unit}`, h: `H = ${H} ${unit}` } },
      answer: long ? { type: 'number', value: 2 * a * H, unit: 'cm²' } : { type: 'root', coef: a * H, radicand: 3, acceptDecimal: 2, unit: 'cm²' },
      inputLabel: '$T =$',
      hint: long ? 'A hosszabb alapátló $2a$.' : 'A rövidebb alapátló $a\\sqrt{3}$.',
      solution: long ? [tex`$T = 2a \cdot H = ${2 * a} \cdot ${H} = ${2 * a * H}$ cm²`] : [tex`$T = a\sqrt{3} \cdot H = ${texRoot(a, 3)} \cdot ${H} = ${texRoot(a * H, 3)}$ cm²`],
    };
  },
};

/** Which solid's net is this? */
const net: GeneratorDef = {
  id: 'net',
  title: 'Hasábok hálója',
  levels: [1],
  generate(rng): Question {
    const kind = rng.pick(['cube', 'cuboid', 'triangularPrism', 'squarePyramid', 'cylinder'] as const);
    const a = rng.int(2, 4);
    let fig: Figure;
    let name: string;
    if (kind === 'cube') {
      fig = { type: 'net', of: 'cube', a };
      name = 'kocka';
    } else if (kind === 'cuboid') {
      const b = rng.intExcept(2, 5, [a]);
      fig = { type: 'net', of: 'cuboid', a: a + 1, b, c: rng.int(2, 5) };
      name = 'téglatest (négyoldalú hasáb)';
    } else if (kind === 'triangularPrism') {
      fig = { type: 'net', of: 'triangularPrism', a, h: rng.int(3, 6) };
      name = 'háromoldalú hasáb';
    } else if (kind === 'squarePyramid') {
      fig = { type: 'net', of: 'squarePyramid', a, s: a * rng.pick([0.8, 1, 1.2]) };
      name = 'négyzet alapú gúla';
    } else {
      fig = { type: 'net', of: 'cylinder', r: 1, h: rng.int(3, 5) };
      name = 'henger';
    }
    const all = ['kocka', 'téglatest (négyoldalú hasáb)', 'háromoldalú hasáb', 'négyzet alapú gúla', 'henger'];
    return {
      prompt: 'Melyik test hálóját látod?',
      figure: fig,
      answer: choice(rng, name, all.filter((x) => x !== name)),
      hint: 'Nézd meg az alaplapokat (hány van, milyen alakú), és az oldallapokat!',
      solution: [
        kind === 'squarePyramid' ? 'Egy négyzet alaplap és négy háromszög: gúla.' : kind === 'cylinder' ? 'Két kör és egy téglalap: henger.' : kind === 'triangularPrism' ? 'Két háromszög alaplap és három téglalap oldallap: háromoldalú hasáb.' : 'Hat téglalap (négyzet), szemközti párok egybevágók: négyoldalú hasáb.',
        `A test: **${name}**.`,
      ],
    };
  },
};

// ---------------------------------------------------------------------------------------------
// 3. The lesson
// ---------------------------------------------------------------------------------------------

export default defineSubtopic({
  id: 'g8-hasab-01',
  goals: [
    'megnevezni a hasáb részeit, és kiszámítani a lapok, csúcsok, élek számát,',
    'megkülönböztetni az egyenes, ferde, szabályos és egyenlő élű hasábot,',
    'kiszámítani a testátlót és az átlós metszet területét,',
    'felismerni a hasábok hálóját.',
  ],
  parts: [
    {
      title: 'A hasáb elemei',
      steps: [
        {
          type: 'theory',
          title: 'A hasáb',
          body: 'A hasábot két egybevágó, párhuzamos sokszög (az **alaplapok**) és paralelogrammák (az **oldallapok**) határolják. A magasság ($H$) a két alaplap távolsága.',
          figure: { type: 'solid', shape: 'prism', base: 'regular', n: 5, a: 2, h: 4, labels: { a: 'a', h: 'H' } },
          remember: '$n$-oldalú hasáb: $n + 2$ lap, $2n$ csúcs, $3n$ él',
        },
        { type: 'practice', generator: 'count', level: 1, count: 2 },
        { type: 'practice', generator: 'count', level: 2 },
      ],
    },
    {
      title: 'A hasábok fajtái',
      steps: [
        {
          type: 'theory',
          title: 'Egyenes, ferde, szabályos',
          body: '**Egyenes** hasábnál az oldalélek merőlegesek az alapra, különben **ferde**. **Szabályos**: egyenes, az alapja szabályos sokszög. **Egyenlő élű**: minden éle egyenlő.',
          figure: rightVsOblique(),
        },
        { type: 'practice', generator: 'kinds', level: 1, count: 3 },
      ],
    },
    {
      title: 'Testátló, átlós metszet',
      steps: [
        {
          type: 'theory',
          title: 'Kétszer Pitagorasz',
          body: 'A testátló ($D$) egy derékszögű háromszög átfogója: befogói az alapátló ($d$) és a magasság ($H$).',
          figure: { type: 'solid', shape: 'prism', base: 'square', a: 3, h: 5, labels: { a: 'a', h: 'H', baseDiagonal: 'd', spaceDiagonal: 'D' }, triangle: 'diagonal' },
          remember: 'kocka: $d = a\\sqrt{2}$, $D = a\\sqrt{3}$\n$D^2 = d^2 + H^2$',
        },
        { type: 'practice', generator: 'diagonal', level: 1, count: 2 },
        { type: 'practice', generator: 'diagonal', level: 2 },
        {
          type: 'theory',
          title: 'Átlós metszet',
          body: 'Az átlós metszet a két alapátlón átmenő sík és a hasáb közös része: egy téglalap, oldalai $d$ és $H$.',
          remember: '$T = d \\cdot H$',
        },
        { type: 'practice', generator: 'section', level: 2, count: 2 },
      ],
    },
    {
      title: 'Hatoldalú hasáb, háló',
      steps: [
        {
          type: 'example',
          title: 'Szabályos hatoldalú hasáb',
          problem: 'Alapél $a = 3$ cm, magasság $H = 8$ cm. Milyen hosszú a hosszabb testátló?',
          figure: { type: 'solid', shape: 'prism', base: 'hexagon', a: 3, h: 8, labels: { a: 'a = 3 cm', h: 'H = 8 cm' } },
          steps: [{ text: 'A hosszabb alapátló $2a = 6$ cm.' }, { text: '$D^2 = 6^2 + 8^2 = 100$' }],
          answer: 'A hosszabb testátló $D = 10$ cm.',
        },
        { type: 'practice', generator: 'diagonal', level: 3 },
        { type: 'practice', generator: 'section', level: 3 },
        { type: 'practice', generator: 'net', level: 1, count: 2 },
      ],
    },
  ],
  generators: [count, kinds, diagonal, section, net],
  miniTest: {
    items: [
      { generator: 'count', level: 1 },
      { generator: 'count', level: 2 },
      { generator: 'kinds', level: 1 },
      { generator: 'diagonal', level: 1 },
      { generator: 'diagonal', level: 2 },
      { generator: 'section', level: 2 },
      { generator: 'net', level: 1 },
      { generator: 'diagonal', level: 3 },
    ],
  },
});
