/**
 * 8. osztály › Hasáb › 3. Az egyenes hasáb térfogata
 *
 * V = B · H, linked to the cuboid formula; the same bodies as the surface lesson (square,
 * rectangle, right-angled and equilateral triangle, rhombus, regular hexagon base); height or
 * base edge from the volume; capacity in litres; how the volume changes when edges grow;
 * elements from a space diagonal; composite bodies and word problems (pool, tent, tank).
 */
import { clean, defineSubtopic, num, PYTHAGOREAN_TRIPLES, suffix, tex, textChoice, type Figure, type GeneratorDef, type Question } from '../../../kit';

// ---------------------------------------------------------------------------------------------
// 1. Helpers
// ---------------------------------------------------------------------------------------------

const S3 = Math.sqrt(3);
const small = PYTHAGOREAN_TRIPLES.filter(([x, y, c]) => c <= 26 && Math.max(x, y) <= 2.5 * Math.min(x, y));

const squarePrism = (a: number, H: number, unit: string, opts: { unknownH?: boolean; unknownA?: boolean } = {}): Figure => ({
  type: 'solid',
  shape: 'prism',
  base: 'square',
  a,
  h: H,
  labels: { a: opts.unknownA ? 'a = ?' : `a = ${num(a)} ${unit}`, h: opts.unknownH ? 'H = ?' : `H = ${num(H)} ${unit}` },
  highlight: opts.unknownH ? ['h'] : opts.unknownA ? ['a'] : undefined,
});

/** "8-szoros", "27-szeres", "12-szeres" (a number ending in 2 is read "…két": -szeres) */
const times = (n: number) => `${n}-${n % 10 === 2 ? 'szeres' : suffix(n, 'szoros', 'szeres', 'szörös')}`;

/** "kétszeresére", "háromszorosára" … */
const TIMES_TO: Record<number, string> = { 2: 'kétszeresére', 3: 'háromszorosára', 4: 'négyszeresére', 5: 'ötszörösére' };

// ---------------------------------------------------------------------------------------------
// 2. Generators
// ---------------------------------------------------------------------------------------------

