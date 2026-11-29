/**
 * 7. osztály › Algebrai egész kifejezések › 7. Négyzetek különbsége
 *
 * (a − b)(a + b) = a² − b² with the cut-and-move area figure; recognising and applying it;
 * the missing number; true/false; mental arithmetic (49 · 51, 103 · 97). The task letters avoid
 * a and b, which are the formula's own names.
 */
import { article, defineSubtopic, num, suffix, tex, textChoice, type Figure, type GeneratorDef, type GeoItem, type Question, type Rng } from '../../../kit';
import { mul, parenTex, polyStr, polyTex, sub, termTex, type Poly, type Term } from '../../shared/poly';

// ---------------------------------------------------------------------------------------------
// 1. Helpers
// ---------------------------------------------------------------------------------------------

/** a² − b²: a big square with a small square cut from its corner; the strip moves to form (a + b)(a − b). */
function cutFigure(): Figure {
  const a = 4;
  const b = 1.5;
  const items: GeoItem[] = [
    { kind: 'polygon', points: [[0, 0], [a, 0], [a, a - b], [a - b, a - b], [a - b, a], [0, a]], fill: 'accent', vertexLabels: false },
    { kind: 'polygon', points: [[a - b, a - b], [a, a - b], [a, a], [a - b, a]], fill: false, dashed: true, vertexLabels: false },
    { kind: 'segment', from: [a - b, 0], to: [a - b, a - b], dashed: true },
    { kind: 'label', at: [a - b / 2, a - b / 2], text: 'b²' },
    { kind: 'label', at: [a / 2, -0.1], text: 'a', dir: 's' },
    { kind: 'label', at: [-0.1, a / 2], text: 'a', dir: 'w' },
    { kind: 'label', at: [a + 0.1, a - b / 2], text: 'b', dir: 'e' },
    { kind: 'label', at: [(a - b) / 2, (a - b) / 2], text: 'a² − b²' },
  ];
  return { type: 'geometry', items };
}

const LETTERS = ['x', 'y', 'm', 'p'];

/** The two terms u and v of (u − v)(u + v). */
function pair(rng: Rng, level: number): { u: Term; v: Term } {
  const x = rng.pick(LETTERS);
  const y = x === 'y' ? 'z' : 'y';
  if (level === 1) return { u: { c: 1, v: { [x]: 1 } }, v: { c: rng.int(1, 12), v: {} } };
  if (level === 2) {
    return rng.chance(0.5)
      ? { u: { c: rng.int(2, 6), v: { [x]: 1 } }, v: { c: rng.int(1, 9), v: {} } }
      : { u: { c: rng.int(1, 5), v: { [x]: 1 } }, v: { c: rng.int(2, 7), v: { [y]: 1 } } };
  }
  return rng.chance(0.5)
    ? { u: { c: 1, v: { [x]: 2 } }, v: { c: rng.int(2, 9), v: {} } }
    : { u: { c: rng.int(2, 5), v: { [x]: 1 } }, v: { c: rng.int(2, 5), v: { [y]: 2 } } };
}

const sq = (t: Term): Term => mul([t], [t])[0];

// ---------------------------------------------------------------------------------------------
// 2. Generators
// ---------------------------------------------------------------------------------------------

/** Expand (u − v)(u + v) (expression input); the factors may come in either order. */
const expand: GeneratorDef = {
  id: 'expand',
  title: 'Szorzat → négyzetek különbsége',
  levels: [1, 2, 3],
  generate(rng, level): Question {
    const { u, v } = pair(rng, level);
    const minus: Poly = [u, { c: -v.c, v: v.v }];
    const plus: Poly = [u, v];
    // level 3 sometimes writes the sum backwards: (v + u)(u − v)
    const shown = level === 3 && rng.chance(0.5) ? `${parenTex([v, u])}${parenTex(minus)}` : rng.chance(0.5) ? `${parenTex(minus)}${parenTex(plus)}` : `${parenTex(plus)}${parenTex(minus)}`;
    const r = sub([sq(u)], [sq(v)]);
    return {
      prompt: tex`Végezd el a szorzást!\n\n$${shown}$`,
      answer: { type: 'expression', value: polyStr(r) },
      inputLabel: '$=$',
      hint: 'Ugyanannak a két tagnak az összege és a különbsége szorzódik: $(a - b)(a + b) = a^2 - b^2$.',
      solution: [tex`$a = ${termTex(u)}$, $b = ${termTex(v)}$`, tex`Az eredmény $a^2 - b^2$ = **$${termTex(sq(u))} - ${termTex(sq(v))}$**.`],
    };
  },
};

