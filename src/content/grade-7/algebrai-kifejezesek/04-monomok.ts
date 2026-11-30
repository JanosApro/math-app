/**
 * 7. osztály › Polinomok › 4. Műveletek monomokkal
 *
 * Monomial: coefficient (együttható), variable part (változó rész), degree (fokszám); like monomials
 * (egynemű monomok); adding and subtracting like monomials; multiplying and dividing monomials;
 * the power of a monomial. Answers are typed polynomials (`expression`), the parts of a monomial
 * are numeric fields.
 */
import { choice, defineSubtopic, num, paren, tex, textChoice, type GeneratorDef, type Question, type Rng } from '../../../kit';
import { add, mul, pow, polyStr, polyTex, termDegree, termTex, type Term, type Vars } from '../../shared/poly';

// ---------------------------------------------------------------------------------------------
// 1. Helpers
// ---------------------------------------------------------------------------------------------

const LETTER_SETS = [['x', 'y'], ['a', 'b'], ['m', 'n'], ['p', 'q']];

/** A random monomial: coefficient from `coefs`, exponents 1–maxExp for each letter. */
function monomial(rng: Rng, letters: string[], coefs: number[], maxExp: number, minExp = 1): Term {
  const v: Vars = {};
  for (const l of letters) {
    const e = rng.int(minExp, maxExp);
    if (e > 0) v[l] = e; // a letter on the 0th power is left out
  }
  return { c: rng.pick(coefs), v };
}

/** "−3x²y" in LaTeX, in parentheses when negative (for products). */
const factorTex = (t: Term) => (t.c < 0 ? `(${termTex(t)})` : termTex(t));
const letterPart = (t: Term) => termTex({ c: 1, v: t.v });

const COEF_SMALL = [2, 3, 4, 5, 6, 7, -2, -3, -4, -5];

// ---------------------------------------------------------------------------------------------
// 2. Generators
// ---------------------------------------------------------------------------------------------

/** Coefficient and degree of a monomial. */
const partsGen: GeneratorDef = {
  id: 'parts',
  title: 'Együttható és fokszám',
  levels: [1, 2],
  generate(rng, level): Question {
    const letters = rng.pick(LETTER_SETS);
    let t: Term;
    if (level === 1) t = monomial(rng, [letters[0]], [2, 3, 4, 5, 7, 8, 9, -2, -3, -5, -6], 5);
    else {
      const used = rng.chance(0.3) ? [...letters, 'z'] : letters;
      t = monomial(rng, used, [1, -1, 3, -4, 6, -7, 10, -12], 4);
      if (rng.chance(0.1)) t = { c: rng.int(2, 9), v: {} }; // a constant is a monomial of degree 0
    }
    const d = termDegree(t);
    const isConst = Object.keys(t.v).length === 0;
    return {
      prompt: tex`Mennyi a monom együtthatója és fokszáma?\n\n$${termTex(t)}$`,
      answer: {
        type: 'numbers',
        fields: [
          { label: 'együttható:', value: t.c },
          { label: 'fokszám:', value: d },
        ],
      },
      hint: 'Az együttható a változók előtti szám (előjellel együtt). A fokszám a változók kitevőinek összege.',
      solution: [
        isConst ? tex`A $${num(t.c)}$ szám: az együtthatója önmaga, változó nincs benne.` : Math.abs(t.c) === 1 ? tex`Szám nincs kiírva, így az együttható $${num(t.c)}$.` : tex`Az együttható $${num(t.c)}$, a változó rész $${letterPart(t)}$.`,
        isConst
          ? 'A fokszáma $0$.'
          : Object.keys(t.v).length === 1
            ? tex`Egy változó van benne, a fokszám a kitevője: $${d}$.`
            : tex`A fokszám a kitevők összege: $${Object.values(t.v).join(' + ')} = ${d}$.`,
        tex`Együttható: **${num(t.c)}**, fokszám: **${d}**.`,
      ],
    };
  },
};

