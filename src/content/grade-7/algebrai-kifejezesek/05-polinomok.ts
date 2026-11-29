/**
 * 7. osztály › Algebrai egész kifejezések › 5. Műveletek polinomokkal
 *
 * Polynomial, binom (two terms), trinom (three terms); the ordered form (rendezett alak:
 * collecting like terms, decreasing powers) and the degree; addition and subtraction (the signs
 * flip when a bracket after a minus sign is removed); monomial × polynomial; polynomial ×
 * polynomial with the area model; geometric word problems.
 */
import { choice, defineSubtopic, num, tex, textChoice, type Figure, type GeneratorDef, type GeoItem, type Question, type Rng, type XY } from '../../../kit';
import { add, coefOf, degree, mul, neg, normalize, parenTex, poly, polyStr, polyTex, scale, sub, termTex, type Poly, type Term } from '../../shared/poly';

// ---------------------------------------------------------------------------------------------
// 1. Helpers
// ---------------------------------------------------------------------------------------------

const LETTERS = ['x', 'a', 'y', 'm'];
const COEFS = [1, 2, 3, 4, 5, 6, 7, -1, -2, -3, -4, -5, -6];
const NAME = ['', 'monom (egytagú)', 'binom (kéttagú)', 'trinom (háromtagú)', 'négytagú polinom'];
/** "harmadfokú" */
const FOKU = ['nulladfokú', 'elsőfokú', 'másodfokú', 'harmadfokú', 'negyedfokú', 'ötödfokú'];

/** A random polynomial in one letter with `n` terms of different degrees (≤ maxDeg). */
function randomPoly(rng: Rng, x: string, n: number, maxDeg = 3, coefs = COEFS): Poly {
  const degs = rng.sample([0, 1, 2, 3, 4].filter((d) => d <= maxDeg), n);
  return normalize(degs.map((d) => ({ c: rng.pick(coefs), v: d ? { [x]: d } : {} })));
}

/** A binomial a·x + b with nonzero a and b. */
const binom = (rng: Rng, x: string, aMax = 4, bMax = 7): Poly => poly([rng.pick([1, 2, 3, aMax, -1, -2]), x], [rng.intExcept(-bMax, bMax, [0])]);

/** The area model of (a + b)(x + y): a rectangle cut into four labelled parts. */
function areaModel(top: [string, number][], left: [string, number][], cells: string[][]): Figure {
  const items: GeoItem[] = [];
  let y0 = 0;
  const H = left.reduce((s, [, h]) => s + h, 0);
  left.forEach(([lab, h], r) => {
    let x0 = 0;
    top.forEach(([, w], c) => {
      const pts: XY[] = [
        [x0, H - y0],
        [x0 + w, H - y0],
        [x0 + w, H - y0 - h],
        [x0, H - y0 - h],
      ];
      items.push({ kind: 'polygon', points: pts, fill: (r + c) % 2 === 0 ? 'accent' : 'blue', vertexLabels: false });
      items.push({ kind: 'label', at: [x0 + w / 2, H - y0 - h / 2], text: cells[r][c] });
      x0 += w;
    });
    items.push({ kind: 'label', at: [-0.15, H - y0 - h / 2], text: lab, dir: 'w' });
    y0 += h;
  });
  let x0 = 0;
  for (const [lab, w] of top) {
    items.push({ kind: 'label', at: [x0 + w / 2, H + 0.15], text: lab, dir: 'n' });
    x0 += w;
  }
  return { type: 'geometry', items };
}

/** A polynomial as plain text for figure labels: 2x + 3 → "2x + 3" (no LaTeX). */
const plain = (p: Poly) =>
  polyTex(p)
    .replace(/\^\{(\d+)\}/g, (_, e: string) => (e === '2' ? '²' : e === '3' ? '³' : `^${e}`))
    .replace(/-/g, '−');

// ---------------------------------------------------------------------------------------------
// 2. Generators
// ---------------------------------------------------------------------------------------------

