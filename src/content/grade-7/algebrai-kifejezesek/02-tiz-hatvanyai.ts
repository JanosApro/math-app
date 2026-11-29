/**
 * 7. osztály › Algebrai egész kifejezések › 2. Egész kitevőjű hatványok
 *
 * a⁰ = 1 and a⁻ⁿ = 1/aⁿ (a ≠ 0) for every kind of base: whole, negative, fraction and square
 * root (the teacher's wish; the book's lesson only does base 10); the rules with integer
 * exponents; then the powers of ten and the normal form a · 10ⁿ (1 ≤ a < 10), with products
 * and quotients of normal forms.
 */
import { choice, clean, defineSubtopic, gcd, num, tex, textChoice, type AnswerSpec, type GeneratorDef, type Question, type Rng } from '../../../kit';

// ---------------------------------------------------------------------------------------------
// 1. Helpers
// ---------------------------------------------------------------------------------------------

type Base = { kind: 'int'; v: number } | { kind: 'frac'; n: number; d: number } | { kind: 'root'; r: number };

function baseTex(b: Base): string {
  if (b.kind === 'int') return b.v < 0 ? `(${num(b.v)})` : num(b.v);
  if (b.kind === 'frac') return `\\left(${b.n < 0 ? '-' : ''}\\frac{${Math.abs(b.n)}}{${b.d}}\\right)`;
  return `\\left(\\sqrt{${b.r}}\\right)`;
}
const powTex = (b: Base, e: number) => `${baseTex(b)}^{${e}}`;

/** "-\frac{8}{27}", "\frac{1}{9}", "4" */
function fracTex(n: number, d: number): string {
  const g = gcd(Math.abs(n), d) || 1;
  const [p, q] = [n / g, d / g];
  if (q === 1) return num(p);
  return `${p < 0 ? '-' : ''}\\frac{${num(Math.abs(p))}}{${num(q)}}`;
}

/** The value of bᵉ for an integer e (b ≠ 0): answer spec + LaTeX + the reciprocal step. */
function powerValue(b: Base, e: number): { answer: AnswerSpec; tex: string; step: string } {
  if (e === 0) return { answer: { type: 'number', value: 1 }, tex: '1', step: `${powTex(b, 0)} = 1` };
  const k = Math.abs(e);
  if (b.kind === 'int' || b.kind === 'frac') {
    const [n0, d0] = b.kind === 'int' ? [b.v, 1] : [b.n, b.d];
    const [n1, d1] = e > 0 ? [n0, d0] : [d0 * Math.sign(n0), Math.abs(n0)]; // flip for a negative exponent
    const n = n1 ** k;
    const d = d1 ** k;
    const flipped = b.kind === 'int' ? (e > 0 ? baseTex(b) : `\\frac{1}{${baseTex(b)}}`) : `\\left(${n1 < 0 ? '-' : ''}\\frac{${Math.abs(n1)}}{${d1}}\\right)`;
    const step = e > 0 ? `${powTex(b, e)} = ${fracTex(n, d)}` : b.kind === 'int' ? `${powTex(b, e)} = \\frac{1}{${powTex(b, k)}} = ${fracTex(n, d)}` : `${powTex(b, e)} = ${flipped}^{${k}} = ${fracTex(n, d)}`;
    return { answer: d === 1 ? { type: 'number', value: n } : { type: 'fraction', num: n, den: d }, tex: fracTex(n, d), step };
  }
  // (√r)ᵉ: even e → r^(e/2); odd e → r^⌊e/2⌋·√r; negative → the reciprocal, rationalised
  const half = Math.floor(k / 2);
  const odd = k % 2 === 1;
  if (e > 0) {
    const c = b.r ** half;
    return odd
      ? { answer: { type: 'root', coef: c, radicand: b.r }, tex: `${c === 1 ? '' : num(c)}\\sqrt{${b.r}}`, step: `${powTex(b, e)} = ${c === 1 ? '' : num(c)}\\sqrt{${b.r}}` }
      : { answer: { type: 'number', value: c }, tex: num(c), step: `${powTex(b, e)} = ${num(c)}` };
  }
  if (!odd) {
    const d = b.r ** half;
    return { answer: { type: 'fraction', num: 1, den: d }, tex: `\\frac{1}{${num(d)}}`, step: `${powTex(b, e)} = \\frac{1}{${powTex(b, k)}} = \\frac{1}{${num(d)}}` };
  }
  // 1 / (c√r) = √r / (c·r)
  const c = b.r ** half;
  const den = c * b.r;
  return {
    answer: { type: 'root', coef: 1, radicand: b.r, den },
    tex: `\\frac{\\sqrt{${b.r}}}{${num(den)}}`,
    step: `${powTex(b, e)} = \\frac{1}{${c === 1 ? '' : num(c)}\\sqrt{${b.r}}} = \\frac{\\sqrt{${b.r}}}{${num(den)}}`,
  };
}