/** Like monomials: pick the like one (L1), true/false with tricky pairs (L2). */
const like: GeneratorDef = {
  id: 'like',
  title: 'Egynemű monomok',
  levels: [1, 2],
  generate(rng, level): Question {
    const [x, y] = rng.pick(LETTER_SETS);
    const p = rng.int(1, 3);
    const q = rng.intExcept(1, 3, [p]);
    const base: Term = { c: rng.pick(COEF_SMALL), v: { [x]: p, [y]: q } };
    const swap: Term = { c: base.c, v: { [x]: q, [y]: p } };
    if (level === 1) {
      const right: Term = { c: rng.pick(COEF_SMALL.filter((c) => c !== base.c)), v: base.v };
      const wrongs: Term[] = [swap, { c: base.c, v: { [x]: p, [y]: q + 1 } }, { c: base.c, v: { [x]: p } }];
      return {
        prompt: tex`Melyik monom egynemű a $${termTex(base)}$ monommal?`,
        answer: choice(rng, `$${termTex(right)}$`, wrongs.map((w) => `$${termTex(w)}$`)),
        hint: 'Egyneműek a monomok, ha a változó részük ugyanaz: ugyanazok a változók, ugyanazokon a kitevőkön. Az együttható lehet más.',
        solution: [tex`A változó rész: $${letterPart(base)}$.`, tex`A $${termTex(right)}$ változó része ugyanez, csak az együttható más, ezért **egynemű**.`],
      };
    }
    const kind = rng.int(0, 3);
    const other: Term =
      kind === 0
        ? swap // a²b and ab²: not like
        : kind === 1
          ? { c: rng.pick(COEF_SMALL), v: base.v } // like
          : kind === 2
            ? { c: base.c, v: { [x]: p, [y]: q, z: 1 } } // an extra letter: not like
            : { c: -base.c, v: base.v }; // only the sign differs: like
    const ok = kind === 1 || kind === 3;
    // written with the letters in the other order sometimes (ba² is the same as a²b)
    const otherTex = rng.chance(0.4) && Object.keys(other.v).length === 2 ? `${num(other.c).replace(/^1$/, '').replace(/^−1$/, '-')}${y}${other.v[y] > 1 ? `^{${other.v[y]}}` : ''}${x}${other.v[x] > 1 ? `^{${other.v[x]}}` : ''}` : termTex(other);
    return {
      prompt: tex`Igaz vagy hamis?\n\n**A két monom egynemű: $${termTex(base)}$ és $${otherTex}$.**`,
      answer: { type: 'truefalse', value: ok },
      hint: 'Hasonlítsd össze a változókat és a kitevőiket! A változók sorrendje nem számít.',
      solution: [
        tex`A változó részek: $${letterPart(base)}$ és $${letterPart(other)}$.`,
        ok ? 'A változó részek megegyeznek, ezért egyneműek.' : 'A változó részek különböznek, ezért nem egyneműek.',
        `Az állítás **${ok ? 'igaz' : 'hamis'}**.`,
      ],
    };
  },
};

