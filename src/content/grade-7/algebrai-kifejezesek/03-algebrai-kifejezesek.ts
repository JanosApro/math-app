/**
 * 7. osztály › Polinomok › 3. Algebrai kifejezések, polinomok
 *
 * Expressions with letters; integral (egész) expressions = no letter in a denominator (and no
 * negative exponent of a letter); the value of an expression for given values (negatives,
 * fractions); words and geometry → expressions; the words monom and polinom.
 */
import { article, choice, defineSubtopic, gcd, num, suffix, tex, textChoice, type GeneratorDef, type Question, type Rng } from '../../../kit';
import { poly, polyStr, polyTex, type Poly } from '../../shared/poly';

// ---------------------------------------------------------------------------------------------
// 1. Helpers
// ---------------------------------------------------------------------------------------------

/** "-mal / -mel" after 1–12, with the consonant doubling: 3-mal, 5-tel, 10-zel. */
const WITH: Record<number, string> = { 1: '1-gyel', 2: '2-vel', 3: '3-mal', 4: '4-gyel', 5: '5-tel', 6: '6-tal', 7: '7-tel', 8: '8-cal', 9: '9-cel', 10: '10-zel', 11: '11-gyel', 12: '12-vel' };
/** "3-szorosa", "4-szerese", "5-szöröse"; 2 is read "két" here: 2-szerese */
const times = (k: number) => `${k}-${k === 2 ? 'szerese' : suffix(k, 'szorosa', 'szerese', 'szöröse')}`;
const timesAt = (k: number) => `${k}-${k === 2 ? 'szeresénél' : suffix(k, 'szorosánál', 'szeresénél', 'szörösénél')}`;

/** A value in parentheses when negative or a fraction: (−3), (\frac{1}{2}). */
function valTex(n: number, d = 1): string {
  if (d === 1) return n < 0 ? `(${num(n)})` : num(n);
  return `\\left(${n < 0 ? '-' : ''}\\frac{${Math.abs(n)}}{${d}}\\right)`;
}

/** p/q in lowest terms as LaTeX (integers stay integers). */
function fracTex(p: number, q: number): string {
  const g = gcd(Math.abs(p), q) || 1;
  const [a, b] = [p / g, q / g];
  return b === 1 ? num(a) : `${a < 0 ? '-' : ''}\\frac{${num(Math.abs(a))}}{${num(b)}}`;
}

/** A random polynomial for evaluation: two letters (level 2) or one letter with x² (level 3). */
function randomExpr(rng: Rng, level: number, letters: string[]): Poly {
  const [x, y] = letters;
  if (level === 2) {
    const pick = rng.int(0, 3);
    const a = rng.int(2, 5);
    const b = rng.int(2, 6);
    if (pick === 0) return poly([a, `${x}2`], [-b, y]);
    if (pick === 1) return poly([1, `${x}2`], [-2, `${x}${y}`], [b, '']);
    if (pick === 2) return poly([a, `${x}${y}`], [-b, x], [1, y]);
    return poly([-1, `${x}2`], [a, y], [-b, '']);
  }
  // level 3: one letter, a fraction value
  const a = rng.int(2, 8);
  const b = rng.int(1, 6);
  const c = rng.int(1, 9);
  return poly([a, `${x}2`], [rng.chance(0.5) ? -b : b, x], [rng.chance(0.5) ? -c : c, '']);
}

// ---------------------------------------------------------------------------------------------
// 2. Generators
// ---------------------------------------------------------------------------------------------