/** The volume V = B · H. */
const volume: GeneratorDef = {
  id: 'volume',
  title: 'A hasáb térfogata',
  levels: [1, 2, 3],
  generate(rng, level): Question {
    const unit = 'cm';
    if (level === 1) {
      const square = rng.chance(0.5);
      const a = rng.int(2, 12);
      const b = square ? a : rng.intExcept(Math.max(2, a - 4), a + 4, [a]);
      const H = rng.int(Math.max(2, a - 3), a + 6);
      const B = a * b;
      return {
        prompt: square ? tex`Egy szabályos négyoldalú hasáb alapéle $${a}$ ${unit}, magassága $${H}$ ${unit}. Mekkora a térfogata?` : tex`Egy téglatest élei $${a}$, $${b}$ és $${H}$ ${unit}. Mekkora a térfogata?`,
        figure: square ? squarePrism(a, H, unit) : { type: 'solid', shape: 'cuboid', a: Math.max(a, b), b: Math.min(a, b), c: H, labels: { a: `${Math.max(a, b)}`, b: `${Math.min(a, b)}`, c: `${H}` } },
        answer: { type: 'number', value: B * H, unit: 'cm³' },
        inputLabel: '$V =$',
        hint: 'A térfogat: alapterület × magasság, $V = B \\cdot H$.',
        solution: [tex`$B = ${a} \cdot ${b} = ${B}$ cm²`, tex`$V = B \cdot H = ${B} \cdot ${H} = ${B * H}$ cm³`],
      };
    }
    if (level === 2) {
      const kind = rng.pick(['right', 'rhombus', 'equilateral'] as const);
      const H = rng.int(3, 15);
      if (kind === 'right') {
        const [p, q] = rng.pick(small);
        const B = (p * q) / 2;
        return {
          prompt: tex`Egy egyenes hasáb alaplapja derékszögű háromszög, befogói $${p}$ és $${q}$ cm. A magassága $${H}$ cm. Mekkora a térfogata?`,
          figure: { type: 'triangle', legs: [p, q], sideLabels: { a: `${p} cm`, b: `${q} cm` }, caption: 'Az alaplap' },
          answer: { type: 'number', value: B * H, unit: 'cm³' },
          inputLabel: '$V =$',
          hint: 'A derékszögű háromszög területe a befogók szorzatának fele.',
          solution: [tex`$B = \frac{${p} \cdot ${q}}{2} = ${num(B)}$ cm²`, tex`$V = ${num(B)} \cdot ${H} = ${num(B * H)}$ cm³`],
        };
      }
      if (kind === 'rhombus') {
        const e = rng.int(2, 8) * 2;
        const f = rng.intExcept(Math.max(2, e / 2 - 2), e / 2 + 4, [e / 2]) * 2;
        const B = (e * f) / 2;
        return {
          prompt: tex`Egy egyenes hasáb alaplapja rombusz, átlói $${e}$ és $${f}$ cm. A magassága $${H}$ cm. Mekkora a térfogata?`,
          figure: { type: 'quadrilateral', shape: 'rhombus', e, f, diagonals: { e: `${e}`, f: `${f}` }, caption: 'Az alaplap' },
          answer: { type: 'number', value: B * H, unit: 'cm³' },
          inputLabel: '$V =$',
          hint: 'A rombusz területe az átlók szorzatának fele.',
          solution: [tex`$B = \frac{${e} \cdot ${f}}{2} = ${B}$ cm²`, tex`$V = ${B} \cdot ${H} = ${B * H}$ cm³`],
        };
      }
      const a = rng.int(2, 10);
      const B = (a * a * S3) / 4;
      return {
        prompt: tex`Egy szabályos háromoldalú hasáb alapéle $${a}$ cm, magassága $${H}$ cm. Mekkora a térfogata? Két tizedesjegyre kerekíts!`,
        figure: { type: 'solid', shape: 'prism', base: 'triangle', a, h: H, labels: { a: `a = ${a} cm`, h: `H = ${H} cm` } },
        answer: { type: 'number', value: B * H, precision: 2, unit: 'cm³' },
        inputLabel: '$V =$',
        hint: 'A szabályos háromszög területe $\\frac{a^2\\sqrt{3}}{4}$.',
        solution: [tex`$B = \frac{${a}^2\sqrt{3}}{4} \approx ${num(B, 2)}$ cm²`, tex`$V = \frac{${a * a}\sqrt{3}}{4} \cdot ${H} \approx ${num(B * H, 2)}$ cm³`],
      };
    }
    // level 3: regular hexagonal prism, or a cube from its space diagonal
    if (rng.chance(0.5)) {
      const a = rng.int(2, 9);
      const H = rng.int(3, 15);
      const B = (6 * a * a * S3) / 4;
      return {
        prompt: tex`Egy szabályos hatoldalú hasáb alapéle $${a}$ cm, magassága $${H}$ cm. Mekkora a térfogata? Két tizedesjegyre kerekíts!`,
        figure: { type: 'solid', shape: 'prism', base: 'hexagon', a, h: H, labels: { a: `a = ${a} cm`, h: `H = ${H} cm` } },
        answer: { type: 'number', value: B * H, precision: 2, unit: 'cm³' },
        inputLabel: '$V =$',
        hint: 'A szabályos hatszög hat szabályos háromszögből áll: $B = 6 \\cdot \\frac{a^2\\sqrt{3}}{4}$.',
        solution: [tex`$B = 6 \cdot \frac{${a}^2\sqrt{3}}{4} \approx ${num(B, 2)}$ cm²`, tex`$V = B \cdot H \approx ${num(B * H, 2)}$ cm³`],
      };
    }
    const a = rng.int(2, 10);
    return {
      prompt: tex`Egy kocka testátlója $${a}\sqrt{3}$ cm. Mekkora a térfogata?`,
      figure: { type: 'solid', shape: 'cube', a: 4, labels: { spaceDiagonal: 'D' }, triangle: 'diagonal' },
      answer: { type: 'number', value: a ** 3, unit: 'cm³' },
      inputLabel: '$V =$',
      hint: 'A kocka testátlója $a\\sqrt{3}$. Ebből megkapod az élt.',
      solution: [tex`$D = a\sqrt{3} = ${a}\sqrt{3}$, ezért $a = ${a}$ cm.`, tex`$V = a^3 = ${a}^3 = ${a ** 3}$ cm³`],
    };
  },
};

