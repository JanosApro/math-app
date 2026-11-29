/**
 * 7. osztály › Algebrai egész kifejezések › 6. A binom négyzete
 *
 * (a ± b)² = a² ± 2ab + b² with the square-area figure; expanding (2x − 3)²-type binomials;
 * the classic mistake (a + b)² = a² + b²; the missing term; mental arithmetic (51², 99²).
 */
import { choice, defineSubtopic, num, tex, textChoice, type Figure, type GeneratorDef, type GeoItem, type Question, type Rng } from '../../../kit';
import { mul, parenTex, poly, polyStr, polyTex, termTex, type Poly, type Term } from '../../shared/poly';

// ---------------------------------------------------------------------------------------------
// 1. Helpers
// ---------------------------------------------------------------------------------------------

/** The square (a + b)² cut into a², ab, ab, b². */
function squareFigure(): Figure {
  const a = 3;
  const b = 1.6;
  const s = a + b;
  const rect = (x0: number, y0: number, w: number, h: number, fill: 'accent' | 'blue' | 'green') => ({
    kind: 'polygon' as const,
    points: [
      [x0, y0],
      [x0 + w, y0],
      [x0 + w, y0 + h],
      [x0, y0 + h],
    ] as [number, number][],
    fill,
    vertexLabels: false,
  });
  const items: GeoItem[] = [
    rect(0, b, a, a, 'accent'),
    rect(a, b, b, a, 'blue'),
    rect(0, 0, a, b, 'blue'),
    rect(a, 0, b, b, 'green'),
    { kind: 'label', at: [a / 2, b + a / 2], text: 'a²' },
    { kind: 'label', at: [a + b / 2, b + a / 2], text: 'ab' },
    { kind: 'label', at: [a / 2, b / 2], text: 'ab' },
    { kind: 'label', at: [a + b / 2, b / 2], text: 'b²' },
    { kind: 'label', at: [a / 2, s + 0.1], text: 'a', dir: 'n' },
    { kind: 'label', at: [a + b / 2, s + 0.1], text: 'b', dir: 'n' },
    { kind: 'label', at: [-0.1, b + a / 2], text: 'a', dir: 'w' },
    { kind: 'label', at: [-0.1, b / 2], text: 'b', dir: 'w' },
  ];
  return { type: 'geometry', items };
}

/** A binomial (p·x ± q) or (p·x ± q·y) or (x² ± q). */
function randomBinom(rng: Rng, level: number): { first: Term; second: Term } {
  const x = rng.pick(['x', 'y', 'm', 'p']);
  const sign = rng.sign();
  if (level === 1) return { first: { c: 1, v: { [x]: 1 } }, second: { c: sign * rng.int(1, 9), v: {} } };
  if (level === 2) {
    if (rng.chance(0.6)) return { first: { c: rng.int(2, 5), v: { [x]: 1 } }, second: { c: sign * rng.int(1, 7), v: {} } };
    const y = x === 'y' ? 'z' : 'y';
    return { first: { c: 1, v: { [x]: 1 } }, second: { c: sign * rng.int(2, 5), v: { [y]: 1 } } };
  }
  const y = x === 'y' ? 'z' : 'y';
  const kind = rng.int(0, 2);
  if (kind === 0) return { first: { c: rng.int(2, 5), v: { [x]: 1 } }, second: { c: sign * rng.int(2, 5), v: { [y]: 1 } } };
  if (kind === 1) return { first: { c: 1, v: { [x]: 2 } }, second: { c: sign * rng.int(1, 6), v: {} } };
  return { first: { c: -rng.int(1, 4), v: { [x]: 1 } }, second: { c: rng.int(1, 6), v: {} } };
}

const sq = (t: Term): Term => mul([t], [t])[0];
const tPar = (t: Term) => (t.c < 0 ? `(${termTex(t)})` : termTex(t));

// ---------------------------------------------------------------------------------------------
// 2. Generators
// ---------------------------------------------------------------------------------------------