/** The value of an expression: whole positive values (L1), negatives and two letters (L2), fractions (L3). */
const evaluate: GeneratorDef = {
  id: 'evaluate',
  title: 'Helyettesítési érték',
  levels: [1, 2, 3],
  generate(rng, level): Question {
    const letters = rng.pick([['x', 'y'], ['a', 'b'], ['m', 'n']]);
    const [x, y] = letters;
    let p: Poly;
    if (level === 1) {
      const a = rng.int(2, 9);
      const b = rng.int(1, 12);
      p = rng.chance(0.5) ? poly([a, x], [b]) : poly([a, x], [-b]);
    } else p = randomExpr(rng, level, letters);
    // values: whole numbers (L1 positive, L2 −5…5), a fraction p/q for L3
    const vx = level === 1 ? { n: rng.int(1, 9), d: 1 } : level === 2 ? { n: rng.intExcept(-5, 5, [0, 1]), d: 1 } : { n: rng.pick([1, -1, 1, 3, -3]), d: rng.pick([2, 3]) };
    const vy = { n: rng.intExcept(-5, 5, [0]), d: 1 };
    const usesY = p.some((t) => t.v[y]);
    // exact value: Σ c·(n/d)^e  → numerator over d^deg (y is a whole number)
    const deg = Math.max(...p.map((t) => t.v[x] ?? 0));
    const D = vx.d ** deg;
    let N = 0;
    const parts: string[] = [];
    for (const t of p) {
      const ex = t.v[x] ?? 0;
      const ey = t.v[y] ?? 0;
      const tn = t.c * vx.n ** ex * vx.d ** (deg - ex) * vy.n ** ey;
      N += tn;
      // the term with the values written in: sign separately, then |coefficient| · (value)^e …
      const pieces = [ex ? `${valTex(vx.n, vx.d)}${ex > 1 ? `^{${ex}}` : ''}` : '', ey ? `${valTex(vy.n)}${ey > 1 ? `^{${ey}}` : ''}` : ''].filter(Boolean);
      const coefPart = Math.abs(t.c) === 1 && pieces.length ? '' : num(Math.abs(t.c));
      const body = [coefPart, ...pieces].filter(Boolean).join(' \\cdot ');
      parts.push(parts.length === 0 ? (t.c < 0 ? '-' : '') + body : `${t.c < 0 ? ' - ' : ' + '}${body}`);
    }
    const valueText = fracTex(N, D);
    const given = usesY ? tex`$${x} = ${fracTex(vx.n, vx.d)}$ és $${y} = ${num(vy.n)}$` : tex`$${x} = ${fracTex(vx.n, vx.d)}$`;
    return {
      prompt: tex`Mennyi a kifejezés helyettesítési értéke, ha ${given}?\n\n$${polyTex(p)}$`,
      answer: D === 1 || N % D === 0 ? { type: 'number', value: N / D } : { type: 'fraction', num: N, den: D },
      inputLabel: '$=$',
      hint: level === 1 ? 'Írd a változó helyére a számot, és végezd el a műveleteket!' : 'A negatív számot és a törtet zárójelbe téve helyettesítsd be! Előbb hatványozz, aztán szorozz, végül adj össze.',
      solution: [tex`$${parts.join('')}$`, tex`$= ${valueText}$`, tex`A helyettesítési érték **$${valueText}$**.`],
    };
  },
};