/** Monom, binom, trinom … (L2: after collecting like terms). */
const classify: GeneratorDef = {
  id: 'classify',
  title: 'Monom, binom, trinom',
  levels: [1, 2],
  generate(rng, level): Question {
    const x = rng.pick(LETTERS);
    const n = rng.int(1, 4);
    const p = randomPoly(rng, x, n);
    let shown = p;
    let note = '';
    if (level === 2) {
      // add a pair that cancels and a like term, so the student has to simplify first
      const d = p[0] ? Object.values(p[0].v)[0] ?? 0 : 0;
      const extraDeg = rng.pick([0, 1, 2, 3].filter((k) => k !== d));
      const k = rng.pick([2, 3, 4, 5]);
      const t: Term = { c: k, v: extraDeg ? { [x]: extraDeg } : {} };
      shown = rng.shuffle([...p, t, { c: -k, v: t.v }]);
      note = tex`A $${termTex(t)}$ és a $${termTex({ c: -k, v: t.v })}$ kiejti egymást.`;
    }
    const simplified = normalize(shown);
    const terms = simplified.length;
    return {
      prompt: tex`Hány tagú a polinom${level === 2 ? ' az összevonás után' : ''}?\n\n$${polyTex(shown)}$`,
      answer: textChoice(NAME[terms], NAME.slice(1).filter((nm) => nm !== NAME[terms]).slice(0, 3)),
      hint: level === 2 ? 'Előbb vond össze az egynemű tagokat, aztán számold meg a tagokat!' : 'Számold meg az összeadással, kivonással elválasztott tagokat!',
      solution: [...(note ? [note, tex`Összevonva: $${polyTex(simplified)}$`] : []), tex`${terms} tagja van, tehát **${NAME[terms]}**.`],
    };
  },
};

/** The ordered form (decreasing powers) — multiple choice, the engine cannot check term order. */
const ordered: GeneratorDef = {
  id: 'ordered',
  title: 'Rendezett alak és fokszám',
  levels: [1, 2],
  generate(rng, level): Question {
    const x = rng.pick(LETTERS);
    const p = randomPoly(rng, x, rng.int(3, 4), level === 1 ? 3 : 4);
    if (level === 1) {
      const messy = rng.shuffle(p);
      const asc = [...p].reverse();
      const wrongSign = p.map((t, i) => (i === 1 ? { c: -t.c, v: t.v } : t));
      const noLead = [...p.slice(1), p[0]];
      return {
        prompt: tex`Melyik a polinom rendezett alakja ($${x}$ csökkenő hatványai szerint)?\n\n$${polyTex(messy)}$`,
        answer: choice(rng, `$${polyTex(p)}$`, [`$${polyTex(asc)}$`, `$${polyTex(wrongSign)}$`, `$${polyTex(noLead)}$`]),
        hint: 'Kezdd a legnagyobb kitevőjű taggal, és vidd magukkal a tagok az előjelüket!',
        solution: [tex`A kitevők csökkenő sorrendben: ${p.map((t) => `$${termTex(t)}$`).join(', ')}.`, tex`A rendezett alak: **$${polyTex(p)}$**.`],
      };
    }
    // level 2: simplify, then the degree (integer input)
    const extra: Term = { c: rng.pick([2, 3, -2, -4]), v: { [x]: rng.int(1, 4) } };
    const shown = rng.shuffle([...p, extra]);
    let simplified = normalize(shown);
    // make sure the top term does not cancel by accident
    if (simplified.length === 0) simplified = p;
    const deg = degree(simplified);
    return {
      prompt: tex`Hozd rendezett alakra! Hányadfokú a polinom?\n\n$${polyTex(shown)}$`,
      answer: { type: 'number', value: deg },
      inputLabel: 'fokszám:',
      hint: 'Vond össze az egynemű tagokat, rendezd csökkenő kitevők szerint! A fokszám a legnagyobb kitevő.',
      solution: [tex`Rendezett alak: $${polyTex(simplified)}$`, tex`A legnagyobb kitevő $${deg}$, tehát a polinom **${FOKU[deg]}**.`],
    };
  },
};

