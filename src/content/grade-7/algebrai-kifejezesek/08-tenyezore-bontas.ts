/**
 * 7. osztály › Algebrai egész kifejezések › 8. Polinomok tényezőre bontása
 *
 * Taking out the common factor (ax + bx), grouping (ax + ay + bx + by), difference of squares,
 * perfect-square trinomials; applications: ax² + bx = 0 and x² − c² = 0 (a product is zero),
 * numeric shortcuts (57² − 43², 37·12 + 37·88). Factored answers are typed with brackets; the
 * checker wants the numeric common factor fully taken out.
 */
import { choice, defineSubtopic, gcd, num, tex, textChoice, type GeneratorDef, type Question } from '../../../kit';
import { mul, parenTex, poly, polyTex, termTex, type Poly, type Term } from '../../shared/poly';

// ---------------------------------------------------------------------------------------------
// 1. Helpers
// ---------------------------------------------------------------------------------------------

const LETTERS = ['x', 'y', 'm', 'p'];

/** A typed factor: 3x(2x-5), (x+3)(x-2), 2(x-3)(x+3), (x+4)^2 */
const typed = (s: string) => s.replace(/\s+/g, '').replace(/\\cdot/g, '*').replace(/\^\{(\d+)\}/g, '^$1');

/** The polynomial in typed form (for factors): (2x-5) */
function typedPoly(p: Poly): string {
  return p
    .map((t, i) => {
      const vars = Object.keys(t.v)
        .sort()
        .map((k) => (t.v[k] === 1 ? k : `${k}^${t.v[k]}`))
        .join('');
      const a = Math.abs(t.c);
      const body = vars ? (a === 1 ? '' : String(a)) + vars : String(a);
      return (t.c < 0 ? '-' : i === 0 ? '' : '+') + body;
    })
    .join('');
}

/** gcd of the absolute values of integer coefficients */
const gcdAll = (xs: number[]) => xs.reduce((g, v) => gcd(g, Math.abs(v)), 0);

// ---------------------------------------------------------------------------------------------
// 2. Generators
// ---------------------------------------------------------------------------------------------

/** Take out the greatest common factor (expression input; L2 multiple choice "full or partial"). */
const commonFactor: GeneratorDef = {
  id: 'common-factor',
  title: 'Kiemelés',
  levels: [1, 2, 3],
  generate(rng, level): Question {
    const x = rng.pick(LETTERS);
    // the common factor g·x^e and the coprime inner polynomial
    const g = rng.pick(level === 1 ? [2, 3, 4, 5, 6] : [2, 3, 4, 5, 6, 8]);
    const e = level === 1 ? rng.int(0, 1) : rng.int(1, 2);
    let inner: Poly;
    for (;;) {
      inner =
        level === 3
          ? poly([rng.int(1, 5), `${x}2`], [rng.intExcept(-6, 6, [0]), x], [rng.intExcept(-7, 7, [0]), ''])
          : poly([rng.int(1, 6), x], [rng.intExcept(-9, 9, [0]), '']);
      if (gcdAll(inner.map((t) => t.c)) === 1) break;
    }
    const factor: Term = { c: g, v: e ? { [x]: e } : {} };
    const expanded = mul([factor], inner);
    const answerStr = `${typed(termTex(factor))}(${typedPoly(inner)})`;
    if (level === 2) {
      // which one is the FULL factorisation?
      const partialNum: Term = { c: g, v: {} };
      const partialLetter: Term = { c: 1, v: factor.v };
      const wrong1 = `${termTex(partialNum)}${parenTex(mul([{ c: 1, v: factor.v }], inner))}`;
      const wrong2 = `${termTex(partialLetter)}${parenTex(mul([{ c: g, v: {} }], inner))}`;
      const wrong3 = `${termTex(factor)}${parenTex(inner.map((t, i) => (i === 1 ? { c: -t.c, v: t.v } : t)))}`;
      return {
        prompt: tex`Melyik a **teljes** kiemelés (a legnagyobb közös tényezővel)?\n\n$${polyTex(expanded)}$`,
        answer: choice(rng, `$${termTex(factor)}${parenTex(inner)}$`, [`$${wrong1}$`, `$${wrong2}$`, `$${wrong3}$`]),
        hint: 'A legnagyobb közös tényezőben a számok legnagyobb közös osztója és a betű legkisebb kitevős hatványa van.',
        solution: [tex`Közös tényező: $${termTex(factor)}$`, tex`$${polyTex(expanded)} = ${termTex(factor)}${parenTex(inner)}$`, 'A többi válasznál a zárójelben még maradt közös tényező, vagy rossz az előjel.'],
      };
    }
    return {
      prompt: tex`Emeld ki a legnagyobb közös tényezőt!\n\n$${polyTex(expanded)}$`,
      answer: { type: 'expression', value: answerStr, form: 'factored' },
      inputLabel: '$=$',
      hint: tex`Keresd meg az együtthatók legnagyobb közös osztóját${e ? ' és a betű legkisebb kitevőjét' : ''}!`,
      solution: [
        tex`Közös tényező: $${termTex(factor)}$`,
        tex`Minden tagot elosztunk vele: $${expanded.map((t, i) => `${termTex(t)} : ${termTex(factor)} = ${termTex(inner[i])}`).join(', \\ ')}$`,
        tex`Az eredmény **$${termTex(factor)}${parenTex(inner)}$**.`,
      ],
    };
  },
};