/** Expand (a ± b)² (expression input). */
const expand: GeneratorDef = {
  id: 'expand',
  title: 'A binom négyzete',
  levels: [1, 2, 3],
  generate(rng, level): Question {
    const { first, second } = randomBinom(rng, level);
    const B: Poly = [first, second];
    const r = mul(B, B);
    const a2 = sq(first);
    const ab2 = mul([first], [second], poly([2]))[0];
    const b2 = sq(second);
    return {
      prompt: tex`Végezd el a négyzetre emelést!\n\n$${parenTex(B)}^2$`,
      answer: { type: 'expression', value: polyStr(r) },
      inputLabel: '$=$',
      hint: 'Első tag négyzete + a két tag szorzatának kétszerese + második tag négyzete.',
      solution: [
        tex`$a = ${termTex(first)}$, $b = ${termTex(second)}$`,
        tex`$a^2 = ${termTex(a2)}$, $\ 2ab = 2 \cdot ${tPar(first)} \cdot ${tPar(second)} = ${termTex(ab2)}$, $\ b^2 = ${termTex(b2)}$`,
        tex`Az eredmény **$${polyTex(r)}$**.`,
      ],
    };
  },
};

/** The classic mistakes (multiple choice). */
const mistake: GeneratorDef = {
  id: 'mistake',
  title: 'Tipikus hibák',
  levels: [1, 2],
  generate(rng, level): Question {
    const { first, second } = randomBinom(rng, level);
    const B: Poly = [first, second];
    const r = mul(B, B);
    const a2 = sq(first);
    const b2 = sq(second);
    const ab = mul([first], [second])[0];
    const wrongs = [
      polyTex([a2, b2]), // forgot the middle term
      polyTex([a2, ab, b2]), // ab instead of 2ab
      polyTex([a2, { c: -2 * ab.c, v: ab.v }, b2]), // wrong sign of the middle term
      polyTex([a2, { c: 2 * ab.c, v: ab.v }, { c: -b2.c, v: b2.v }]), // −b²
    ];
    return {
      prompt: tex`Melyik egyenlő ezzel: $${parenTex(B)}^2$?`,
      answer: choice(rng, `$${polyTex(r)}$`, wrongs.map((w) => `$${w}$`)),
      hint: 'Ne felejtsd el a középső tagot: a két tag szorzatának kétszeresét!',
      solution: [tex`$${parenTex(B)}^2 = ${parenTex(B)}${parenTex(B)}$`, tex`$= ${polyTex(r)}$`, 'A középső tag a két tag szorzatának **kétszerese**, előjellel együtt.'],
    };
  },
};

/** The missing term or number (integer input). */
const missing: GeneratorDef = {
  id: 'missing',
  title: 'Hiányzó tag',
  levels: [2, 3],
  generate(rng, level): Question {
    const x = rng.pick(['x', 'y', 'm']);
    const p = level === 2 ? 1 : rng.int(2, 6);
    const q = rng.int(2, 9);
    const sign = rng.sign();
    const B = poly([p, x], [sign * q]);
    const r = mul(B, B);
    const kind = level === 2 ? rng.pick(['q', 'middle'] as const) : rng.pick(['middle', 'p'] as const);
    const s = sign < 0 ? '-' : '+';
    let shown: string;
    let value: number;
    let why: string;
    if (kind === 'q') {
      shown = `(${x} ${s} \\square)^2 = ${polyTex(r)}`;
      value = q;
      why = tex`A középső tag $2 \cdot ${x} \cdot \square = ${2 * q}${x}$, ezért $\square = ${q}$ (és valóban $${q}^2 = ${q * q}$).`;
    } else if (kind === 'middle') {
      shown = `${parenTex(B)}^2 = ${termTex(r[0])} ${s} \\square ${x} + ${num(q * q)}`;
      value = 2 * p * q;
      why = tex`A középső tag: $2 \cdot ${termTex({ c: p, v: { [x]: 1 } })} \cdot ${q} = ${2 * p * q}${x}$, ezért $\square = ${2 * p * q}$.`;
    } else {
      shown = `(\\square ${x} ${s} ${q})^2 = ${polyTex(r)}`;
      value = p;
      why = tex`Az első tag négyzete $${termTex(r[0])}$, ezért $\square^2 = ${p * p}$, $\square = ${p}$ (a középső tag $2 \cdot ${p}${x} \cdot ${q} = ${2 * p * q}${x}$ ellenőrzi).`;
    }
    return {
      prompt: tex`Mi kerül a $\square$ helyére? (Pozitív számot írj!)\n\n$${shown}$`,
      answer: { type: 'number', value },
      inputLabel: '$\\square =$',
      hint: '$(a \\pm b)^2 = a^2 \\pm 2ab + b^2$ — keresd meg, melyik részhez tartozik a hiányzó szám!',
      solution: [why, `A hiányzó szám: **${value}**.`],
    };
  },
};