/** The missing number (integer input). */
const missing: GeneratorDef = {
  id: 'missing',
  title: 'Hiányzó szám',
  levels: [2, 3],
  generate(rng, level): Question {
    const x = rng.pick(LETTERS);
    const q = rng.int(2, 12);
    if (level === 2) {
      return {
        prompt: tex`Mi kerül a $\square$ helyére? (Pozitív számot írj!)\n\n$(${x} - \square)(${x} + \square) = ${x}^2 - ${num(q * q)}$`,
        answer: { type: 'number', value: q },
        inputLabel: '$\\square =$',
        hint: tex`$\square^2 = ${num(q * q)}$`,
        solution: [tex`$\square^2 = ${num(q * q)}$, ezért $\square = ${q}$.`, `A hiányzó szám: **${q}**.`],
      };
    }
    const p = rng.int(2, 9);
    const r = rng.int(1, 9);
    return {
      prompt: tex`Mi kerül a $\square$ helyére? (Pozitív számot írj!)\n\n$(\square ${x} - ${r})(\square ${x} + ${r}) = ${p * p}${x}^2 - ${r * r}$`,
      answer: { type: 'number', value: p },
      inputLabel: '$\\square =$',
      hint: tex`$(\square ${x})^2 = ${p * p}${x}^2$`,
      solution: [tex`$(\square ${x})^2 = \square^2 ${x}^2 = ${p * p}${x}^2$, ezért $\square = ${p}$.`, `A hiányzó szám: **${p}**.`],
    };
  },
};

/** True/false: is the product a difference of squares, is the result right? */
const tf: GeneratorDef = {
  id: 'tf',
  title: 'Igaz vagy hamis?',
  levels: [1, 2],
  generate(rng, level): Question {
    const x = rng.pick(LETTERS);
    const q = rng.int(2, 9);
    const p = rng.int(2, 5);
    const basic: { s: string; ok: boolean; why: string }[] = [
      { s: `(${x} + ${q})(${x} - ${q}) = ${x}^2 - ${q * q}`, ok: true, why: tex`$a^2 - b^2 = ${x}^2 - ${q}^2 = ${x}^2 - ${q * q}$.` },
      { s: `(${x} + ${q})(${x} - ${q}) = ${x}^2 - ${2 * q}${x} + ${q * q}`, ok: false, why: tex`Ez a $(${x} - ${q})^2$ lenne. A középső tagok kiesnek: $+${q}${x} - ${q}${x} = 0$.` },
      { s: `(${x} + ${q})(${x} - ${q}) = ${x}^2 + ${q * q}`, ok: false, why: tex`A második tag négyzete levonódik: $${x}^2 - ${q * q}$.` },
      { s: `(${x} - ${q})(${x} - ${q}) = ${x}^2 - ${q * q}`, ok: false, why: tex`Itt nincs összeg és különbség: ez $(${x} - ${q})^2 = ${x}^2 - ${2 * q}${x} + ${q * q}$.` },
    ];
    const harder: { s: string; ok: boolean; why: string }[] = [
      { s: `(${p}${x} - ${q})(${p}${x} + ${q}) = ${p}${x}^2 - ${q * q}`, ok: false, why: tex`Az együtthatót is négyzetre kell emelni: $(${p}${x})^2 = ${p * p}${x}^2$.` },
      { s: `(${p}${x} - ${q})(${p}${x} + ${q}) = ${p * p}${x}^2 - ${q * q}`, ok: true, why: tex`$(${p}${x})^2 - ${q}^2 = ${p * p}${x}^2 - ${q * q}$.` },
      { s: `(${q} + ${x})(${x} - ${q}) = ${x}^2 - ${q * q}`, ok: true, why: tex`A tagok sorrendje az összegben mindegy: $${q} + ${x} = ${x} + ${q}$.` },
      { s: `(${q} - ${x})(${x} + ${q}) = ${x}^2 - ${q * q}`, ok: false, why: tex`Itt $a = ${q}$ és $b = ${x}$: az eredmény $${q * q} - ${x}^2$.` },
    ];
    const f = rng.pick(level === 1 ? basic : harder);
    return {
      prompt: tex`Igaz vagy hamis?\n\n$${f.s}$`,
      answer: { type: 'truefalse', value: f.ok },
      hint: '$(a - b)(a + b) = a^2 - b^2$ — melyik tag az $a$, és melyik a $b$?',
      solution: [f.why, `Az állítás **${f.ok ? 'igaz' : 'hamis'}**.`],
    };
  },
};