function randomFrac(rng: Rng): { n: number; d: number } {
  for (;;) {
    const d = rng.int(2, 5);
    const n = rng.int(1, 6);
    if (n !== d && gcd(n, d) === 1) return { n, d };
  }
}

/** a · 10ⁿ written out as a decimal (exactly). */
const decimalOf = (a: number, n: number) => clean(a * 10 ** n);

/** "5,2 \cdot 10^{-4}" */
const normalTex = (a: number, n: number) => `${num(a)} \\cdot 10^{${n}}`;

// ---------------------------------------------------------------------------------------------
// 2. Generators
// ---------------------------------------------------------------------------------------------

/** a⁰ and a⁻ⁿ: whole bases (L1), negative and fraction bases (L2), roots (L3). */
const evaluate: GeneratorDef = {
  id: 'evaluate',
  title: 'Nulla és negatív kitevő',
  levels: [1, 2, 3],
  generate(rng, level): Question {
    let b: Base;
    let e: number;
    if (level === 1) {
      b = { kind: 'int', v: rng.int(2, 10) };
      e = rng.chance(0.15) ? 0 : -rng.int(1, b.v <= 3 ? 4 : b.v <= 5 ? 3 : 2);
    } else if (level === 2) {
      if (rng.chance(0.5)) {
        b = { kind: 'int', v: -rng.int(2, 5) };
        e = rng.chance(0.1) ? 0 : -rng.int(1, b.v === -2 ? 5 : 3);
      } else {
        const f = randomFrac(rng);
        b = { kind: 'frac', n: rng.chance(0.35) ? -f.n : f.n, d: f.d };
        e = -rng.int(1, 3);
      }
    } else {
      b = { kind: 'root', r: rng.pick([2, 3, 5, 7]) };
      e = -rng.int(1, b.r === 2 ? 6 : 4);
    }
    const v = powerValue(b, e);
    const form = v.answer.type === 'fraction' ? ' (Törtként add meg!)' : v.answer.type === 'root' ? ' (Gyökös alakban, gyöktelenített nevezővel!)' : '';
    return {
      prompt: tex`Számítsd ki! $${powTex(b, e)}$${form}`,
      answer: v.answer,
      inputLabel: '$=$',
      hint:
        e === 0
          ? 'Minden $0$-tól különböző szám nulladik hatványa $1$.'
          : b.kind === 'frac'
            ? 'Negatív kitevőnél a tört megfordul, a kitevő pozitív lesz.'
            : b.kind === 'root'
              ? tex`$a^{-n} = \frac{1}{a^n}$, és $(\sqrt{${b.r}})^2 = ${b.r}$.`
              : tex`$a^{-n} = \frac{1}{a^n}$: a pozitív kitevős hatvány reciproka.`,
      solution: [tex`$${v.step}$`, tex`Az eredmény **$${v.tex}$**.`],
    };
  },
};