/** Factor by grouping: x² + px + qx + pq = (x + p)(x + q); ab + 3a + 2b + 6. */
const grouping: GeneratorDef = {
  id: 'grouping',
  title: 'Csoportosítás',
  levels: [2, 3],
  generate(rng, level): Question {
    const x = rng.pick(LETTERS);
    if (level === 2) {
      const p = rng.intExcept(-7, 7, [0]);
      const q = rng.intExcept(-7, 7, [0, p, -p]);
      const shown: Poly = [
        { c: 1, v: { [x]: 2 } },
        { c: p, v: { [x]: 1 } },
        { c: q, v: { [x]: 1 } },
        { c: p * q, v: {} },
      ];
      const A = poly([1, x], [p]);
      const B = poly([1, x], [q]);
      return {
        prompt: tex`Bontsd tényezőkre csoportosítással!\n\n$${polyTex(shown)}$`,
        answer: { type: 'expression', value: `(${typedPoly(A)})(${typedPoly(B)})`, form: 'factored' },
        inputLabel: '$=$',
        hint: 'Az első két tagból és a második két tagból emelj ki, aztán a közös zárójelet!',
        solution: [
          tex`$${x}(${x} ${p < 0 ? '-' : '+'} ${Math.abs(p)}) ${q < 0 ? '-' : '+'} ${Math.abs(q)}(${x} ${p < 0 ? '-' : '+'} ${Math.abs(p)})$`,
          tex`Az eredmény **$${parenTex(A)}${parenTex(B)}$**.`,
        ],
      };
    }
    // level 3: two letters: xy + c·x + d·y + c·d = (x + d)(y + c)
    const y = x === 'y' ? 'z' : 'y';
    const c = rng.intExcept(-6, 6, [0]);
    const d = rng.intExcept(-6, 6, [0, c]);
    const shown: Poly = [
      { c: 1, v: { [x]: 1, [y]: 1 } },
      { c, v: { [x]: 1 } },
      { c: d, v: { [y]: 1 } },
      { c: c * d, v: {} },
    ];
    const A = poly([1, x], [d]);
    const B = poly([1, y], [c]);
    return {
      prompt: tex`Bontsd tényezőkre csoportosítással!\n\n$${polyTex(shown)}$`,
      answer: { type: 'expression', value: `(${typedPoly(A)})(${typedPoly(B)})`, form: 'factored' },
      inputLabel: '$=$',
      hint: 'Párosítsd a tagokat: emelj ki az első kettőből és a második kettőből is, hogy ugyanaz a zárójel maradjon!',
      solution: [tex`$${x}(${polyTex(B)}) ${d < 0 ? '-' : '+'} ${Math.abs(d)}(${polyTex(B)})$`, tex`Az eredmény **$${parenTex(A)}${parenTex(B)}$**.`],
    };
  },
};