/** Mental arithmetic with the formula: 51², 99², 203² (integer input). */
const mental: GeneratorDef = {
  id: 'mental',
  title: 'Fejszámolás a képlettel',
  levels: [2, 3],
  generate(rng, level): Question {
    const base = level === 2 ? rng.pick([20, 30, 40, 50, 60, 70, 80, 90]) : rng.pick([100, 200, 300, 1000]);
    const k = rng.intExcept(-3, 3, [0]);
    const n = base + k;
    const plus = k > 0;
    return {
      prompt: tex`Számítsd ki fejben a binom négyzetével! $${num(n)}^2$`,
      answer: { type: 'number', value: n * n },
      inputLabel: '$=$',
      hint: tex`Írd fel így: $(${num(base)} ${plus ? '+' : '-'} ${Math.abs(k)})^2$.`,
      solution: [
        tex`$${num(n)}^2 = (${num(base)} ${plus ? '+' : '-'} ${Math.abs(k)})^2$`,
        tex`$= ${num(base * base)} ${plus ? '+' : '-'} ${num(2 * base * Math.abs(k))} + ${k * k}$`,
        tex`Az eredmény **${num(n * n)}**.`,
      ],
    };
  },
};

/** True/false statements about the formula. */
const tf: GeneratorDef = {
  id: 'tf',
  title: 'Igaz vagy hamis?',
  levels: [1],
  generate(rng): Question {
    const x = rng.pick(['x', 'm', 'y']);
    const q = rng.int(2, 9);
    const p = rng.int(2, 5);
    const forms: { s: string; ok: boolean; why: string }[] = [
      { s: `(${x} + ${q})^2 = ${x}^2 + ${q * q}`, ok: false, why: tex`Hiányzik a középső tag: $(${x} + ${q})^2 = ${x}^2 + ${2 * q}${x} + ${q * q}$.` },
      { s: `(${x} - ${q})^2 = ${x}^2 - ${2 * q}${x} + ${q * q}`, ok: true, why: tex`$a^2 - 2ab + b^2$ szerint: $${x}^2 - 2 \cdot ${x} \cdot ${q} + ${q}^2$.` },
      { s: `(${x} - ${q})^2 = ${x}^2 - ${2 * q}${x} - ${q * q}`, ok: false, why: tex`A harmadik tag $(-${q})^2 = +${q * q}$, mindig pozitív.` },
      { s: `(${p}${x} + ${q})^2 = ${p * p}${x}^2 + ${2 * p * q}${x} + ${q * q}`, ok: true, why: tex`$(${p}${x})^2 = ${p * p}${x}^2$, $2 \cdot ${p}${x} \cdot ${q} = ${2 * p * q}${x}$.` },
      { s: `(${p}${x} + ${q})^2 = ${p}${x}^2 + ${2 * p * q}${x} + ${q * q}`, ok: false, why: tex`Az együtthatót is négyzetre kell emelni: $(${p}${x})^2 = ${p * p}${x}^2$.` },
      { s: `(-${x} - ${q})^2 = (${x} + ${q})^2`, ok: true, why: tex`$-${x} - ${q} = -(${x} + ${q})$, és az ellentett szám négyzete ugyanannyi.` },
    ];
    const f = rng.pick(forms);
    return {
      prompt: tex`Igaz vagy hamis?\n\n$${f.s}$`,
      answer: { type: 'truefalse', value: f.ok },
      hint: '$(a \\pm b)^2 = a^2 \\pm 2ab + b^2$',
      solution: [f.why, `Az állítás **${f.ok ? 'igaz' : 'hamis'}**.`],
    };
  },
};

