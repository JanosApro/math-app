/**
 * 8. osztály › Hasáb › 2. Az egyenes hasáb felszíne
 *
 * P = 2B + M, M = K · H (base perimeter × height). Required bodies: right triangular prism
 * (right-angled and equilateral base, a²√3/4), right quadrilateral prism (square, rectangle,
 * rhombus) and regular hexagonal prism (6 · a²√3/4). Exercises: compute from given elements,
 * a missing element via Pythagoras first, reverse (height from the surface area), real life.
 * Notation (DECISIONS.md): B base area, M lateral surface, P surface area, H height.
 * Base shapes the solid figure cannot draw (right triangle, rhombus) are shown as a flat base.
 */
import { clean, defineSubtopic, num, PYTHAGOREAN_TRIPLES, round, tex, textChoice, type Figure, type GeneratorDef, type Question } from '../../../kit';

// ---------------------------------------------------------------------------------------------
// 1. Helpers
// ---------------------------------------------------------------------------------------------

const S3 = Math.sqrt(3);
const small = PYTHAGOREAN_TRIPLES.filter(([, , c]) => c <= 26);

const squarePrism = (a: number, H: number, unit: string, unknownH = false): Figure => ({
  type: 'solid',
  shape: 'prism',
  base: 'square',
  a,
  h: H,
  labels: { a: `a = ${num(a)} ${unit}`, h: unknownH ? 'H = ?' : `H = ${num(H)} ${unit}` },
  highlight: unknownH ? ['h'] : undefined,
});

// ---------------------------------------------------------------------------------------------
// 2. Generators
// ---------------------------------------------------------------------------------------------

/** The lateral surface M = K · H. */
const lateral: GeneratorDef = {
  id: 'lateral',
  title: 'Palást (oldalfelület)',
  levels: [1],
  generate(rng): Question {
    const unit = rng.pick(['cm', 'dm', 'm']);
    const square = rng.chance(0.5);
    const a = rng.int(2, 12);
    const b = square ? a : rng.intExcept(2, 12, [a]);
    const H = rng.int(2, 15);
    const K = 2 * a + 2 * b;
    return {
      prompt: square
        ? tex`Egy négyzet alapú egyenes hasáb alapéle $${a}$ ${unit}, magassága $${H}$ ${unit}. Mekkora a palástja (oldalfelülete)?`
        : tex`Egy téglalap alapú egyenes hasáb alapélei $${a}$ és $${b}$ ${unit}, magassága $${H}$ ${unit}. Mekkora a palástja?`,
      figure: square ? squarePrism(a, H, unit) : { type: 'solid', shape: 'prism', base: 'rectangle', a: Math.max(a, b), b: Math.min(a, b), h: H, labels: { a: `${Math.max(a, b)} ${unit}`, b: `${Math.min(a, b)} ${unit}`, h: `H = ${H} ${unit}` } },
      answer: { type: 'number', value: K * H, unit: `${unit}²` },
      inputLabel: '$M =$',
      hint: 'A palást téglalapokból áll: kiterítve egy téglalap, amelynek egyik oldala az alap kerülete, a másik a magasság.',
      solution: [tex`Az alap kerülete: $K = ${square ? `4 \\cdot ${a}` : `2 \\cdot ${a} + 2 \\cdot ${b}`} = ${K}$ ${unit}`, tex`$M = K \cdot H = ${K} \cdot ${H} = ${K * H}$ ${unit}²`],
    };
  },
};