/** The resulting exponent with integer exponents (it can be negative). */
const intRule: GeneratorDef = {
  id: 'int-rule',
  title: 'Azonosságok egész kitevővel',
  levels: [1, 2],
  generate(rng, level): Question {
    const base: Base =
      level === 1 ? { kind: 'int', v: rng.int(2, 9) } : rng.pick([{ kind: 'int', v: -rng.int(2, 6) } as Base, { kind: 'frac', ...randomFrac(rng) } as Base, { kind: 'root', r: rng.pick([2, 3, 5]) } as Base]);
    const b = baseTex(base);
    const s = (x: number) => (x < 0 ? `(${num(x)})` : num(x));
    const kind = level === 1 ? rng.pick(['mul', 'div'] as const) : rng.pick(['pow', 'mix'] as const);
    const m = rng.intExcept(-7, 7, [0, 1]);
    const n = rng.intExcept(-7, 7, [0, 1, m]);
    let e: number;
    let expr: string;
    let calc: string;
    if (kind === 'mul') {
      e = m + n;
      expr = `${b}^{${m}} \\cdot ${b}^{${n}}`;
      calc = `${m} + ${s(n)} = ${num(e)}`;
    } else if (kind === 'div') {
      e = m - n;
      expr = `${b}^{${m}} : ${b}^{${n}}`;
      calc = `${m} - ${s(n)} = ${num(e)}`;
    } else if (kind === 'pow') {
      const p = rng.intExcept(-4, 4, [0, 1]);
      const q = rng.intExcept(-3, 3, [0, 1]);
      e = p * q;
      expr = `\\left(${b}^{${p}}\\right)^{${q}}`;
      calc = `${p} \\cdot ${s(q)} = ${num(e)}`;
    } else {
      const k = rng.intExcept(-6, 6, [0, 1]);
      e = m + n - k;
      expr = `${b}^{${m}} \\cdot ${b}^{${n}} : ${b}^{${k}}`;
      calc = `${m} + ${s(n)} - ${s(k)} = ${num(e)}`;
    }
    return {
      prompt: tex`Írd fel egyetlen hatványként! Mennyi lesz a kitevő?\n\n$${expr} = ${b}^{\square}$`,
      answer: { type: 'number', value: e },
      inputLabel: 'kitevő:',
      hint: 'Az azonosságok negatív kitevővel is érvényesek. Figyelj az előjelekre!',
      solution: [
        kind === 'mul' ? 'Szorzásnál a kitevőket összeadjuk.' : kind === 'div' ? 'Osztásnál a kitevőket kivonjuk.' : kind === 'pow' ? 'Hatvány hatványozásánál a kitevőket összeszorozzuk.' : 'Szorzásnál összeadjuk, osztásnál kivonjuk a kitevőket.',
        tex`$${calc}$`,
        tex`A kitevő **${num(e)}**.`,
      ],
    };
  },
};

/** Multiple choice: 2⁻³ = ? with the typical mistakes −8, −6, −1/8. */
const negMistake: GeneratorDef = {
  id: 'neg-mistake',
  title: 'Negatív kitevő (tipikus hibák)',
  levels: [1, 2],
  generate(rng, level): Question {
    const a = rng.int(2, level === 1 ? 6 : 5);
    const k = rng.int(2, a <= 3 ? 4 : 3);
    if (level === 1) {
      const p = a ** k;
      return {
        prompt: tex`Mennyi $${a}^{-${k}}$ értéke?`,
        answer: choice(rng, `$\\frac{1}{${num(p)}}$`, [`$-${num(p)}$`, `$${num(-a * k)}$`, `$-\\frac{1}{${num(p)}}$`]),
        hint: 'A negatív kitevő nem negatív számot jelent, hanem reciprokot.',
        solution: [tex`$${a}^{-${k}} = \frac{1}{${a}^{${k}}} = \frac{1}{${num(p)}}$`, 'Az eredmény pozitív: a negatív kitevő a reciprokot jelenti.'],
      };
    }
    // a proper fraction p/q in lowest terms (q > 1)
    let d = rng.intExcept(2, 7, [a]);
    while (gcd(a, d) !== 1) d = rng.intExcept(2, 7, [a]);
    const [p, q] = [a, d];
    return {
      prompt: tex`Mennyi $\left(\frac{${p}}{${q}}\right)^{-${k}}$ értéke?`,
      answer: choice(rng, `$\\frac{${num(q ** k)}}{${num(p ** k)}}$`, [`$\\frac{${num(p ** k)}}{${num(q ** k)}}$`, `$-\\frac{${num(p ** k)}}{${num(q ** k)}}$`, `$-\\frac{${num(q ** k)}}{${num(p ** k)}}$`]),
      hint: 'Negatív kitevőnél a tört megfordul.',
      solution: [tex`$\left(\frac{${p}}{${q}}\right)^{-${k}} = \left(\frac{${q}}{${p}}\right)^{${k}} = \frac{${num(q ** k)}}{${num(p ** k)}}$`],
    };
  },
};