/** Reverse: the height or the base edge from the volume (L2); the cube edge and surface (L3). */
const reverse: GeneratorDef = {
  id: 'reverse',
  title: 'Visszafelé',
  levels: [2, 3],
  generate(rng, level): Question {
    if (level === 2) {
      const a = rng.int(2, 10);
      const H = rng.int(Math.max(2, a - 3), a + 6);
      const V = a * a * H;
      if (rng.chance(0.5)) {
        return {
          prompt: tex`Egy szabályos négyoldalú hasáb térfogata $${V}$ cm³, alapéle $${a}$ cm. Milyen magas?`,
          figure: squarePrism(a, H, 'cm', { unknownH: true }),
          answer: { type: 'number', value: H, unit: 'cm' },
          inputLabel: '$H =$',
          hint: '$V = a^2 \\cdot H$, ebből $H = V : a^2$.',
          solution: [tex`$H = ${V} : ${a}^2 = ${V} : ${a * a} = ${H}$ cm`],
        };
      }
      return {
        prompt: tex`Egy szabályos négyoldalú hasáb térfogata $${V}$ cm³, magassága $${H}$ cm. Mekkora az alapéle?`,
        figure: squarePrism(a, H, 'cm', { unknownA: true }),
        answer: { type: 'number', value: a, unit: 'cm' },
        inputLabel: '$a =$',
        hint: 'Előbb az alapterület: $B = V : H$. Az alap négyzet, $a = \\sqrt{B}$.',
        solution: [tex`$B = ${V} : ${H} = ${a * a}$ cm²`, tex`$a = \sqrt{${a * a}} = ${a}$ cm`],
      };
    }
    const a = rng.int(2, 10);
    if (rng.chance(0.5)) {
      return {
        prompt: tex`Egy kocka felszíne $${6 * a * a}$ cm². Mekkora a térfogata?`,
        figure: { type: 'solid', shape: 'cube', a: 4, labels: { a: 'a = ?' }, highlight: ['a'] },
        answer: { type: 'number', value: a ** 3, unit: 'cm³' },
        inputLabel: '$V =$',
        hint: 'Egy lap területe a felszín hatoda. Ebből megkapod az élt.',
        solution: [tex`Egy lap: $${6 * a * a} : 6 = ${a * a}$ cm², így $a = ${a}$ cm.`, tex`$V = ${a}^3 = ${a ** 3}$ cm³`],
      };
    }
    return {
      prompt: tex`Egy kocka térfogata $${a ** 3}$ cm³. Mekkora a felszíne?`,
      figure: { type: 'solid', shape: 'cube', a: 4, labels: { a: 'a = ?' }, highlight: ['a'] },
      answer: { type: 'number', value: 6 * a * a, unit: 'cm²' },
      inputLabel: '$P =$',
      hint: 'Előbb az él: melyik szám köbe ennyi? Aztán $P = 6a^2$.',
      solution: [tex`$a^3 = ${a ** 3}$, ezért $a = ${a}$ cm.`, tex`$P = 6 \cdot ${a}^2 = ${6 * a * a}$ cm²`],
    };
  },
};