/** The surface area P = 2B + M for the required bodies. */
const surface: GeneratorDef = {
  id: 'surface',
  title: 'A hasáb felszíne',
  levels: [1, 2, 3],
  generate(rng, level): Question {
    const unit = 'cm';
    if (level === 1) {
      // square base or cuboid (rectangle base)
      const square = rng.chance(0.5);
      const a = rng.int(2, 10);
      const b = square ? a : rng.intExcept(2, 10, [a]);
      const H = rng.int(2, 12);
      const B = a * b;
      const M = (2 * a + 2 * b) * H;
      return {
        prompt: square
          ? tex`Egy szabályos négyoldalú hasáb alapéle $${a}$ ${unit}, magassága $${H}$ ${unit}. Mekkora a felszíne?`
          : tex`Egy téglatest élei $${a}$, $${b}$ és $${H}$ ${unit}. Mekkora a felszíne?`,
        figure: square ? squarePrism(a, H, unit) : { type: 'solid', shape: 'cuboid', a: Math.max(a, b), b: Math.min(a, b), c: H, labels: { a: `${Math.max(a, b)}`, b: `${Math.min(a, b)}`, c: `${H}` } },
        answer: { type: 'number', value: 2 * B + M, unit: 'cm²' },
        inputLabel: '$P =$',
        hint: 'A felszín: két alaplap és a palást, $P = 2B + M$.',
        solution: [tex`$B = ${a} \cdot ${b} = ${B}$ cm²`, tex`$M = (2 \cdot ${a} + 2 \cdot ${b}) \cdot ${H} = ${M}$ cm²`, tex`$P = 2 \cdot ${B} + ${M} = ${2 * B + M}$ cm²`],
      };
    }
    if (level === 2) {
      if (rng.chance(0.5)) {
        // right-angled triangle base (legs p, q, hypotenuse r)
        const [p, q, r] = rng.pick(small);
        const H = rng.int(3, 15);
        const B = (p * q) / 2;
        const M = (p + q + r) * H;
        return {
          prompt: tex`Egy egyenes hasáb alaplapja derékszögű háromszög, befogói $${p}$ és $${q}$ cm. A hasáb magassága $${H}$ cm. Mekkora a felszíne?`,
          figure: { type: 'triangle', legs: [p, q], sideLabels: { a: `${p} cm`, b: `${q} cm`, c: 'c' }, caption: 'Az alaplap' },
          answer: { type: 'number', value: 2 * B + M, unit: 'cm²' },
          inputLabel: '$P =$',
          hint: 'A harmadik oldalt (az átfogót) Pitagorasz-tétellel kapod. Az oldallapok téglalapok.',
          solution: [tex`Átfogó: $c = \sqrt{${p}^2 + ${q}^2} = ${r}$ cm`, tex`$B = \frac{${p} \cdot ${q}}{2} = ${num(B)}$ cm², $\ M = (${p} + ${q} + ${r}) \cdot ${H} = ${M}$ cm²`, tex`$P = 2 \cdot ${num(B)} + ${M} = ${num(2 * B + M)}$ cm²`],
        };
      }
      // equilateral triangle base: B = a²√3/4
      const a = rng.int(2, 10);
      const H = rng.int(3, 15);
      const B = (a * a * S3) / 4;
      const P = 2 * B + 3 * a * H;
      return {
        prompt: tex`Egy szabályos háromoldalú hasáb alapéle $${a}$ cm, magassága $${H}$ cm. Mekkora a felszíne? Két tizedesjegyre kerekíts!`,
        figure: { type: 'solid', shape: 'prism', base: 'triangle', a, h: H, labels: { a: `a = ${a} cm`, h: `H = ${H} cm` } },
        answer: { type: 'number', value: P, precision: 2, unit: 'cm²' },
        inputLabel: '$P =$',
        hint: 'A szabályos háromszög területe $\\frac{a^2\\sqrt{3}}{4}$.',
        solution: [tex`$B = \frac{${a}^2\sqrt{3}}{4} \approx ${num(B, 2)}$ cm²`, tex`$M = 3 \cdot ${a} \cdot ${H} = ${3 * a * H}$ cm²`, tex`$P = 2B + M = \frac{${a * a}\sqrt{3}}{2} + ${3 * a * H} \approx ${num(P, 2)}$ cm²`],
      };
    }
    if (rng.chance(0.5)) {
      // rhombus base: half-diagonals from a triple, the side from Pythagoras
      // half-diagonals not too different, so the drawn rhombus has room for its labels
      const [p, q, s] = rng.pick(small.filter(([x, y]) => x <= 12 && y <= 12 && Math.max(x, y) <= 2.5 * Math.min(x, y)));
      const e = 2 * p;
      const f = 2 * q;
      const H = rng.int(3, 15);
      const B = (e * f) / 2;
      const M = 4 * s * H;
      return {
        prompt: tex`Egy egyenes hasáb alaplapja rombusz, átlói $${e}$ és $${f}$ cm. A hasáb magassága $${H}$ cm. Mekkora a felszíne?`,
        figure: { type: 'quadrilateral', shape: 'rhombus', e, f, diagonals: { e: `${e}`, f: `${f}` }, caption: 'Az alaplap' },
        answer: { type: 'number', value: 2 * B + M, unit: 'cm²' },
        inputLabel: '$P =$',
        hint: 'A rombusz oldala Pitagorasz-tétellel jön ki az átlók feléből. A rombusz területe $\\frac{e \\cdot f}{2}$.',
        solution: [tex`Oldal: $a = \sqrt{${p}^2 + ${q}^2} = ${s}$ cm`, tex`$B = \frac{${e} \cdot ${f}}{2} = ${B}$ cm², $\ M = 4 \cdot ${s} \cdot ${H} = ${M}$ cm²`, tex`$P = 2 \cdot ${B} + ${M} = ${2 * B + M}$ cm²`],
      };
    }
    // regular hexagonal prism: B = 6 · a²√3/4
    const a = rng.int(2, 9);
    const H = rng.int(3, 15);
    const B = (6 * a * a * S3) / 4;
    const P = 2 * B + 6 * a * H;
    return {
      prompt: tex`Egy szabályos hatoldalú hasáb alapéle $${a}$ cm, magassága $${H}$ cm. Mekkora a felszíne? Két tizedesjegyre kerekíts!`,
      figure: { type: 'solid', shape: 'prism', base: 'hexagon', a, h: H, labels: { a: `a = ${a} cm`, h: `H = ${H} cm` } },
      answer: { type: 'number', value: P, precision: 2, unit: 'cm²' },
      inputLabel: '$P =$',
      hint: 'A szabályos hatszög $6$ szabályos háromszögből áll: $B = 6 \\cdot \\frac{a^2\\sqrt{3}}{4}$.',
      solution: [tex`$B = 6 \cdot \frac{${a}^2\sqrt{3}}{4} = \frac{${3 * a * a}\sqrt{3}}{2} \approx ${num(B, 2)}$ cm²`, tex`$M = 6 \cdot ${a} \cdot ${H} = ${6 * a * H}$ cm²`, tex`$P = 2B + M = ${3 * a * a}\sqrt{3} + ${6 * a * H} \approx ${num(P, 2)}$ cm²`],
    };
  },
};