/** Adding and subtracting polynomials (expression input). */
const addSub: GeneratorDef = {
  id: 'add-sub',
  title: 'Összeadás és kivonás',
  levels: [1, 2, 3],
  generate(rng, level): Question {
    const x = rng.pick(LETTERS);
    const A = randomPoly(rng, x, 3, 2);
    const B = randomPoly(rng, x, rng.int(2, 3), 2);
    let expr: string;
    let result: Poly;
    let steps: string[];
    if (level === 1) {
      expr = `${parenTex(A)} + ${parenTex(B)}`;
      result = add(A, B);
      steps = [tex`A zárójelek elhagyhatók: $${polyTex(A)} ${B[0].c < 0 ? '' : '+ '}${polyTex(B)}$`];
    } else if (level === 2) {
      expr = `${parenTex(A)} - ${parenTex(B)}`;
      result = sub(A, B);
      steps = [tex`A kivonandó minden tagja előjelet vált: $${polyTex(A)} ${polyTex(neg(B)).startsWith('-') ? '' : '+ '}${polyTex(neg(B))}$`];
    } else {
      const k = rng.pick([2, 3]);
      const m = rng.pick([2, 3, -2]);
      expr = `${k}${parenTex(A)} ${m < 0 ? '+' : '-'} ${Math.abs(m)}${parenTex(B)}`;
      // k·A − m·B with the sign written as shown
      result = sub(scale(A, k), scale(B, m < 0 ? -Math.abs(m) : Math.abs(m)));
      steps = [tex`$${polyTex(scale(A, k))}$ és $${polyTex(scale(B, m < 0 ? Math.abs(m) : -Math.abs(m)))}$`];
    }
    if (result.length === 0) return addSub.generate(rng, level);
    return {
      prompt: tex`Végezd el a műveletet, és vond össze!\n\n$${expr}$`,
      answer: { type: 'expression', value: polyStr(result) },
      inputLabel: '$=$',
      hint: level === 1 ? 'Hagyd el a zárójeleket, és vond össze az egynemű tagokat!' : 'Ha mínuszjel áll a zárójel előtt, a zárójelben lévő minden tag előjelet vált!',
      solution: [...steps, tex`Összevonva: **$${polyTex(result)}$**`],
    };
  },
};

/** Monomial × polynomial (expression input). */
const monoPoly: GeneratorDef = {
  id: 'mono-poly',
  title: 'Monom szorzása polinommal',
  levels: [1, 2],
  generate(rng, level): Question {
    const x = rng.pick(LETTERS);
    const m: Term = { c: rng.pick(level === 1 ? [2, 3, 4, 5, -2, -3] : [-1, -2, -3, -4, 2, 5]), v: { [x]: level === 1 ? rng.int(0, 1) : rng.int(1, 2) } };
    if (!m.v[x]) delete m.v[x];
    const P = randomPoly(rng, x, level === 1 ? 2 : 3, 2);
    const r = mul([m], P);
    const mt = termTex(m);
    const lead = m.c < 0 ? `(${mt})` : mt;
    return {
      prompt: tex`Szorozd ki a zárójelet!\n\n$${mt}${parenTex(P)}$`,
      answer: { type: 'expression', value: polyStr(r) },
      inputLabel: '$=$',
      hint: 'A monommal a zárójel minden tagját meg kell szorozni.',
      solution: [tex`$${P.map((t) => `${lead} \\cdot ${t.c < 0 ? `(${termTex(t)})` : termTex(t)}`).join(' + ')}$`, tex`$= ${polyTex(r)}$`],
    };
  },
};

/** Polynomial × polynomial (expression input). */
const polyPoly: GeneratorDef = {
  id: 'poly-poly',
  title: 'Polinom szorzása polinommal',
  levels: [2, 3],
  generate(rng, level): Question {
    const x = rng.pick(LETTERS);
    let A: Poly;
    let B: Poly;
    if (level === 2) {
      A = binom(rng, x);
      B = binom(rng, x);
    } else if (rng.chance(0.5)) {
      A = randomPoly(rng, x, 3, 2, [1, 2, -1, 3, -2, 4]);
      B = binom(rng, x, 2, 5);
    } else {
      const y = x === 'y' ? 'b' : 'y';
      A = poly([rng.pick([1, 2, 3]), x], [rng.pick([1, 2, -1, -3]), y]);
      B = poly([rng.pick([1, 2, -1]), x], [rng.pick([1, 3, -2, 4]), y]);
    }
    const r = mul(A, B);
    const all = A.flatMap((s) => B.map((t) => mul([s], [t])[0]));
    return {
      prompt: tex`Szorozd ki, és vond össze!\n\n$${parenTex(A)}${parenTex(B)}$`,
      answer: { type: 'expression', value: polyStr(r) },
      inputLabel: '$=$',
      hint: 'Az első zárójel minden tagját szorozd meg a második minden tagjával, aztán vond össze!',
      solution: [tex`Minden tagot minden taggal: $${polyTex(all)}$`, tex`Összevonva: **$${polyTex(r)}$**`],
    };
  },
};