/** Difference of squares backwards: x² − 49 = (x − 7)(x + 7). */
const diffSquares: GeneratorDef = {
  id: 'diff-squares',
  title: 'Négyzetek különbsége visszafelé',
  levels: [1, 2, 3],
  generate(rng, level): Question {
    const x = rng.pick(LETTERS);
    const y = x === 'y' ? 'z' : 'y';
    let u: Term;
    let v: Term;
    let k = 1;
    if (level === 1) {
      u = { c: 1, v: { [x]: 1 } };
      v = { c: rng.int(1, 12), v: {} };
    } else if (level === 2) {
      u = { c: rng.int(2, 6), v: { [x]: 1 } };
      v = rng.chance(0.5) ? { c: rng.int(1, 9), v: {} } : { c: rng.int(1, 7), v: { [y]: 1 } };
      if (gcd(u.c, v.c) !== 1) v = { c: v.c + 1 === u.c ? v.c + 2 : v.c + 1, v: v.v };
      if (gcd(u.c, v.c) !== 1) v = { c: 1, v: v.v };
    } else {
      // a common factor first: 2x² − 18 = 2(x − 3)(x + 3)
      k = rng.pick([2, 3, 5]);
      u = { c: 1, v: { [x]: 1 } };
      v = { c: rng.int(1, 6), v: {} };
    }
    const minus: Poly = [u, { c: -v.c, v: v.v }];
    const plus: Poly = [u, v];
    const expanded: Poly = [{ c: k * u.c * u.c, v: mul([u], [u])[0].v }, { c: -k * v.c * v.c, v: mul([v], [v])[0].v }];
    const value = `${k > 1 ? k : ''}(${typedPoly(minus)})(${typedPoly(plus)})`;
    return {
      prompt: tex`Bontsd tényezőkre!\n\n$${polyTex(expanded)}$`,
      answer: { type: 'expression', value, form: 'factored' },
      inputLabel: '$=$',
      hint: k > 1 ? 'Előbb emeld ki a közös számot, aztán használd: $a^2 - b^2 = (a - b)(a + b)$.' : '$a^2 - b^2 = (a - b)(a + b)$ — mi az $a$ és mi a $b$?',
      solution: [
        ...(k > 1 ? [tex`Kiemelés: $${polyTex(expanded)} = ${k}(${polyTex([mul([u], [u])[0], { c: -v.c * v.c, v: mul([v], [v])[0].v }])})$`] : []),
        tex`$a = ${termTex(u)}$, $b = ${termTex(v)}$`,
        tex`Az eredmény **$${k > 1 ? k : ''}${parenTex(minus)}${parenTex(plus)}$**.`,
      ],
    };
  },
};

/** Perfect square trinomials backwards: x² − 6x + 9 = (x − 3)². */
const perfectSquare: GeneratorDef = {
  id: 'perfect-square',
  title: 'Teljes négyzet visszafelé',
  levels: [2, 3],
  generate(rng, level): Question {
    const x = rng.pick(LETTERS);
    const p = level === 2 ? 1 : rng.int(2, 5);
    let q = rng.int(1, 9);
    if (gcd(p, q) !== 1) q = 1;
    const s = rng.sign();
    const B = poly([p, x], [s * q]);
    const expanded = mul(B, B);
    return {
      prompt: tex`Írd fel egy binom négyzeteként!\n\n$${polyTex(expanded)}$`,
      answer: { type: 'expression', value: `(${typedPoly(B)})^2`, form: 'factored' },
      inputLabel: '$=$',
      hint: 'Az első és az utolsó tag egy-egy négyzet. A középső tag a kettő szorzatának kétszerese?',
      solution: [
        tex`$${termTex(expanded[0])} = (${termTex({ c: p, v: { [x]: 1 } })})^2$, $\ ${num(q * q)} = ${q}^2$`,
        tex`Ellenőrzés: $2 \cdot ${termTex({ c: p, v: { [x]: 1 } })} \cdot ${q} = ${2 * p * q}${x}$ ✓, az előjel ${s < 0 ? 'mínusz' : 'plusz'}.`,
        tex`Az eredmény **$${parenTex(B)}^2$**.`,
      ],
    };
  },
};