// ---------------------------------------------------------------------------------------------
// 3. The lesson
// ---------------------------------------------------------------------------------------------

export default defineSubtopic({
  id: 'g7-algebrai-kifejezesek-06',
  goals: [
    'alkalmazni a binom négyzetének képletét,',
    'elkerülni a tipikus hibát: $(a + b)^2 \\ne a^2 + b^2$,',
    'a képlettel fejben számolni.',
  ],
  parts: [
    {
      title: 'A képlet',
      steps: [
        {
          type: 'theory',
          title: 'Az összeg négyzete',
          body: 'Az $a + b$ oldalú négyzet négy részből áll: $a^2$, kétszer $ab$ és $b^2$.',
          figure: squareFigure(),
          remember: '$(a + b)^2 = a^2 + 2ab + b^2$\n$(a - b)^2 = a^2 - 2ab + b^2$',
        },
        {
          type: 'check',
          question: {
            prompt: 'Mennyi $(x + 3)^2$?',
            answer: textChoice('$x^2 + 6x + 9$', ['$x^2 + 9$', '$x^2 + 3x + 9$', '$2x + 6$']),
            hint: 'Ne felejtsd el a középső tagot!',
            solution: ['$x^2 + 2 \\cdot x \\cdot 3 + 3^2 = x^2 + 6x + 9$.', 'Az $x^2 + 9$ a leggyakoribb hiba: hiányzik a $6x$.'],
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
          title: 'Együttható a binomban',
          problem: 'Végezd el! $(2x - 3)^2$',
          steps: [{ text: '$a = 2x$, $b = 3$' }, { text: '$(2x)^2 - 2 \\cdot 2x \\cdot 3 + 3^2$' }],
          answer: '$(2x - 3)^2 = 4x^2 - 12x + 9$',
        },
        { type: 'practice', generator: 'mistake', level: 1 },
        { type: 'practice', generator: 'expand', level: 2, count: 2 },
        { type: 'practice', generator: 'mistake', level: 2 },
      ],
    },
    {
      title: 'Hiányzó tagok',
      steps: [
        {
          type: 'example',
          title: 'Mi hiányzik?',
          problem: '$(x + \\square)^2 = x^2 + 10x + 25$',
          steps: [{ text: 'A középső tag $2 \\cdot x \\cdot \\square = 10x$.' }, { text: 'Tehát $\\square = 5$; ellenőrzés: $5^2 = 25$.' }],
          answer: 'A hiányzó szám $5$.',
        },
        { type: 'practice', generator: 'missing', level: 2, count: 2 },
        { type: 'practice', generator: 'missing', level: 3 },
        { type: 'practice', generator: 'expand', level: 3 },
      ],
    },
    {
      title: 'Fejszámolás',
      steps: [
        {
          type: 'example',
          title: 'Gyors négyzetre emelés',
          problem: 'Számítsd ki fejben! $99^2$',
          steps: [{ text: '$99^2 = (100 - 1)^2$' }, { text: '$= 10\\,000 - 200 + 1$' }],
          answer: '$99^2 = 9\\,801$',
        },
        { type: 'practice', generator: 'mental', level: 2, count: 2 },
        { type: 'practice', generator: 'mental', level: 3 },
      ],
    },
  ],
  generators: [expand, mistake, missing, mental, tf],
  miniTest: {
    items: [
      { generator: 'expand', level: 1 },
      { generator: 'tf', level: 1 },
      { generator: 'mistake', level: 2 },
      { generator: 'expand', level: 2 },
      { generator: 'missing', level: 2 },
      { generator: 'mental', level: 2 },
      { generator: 'expand', level: 3 },
      { generator: 'missing', level: 3 },
    ],
  },
});