/** A coefficient after expanding and simplifying (integer input). */
const coefAfter: GeneratorDef = {
  id: 'coef-after',
  title: 'Együttható egyszerűsítés után',
  levels: [3],
  generate(rng): Question {
    const x = rng.pick(LETTERS);
    const A = binom(rng, x);
    const B = binom(rng, x);
    const k = rng.pick([2, 3, -2, 4]);
    const C = binom(rng, x, 3, 5);
    const r = sub(mul(A, B), mul([{ c: k, v: { [x]: 1 } }], C));
    const which = rng.pick([1, 0]);
    const value = coefOf(r, which ? x : '');
    const kx = termTex({ c: k, v: { [x]: 1 } });
    return {
      prompt: tex`Mennyi ${which ? `$${x}$ együtthatója` : 'a konstans tag'} egyszerűsítés után?\n\n$${parenTex(A)}${parenTex(B)} - ${kx}${parenTex(C)}$`,
      answer: { type: 'number', value },
      inputLabel: which ? 'együttható:' : 'konstans:',
      hint: 'Végezd el a szorzásokat, figyelj a mínuszjelre a második szorzat előtt, majd vond össze!',
      solution: [
        tex`$${parenTex(A)}${parenTex(B)} = ${polyTex(mul(A, B))}$`,
        tex`$${kx}${parenTex(C)} = ${polyTex(mul([{ c: k, v: { [x]: 1 } }], C))}$`,
        tex`A különbség: $${polyTex(r)}$`,
        tex`A keresett szám: **${num(value)}**.`,
      ],
    };
  },
};

/** Geometry: area of a rectangle / of a frame (expression input). */
const area: GeneratorDef = {
  id: 'area',
  title: 'Terület polinommal',
  levels: [3],
  generate(rng): Question {
    const x = 'x';
    const a = rng.int(1, 3);
    const b = rng.int(1, 6);
    const c = rng.int(1, 2);
    const d = rng.int(1, 5);
    const P = poly([a, x], [b]);
    const Q = poly([c, x], [d]);
    if (rng.chance(0.5)) {
      const r = mul(P, Q);
      return {
        prompt: tex`Egy téglalap oldalai $${polyTex(P)}$ cm és $${polyTex(Q)}$ cm. Írd fel a területét rendezett alakban!`,
        figure: { type: 'quadrilateral', shape: 'rectangle', a: 5, b: 3, sideLabels: { a: plain(P), b: plain(Q) } },
        answer: { type: 'expression', value: polyStr(r) },
        inputLabel: '$T =$',
        hint: 'A téglalap területe a két oldal szorzata.',
        solution: [tex`$T = ${parenTex(P)}${parenTex(Q)}$`, tex`$T = ${polyTex(r)}$ (cm²)`],
      };
    }
    // a frame: big rectangle minus a small one (the middle cut out)
    const e = rng.int(1, 2);
    const small = mul(poly([1, x]), poly([1, x], [-e]));
    const big = mul(P, Q);
    const r = sub(big, small);
    return {
      prompt: tex`Egy $${polyTex(P)}$ cm × $${polyTex(Q)}$ cm-es lapból kivágunk egy $${x}$ cm × $${polyTex(poly([1, x], [-e]))}$ cm-es téglalapot. Mekkora a maradék terület?`,
      answer: { type: 'expression', value: polyStr(r) },
      inputLabel: '$T =$',
      hint: 'A maradék a nagy téglalap területének és a kivágott rész területének a különbsége.',
      solution: [tex`Nagy: $${parenTex(P)}${parenTex(Q)} = ${polyTex(big)}$`, tex`Kivágott: $${x}(${x} - ${e}) = ${polyTex(small)}$`, tex`$T = ${polyTex(big)} - ${parenTex(small)} = ${polyTex(r)}$ (cm²)`],
    };
  },
};

// ---------------------------------------------------------------------------------------------
// 3. The lesson
// ---------------------------------------------------------------------------------------------