/** Reverse: the height from the surface area (L2); the surface area from the space diagonal (L3). */
const reverse: GeneratorDef = {
  id: 'reverse',
  title: 'Visszafelé',
  levels: [2, 3],
  generate(rng, level): Question {
    if (level === 2) {
      const a = rng.int(2, 10);
      const H = rng.int(2, 15);
      const P = 2 * a * a + 4 * a * H;
      return {
        prompt: tex`Egy szabályos négyoldalú hasáb alapéle $${a}$ cm, felszíne $${P}$ cm². Milyen magas?`,
        figure: squarePrism(a, H, 'cm', true),
        answer: { type: 'number', value: H, unit: 'cm' },
        inputLabel: '$H =$',
        hint: 'Írd fel: $P = 2a^2 + 4aH$, és oldd meg $H$-ra!',
        solution: [tex`$${P} = 2 \cdot ${a}^2 + 4 \cdot ${a} \cdot H = ${2 * a * a} + ${4 * a}H$`, tex`$${4 * a}H = ${P - 2 * a * a}$, így $H = ${H}$ cm`],
      };
    }
    // a regular 4-sided prism with a whole space diagonal: 2a² + H² = D²
    const cases: [number, number, number][] = [];
    for (let a = 2; a <= 12; a++) for (let H = Math.ceil(0.4 * a); H <= 2 * a; H++) {
      const D = Math.sqrt(2 * a * a + H * H);
      if (Number.isInteger(D) && D <= 30) cases.push([a, H, D]);
    }
    const [a, H, D] = rng.pick(cases);
    const P = 2 * a * a + 4 * a * H;
    return {
      prompt: tex`Egy szabályos négyoldalú hasáb alapéle $${a}$ cm, testátlója $${D}$ cm. Mekkora a felszíne?`,
      figure: { type: 'solid', shape: 'prism', base: 'square', a, h: H, labels: { a: `a = ${a} cm`, spaceDiagonal: `D = ${D}` }, triangle: 'diagonal' },
      answer: { type: 'number', value: P, unit: 'cm²' },
      inputLabel: '$P =$',
      hint: 'Előbb a magasság: $D^2 = d^2 + H^2$, ahol $d^2 = 2a^2$.',
      solution: [tex`$d^2 = 2 \cdot ${a}^2 = ${2 * a * a}$`, tex`$H^2 = ${D}^2 - ${2 * a * a} = ${H * H}$, így $H = ${H}$ cm`, tex`$P = 2 \cdot ${a}^2 + 4 \cdot ${a} \cdot ${H} = ${P}$ cm²`],
    };
  },
};