/** Capacity in litres: an aquarium (cm), a pool (m), filling time. */
const liters: GeneratorDef = {
  id: 'liters',
  title: 'Űrtartalom literben',
  levels: [2, 3],
  generate(rng, level): Question {
    if (level === 2) {
      const a = rng.int(4, 12) * 10;
      const b = rng.int(2, 6) * 10;
      const c = rng.int(3, 8) * 10;
      const V = (a * b * c) / 1000;
      return {
        prompt: tex`Egy akvárium belső méretei $${a}$ cm × $${b}$ cm × $${c}$ cm. Hány liter víz fér bele?`,
        figure: { type: 'solid', shape: 'cuboid', a, b, c, labels: { a: `${a} cm`, b: `${b} cm`, c: `${c} cm` } },
        answer: { type: 'number', value: V, unit: 'liter' },
        inputLabel: '$V =$',
        hint: '$1$ liter $= 1$ dm³. Váltsd a méreteket dm-be!',
        solution: [tex`dm-ben: $${a / 10} \cdot ${b / 10} \cdot ${c / 10} = ${num(V)}$ dm³`, tex`Ez **${num(V)} liter**.`],
      };
    }
    // level 3: a pool, filling time with a given flow
    const a = rng.int(6, 25);
    const b = rng.int(4, 12);
    const d = rng.pick([1, 1.5, 2]);
    const V = a * b * d; // m³
    const flow = rng.pick([10, 15, 20, 25, 30, 40, 50]); // m³ per hour
    const t = clean(V / flow);
    if (!Number.isInteger(t * 2)) return liters.generate(rng, level);
    return {
      prompt: tex`Egy medence $${a}$ m hosszú, $${b}$ m széles és $${num(d)}$ m mély. Egy szivattyú óránként $${flow}$ m³ vizet tölt bele. Hány óra alatt telik meg?`,
      figure: { type: 'solid', shape: 'cuboid', a, b, c: d, labels: { a: `${a} m`, b: `${b} m`, c: `${num(d)} m` }, notToScale: d < 1.5 },
      answer: { type: 'number', value: t, unit: 'óra' },
      inputLabel: '$t =$',
      hint: 'Előbb a medence térfogata m³-ben, aztán oszd el az óránként befolyó vízzel.',
      solution: [tex`$V = ${a} \cdot ${b} \cdot ${num(d)} = ${num(V)}$ m³`, tex`$t = ${num(V)} : ${flow} = ${num(t)}$ óra`],
    };
  },
};

/** How many times larger does the volume get? */
const compare: GeneratorDef = {
  id: 'compare',
  title: 'Hogyan változik a térfogat?',
  levels: [1, 2],
  generate(rng, level): Question {
    const k = rng.int(2, 5);
    if (level === 1) {
      const what = rng.pick(['height', 'edge', 'cuboid-one', 'cuboid-two'] as const);
      if (what === 'cuboid-one' || what === 'cuboid-two') {
        const two = what === 'cuboid-two';
        const value = two ? k * k : k;
        return {
          prompt: tex`Egy téglatest ${two ? 'két élét' : 'egyik élét'} ${TIMES_TO[k]} növeljük, a ${two ? 'harmadik marad' : 'többi marad'}. Hányszorosára nő a térfogata?`,
          answer: { type: 'number', value },
          inputLabel: 'szorzó:',
          hint: '$V = a \\cdot b \\cdot c$. Hány tényező változik?',
          solution: [two ? tex`Két tényező lesz ${times(k)}: $${k} \cdot ${k} = ${k * k}$, a térfogat **${times(k * k)}** lesz.` : tex`Egy tényező lesz ${times(k)}, ezért a térfogat is **${times(k)}** lesz.`],
        };
      }
      const value = what === 'height' ? k : k * k;
      return {
        prompt: tex`Egy négyzet alapú hasáb ${what === 'height' ? 'magasságát' : 'alapélét'} ${TIMES_TO[k]} növeljük (a többi adat marad). Hányszorosára nő a térfogata?`,
        answer: { type: 'number', value },
        inputLabel: 'szorzó:',
        hint: '$V = a^2 \\cdot H$. Melyik tényező változik, és hogyan?',
        solution: what === 'height' ? [tex`$V = a^2 \cdot H$: csak $H$ változik, ezért a térfogat is **${times(k)}** lesz.`] : [tex`Az alapél ${times(k)}, az alapterület $${k}^2 = ${k * k}$, azaz ${times(k * k)}, így a térfogat is **${times(k * k)}** lesz.`],
      };
    }
    const m = rng.intExcept(2, 5, [k]);
    const cube = rng.chance(0.5);
    const value = cube ? k ** 3 : k * k * m;
    return {
      prompt: cube
        ? tex`Egy kocka minden élét ${TIMES_TO[k]} növeljük. Hányszorosára nő a térfogata?`
        : tex`Egy négyzet alapú hasáb alapélét ${TIMES_TO[k]}, magasságát ${TIMES_TO[m]} növeljük. Hányszorosára nő a térfogata?`,
      answer: { type: 'number', value },
      inputLabel: 'szorzó:',
      hint: cube ? 'A kocka térfogata $a^3$.' : 'Az alapterület az alapél négyzetével nő, a térfogat ezen felül a magassággal.',
      solution: cube ? [tex`$(${k}a)^3 = ${k ** 3}a^3$: a térfogat **${times(k ** 3)}**.`] : [tex`$(${k}a)^2 \cdot ${m}H = ${k * k * m}a^2H$: a térfogat **${times(k * k * m)}**.`],
    };
  },
};