/** Adding and subtracting like monomials (expression input). */
const addLike: GeneratorDef = {
  id: 'add-like',
  title: 'Összevonás',
  levels: [1, 2, 3],
  generate(rng, level): Question {
    const [x, y] = rng.pick(LETTER_SETS);
    let terms: Term[];
    if (level === 1) {
      const v: Vars = { [x]: rng.int(1, 3) };
      terms = Array.from({ length: rng.int(3, 4) }, () => ({ c: rng.pick([1, -1, 2, 3, 4, 5, 6, 7, 8, -2, -3, -4, -5, -6, -7]), v }));
    } else if (level === 2) {
      // two kinds of letters mixed: 3a − 2b + 5a + 4b
      const vA: Vars = { [x]: 1 };
      const vB: Vars = rng.chance(0.5) ? { [y]: 1 } : { [x]: 2 };
      terms = rng.shuffle([
        { c: rng.pick(COEF_SMALL), v: vA },
        { c: rng.pick(COEF_SMALL), v: vB },
        { c: rng.pick(COEF_SMALL), v: vA },
        { c: rng.pick(COEF_SMALL), v: vB },
      ]);
      if (rng.chance(0.5)) terms.push({ c: rng.pick([3, 5, -4, 7, -8]), v: {} });
    } else {
      // x²y and xy² look alike but are not like terms
      const vA: Vars = { [x]: 2, [y]: 1 };
      const vB: Vars = { [x]: 1, [y]: 2 };
      terms = rng.shuffle([
        { c: rng.pick(COEF_SMALL), v: vA },
        { c: rng.pick(COEF_SMALL), v: vB },
        { c: rng.pick([1, -1, ...COEF_SMALL]), v: vA },
        { c: rng.pick(COEF_SMALL), v: vB },
        { c: rng.pick([2, -3, 4, -6]), v: { [x]: 1, [y]: 1 } },
      ]);
    }
    const shown = polyTex(terms);
    const result = add(terms);
    if (result.length === 0) return addLike.generate(rng, level); // everything cancelled: draw again
    // group the like terms for the solution
    const groups = new Map<string, Term[]>();
    for (const t of terms) {
      const k = letterPart(t) || '1';
      groups.set(k, [...(groups.get(k) ?? []), t]);
    }
    const groupLines = [...groups.values()].map((g) => (g.length === 1 ? tex`$${polyTex(g)}$: nincs vele egynemű tag, marad.` : `$${polyTex(g)} = ${polyTex(add(g))}$`));
    return {
      prompt: tex`Vond össze!\n\n$${shown}$`,
      answer: { type: 'expression', value: polyStr(result) },
      inputLabel: '$=$',
      hint: 'Csak az egynemű tagokat lehet összevonni: az együtthatókat összeadjuk, a változó rész marad.',
      solution: [...groupLines, tex`Az eredmény **$${polyTex(result)}$**.`],
    };
  },
};