/** Real life: an open box or aquarium (no lid), paint for a box. */
const real: GeneratorDef = {
  id: 'real',
  title: 'Felszín a gyakorlatban',
  levels: [3],
  generate(rng): Question {
    const a = rng.int(3, 12) * 5;
    const b = rng.int(2, 8) * 5;
    const c = rng.int(2, 8) * 5;
    if (rng.chance(0.5)) {
      // an aquarium without a lid: one base + the lateral surface, in dm²
      const area = a * b + 2 * (a + b) * c; // cm²
      return {
        prompt: tex`Egy fedő nélküli akvárium $${a}$ cm hosszú, $${b}$ cm széles és $${c}$ cm magas. Hány dm² üveg kell hozzá?`,
        figure: { type: 'solid', shape: 'cuboid', a, b, c, labels: { a: `${a} cm`, b: `${b} cm`, c: `${c} cm` } },
        answer: { type: 'number', value: clean(area / 100), unit: 'dm²' },
        inputLabel: '$P =$',
        hint: 'Nincs teteje: csak egy alaplap és a négy oldallap kell. $1$ dm² $= 100$ cm².',
        solution: [tex`Alj: $${a} \cdot ${b} = ${a * b}$ cm²`, tex`Oldalak: $2 \cdot (${a} + ${b}) \cdot ${c} = ${2 * (a + b) * c}$ cm²`, tex`Összesen $${area}$ cm² $= ${num(clean(area / 100))}$ dm²`],
      };
    }
    // paint: 1 dl paint for every m²? keep in m: a closed box a × b × c dm, paint per dm²
    const A = round((2 * (a * b + b * c + a * c)) / 10000, 4); // m² (from cm²)
    const per = rng.pick([4, 5, 8, 10]); // m² per liter
    return {
      prompt: tex`Egy $${a}$ cm × $${b}$ cm × $${c}$ cm-es ládát kívülről lefestünk. $1$ liter festék $${per}$ m²-re elég. Hány liter festék kell? Két tizedesjegyre kerekíts!`,
      figure: { type: 'solid', shape: 'cuboid', a, b, c, labels: { a: `${a} cm`, b: `${b} cm`, c: `${c} cm` } },
      answer: { type: 'number', value: A / per, precision: 2, unit: 'liter' },
      inputLabel: '$V =$',
      hint: 'Számold ki a felszínt cm²-ben, váltsd át m²-be ($1$ m² $= 10\\,000$ cm²), aztán oszd el.',
      solution: [tex`$P = 2(${a} \cdot ${b} + ${b} \cdot ${c} + ${a} \cdot ${c}) = ${num(2 * (a * b + b * c + a * c))}$ cm² $= ${num(A)}$ m²`, tex`$${num(A)} : ${per} \approx ${num(A / per, 2)}$ liter`],
    };
  },
};