/** True/false: is it a polynomial (algebrai egész kifejezés)? */
const integral: GeneratorDef = {
  id: 'integral',
  title: 'Polinom-e?',
  levels: [1],
  generate(rng): Question {
    const x = rng.pick(['x', 'a', 'y', 'b']);
    const a = rng.int(2, 9);
    const b = rng.int(2, 9);
    const forms: { e: string; ok: boolean; why: string }[] = [
      { e: `\\frac{${x} + ${a}}{${b}}`, ok: true, why: `Csak számmal osztunk: $\\frac{${x} + ${a}}{${b}} = \\frac{1}{${b}}${x} + \\frac{${a}}{${b}}$.` },
      { e: `\\frac{${b}}{${x} + ${a}}`, ok: false, why: 'A nevezőben változó van.' },
      { e: `${a}${x}^2 - \\frac{${x}}{${b}}`, ok: true, why: `A $\\frac{${x}}{${b}}$ csak számmal való osztás, a nevezőben nincs változó.` },
      { e: `\\frac{${a}}{${x}} + ${x}`, ok: false, why: `A $\\frac{${a}}{${x}}$ tagban változóval osztunk.` },
      { e: `\\sqrt{${a === 4 || a === 9 ? 2 : a}} \\cdot ${x} + ${b}`, ok: true, why: 'A gyök csak az együtthatóban van, a változó nincs a nevezőben.' },
      { e: `${x}^{-1} + ${a}`, ok: false, why: `$${x}^{-1} = \\frac{1}{${x}}$, így a változó a nevezőbe kerül.` },
      { e: `${a}(${x} - ${b})^2`, ok: true, why: 'Csak összeadás, kivonás, szorzás és hatványozás szerepel benne, a nevezőben nincs változó.' },
      { e: `\\frac{${x}^2 - ${a}}{${x}}`, ok: false, why: 'A nevezőben változó van.' },
    ];
    const f = rng.pick(forms);
    return {
      prompt: tex`Igaz vagy hamis?\n\n**A következő kifejezés polinom (algebrai egész kifejezés): $${f.e}$**`,
      answer: { type: 'truefalse', value: f.ok },
      hint: 'A polinomban nincs változó a nevezőben (és nincs negatív kitevőjű változó).',
      solution: [f.why, `Az állítás **${f.ok ? 'igaz' : 'hamis'}**.`],
    };
  },
};

/** Multiple choice: which one is a monomial / which one is not? */
const vocab: GeneratorDef = {
  id: 'vocab',
  title: 'Monom vagy polinom?',
  levels: [1, 2],
  generate(rng, level): Question {
    const [x, y] = rng.pick([['x', 'y'], ['a', 'b'], ['m', 'n']]);
    const a = rng.int(2, 9);
    const b = rng.int(2, 9);
    const e = rng.int(2, 4);
    const monos = [`${a}${x}^{${e}}${y}`, `-${a}${x}${y}^{${e}}`, `\\frac{${x}^{${e}}}{${b}}`, `-${x}${y}`, `${a}`];
    const polys = [`${a}${x} + ${y}`, `${x}^{${e}} - ${b}`, `${a}${x}${y} + ${b}${x}`, `${x}^2 - ${x} + ${b}`];
    if (level === 1) {
      const mono = rng.pick(monos.slice(0, 4));
      return {
        prompt: 'Melyik kifejezés **monom** (egytagú polinom)?',
        answer: choice(rng, `$${mono}$`, rng.sample(polys, 3).map((p) => `$${p}$`)),
        hint: 'A monom számok és változók szorzata (hatványa) — nincs benne összeadás vagy kivonás.',
        solution: [tex`$${mono}$ egyetlen tag: számok és változók szorzata, ezért monom.`, 'A többiben összeadás vagy kivonás van, azok többtagú polinomok.'],
      };
    }
    // level 2: which one is NOT a monomial (trap: the fraction with a number denominator IS a monomial)
    const notMono = rng.pick(polys);
    return {
      prompt: 'Melyik kifejezés **nem** monom?',
      answer: choice(rng, `$${notMono}$`, rng.sample(monos, 3).map((m) => `$${m}$`)),
      hint: 'Számmal osztani szabad: $\\frac{x}{2} = \\frac{1}{2}x$ is monom. Egy szám egyedül is monom.',
      solution: [tex`$${notMono}$ több tagból áll (összeadás vagy kivonás van benne), ezért többtagú polinom, nem monom.`],
    };
  },
};