export default defineSubtopic({
  id: 'g7-algebrai-kifejezesek-05',
  goals: [
    'megnevezni a binomot és a trinomot, rendezett alakra hozni egy polinomot,',
    'polinomokat összeadni és kivonni,',
    'polinomot monommal és polinommal szorozni.',
  ],
  parts: [
    {
      title: 'Binom, trinom',
      steps: [
        {
          type: 'theory',
          title: 'A polinom tagjai',
          body: 'A polinom monomok összege; a monomok a **tagjai**. A kéttagú polinom a **binom**, a háromtagú a **trinom**.',
          remember: 'binom: $2x - 5$ · trinom: $x^2 + 3x - 1$',
        },
        { type: 'practice', generator: 'classify', level: 1, count: 2 },
        { type: 'practice', generator: 'classify', level: 2 },
      ],
    },
    {
      title: 'Rendezett alak',
      steps: [
        {
          type: 'theory',
          title: 'Rendezett alak',
          body: 'Előbb összevonjuk az egynemű tagokat, aztán a tagokat a kitevők szerint **csökkenő** sorrendbe írjuk. A legnagyobb kitevő a polinom **fokszáma**.',
          remember: '$3x - 5 + x^3 \\to x^3 + 3x - 5$ (harmadfokú)',
        },
        { type: 'practice', generator: 'ordered', level: 1, count: 2 },
        { type: 'practice', generator: 'ordered', level: 2 },
      ],
    },
    {
      title: 'Összeadás és kivonás',
      steps: [
        {
          type: 'theory',
          title: 'Zárójel elhagyása',
          body: 'Ha **plusz** áll a zárójel előtt, a tagok változatlanok maradnak. Ha **mínusz**, minden tag előjelet vált.',
          remember: '$-(2x^2 - 3x + 1) = -2x^2 + 3x - 1$',
        },
        {
          type: 'example',
          title: 'Kivonás',
          problem: 'Végezd el! $(3x^2 - 2x + 1) - (x^2 + 4x - 5)$',
          steps: [{ text: '$3x^2 - 2x + 1 - x^2 - 4x + 5$' }, { text: '$x^2$-es: $2x^2$, $x$-es: $-6x$, szám: $6$' }],
          answer: 'Az eredmény $2x^2 - 6x + 6$.',
        },
        { type: 'practice', generator: 'add-sub', level: 1 },
        { type: 'practice', generator: 'add-sub', level: 2, count: 2 },
        { type: 'practice', generator: 'add-sub', level: 3 },
      ],
    },
    {
      title: 'Szorzás monommal',
      steps: [
        {
          type: 'theory',
          title: 'Monom szorzása polinommal',
          body: 'A monommal a polinom **minden tagját** megszorozzuk.',
          remember: '$-2x(3x - 4) = -6x^2 + 8x$',
        },
        { type: 'practice', generator: 'mono-poly', level: 1, count: 2 },
        { type: 'practice', generator: 'mono-poly', level: 2, count: 2 },
      ],
    },
    {
      title: 'Polinom szorzása polinommal',
      steps: [
        {
          type: 'theory',
          title: 'Minden tagot minden taggal',
          body: 'Az ábra területe kétféleképpen: $(a + b)(x + y)$, illetve a négy kis téglalap összege.',
          figure: areaModel(
            [
              ['a', 3],
              ['b', 2],
            ],
            [
              ['x', 2],
              ['y', 1.2],
            ],
            [
              ['ax', 'bx'],
              ['ay', 'by'],
            ],
          ),
          remember: '$(a + b)(x + y) = ax + ay + bx + by$',
        },
        {
          type: 'example',
          title: 'Két binom szorzata',
          problem: 'Végezd el! $(2x + 3)(x - 4)$',
          steps: [{ text: '$2x \\cdot x + 2x \\cdot (-4) + 3 \\cdot x + 3 \\cdot (-4)$' }, { text: '$= 2x^2 - 8x + 3x - 12$' }],
          answer: '$(2x + 3)(x - 4) = 2x^2 - 5x - 12$',
        },
        { type: 'practice', generator: 'poly-poly', level: 2, count: 2 },
        { type: 'practice', generator: 'poly-poly', level: 3 },
        { type: 'practice', generator: 'coef-after', level: 3 },
        { type: 'practice', generator: 'area', level: 3 },
      ],
    },
  ],
  generators: [classify, ordered, addSub, monoPoly, polyPoly, coefAfter, area],
  miniTest: {
    items: [
      { generator: 'classify', level: 2 },
      { generator: 'ordered', level: 1 },
      { generator: 'add-sub', level: 2 },
      { generator: 'mono-poly', level: 2 },
      { generator: 'poly-poly', level: 2 },
      { generator: 'add-sub', level: 3 },
      { generator: 'poly-poly', level: 3 },
      { generator: 'coef-after', level: 3 },
    ],
  },
});