/** Composite bodies and word problems: two plates with a column, a tent. */
const composite: GeneratorDef = {
  id: 'composite',
  title: 'Összetett testek, szöveges feladatok',
  levels: [3],
  generate(rng): Question {
    if (rng.chance(0.5)) {
      // two equal plates (L × W × t) and a column between them (w × w × h)
      const L = rng.int(3, 8) * 10;
      const W = rng.int(2, 4) * 10;
      const t = rng.pick([5, 10]);
      const w = rng.int(1, 2) * 10;
      const h = rng.int(2, 5) * 10;
      const plates = 2 * L * W * t;
      const column = w * W * h;
      return {
        prompt: tex`Egy állvány: két $${L} \times ${W} \times ${t}$ cm-es lap, köztük egy $${w} \times ${W}$ cm alapú, $${h}$ cm magas oszlop. Mekkora a térfogata?`,
        answer: { type: 'number', value: plates + column, unit: 'cm³' },
        inputLabel: '$V =$',
        hint: 'Számold ki külön a lapokat és az oszlopot (mind hasáb), aztán add össze!',
        solution: [tex`Két lap: $2 \cdot ${L} \cdot ${W} \cdot ${t} = ${num(plates)}$ cm³`, tex`Oszlop: $${w} \cdot ${W} \cdot ${h} = ${num(column)}$ cm³`, tex`$V = ${num(plates + column)}$ cm³`],
      };
    }
    // a tent: triangular prism, the base an isosceles triangle with width b and height m, length L
    const b = rng.int(15, 30) / 10;
    const m = rng.int(12, 20) / 10;
    const L = rng.int(2, 4);
    const V = clean(((b * m) / 2) * L);
    return {
      prompt: tex`Egy sátor háromoldalú hasáb: a bejárat háromszöge $${num(b)}$ m széles és $${num(m)}$ m magas, a sátor $${L}$ m hosszú. Hány m³ levegő van benne?`,
      figure: { type: 'triangle', sides: [Math.sqrt((b / 2) ** 2 + m * m), Math.sqrt((b / 2) ** 2 + m * m), b], heights: [{ from: 'C', label: `${num(m)} m` }], sideLabels: { c: `${num(b)} m` }, caption: 'A bejárat' },
      answer: { type: 'number', value: V, precision: 2, unit: 'm³' },
      inputLabel: '$V =$',
      hint: 'Az alaplap a bejárat háromszöge: $B = \\frac{\\text{alap} \\cdot \\text{magasság}}{2}$; a hasáb „magassága” a sátor hossza.',
      solution: [tex`$B = \frac{${num(b)} \cdot ${num(m)}}{2} = ${num(clean((b * m) / 2))}$ m²`, tex`$V = ${num(clean((b * m) / 2))} \cdot ${L} = ${num(V)}$ m³`],
    };
  },
};