/** Words → expression (multiple choice). */
const translate: GeneratorDef = {
  id: 'translate',
  title: 'Szövegből kifejezés',
  levels: [1, 2],
  generate(rng, level): Question {
    const k = rng.int(2, 9);
    const m = rng.intExcept(1, 12, [k]);
    type T = { text: string; right: string; wrong: string[] };
    const one: T[] = [
      { text: `egy szám ${timesAt(k)} ${WITH[m]} nagyobb szám`, right: `${k}x + ${m}`, wrong: [`${k}(x + ${m})`, `${m}x + ${k}`, `${k}x - ${m}`] },
      { text: `egy szám és ${article(m)} ${m} összegének ${times(k)}`, right: `${k}(x + ${m})`, wrong: [`${k}x + ${m}`, `x + ${m * k}`, `${k + m}x`] },
      { text: `egy szám négyzeténél ${WITH[m]} kisebb szám`, right: `x^2 - ${m}`, wrong: [`(x - ${m})^2`, `2x - ${m}`, `${m} - x^2`] },
      { text: `egy szám és ${article(m)} ${m} különbségének négyzete`, right: `(x - ${m})^2`, wrong: [`x^2 - ${m}`, `x^2 - ${m * m}`, `2(x - ${m})`] },
      { text: `egy szám felénél ${WITH[m]} nagyobb szám`, right: `\\frac{x}{2} + ${m}`, wrong: [`\\frac{x + ${m}}{2}`, `2x + ${m}`, `\\frac{${m}}{2} + x`] },
    ];
    const two: T[] = [
      { text: 'két szám összegének négyzete', right: '(a + b)^2', wrong: ['a^2 + b^2', '2(a + b)', 'a + b^2'] },
      { text: 'két szám négyzetének összege', right: 'a^2 + b^2', wrong: ['(a + b)^2', '2a + 2b', '(a + b) \\cdot 2'] },
      { text: `két szám különbségének ${times(k)}`, right: `${k}(a - b)`, wrong: [`${k}a - b`, `a - ${k}b`, `(a - b)^{${k}}`] },
      { text: `két szám szorzatának ${times(k)}`, right: `${k}ab`, wrong: [`${k}a \\cdot ${k}b`, `${k}(a + b)`, `(ab)^{${k}}`] },
      { text: `két szám összegének és különbségének szorzata`, right: '(a + b)(a - b)', wrong: ['a^2 + b^2', '(a + b) - (a - b)', '(a + b)^2'] },
      { text: `két szám hányadosánál ${WITH[m]} kisebb szám`, right: `\\frac{a}{b} - ${m}`, wrong: [`\\frac{a - ${m}}{b}`, `\\frac{a}{b - ${m}}`, `a \\cdot b - ${m}`] },
    ];
    const t = rng.pick(level === 1 ? one : two);
    return {
      prompt: tex`Melyik kifejezés felel meg ennek: **${t.text}**?${level === 1 ? ' (A szám legyen $x$.)' : ' (A két szám $a$ és $b$.)'}`,
      answer: choice(rng, `$${t.right}$`, t.wrong.map((w) => `$${w}$`), { fallback: (_r, i) => `$${k + i + 1}x - ${m}$` }),
      hint: 'Olvasd hátulról: az utolsó szó mondja meg, mi a legutolsó művelet (összeg, szorzat, négyzet …).',
      solution: [tex`A legutolsó művelet a mondat végén áll, ezért: $${t.right}$.`],
    };
  },
};