/** Mental arithmetic: 49 · 51 = 50² − 1 (integer input). */
const mental: GeneratorDef = {
  id: 'mental',
  title: 'Fejszámolás a képlettel',
  levels: [2, 3],
  generate(rng, level): Question {
    const base = level === 2 ? rng.pick([20, 30, 40, 50, 60, 70, 80, 90]) : rng.pick([100, 200, 300, 500, 1000]);
    const k = rng.int(1, level === 2 ? 4 : 5);
    const [lo, hi] = [base - k, base + k];
    return {
      prompt: tex`Számítsd ki fejben a négyzetek különbségével! $${num(lo)} \cdot ${num(hi)}$`,
      answer: { type: 'number', value: lo * hi },
      inputLabel: '$=$',
      hint: tex`Mindkét szám ugyanannyira van ${article(base)} $${num(base)}$-${suffix(base, 'tól', 'től')}.`,
      solution: [
        tex`$${num(lo)} \cdot ${num(hi)} = (${num(base)} - ${k})(${num(base)} + ${k})$`,
        tex`$= ${num(base)}^2 - ${k}^2 = ${num(base * base)} - ${k * k}$`,
        tex`Az eredmény **${num(lo * hi)}**.`,
      ],
    };
  },
};

// ---------------------------------------------------------------------------------------------
// 3. The lesson
// ---------------------------------------------------------------------------------------------

export default defineSubtopic({
  id: 'g7-algebrai-kifejezesek-07',
  goals: [
    'felismerni és alkalmazni a négyzetek különbségének azonosságát,',
    'két tag összegének és különbségének szorzatát gyorsan felírni,',
    'a képlettel fejben szorozni.',
  ],
  parts: [
    {
      title: 'Az azonosság',
      steps: [
        {
          type: 'theory',
          title: 'Összeg és különbség szorzata',
          body: 'Az $a$ oldalú négyzetből kivágunk egy $b$ oldalút. A maradék $a^2 - b^2$, és átrendezve egy $(a + b)$ × $(a - b)$ téglalap.',
          figure: cutFigure(),
          remember: '$(a - b)(a + b) = a^2 - b^2$',
        },
        {
          type: 'check',
          question: {
            prompt: 'Mennyi $(x - 6)(x + 6)$?',
            answer: textChoice('$x^2 - 36$', ['$x^2 + 36$', '$x^2 - 12x + 36$', '$x^2 - 6$']),
            hint: 'A középső tagok kiesnek.',
            solution: ['$x^2 + 6x - 6x - 36 = x^2 - 36$.'],
          },
        },
        { type: 'practice', generator: 'expand', level: 1, count: 2 },
        { type: 'practice', generator: 'tf', level: 1 },
      ],
    },
    {
      title: 'Együtthatóval, két betűvel',
      steps: [
        {
          type: 'example',
          title: 'Együttható és két betű',
          problem: 'Végezd el! $(3x - 2y)(3x + 2y)$',
          steps: [{ text: '$a = 3x$, $b = 2y$' }, { text: '$(3x)^2 - (2y)^2$' }],
          answer: '$(3x - 2y)(3x + 2y) = 9x^2 - 4y^2$',
        },
        { type: 'practice', generator: 'expand', level: 2, count: 2 },
        { type: 'practice', generator: 'missing', level: 2 },
        { type: 'practice', generator: 'tf', level: 2 },
      ],
    },
    {
      title: 'Nehezebb esetek',
      steps: [
        { type: 'practice', generator: 'expand', level: 3, count: 2 },
        { type: 'practice', generator: 'missing', level: 3 },
      ],
    },
    {
      title: 'Fejszámolás',
      steps: [
        {
          type: 'example',
          title: 'Gyors szorzás',
          problem: 'Számítsd ki fejben! $103 \\cdot 97$',
          steps: [{ text: '$(100 + 3)(100 - 3)$' }, { text: '$= 10\\,000 - 9$' }],
          answer: '$103 \\cdot 97 = 9\\,991$',
        },
        { type: 'practice', generator: 'mental', level: 2, count: 2 },
        { type: 'practice', generator: 'mental', level: 3 },
      ],
    },
  ],
  generators: [expand, missing, tf, mental],
  miniTest: {
    items: [
      { generator: 'expand', level: 1 },
      { generator: 'tf', level: 1 },
      { generator: 'expand', level: 2 },
      { generator: 'missing', level: 2 },
      { generator: 'tf', level: 2 },
      { generator: 'mental', level: 2 },
      { generator: 'expand', level: 3 },
      { generator: 'mental', level: 3 },
    ],
  },
});