// ---------------------------------------------------------------------------------------------
// 3. The lesson
// ---------------------------------------------------------------------------------------------

export default defineSubtopic({
  id: 'g8-hasab-03',
  goals: [
    'kiszámítani az egyenes hasáb térfogatát különféle alaplapokkal,',
    'a térfogatból visszaszámolni a magasságot vagy az alapélt,',
    'literben megadni az űrtartalmat, és összetett testek térfogatát kiszámítani.',
  ],
  parts: [
    {
      title: 'A térfogat',
      steps: [
        {
          type: 'theory',
          title: 'Alapterület × magasság',
          body: 'A téglatest térfogata $a \\cdot b \\cdot c$, ahol $a \\cdot b$ az alaplap területe. Ugyanígy minden egyenes hasábnál: alapterület szorozva a magassággal.',
          figure: { type: 'solid', shape: 'cuboid', a: 4, b: 3, c: 3, labels: { a: 'a', b: 'b', c: 'H' } },
          remember: '$V = B \\cdot H$',
        },
        {
          type: 'check',
          question: {
            prompt: 'Egy hasáb alapterülete $12$ cm², magassága $5$ cm. Mekkora a térfogata?',
            answer: textChoice('$60$ cm³', ['$17$ cm³', '$60$ cm²', '$30$ cm³']),
            hint: '$V = B \\cdot H$, és a térfogat mértékegysége cm³.',
            solution: ['$V = 12 \\cdot 5 = 60$ cm³.'],
          },
        },
        { type: 'practice', generator: 'volume', level: 1, count: 2 },
        { type: 'practice', generator: 'compare', level: 1 },
      ],
    },
    {
      title: 'Különféle alaplapok',
      steps: [
        {
          type: 'example',
          title: 'Rombusz alap',
          problem: 'Egy hasáb alapja rombusz, átlói $6$ és $8$ cm, magassága $10$ cm. Mekkora a térfogata?',
          steps: [{ text: '$B = \\frac{6 \\cdot 8}{2} = 24$ cm²' }, { text: '$V = 24 \\cdot 10 = 240$ cm³' }],
          answer: 'A térfogat $240$ cm³.',
        },
        { type: 'practice', generator: 'volume', level: 2, count: 3 },
        { type: 'practice', generator: 'reverse', level: 2 },
      ],
    },
    {
      title: 'Űrtartalom, változás',
      steps: [
        {
          type: 'theory',
          title: 'Liter',
          body: 'Egy $1$ dm élű kockába pontosan $1$ liter víz fér.',
          remember: '$1$ l $= 1$ dm³ $= 1\\,000$ cm³, $\\ 1$ m³ $= 1\\,000$ l',
        },
        { type: 'practice', generator: 'liters', level: 2, count: 2 },
        { type: 'practice', generator: 'compare', level: 2 },
      ],
    },
    {
      title: 'Összetett feladatok',
      steps: [
        { type: 'practice', generator: 'volume', level: 3 },
        { type: 'practice', generator: 'reverse', level: 3 },
        { type: 'practice', generator: 'liters', level: 3 },
        { type: 'practice', generator: 'composite', level: 3, count: 2 },
      ],
    },
  ],
  generators: [volume, reverse, liters, compare, composite],
  miniTest: {
    items: [
      { generator: 'volume', level: 1 },
      { generator: 'compare', level: 1 },
      { generator: 'volume', level: 2 },
      { generator: 'reverse', level: 2 },
      { generator: 'liters', level: 2 },
      { generator: 'volume', level: 3 },
      { generator: 'composite', level: 3 },
      { generator: 'liters', level: 3 },
    ],
  },
});