/** Geometry → expression (expression input, any equivalent form). */
const geometry: GeneratorDef = {
  id: 'geometry',
  title: 'Kifejezések a geometriában',
  levels: [2, 3],
  generate(rng, level): Question {
    const x = rng.pick(['x', 'a']);
    const d = rng.int(2, 9);
    if (level === 2) {
      const kind = rng.pick(['rect-perimeter', 'triangle-perimeter', 'square-perimeter'] as const);
      if (kind === 'rect-perimeter') {
        const p = poly([4, x], [2 * d]);
        return {
          prompt: tex`Egy téglalap egyik oldala $${x}$ cm, a másik $${d}$ cm-rel hosszabb. Írd fel a kerületét!`,
          figure: { type: 'quadrilateral', shape: 'rectangle', a: 5, b: 3, sideLabels: { a: `${x} + ${d}`, b: x } },
          answer: { type: 'expression', value: polyStr(p), form: 'any' },
          inputLabel: '$K =$',
          hint: 'A téglalap kerülete: $K = 2a + 2b$.',
          solution: [tex`$K = 2${x} + 2(${x} + ${d})$`, tex`$K = ${polyTex(p)}$ (cm)`],
        };
      }
      if (kind === 'square-perimeter') {
        const p = poly([4, x], [4 * d]);
        return {
          prompt: tex`Egy négyzet oldala $${x} + ${d}$ cm. Írd fel a kerületét!`,
          figure: { type: 'quadrilateral', shape: 'square', a: 4, sideLabels: { a: `${x} + ${d}` } },
          answer: { type: 'expression', value: polyStr(p), form: 'any' },
          inputLabel: '$K =$',
          hint: 'A négyzet kerülete: $K = 4a$.',
          solution: [tex`$K = 4(${x} + ${d})$`, tex`$K = ${polyTex(p)}$ (cm)`],
        };
      }
      const k = rng.int(2, 3);
      const p = poly([k + 2, x], [d]);
      return {
        prompt: tex`Egy háromszög oldalai $${x}$, $${k}${x}$ és $${x} + ${d}$ cm. Írd fel a kerületét!`,
        answer: { type: 'expression', value: polyStr(p), form: 'any' },
        inputLabel: '$K =$',
        hint: 'A kerület az oldalak összege.',
        solution: [tex`$K = ${x} + ${k}${x} + ${x} + ${d}$`, tex`$K = ${polyTex(p)}$ (cm)`],
      };
    }
    // level 3: areas (products of a letter and a binomial)
    const kind = rng.pick(['rect-area', 'composite'] as const);
    if (kind === 'rect-area') {
      const p = poly([1, `${x}2`], [d, x]);
      return {
        prompt: tex`Egy téglalap egyik oldala $${x}$ cm, a másik $${d}$ cm-rel hosszabb. Írd fel a területét!`,
        figure: { type: 'quadrilateral', shape: 'rectangle', a: 5, b: 3, sideLabels: { a: `${x} + ${d}`, b: x } },
        answer: { type: 'expression', value: polyStr(p), form: 'any' },
        inputLabel: '$T =$',
        hint: 'A téglalap területe: $T = a \\cdot b$.',
        solution: [tex`$T = ${x} \cdot (${x} + ${d})$`, tex`$T = ${polyTex(p)}$ (cm²)`],
      };
    }
    // a square of side x with a d × x strip attached
    const k = rng.int(2, 4);
    const p = poly([1, `${x}2`], [k * d, x]);
    return {
      prompt: tex`Egy $${x}$ cm oldalú négyzethez hozzáragasztunk ${k} darab $${x}$ cm × $${d}$ cm-es téglalapot. Írd fel az új alakzat területét!`,
      answer: { type: 'expression', value: polyStr(p), form: 'any' },
      inputLabel: '$T =$',
      hint: 'Add össze a négyzet és a téglalapok területét!',
      solution: [tex`A négyzet: $${x}^2$, egy téglalap: $${d}${x}$.`, tex`$T = ${x}^2 + ${k} \cdot ${d}${x} = ${polyTex(p)}$ (cm²)`],
    };
  },
};

// ---------------------------------------------------------------------------------------------
// 3. The lesson
// ---------------------------------------------------------------------------------------------