/** Powers of ten and the normal form a · 10ⁿ. */
const tens: GeneratorDef = {
  id: 'tens',
  title: 'A 10 hatványai, normálalak',
  levels: [1, 2, 3],
  generate(rng, level): Question {
    if (level === 1) {
      const n = rng.intExcept(-6, 7, [0, 1]);
      const v = clean(10 ** n);
      return {
        prompt: n > 0 ? tex`Írd fel számjegyekkel! $10^{${n}}$` : tex`Írd fel tizedes tört alakban! $10^{${n}}$`,
        answer: { type: 'number', value: v },
        inputLabel: '$=$',
        hint: n > 0 ? tex`$10^{${n}}$: az $1$ után $${n}$ darab $0$ áll.` : tex`$10^{${n}} = \frac{1}{10^{${-n}}}$: a tizedesvessző után $${-n}$ jegy áll, az utolsó az $1$.`,
        solution: n > 0 ? [tex`$10^{${n}} = ${num(v)}$`] : [tex`$10^{${n}} = \frac{1}{${num(10 ** -n)}} = ${num(v)}$`],
      };
    }
    if (level === 2) {
      // decimal → normal form
      const a = rng.chance(0.4) ? rng.int(1, 9) : rng.int(11, 99) / 10;
      const n = rng.intExcept(-6, 7, [0, 1]);
      const x = decimalOf(a, n);
      return {
        prompt: tex`Írd fel normálalakban ($a \cdot 10^n$, ahol $1 \le a < 10$)! $${num(x)}$`,
        answer: {
          type: 'numbers',
          fields: [
            { label: '$a =$', value: a },
            { label: '$n =$', value: n },
          ],
        },
        hint: n > 0 ? 'Hány helyiértékkel kell a tizedesvesszőt balra tolni, hogy 1 és 10 közötti számot kapj?' : 'Hány helyiértékkel kell a tizedesvesszőt jobbra tolni? Ekkor a kitevő negatív.',
        solution: [
          tex`A tizedesvesszőt ${Math.abs(n)} hellyel ${n > 0 ? 'balra' : 'jobbra'} toljuk: $${num(a)}$.`,
          tex`$${num(x)} = ${normalTex(a, n)}$`,
          tex`Tehát **$a = ${num(a)}$, $n = ${n}$**.`,
        ],
      };
    }
    // level 3: product or quotient of normal forms
    const pairs: [number, number][] = [[2, 3], [2, 4], [3, 3], [4, 2], [1.5, 4], [2.5, 2], [1.2, 5], [3, 1.5], [2, 2], [1.1, 7]];
    const [a1, a2] = rng.pick(pairs);
    const n1 = rng.intExcept(-8, 9, [0]);
    const n2 = rng.intExcept(-8, 9, [0]);
    const mul = rng.chance(0.5);
    const A = mul ? clean(a1 * a2) : a1 * a2; // quotient: (a1·a2·10^n1) : (a2·10^n2) = a1·10^(n1−n2)
    const [x, y] = mul ? [a1, a2] : [A, a2];
    const a = mul ? A : a1;
    const n = mul ? n1 + n2 : n1 - n2;
    const op = mul ? '\\cdot' : ':';
    return {
      prompt: tex`Számítsd ki, és add meg normálalakban! $\left(${normalTex(clean(x), n1)}\right) ${op} \left(${normalTex(y, n2)}\right)$`,
      answer: {
        type: 'numbers',
        fields: [
          { label: '$a =$', value: clean(a) },
          { label: '$n =$', value: n },
        ],
      },
      hint: mul ? 'A számokat összeszorozzuk, a tíz hatványainak kitevőit összeadjuk.' : 'A számokat elosztjuk, a tíz hatványainak kitevőit kivonjuk.',
      solution: [
        tex`$${num(clean(x))} ${op} ${num(y)} = ${num(clean(a))}$`,
        tex`$10^{${n1}} ${op} 10^{${n2}} = 10^{${n}}$`,
        tex`Az eredmény **$${normalTex(clean(a), n)}$**.`,
      ],
    };
  },
};

// ---------------------------------------------------------------------------------------------
// 3. The lesson
// ---------------------------------------------------------------------------------------------