/** Multiplying monomials and the power of a monomial (expression input). */
const multiply: GeneratorDef = {
  id: 'multiply',
  title: 'Monomok szorzása, hatványozása',
  levels: [1, 2, 3],
  generate(rng, level): Question {
    const [x, y] = rng.pick(LETTER_SETS);
    if (level === 1) {
      const a = monomial(rng, [x], COEF_SMALL, 5);
      const b = monomial(rng, [x], COEF_SMALL, 5);
      const r = mul([a], [b]);
      return {
        prompt: tex`Szorozd össze! $${factorTex(a)} \cdot ${factorTex(b)}$`,
        answer: { type: 'expression', value: polyStr(r) },
        inputLabel: '$=$',
        hint: 'Az együtthatókat összeszorozzuk, az azonos változók kitevőit összeadjuk.',
        solution: [tex`Együtthatók: $${num(a.c)} \cdot ${paren(b.c)} = ${num(a.c * b.c)}$`, tex`$${letterPart(a)} \cdot ${letterPart(b)} = ${x}^{${a.v[x] + b.v[x]}}$`, tex`Az eredmény **$${polyTex(r)}$**.`],
      };
    }
    if (level === 2) {
      const a = monomial(rng, [x, y], COEF_SMALL, 4);
      const b = monomial(rng, [x, y], COEF_SMALL, 4, 0);
      const r = mul([a], [b]);
      return {
        prompt: tex`Szorozd össze! $${factorTex(a)} \cdot ${factorTex(b)}$`,
        answer: { type: 'expression', value: polyStr(r) },
        inputLabel: '$=$',
        hint: 'Az együtthatókat összeszorozzuk, változónként összeadjuk a kitevőket.',
        solution: [
          tex`Együtthatók: $${num(a.c)} \cdot ${paren(b.c)} = ${num(a.c * b.c)}$`,
          [x, y].map((l) => tex`$${l}$: $${a.v[l] ?? 0} + ${b.v[l] ?? 0} = ${(a.v[l] ?? 0) + (b.v[l] ?? 0)}$`).join(', '),
          tex`Az eredmény **$${polyTex(r)}$**.`,
        ],
      };
    }
    // level 3: the power of a monomial, sometimes times another monomial
    const c = rng.pick([2, -2, 3, -3]);
    const a: Term = { c, v: { [x]: rng.int(1, 3), [y]: rng.int(1, 2) } };
    const n = rng.int(2, 3);
    const powered = pow([a], n);
    const extra = rng.chance(0.5) ? monomial(rng, [x, y], [1, -1, 2, -3], 2) : null;
    const r = extra ? mul(powered, [extra]) : powered;
    const shown = `\\left(${termTex(a)}\\right)^{${n}}${extra ? ` \\cdot ${factorTex(extra)}` : ''}`;
    return {
      prompt: tex`Végezd el! $${shown}$`,
      answer: { type: 'expression', value: polyStr(r) },
      inputLabel: '$=$',
      hint: 'Monomot tényezőnként hatványozunk: az együtthatót is, és minden változó kitevőjét szorozzuk a hatványkitevővel.',
      solution: [
        tex`$\left(${termTex(a)}\right)^{${n}} = ${c < 0 ? `(${num(c)})` : num(c)}^{${n}} \cdot ${x}^{${a.v[x] * n}}${y}^{${a.v[y] * n}} = ${polyTex(powered)}$`,
        ...(extra ? [tex`$${polyTex(powered)} \cdot ${factorTex(extra)} = ${polyTex(r)}$`] : []),
        tex`Az eredmény **$${polyTex(r)}$**.`,
      ],
    };
  },
};

/** Dividing monomials (the result is a monomial again). */
const divide: GeneratorDef = {
  id: 'divide',
  title: 'Monomok osztása',
  levels: [2, 3],
  generate(rng, level): Question {
    const [x, y] = rng.pick(LETTER_SETS);
    const letters = level === 2 ? [x] : [x, y];
    const q = monomial(rng, letters, COEF_SMALL, 4); // the quotient
    const d = monomial(rng, letters, [2, 3, 4, 5, 6, -2, -3, -4], 3); // the divisor
    const dividend = mul([q], [d])[0];
    return {
      prompt: tex`Végezd el az osztást! $${factorTex(dividend)} : ${factorTex(d)}$`,
      answer: { type: 'expression', value: polyStr([q]) },
      inputLabel: '$=$',
      hint: 'Az együtthatókat elosztjuk, az azonos változók kitevőit kivonjuk egymásból.',
      solution: [
        tex`Együtthatók: $${num(dividend.c)} : ${paren(d.c)} = ${num(q.c)}$`,
        letters.map((l) => tex`$${l}$: $${dividend.v[l] ?? 0} - ${d.v[l] ?? 0} = ${q.v[l] ?? 0}$`).join(', '),
        tex`Az eredmény **$${termTex(q)}$**.`,
      ],
    };
  },
};

// ---------------------------------------------------------------------------------------------
// 3. The lesson
// ---------------------------------------------------------------------------------------------