export default defineSubtopic({
  id: 'g7-algebrai-kifejezesek-03',
  goals: [
    'szöveget és geometriai mennyiségeket algebrai kifejezéssel felírni,',
    'kiszámítani egy kifejezés helyettesítési értékét — negatív és tört számokra is,',
    'felismerni a polinomokat (algebrai egész kifejezéseket) és a monomokat.',
  ],
  parts: [
    {
      title: 'Algebrai kifejezések',
      steps: [
        {
          type: 'theory',
          title: 'Változók a számok helyén',
          body: 'A változó (betűvel jelöljük) egy tetszőleges számot jelöl. Egy szám háromszorosánál $5$-tel nagyobb szám: $3x + 5$.',
          remember: '$3x$ jelentése: $3 \\cdot x$',
        },
        {
          type: 'check',
          question: {
            prompt: 'Melyik kifejezés felel meg ennek: **egy szám és a 4 összegének kétszerese**?',
            answer: textChoice('$2(x + 4)$', ['$2x + 4$', '$x + 8$', '$6x$']),
            hint: 'Az utolsó szó („kétszerese”) a legutolsó művelet.',
            solution: ['Előbb összeadunk: $x + 4$, aztán az egészet kettővel szorozzuk.', 'Tehát $2(x + 4)$.'],
          },
        },
        { type: 'practice', generator: 'translate', level: 1, count: 2 },
        { type: 'practice', generator: 'translate', level: 2 },
      ],
    },
    {
      title: 'Helyettesítési érték',
      steps: [
        {
          type: 'theory',
          title: 'Behelyettesítés',
          body: 'A változó helyére számot írunk, és elvégezzük a műveleteket. Negatív számot és törtet **zárójelben** írunk be.',
          remember: 'Sorrend: zárójel → hatvány → szorzás → összeadás',
        },
        {
          type: 'example',
          title: 'Negatív érték',
          problem: 'Mennyi $2x^2 - 3x$, ha $x = -2$?',
          steps: [{ text: '$2 \\cdot (-2)^2 - 3 \\cdot (-2)$' }, { text: '$= 2 \\cdot 4 + 6 = 14$' }],
          answer: 'A helyettesítési érték $14$.',
        },
        { type: 'practice', generator: 'evaluate', level: 1 },
        { type: 'practice', generator: 'evaluate', level: 2, count: 2 },
      ],
    },
    {
      title: 'Polinom és monom',
      steps: [
        {
          type: 'theory',
          title: 'Polinom',
          body: 'A **polinom** (algebrai egész kifejezés) monomok összege, a nevezőjében nincs változó. Az egytagú polinom a **monom**: számok és változók szorzata.',
          remember: 'monom: $-5x^2y$ · polinom: $3x^2 - x + 4$',
        },
        { type: 'practice', generator: 'integral', level: 1, count: 2 },
        { type: 'practice', generator: 'vocab', level: 1 },
        { type: 'practice', generator: 'vocab', level: 2 },
      ],
    },
    {
      title: 'Kifejezések a geometriában',
      steps: [
        {
          type: 'example',
          title: 'Téglalap kerülete',
          problem: 'Egy téglalap oldalai $x$ cm és $x + 2$ cm. Írd fel a kerületét!',
          figure: { type: 'quadrilateral', shape: 'rectangle', a: 5, b: 3, sideLabels: { a: 'x + 2', b: 'x' } },
          steps: [{ text: '$K = 2x + 2(x + 2)$' }, { text: '$K = 2x + 2x + 4 = 4x + 4$' }],
          answer: 'A kerület $4x + 4$ cm.',
        },
        { type: 'practice', generator: 'geometry', level: 2, count: 2 },
        { type: 'practice', generator: 'geometry', level: 3 },
        { type: 'practice', generator: 'evaluate', level: 3 },
      ],
    },
  ],
  generators: [evaluate, integral, vocab, translate, geometry],
  miniTest: {
    items: [
      { generator: 'translate', level: 1 },
      { generator: 'evaluate', level: 1 },
      { generator: 'evaluate', level: 2 },
      { generator: 'integral', level: 1 },
      { generator: 'vocab', level: 2 },
      { generator: 'translate', level: 2 },
      { generator: 'geometry', level: 2 },
      { generator: 'evaluate', level: 3 },
    ],
  },
});