export default defineSubtopic({
  id: 'g7-algebrai-kifejezesek-02',
  goals: [
    'kiszámítani a nulla és a negatív kitevőjű hatványokat — tört és gyökös alappal is,',
    'alkalmazni a hatványozás azonosságait egész kitevőkkel,',
    'nagyon nagy és nagyon kicsi számokat normálalakban felírni.',
  ],
  parts: [
    {
      title: 'Nulla kitevő',
      steps: [
        {
          type: 'theory',
          title: 'A nulladik hatvány',
          body: '$2^3 : 2^3 = 1$, a kitevők szerint pedig $2^{3-3} = 2^0$. Ezért minden $0$-tól különböző szám nulladik hatványa $1$.',
          remember: '$a^0 = 1$ (ha $a \\ne 0$)',
        },
        {
          type: 'check',
          question: {
            prompt: 'Mennyi $(-7)^0$ értéke?',
            answer: textChoice('$1$', ['$0$', '$-7$', '$-1$']),
            hint: 'Minden $0$-tól különböző szám nulladik hatványa ugyanannyi.',
            solution: ['$a^0 = 1$ minden $a \\ne 0$ esetén, negatív alapra is.', 'Tehát $(-7)^0 = 1$.'],
          },
        },
        { type: 'practice', generator: 'evaluate', level: 1 },
      ],
    },
    {
      title: 'Negatív kitevő',
      steps: [
        {
          type: 'theory',
          title: 'A negatív kitevő',
          body: '$2^2 : 2^5 = 2^{-3}$, és ez ugyanannyi, mint $\\frac{4}{32} = \\frac{1}{8} = \\frac{1}{2^3}$. A negatív kitevő a **reciprokot** jelenti, nem negatív számot.',
          remember: '$a^{-n} = \\frac{1}{a^n}$, $\\left(\\frac{a}{b}\\right)^{-n} = \\left(\\frac{b}{a}\\right)^{n}$',
        },
        { type: 'practice', generator: 'neg-mistake', level: 1 },
        { type: 'practice', generator: 'evaluate', level: 1, count: 2 },
        {
          type: 'example',
          title: 'Tört alap',
          problem: 'Számítsd ki! $\\left(-\\frac{2}{3}\\right)^{-3}$',
          steps: [{ text: 'A tört megfordul: $\\left(-\\frac{3}{2}\\right)^{3}$' }, { text: 'Páratlan kitevő, negatív alap: $-\\frac{27}{8}$' }],
          answer: '$\\left(-\\frac{2}{3}\\right)^{-3} = -\\frac{27}{8}$',
        },
        { type: 'practice', generator: 'evaluate', level: 2, count: 2 },
        { type: 'practice', generator: 'neg-mistake', level: 2 },
      ],
    },
    {
      title: 'Gyök és azonosságok',
      steps: [
        {
          type: 'example',
          title: 'Gyökös alap',
          problem: 'Számítsd ki! $(\\sqrt{3})^{-3}$',
          steps: [{ text: '$(\\sqrt{3})^{-3} = \\frac{1}{(\\sqrt{3})^3} = \\frac{1}{3\\sqrt{3}}$' }, { text: 'Gyöktelenítünk: $\\frac{\\sqrt{3}}{3 \\cdot 3} = \\frac{\\sqrt{3}}{9}$' }],
          answer: '$(\\sqrt{3})^{-3} = \\frac{\\sqrt{3}}{9}$',
        },
        { type: 'practice', generator: 'evaluate', level: 3 },
        {
          type: 'theory',
          title: 'Az azonosságok maradnak',
          body: 'A hatványozás azonosságai negatív és nulla kitevővel is érvényesek.',
          remember: '$2^{-3} \\cdot 2^{5} = 2^{2}$, $3^{2} : 3^{-4} = 3^{6}$',
        },
        { type: 'practice', generator: 'int-rule', level: 1, count: 2 },
        { type: 'practice', generator: 'int-rule', level: 2 },
      ],
    },
    {
      title: 'A 10 hatványai, normálalak',
      steps: [
        {
          type: 'theory',
          title: 'Normálalak',
          body: 'A nagyon nagy és nagyon kicsi számokat $a \\cdot 10^n$ alakban írjuk, ahol $1 \\le a < 10$. A Föld tömege kb. $5,97 \\cdot 10^{24}$ kg, egy baktérium kb. $2 \\cdot 10^{-6}$ m hosszú.',
          remember: '$10^{-3} = 0,001$, $\\ 3\\,500 = 3,5 \\cdot 10^3$',
        },
        { type: 'practice', generator: 'tens', level: 1, count: 2 },
        {
          type: 'example',
          title: 'Kis szám normálalakja',
          problem: 'Írd fel normálalakban! $0,00072$',
          steps: [{ text: 'A vesszőt $4$ hellyel jobbra toljuk: $7,2$.' }, { text: 'Jobbra tolásnál a kitevő negatív: $10^{-4}$.' }],
          answer: '$0,00072 = 7,2 \\cdot 10^{-4}$',
        },
        { type: 'practice', generator: 'tens', level: 2, count: 2 },
        { type: 'practice', generator: 'tens', level: 3 },
      ],
    },
  ],
  generators: [evaluate, intRule, negMistake, tens],
  miniTest: {
    items: [
      { generator: 'evaluate', level: 1 },
      { generator: 'neg-mistake', level: 1 },
      { generator: 'evaluate', level: 2 },
      { generator: 'evaluate', level: 3 },
      { generator: 'int-rule', level: 1 },
      { generator: 'int-rule', level: 2 },
      { generator: 'tens', level: 2 },
      { generator: 'tens', level: 3 },
    ],
  },
});