// ---------------------------------------------------------------------------------------------
// 3. The lesson
// ---------------------------------------------------------------------------------------------

export default defineSubtopic({
  id: 'g8-hasab-02',
  goals: [
    'kiszámítani az egyenes hasáb palástját és felszínét,',
    'háromszög, négyzet, téglalap, rombusz és szabályos hatszög alapú hasábokkal számolni,',
    'visszafelé számolni, és a felszínt a gyakorlatban alkalmazni.',
  ],
  parts: [
    {
      title: 'Palást és felszín',
      steps: [
        {
          type: 'theory',
          title: 'A felszín',
          body: 'Az egyenes hasáb palástja kiterítve egy téglalap: egyik oldala az alap kerülete, a másik a magasság. A felszín a két alaplap és a palást.',
          figure: { type: 'net', of: 'cuboid', a: 4, b: 3, c: 2, labels: { a: 'a', b: 'b', c: 'H' } },
          remember: '$M = K \\cdot H$\n$P = 2B + M$',
        },
        { type: 'practice', generator: 'lateral', level: 1, count: 2 },
        { type: 'practice', generator: 'surface', level: 1, count: 2 },
      ],
    },
    {
      title: 'Háromszög alapú hasáb',
      steps: [
        {
          type: 'theory',
          title: 'Háromszög alap',
          body: 'Derékszögű háromszögnél $B = \\frac{a \\cdot b}{2}$, az átfogót Pitagorasz-tétellel kapjuk. Szabályos háromszögnél $B = \\frac{a^2\\sqrt{3}}{4}$.',
          figure: { type: 'net', of: 'triangularPrism', a: 3, h: 5, labels: { a: 'a', h: 'H' } },
          remember: 'szabályos háromszög: $B = \\frac{a^2\\sqrt{3}}{4}$',
        },
        { type: 'practice', generator: 'surface', level: 2, count: 3 },
      ],
    },
    {
      title: 'Rombusz és hatszög alap',
      steps: [
        {
          type: 'example',
          title: 'Szabályos hatoldalú hasáb',
          problem: 'Alapél $a = 4$ cm, magasság $H = 10$ cm. Mekkora a felszín?',
          steps: [{ text: '$B = 6 \\cdot \\frac{4^2\\sqrt{3}}{4} = 24\\sqrt{3}$ cm²' }, { text: '$M = 6 \\cdot 4 \\cdot 10 = 240$ cm²' }, { text: '$P = 48\\sqrt{3} + 240 \\approx 323,14$ cm²' }],
          answer: 'A felszín kb. $323,14$ cm².',
        },
        { type: 'practice', generator: 'surface', level: 3, count: 2 },
        { type: 'practice', generator: 'reverse', level: 2 },
      ],
    },
    {
      title: 'Visszafelé és a gyakorlatban',
      steps: [
        {
          type: 'check',
          question: {
            prompt: 'Egy fedő nélküli doboz felszínénél hány alaplapot számolunk?',
            answer: textChoice('egyet', ['kettőt', 'egyet sem', 'négyet']),
            hint: 'A fedő a felső alaplap.',
            solution: ['A fedő hiányzik, ezért csak az alsó alaplap és a palást kell: $P = B + M$.'],
          },
        },
        { type: 'practice', generator: 'reverse', level: 3 },
        { type: 'practice', generator: 'real', level: 3, count: 2 },
      ],
    },
  ],
  generators: [lateral, surface, reverse, real],
  miniTest: {
    items: [
      { generator: 'lateral', level: 1 },
      { generator: 'surface', level: 1 },
      { generator: 'surface', level: 2 },
      { generator: 'reverse', level: 2 },
      { generator: 'surface', level: 3 },
      { generator: 'reverse', level: 3 },
      { generator: 'real', level: 3 },
    ],
  },
});