/** A product is zero: x² − 5x = 0, x² − 49 = 0, 3x² + 12x = 0 (two numeric fields, smaller first). */
const solveZero: GeneratorDef = {
  id: 'solve-zero',
  title: 'Egyenletek tényezőre bontással',
  levels: [2, 3],
  generate(rng, level): Question {
    const kind = level === 2 ? rng.pick(['common', 'squares'] as const) : rng.pick(['common-k', 'squares-k'] as const);
    let shown: string;
    let roots: [number, number];
    let steps: string[];
    if (kind === 'common') {
      const p = rng.intExcept(-9, 9, [0]);
      shown = `x^2 ${p < 0 ? '+' : '-'} ${Math.abs(p)}x = 0`;
      roots = [Math.min(0, p), Math.max(0, p)];
      steps = [tex`$x(x ${p < 0 ? '+' : '-'} ${Math.abs(p)}) = 0$`, tex`Egy szorzat akkor $0$, ha valamelyik tényezője $0$: $x = 0$ vagy $x = ${num(p)}$.`];
    } else if (kind === 'squares') {
      const q = rng.int(1, 12);
      shown = `x^2 - ${q * q} = 0`;
      roots = [-q, q];
      steps = [tex`$(x - ${q})(x + ${q}) = 0$`, tex`$x - ${q} = 0$ vagy $x + ${q} = 0$, tehát $x = ${q}$ vagy $x = -${q}$.`];
    } else if (kind === 'common-k') {
      const a = rng.int(2, 6);
      const r = rng.intExcept(-6, 6, [0]);
      // a·x² − a·r·x = 0 → a·x(x − r) = 0
      shown = `${a}x^2 ${a * r < 0 ? '+' : '-'} ${Math.abs(a * r)}x = 0`;
      roots = [Math.min(0, r), Math.max(0, r)];
      steps = [tex`$${a}x(x ${r < 0 ? '+' : '-'} ${Math.abs(r)}) = 0$`, tex`$x = 0$ vagy $x = ${num(r)}$.`];
    } else {
      const a = rng.pick([2, 3, 4, 5]);
      const q = rng.int(1, 6);
      shown = `${a}x^2 - ${a * q * q} = 0`;
      roots = [-q, q];
      steps = [tex`$${a}(x^2 - ${q * q}) = ${a}(x - ${q})(x + ${q}) = 0$`, tex`$x = ${q}$ vagy $x = -${q}$.`];
    }
    return {
      prompt: tex`Oldd meg tényezőkre bontással! Add meg a két megoldást növekvő sorrendben!\n\n$${shown}$`,
      answer: {
        type: 'numbers',
        fields: [
          { label: '$x_1 =$', value: roots[0] },
          { label: '$x_2 =$', value: roots[1] },
        ],
      },
      hint: 'Bontsd szorzattá a bal oldalt! Egy szorzat akkor nulla, ha valamelyik tényezője nulla.',
      solution: [...steps, tex`A megoldások: **$${num(roots[0])}$ és $${num(roots[1])}$**.`],
    };
  },
};

/** Numeric shortcuts: 37·12 + 37·88 (L1), 57² − 43² (L2). */
const numeric: GeneratorDef = {
  id: 'numeric',
  title: 'Számolás ügyesen',
  levels: [1, 2],
  generate(rng, level): Question {
    if (level === 1) {
      const a = rng.int(13, 99);
      const b = rng.int(11, 89);
      const total = rng.pick([100, 100, 1000, 50]);
      const c = total - b;
      return {
        prompt: tex`Számítsd ki ügyesen, kiemeléssel! $${a} \cdot ${b} + ${a} \cdot ${c}$`,
        answer: { type: 'number', value: a * total },
        inputLabel: '$=$',
        hint: tex`Mindkét szorzatban ott van a $${a}$.`,
        solution: [tex`$${a} \cdot (${b} + ${c}) = ${a} \cdot ${num(total)}$`, tex`Az eredmény **${num(a * total)}**.`],
      };
    }
    const s = rng.pick([100, 100, 50, 200]);
    const a = rng.int(Math.ceil(s / 2) + 1, s - 1);
    const b = s - a;
    return {
      prompt: tex`Számítsd ki ügyesen! $${a}^2 - ${b}^2$`,
      answer: { type: 'number', value: a * a - b * b },
      inputLabel: '$=$',
      hint: 'Használd: $a^2 - b^2 = (a - b)(a + b)$.',
      solution: [tex`$(${a} - ${b})(${a} + ${b}) = ${a - b} \cdot ${a + b}$`, tex`Az eredmény **${num(a * a - b * b)}**.`],
    };
  },
};