export default defineSubtopic({
  id: 'g7-algebrai-kifejezesek-04',
  goals: [
    'megmondani egy monom együtthatóját és fokszámát,',
    'felismerni az egynemű monomokat és összevonni őket,',
    'monomokat szorozni, osztani és hatványozni.',
  ],
  parts: [
    {
      title: 'A monom részei',
      steps: [
        {
          type: 'theory',
          title: 'Együttható és fokszám',
          body: 'A $-7x^3y^2$ monomban $-7$ az **együttható**, $x^3y^2$ a **változó rész**. A **fokszám** a kitevők összege: $3 + 2 = 5$.',
          remember: '$x$ együtthatója $1$, $-x$ együtthatója $-1$',
        },
        {
          type: 'check',
          question: {
            prompt: 'Mennyi a $-a^2b$ monom együtthatója?',
            answer: textChoice('$-1$', ['$0$', '$1$', '$2$']),
            hint: 'Ha nincs kiírva szám, az együttható $1$ — de figyelj az előjelre!',
            solution: ['$-a^2b = -1 \\cdot a^2b$, tehát az együttható $-1$.'],
          },
        },
        { type: 'practice', generator: 'parts', level: 1 },
        { type: 'practice', generator: 'parts', level: 2, count: 2 },
      ],
    },
    {
      title: 'Egynemű monomok',
      steps: [
        {
          type: 'theory',
          title: 'Egynemű monomok',
          body: 'Két monom **egynemű**, ha a változó részük ugyanaz. Az $5x^2y$ és a $-3x^2y$ egynemű, de az $x^2y$ és az $xy^2$ nem!',
          remember: 'egynemű = ugyanaz a változó rész',
        },
        { type: 'practice', generator: 'like', level: 1, count: 2 },
        { type: 'practice', generator: 'like', level: 2, count: 2 },
      ],
    },
    {
      title: 'Összevonás',
      steps: [
        {
          type: 'theory',
          title: 'Összevonás',
          body: 'Egynemű monomokat úgy adunk össze, hogy az együtthatóikat összeadjuk, a változó rész nem változik.',
          remember: '$5x^2 - 8x^2 + x^2 = (5 - 8 + 1)x^2 = -2x^2$',
        },
        {
          type: 'example',
          title: 'Kétféle tag',
          problem: 'Vond össze! $3a - 2b + 5a + 4b$',
          steps: [{ text: '$a$-s tagok: $3a + 5a = 8a$' }, { text: '$b$-s tagok: $-2b + 4b = 2b$' }],
          answer: '$3a - 2b + 5a + 4b = 8a + 2b$',
        },
        { type: 'practice', generator: 'add-like', level: 1 },
        { type: 'practice', generator: 'add-like', level: 2, count: 2 },
        { type: 'practice', generator: 'add-like', level: 3 },
      ],
    },
    {
      title: 'Szorzás, osztás, hatványozás',
      steps: [
        {
          type: 'theory',
          title: 'Szorzás és osztás',
          body: 'Az együtthatókat összeszorozzuk (elosztjuk), az azonos változók kitevőit összeadjuk (kivonjuk). Hatványozásnál minden tényezőt hatványozunk.',
          remember: '$3x^2 \\cdot (-4x^3) = -12x^5$, $\\ 12x^5 : 4x^2 = 3x^3$',
        },
        { type: 'practice', generator: 'multiply', level: 1 },
        { type: 'practice', generator: 'multiply', level: 2 },
        { type: 'practice', generator: 'divide', level: 2 },
        {
          type: 'example',
          title: 'Monom hatványa',
          problem: 'Végezd el! $(-2a^3b)^3$',
          steps: [{ text: '$(-2)^3 \\cdot (a^3)^3 \\cdot b^3$' }, { text: '$= -8 \\cdot a^9 \\cdot b^3$' }],
          answer: '$(-2a^3b)^3 = -8a^9b^3$',
        },
        { type: 'practice', generator: 'multiply', level: 3 },
        { type: 'practice', generator: 'divide', level: 3 },
      ],
    },
  ],
  generators: [partsGen, like, addLike, multiply, divide],
  miniTest: {
    items: [
      { generator: 'parts', level: 2 },
      { generator: 'like', level: 1 },
      { generator: 'add-like', level: 1 },
      { generator: 'add-like', level: 2 },
      { generator: 'multiply', level: 2 },
      { generator: 'divide', level: 2 },
      { generator: 'multiply', level: 3 },
      { generator: 'add-like', level: 3 },
    ],
  },
});