// ---------------------------------------------------------------------------------------------
// 3. The lesson
// ---------------------------------------------------------------------------------------------

export default defineSubtopic({
  id: 'g7-algebrai-kifejezesek-08',
  goals: [
    'kiemeléssel és csoportosítással tényezőkre bontani,',
    'a nevezetes azonosságokat visszafelé használni,',
    'tényezőre bontással egyenletet megoldani és ügyesen számolni.',
  ],
  parts: [
    {
      title: 'Kiemelés',
      steps: [
        {
          type: 'theory',
          title: 'Tényezőkre bontás',
          body: 'Tényezőkre bontani azt jelenti, hogy az összeget **szorzattá** alakítjuk. A legegyszerűbb mód a **kiemelés**: a közös tényező a zárójel elé kerül.',
          remember: '$ax + bx = x(a + b)$, $\\ 6x^2 - 9x = 3x(2x - 3)$',
        },
        {
          type: 'check',
          question: {
            prompt: 'Mi a $10x^2 + 15x$ legnagyobb közös tényezője?',
            answer: textChoice('$5x$', ['$5$', '$x$', '$10x$']),
            hint: 'A számok legnagyobb közös osztója és a betű legkisebb kitevős hatványa.',
            solution: ['$(10; 15) = 5$, és mindkét tagban van $x$.', 'Tehát $5x$: $10x^2 + 15x = 5x(2x + 3)$.'],
          },
        },
        { type: 'practice', generator: 'common-factor', level: 1, count: 2 },
        { type: 'practice', generator: 'common-factor', level: 2 },
        { type: 'practice', generator: 'numeric', level: 1 },
      ],
    },
    {
      title: 'Csoportosítás',
      steps: [
        {
          type: 'example',
          title: 'Csoportosítás',
          problem: 'Bontsd tényezőkre! $x^2 + 3x + 2x + 6$',
          steps: [{ text: '$x(x + 3) + 2(x + 3)$' }, { text: 'A közös zárójelet kiemeljük: $(x + 3)(x + 2)$' }],
          answer: '$x^2 + 3x + 2x + 6 = (x + 3)(x + 2)$',
        },
        { type: 'practice', generator: 'common-factor', level: 3 },
        { type: 'practice', generator: 'grouping', level: 2, count: 2 },
        { type: 'practice', generator: 'grouping', level: 3 },
      ],
    },
    {
      title: 'Azonosságok visszafelé',
      steps: [
        {
          type: 'theory',
          title: 'Visszafelé',
          body: 'A nevezetes azonosságokat jobbról balra is olvashatjuk.',
          remember: '$a^2 - b^2 = (a - b)(a + b)$\n$a^2 \\pm 2ab + b^2 = (a \\pm b)^2$',
        },
        { type: 'practice', generator: 'diff-squares', level: 1, count: 2 },
        { type: 'practice', generator: 'diff-squares', level: 2 },
        { type: 'practice', generator: 'perfect-square', level: 2 },
        { type: 'practice', generator: 'perfect-square', level: 3 },
        { type: 'practice', generator: 'diff-squares', level: 3 },
      ],
    },
    {
      title: 'Alkalmazások',
      steps: [
        {
          type: 'theory',
          title: 'Ha a szorzat nulla',
          body: 'Egy szorzat akkor és csak akkor $0$, ha valamelyik tényezője $0$. Ezért a tényezőkre bontott egyenletet tényezőnként oldjuk meg.',
          remember: '$x(x - 5) = 0 \\Rightarrow x = 0$ vagy $x = 5$',
        },
        { type: 'practice', generator: 'solve-zero', level: 2, count: 2 },
        { type: 'practice', generator: 'solve-zero', level: 3 },
        { type: 'practice', generator: 'numeric', level: 2 },
      ],
    },
  ],
  generators: [commonFactor, grouping, diffSquares, perfectSquare, solveZero, numeric],
  miniTest: {
    items: [
      { generator: 'common-factor', level: 1 },
      { generator: 'common-factor', level: 2 },
      { generator: 'grouping', level: 2 },
      { generator: 'diff-squares', level: 1 },
      { generator: 'perfect-square', level: 2 },
      { generator: 'diff-squares', level: 3 },
      { generator: 'solve-zero', level: 2 },
      { generator: 'numeric', level: 2 },
    ],
  },
});
