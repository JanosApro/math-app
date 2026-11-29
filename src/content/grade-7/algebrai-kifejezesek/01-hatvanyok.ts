/**
 * 7. osztály › Algebrai egész kifejezések › 1. Hatványok – a hatványkitevő természetes szám
 *
 * aⁿ with natural n (alap, kitevő), a¹ = a; the base may be negative, a fraction or a square
 * root (the teacher's wish: (−2)⁵, (−2/3)⁴, (√3)⁵); the sign rule and the (−2)⁴ vs −2⁴ trap;
 * the rules aᵐ·aⁿ, aᵐ : aⁿ (m > n), (aᵐ)ⁿ, (ab)ⁿ, (a : b)ⁿ. Zero and negative exponents come in
 * the next lesson.
 */
import { choice, defineSubtopic, gcd, num, tex, texFrac, textChoice, type AnswerSpec, type GeneratorDef, type Question, type Rng } from '../../../kit';

// ---------------------------------------------------------------------------------------------
// 1. Helpers: a base that is an integer, a fraction or ±√r
// ---------------------------------------------------------------------------------------------

type Base = { kind: 'int'; v: number } | { kind: 'frac'; n: number; d: number } | { kind: 'root'; r: number; sign: 1 | -1 };

function baseTex(b: Base): string {
  if (b.kind === 'int') return b.v < 0 ? `(${num(b.v)})` : num(b.v);
  if (b.kind === 'frac') return `\\left(${b.n < 0 ? '-' : ''}\\frac{${Math.abs(b.n)}}{${b.d}}\\right)`;
  return `\\left(${b.sign < 0 ? '-' : ''}\\sqrt{${b.r}}\\right)`;
}

const powTex = (b: Base, e: number) => `${baseTex(b)}^{${e}}`;

/** The exact value of bᵉ (e ≥ 1) as an answer spec, its LaTeX, and the worked line. */
function powerValue(b: Base, e: number): { answer: AnswerSpec; tex: string; steps: string } {
  if (b.kind === 'int') {
    const v = b.v ** e;
    return { answer: { type: 'number', value: v }, tex: num(v), steps: Array(e).fill(b.v < 0 ? `(${num(b.v)})` : num(b.v)).join(' \\cdot ') };
  }
  if (b.kind === 'frac') {
    const n = b.n ** e;
    const d = b.d ** e;
    const t = `${n < 0 ? '-' : ''}\\frac{${num(Math.abs(n))}}{${num(d)}}`;
    return { answer: { type: 'fraction', num: n, den: d }, tex: t, steps: `${b.n < 0 && e % 2 === 1 ? '-' : ''}\\frac{${Math.abs(b.n)}^{${e}}}{${b.d}^{${e}}}` };
  }
  // (±√r)ᵉ = ±r^⌊e/2⌋ · (√r if e is odd)
  const sign = b.sign < 0 && e % 2 === 1 ? -1 : 1;
  const k = Math.floor(e / 2);
  const coef = sign * b.r ** k;
  const odd = e % 2 === 1;
  const t = odd ? `${coef === 1 ? '' : coef === -1 ? '-' : num(coef)}\\sqrt{${b.r}}` : num(coef);
  const pairs = `${sign < 0 ? '-' : ''}(\\sqrt{${b.r}})^{${2 * k}}${odd ? ` \\cdot \\sqrt{${b.r}}` : ''}`;
  return {
    answer: odd ? { type: 'root', coef, radicand: b.r } : { type: 'number', value: coef },
    tex: t,
    steps: k === 0 ? t : `${pairs} = ${sign < 0 ? '-' : ''}${b.r}^{${k}}${odd ? ` \\cdot \\sqrt{${b.r}}` : ''}`,
  };
}

/** "pozitív" / "negatív" — the sign rule for a negative base. */
const signWord = (negBase: boolean, e: number) => (negBase && e % 2 === 1 ? 'negatív' : 'pozitív');

function randomFrac(rng: Rng, maxDen: number): { n: number; d: number } {
  for (;;) {
    const d = rng.int(2, maxDen);
    const n = rng.int(1, d + 2);
    if (n !== d && gcd(n, d) === 1) return { n, d };
  }
}

// ---------------------------------------------------------------------------------------------
// 2. Generators
// ---------------------------------------------------------------------------------------------

/** The value of a power: whole numbers (L1), negative and fraction bases (L2), roots (L3). */
const evaluate: GeneratorDef = {
  id: 'evaluate',
  title: 'A hatvány értéke',
  levels: [1, 2, 3],
  generate(rng, level): Question {
    let b: Base;
    let e: number;
    if (level === 1) {
      const v = rng.int(2, 10);
      e = v <= 3 ? rng.int(2, 5) : v <= 5 ? rng.int(2, 4) : rng.int(2, 3);
      if (rng.chance(0.15)) e = 1;
      b = { kind: 'int', v };
    } else if (level === 2) {
      if (rng.chance(0.5)) {
        const v = -rng.int(2, 5);
        e = rng.int(2, v === -2 ? 6 : 4);
        b = { kind: 'int', v };
      } else {
        const f = randomFrac(rng, 5);
        e = rng.int(2, f.d <= 3 ? 4 : 3);
        b = { kind: 'frac', n: rng.chance(0.4) ? -f.n : f.n, d: f.d };
      }
    } else {
      b = { kind: 'root', r: rng.pick([2, 3, 5, 6, 7]), sign: rng.chance(0.35) ? -1 : 1 };
      e = rng.int(2, b.r <= 3 ? 7 : 5);
    }
    const v = powerValue(b, e);
    const neg = b.kind === 'int' ? b.v < 0 : b.kind === 'frac' ? b.n < 0 : b.sign < 0;
    return {
      prompt: tex`Számítsd ki! $${powTex(b, e)}$${b.kind === 'frac' ? ' (Törtként add meg!)' : b.kind === 'root' && e % 2 === 1 ? ' (Gyökös alakban add meg!)' : ''}`,
      answer: v.answer,
      inputLabel: '$=$',
      hint:
        b.kind === 'root'
          ? tex`Két $\sqrt{${b.r}}$ szorzata $${b.r}$. Párosítsd a tényezőket!`
          : b.kind === 'frac'
            ? 'Törtet úgy emelünk hatványra, hogy a számlálót és a nevezőt is hatványozzuk.'
            : neg
              ? 'Negatív alapnál: páros kitevő → pozitív, páratlan kitevő → negatív eredmény.'
              : tex`$${powTex(b, e)}$: az alapot ${e === 1 ? 'egyszer vesszük' : `$${e}$-szer szorozzuk önmagával`}.`,
      solution: [
        e === 1 ? 'Az első hatvány maga az alap: $a^1 = a$.' : tex`$${powTex(b, e)} = ${v.steps}$`,
        ...(neg ? [`Negatív alap, ${e % 2 === 0 ? 'páros' : 'páratlan'} kitevő: az eredmény ${signWord(true, e)}.`] : []),
        tex`Az eredmény **$${v.tex}$**.`,
      ],
    };
  },
};

/** (−a)ⁿ vs −aⁿ: the sign, and the trap. */
const signTrap: GeneratorDef = {
  id: 'sign',
  title: 'Negatív alap, előjel',
  levels: [1, 2],
  generate(rng, level): Question {
    const a = rng.int(2, level === 1 ? 5 : 4);
    const e = rng.int(2, a === 2 ? 6 : 4);
    if (level === 1) {
      // which sign does (−a)ⁿ have?
      const v = (-a) ** e;
      return {
        prompt: tex`Milyen előjelű a $(-${a})^{${e}}$ értéke?`,
        answer: textChoice(v > 0 ? 'pozitív' : 'negatív', [v > 0 ? 'negatív' : 'pozitív', 'nulla']),
        hint: 'Számold meg a negatív tényezőket! Páros sok negatív tényező szorzata pozitív.',
        solution: [tex`$(-${a})^{${e}}$ ${e} darab negatív tényező szorzata.`, `${e % 2 === 0 ? 'Páros' : 'Páratlan'} sok negatív tényező szorzata ${v > 0 ? 'pozitív' : 'negatív'}: $${num(v)}$.`, `Az előjel **${v > 0 ? 'pozitív' : 'negatív'}**.`],
      };
    }
    // level 2: −aⁿ or (−a)ⁿ with the other one as the trap
    const withParen = rng.chance(0.5);
    const value = withParen ? (-a) ** e : -(a ** e);
    const other = withParen ? -(a ** e) : (-a) ** e;
    const expr = withParen ? `(-${a})^{${e}}` : `-${a}^{${e}}`;
    return {
      prompt: tex`Mennyi $${expr}$ értéke?`,
      answer: choice(rng, value, [other, a * e, -a * e, a ** (e + 1), -(a ** (e + 1))], { format: (x: number) => `$${num(x)}$` }),
      hint: withParen ? 'A zárójel miatt a negatív szám a hatványalap.' : tex`Zárójel nélkül csak a $${a}$ az alap, a mínuszjel az egész hatvány előtt áll.`,
      solution: withParen
        ? [tex`Az alap $-${a}$: $(-${a})^{${e}} = ${Array(e).fill(`(-${a})`).join(' \\cdot ')}$.`, tex`Az eredmény **$${num(value)}$**.`]
        : [tex`Az alap csak a $${a}$: $-${a}^{${e}} = -(${a}^{${e}}) = -${num(a ** e)}$.`, tex`Az eredmény **$${num(value)}$**.`],
    };
  },
};

/** The rules with same bases: the resulting exponent (integer input). */
const exponentRule: GeneratorDef = {
  id: 'exponent-rule',
  title: 'Azonos alapú hatványok',
  levels: [1, 2],
  generate(rng, level): Question {
    const base: Base =
      level === 1 ? { kind: 'int', v: rng.int(2, 9) } : rng.pick([{ kind: 'int', v: -rng.int(2, 5) } as Base, { kind: 'frac', ...randomFrac(rng, 5) } as Base, { kind: 'root', r: rng.pick([2, 3, 5]), sign: 1 } as Base]);
    const b = baseTex(base);
    const kind = level === 1 ? rng.pick(['mul', 'div'] as const) : rng.pick(['pow', 'mix', 'pow-mul'] as const);
    let expr: string;
    let e: number;
    let steps: string[];
    if (kind === 'mul') {
      const m = rng.int(2, 9);
      const n = rng.int(2, 9);
      e = m + n;
      expr = `${b}^{${m}} \\cdot ${b}^{${n}}`;
      steps = ['Azonos alapú hatványok szorzásakor a kitevőket **összeadjuk**.', `$${m} + ${n} = ${e}$`];
    } else if (kind === 'div') {
      const n = rng.int(2, 7);
      const m = n + rng.int(1, 8);
      e = m - n;
      expr = `${b}^{${m}} : ${b}^{${n}}`;
      steps = ['Azonos alapú hatványok osztásakor a kitevőket **kivonjuk**.', `$${m} - ${n} = ${e}$`];
    } else if (kind === 'pow') {
      const m = rng.int(2, 6);
      const n = rng.int(2, 5);
      e = m * n;
      expr = `\\left(${b}^{${m}}\\right)^{${n}}`;
      steps = ['Hatvány hatványozásakor a kitevőket **összeszorozzuk**.', `$${m} \\cdot ${n} = ${e}$`];
    } else if (kind === 'mix') {
      const m = rng.int(3, 8);
      const n = rng.int(2, 6);
      const k = rng.int(2, m + n - 1);
      e = m + n - k;
      expr = `${b}^{${m}} \\cdot ${b}^{${n}} : ${b}^{${k}}`;
      steps = ['Szorzásnál összeadjuk, osztásnál kivonjuk a kitevőket.', `$${m} + ${n} - ${k} = ${e}$`];
    } else {
      const m = rng.int(2, 4);
      const n = rng.int(2, 4);
      const k = rng.int(1, 6);
      e = m * n + k;
      expr = `\\left(${b}^{${m}}\\right)^{${n}} \\cdot ${b}^{${k}}`;
      steps = ['Előbb a hatvány hatványa: a kitevőket összeszorozzuk, utána a szorzásnál összeadjuk.', `$${m} \\cdot ${n} + ${k} = ${e}$`];
    }
    return {
      prompt: tex`Írd fel egyetlen hatványként! Mennyi lesz a kitevő?\n\n$${expr} = ${b}^{\square}$`,
      answer: { type: 'number', value: e },
      inputLabel: 'kitevő:',
      hint: 'Szorzás: összeadás, osztás: kivonás, hatvány hatványa: szorzás — a kitevőkkel.',
      solution: [...steps, tex`$${expr} = ${b}^{${e}}$, a kitevő **${e}**.`],
    };
  },
};

/** Multiple choice with the typical mistakes (aᵐ·aⁿ = aᵐⁿ, multiplying the bases …). */
const mistake: GeneratorDef = {
  id: 'mistake',
  title: 'Melyik a helyes? (tipikus hibák)',
  levels: [1, 2],
  generate(rng, level): Question {
    const a = rng.int(2, level === 1 ? 5 : 9);
    const m = rng.int(2, 6);
    const n = rng.int(2, 6);
    const kind = level === 1 ? rng.pick(['mul', 'div'] as const) : rng.pick(['pow', 'prod', 'quot'] as const);
    const p = (base: number | string, e: number | string) => `$${base}^{${e}}$`;
    let expr: string;
    let correct: string;
    let wrongs: string[];
    let why: string;
    if (kind === 'mul') {
      expr = `${a}^{${m}} \\cdot ${a}^{${n}}`;
      correct = p(a, m + n);
      wrongs = [p(a, m * n), p(a * a, m + n), p(a * a, m * n)];
      why = tex`A kitevőket összeadjuk, az alap marad: $${a}^{${m} + ${n}} = ${a}^{${m + n}}$.`;
    } else if (kind === 'div') {
      const mm = n + m; // the first exponent is always larger

      expr = `${a}^{${mm}} : ${a}^{${n}}`;
      correct = p(a, mm - n);
      wrongs = [p(a, mm + n), p(1, mm - n), mm % n === 0 && mm / n !== mm - n ? p(a, mm / n) : p(a, mm * n)];
      why = tex`A kitevőket kivonjuk, az alap marad: $${a}^{${mm} - ${n}} = ${a}^{${mm - n}}$.`;
    } else if (kind === 'pow') {
      expr = `\\left(${a}^{${m}}\\right)^{${n}}`;
      correct = p(a, m * n);
      wrongs = [p(a, m + n), p(a * n, m), p(a, m ** n === m * n ? m + n + 1 : m ** n)];
      why = tex`A kitevőket összeszorozzuk: $${a}^{${m} \cdot ${n}} = ${a}^{${m * n}}$.`;
    } else if (kind === 'prod') {
      const x = rng.pick(['x', 'y', 'a', 'b']);
      expr = `(${a}${x})^{${n}}`;
      correct = `$${a}^{${n}}${x}^{${n}}$`;
      wrongs = [`$${a}${x}^{${n}}$`, `$${a * n}${x}^{${n}}$`, `$${a}^{${n}}${x}$`];
      why = tex`Szorzatot tényezőnként hatványozunk: $(${a}${x})^{${n}} = ${a}^{${n}} \cdot ${x}^{${n}}$.`;
    } else {
      const d = rng.intExcept(2, 9, [a]);
      expr = `\\left(\\frac{${a}}{${d}}\\right)^{${n}}`;
      correct = `$\\frac{${a}^{${n}}}{${d}^{${n}}}$`;
      wrongs = [`$\\frac{${a}^{${n}}}{${d}}$`, `$\\frac{${a}}{${d}^{${n}}}$`, `$\\frac{${a * n}}{${d * n}}$`];
      why = tex`Törtet úgy hatványozunk, hogy a számlálót és a nevezőt is hatványozzuk.`;
    }
    return {
      prompt: tex`Melyik egyenlő ezzel: $${expr}$?`,
      answer: choice(rng, correct, wrongs, { fallback: (r, i) => p(a + 1 + i, r.int(2, 12)) }),
      hint: kind === 'prod' || kind === 'quot' ? 'Minden tényezőt (a számlálót és a nevezőt is) hatványozni kell.' : 'Az alap nem változik. Mi történik a kitevőkkel?',
      solution: [why, tex`A helyes válasz: ${correct}.`],
    };
  },
};

/** (ab)ⁿ, (a : b)ⁿ and the rules with letters: give the simplified power (expression input). */
const letters: GeneratorDef = {
  id: 'letters',
  title: 'Hatványok betűkkel',
  levels: [2, 3],
  generate(rng, level): Question {
    const [x, y] = rng.sample(['a', 'b', 'x', 'y'], 2).sort();
    if (level === 2) {
      // xᵐ · xⁿ : xᵏ or (xᵐ)ⁿ · xᵏ
      // exponents stay ≤ 12 (the answer checker's limit)
      if (rng.chance(0.5)) {
        const m = rng.int(2, 7);
        const n = rng.int(2, 5);
        const k = rng.int(1, m + n - 1);
        const e = m + n - k;
        return {
          prompt: tex`Írd fel egyetlen hatványként! $${x}^{${m}} \cdot ${x}^{${n}} : ${x}^{${k}}$`,
          answer: { type: 'expression', value: e === 1 ? x : `${x}^${e}` },
          inputLabel: '$=$',
          hint: 'Szorzásnál összeadjuk, osztásnál kivonjuk a kitevőket.',
          solution: [tex`$${m} + ${n} - ${k} = ${e}$`, tex`Az eredmény **$${x}^{${e}}$**.`],
        };
      }
      const m = rng.int(2, 3);
      const n = rng.int(2, 3);
      const k = rng.int(1, 12 - m * n);
      const e = m * n + k;
      return {
        prompt: tex`Írd fel egyetlen hatványként! $\left(${x}^{${m}}\right)^{${n}} \cdot ${x}^{${k}}$`,
        answer: { type: 'expression', value: `${x}^${e}` },
        inputLabel: '$=$',
        hint: 'Hatvány hatványánál szorozzuk, szorzásnál összeadjuk a kitevőket.',
        solution: [tex`$\left(${x}^{${m}}\right)^{${n}} = ${x}^{${m * n}}$`, tex`$${x}^{${m * n}} \cdot ${x}^{${k}} = ${x}^{${e}}$`, tex`Az eredmény **$${x}^{${e}}$**.`],
      };
    }
    // level 3: (c·xᵖ·yᵍ)ⁿ with a numeric coefficient, possibly negative
    const c = rng.pick([2, 3, -2, -3, 5]);
    const p = rng.int(1, 4);
    const q = rng.int(1, 3);
    const n = rng.int(2, Math.abs(c) === 5 ? 2 : 3);
    const coef = c ** n;
    const xs = (e: number) => (e === 1 ? x : `${x}^{${e}}`);
    const ys = (e: number) => (e === 1 ? y : `${y}^{${e}}`);
    const inner = `${num(c)}${xs(p)}${ys(q)}`;
    const value = `${coef}${x}^${p * n}${y}^${q * n}`;
    return {
      prompt: tex`Végezd el a hatványozást! $\left(${inner}\right)^{${n}}$`,
      answer: { type: 'expression', value },
      inputLabel: '$=$',
      hint: 'Szorzatot tényezőnként hatványozunk: a számot is, és mindkét betű hatványát is.',
      solution: [
        tex`$\left(${inner}\right)^{${n}} = ${c < 0 ? `(${num(c)})` : num(c)}^{${n}} \cdot \left(${xs(p)}\right)^{${n}} \cdot \left(${ys(q)}\right)^{${n}}$`,
        tex`$= ${num(coef)} \cdot ${x}^{${p * n}} \cdot ${y}^{${q * n}}$`,
        tex`Az eredmény **$${num(coef)}${x}^{${p * n}}${y}^{${q * n}}$**.`,
      ],
    };
  },
};

// ---------------------------------------------------------------------------------------------
// 3. The lesson
// ---------------------------------------------------------------------------------------------

export default defineSubtopic({
  id: 'g7-algebrai-kifejezesek-01',
  goals: [
    'kiszámítani a természetes kitevőjű hatványok értékét — negatív, tört és gyökös alappal is,',
    'megkülönböztetni a $(-2)^4$ és a $-2^4$ értékét,',
    'alkalmazni a hatványozás azonosságait.',
  ],
  parts: [
    {
      title: 'A hatvány fogalma',
      steps: [
        {
          type: 'theory',
          title: 'Hatvány',
          body: 'Az egyenlő tényezős szorzatot rövidebben írjuk: $2 \\cdot 2 \\cdot 2 \\cdot 2 = 2^4$. A $2$ a **hatványalap**, a $4$ a **kitevő**, a $16$ a hatvány értéke.',
          remember: '$a^n = a \\cdot a \\cdot \\ldots \\cdot a$ ($n$ tényező), $a^1 = a$',
        },
        {
          type: 'check',
          question: {
            prompt: 'Mennyi $3^4$ értéke?',
            answer: textChoice('$81$', ['$12$', '$64$', '$7$']),
            hint: 'Négyszer szorozd a $3$-at önmagával!',
            solution: ['$3^4 = 3 \\cdot 3 \\cdot 3 \\cdot 3 = 81$.', 'A $12 = 3 \\cdot 4$ tipikus hiba: a hatvány nem szorzás a kitevővel.'],
          },
        },
        { type: 'practice', generator: 'evaluate', level: 1, count: 3 },
      ],
    },
    {
      title: 'Negatív és tört alap',
      steps: [
        {
          type: 'theory',
          title: 'Negatív alap',
          body: 'Páros sok negatív tényező szorzata pozitív, páratlan soké negatív. Figyelj a zárójelre: $(-2)^4 = 16$, de $-2^4 = -16$.',
          remember: 'páros kitevő → $+$, páratlan kitevő → $-$',
        },
        { type: 'practice', generator: 'sign', level: 1 },
        {
          type: 'theory',
          title: 'Tört alap',
          body: 'Törtet úgy hatványozunk, hogy a számlálót és a nevezőt is hatványozzuk.',
          remember: '$\\left(\\frac{a}{b}\\right)^n = \\frac{a^n}{b^n}$',
        },
        {
          type: 'example',
          title: 'Negatív tört alap',
          problem: 'Számítsd ki! $\\left(-\\frac{2}{3}\\right)^3$',
          steps: [{ text: 'Páratlan kitevő, negatív alap: az eredmény negatív.' }, { text: '$\\frac{2^3}{3^3} = \\frac{8}{27}$' }],
          answer: '$\\left(-\\frac{2}{3}\\right)^3 = -\\frac{8}{27}$',
        },
        { type: 'practice', generator: 'evaluate', level: 2, count: 2 },
        { type: 'practice', generator: 'sign', level: 2 },
      ],
    },
    {
      title: 'Gyök a hatványalapban',
      steps: [
        {
          type: 'theory',
          title: 'Gyökös alap',
          body: 'Két egyforma gyök szorzata a gyök alatti szám: $\\sqrt{3} \\cdot \\sqrt{3} = 3$. Ezért a tényezőket párokba rendezzük.',
          remember: '$(\\sqrt{a})^2 = a$',
        },
        {
          type: 'example',
          title: 'Páratlan kitevő',
          problem: 'Számítsd ki! $(\\sqrt{2})^5$',
          steps: [{ text: '$(\\sqrt{2})^5 = (\\sqrt{2})^2 \\cdot (\\sqrt{2})^2 \\cdot \\sqrt{2}$' }, { text: '$= 2 \\cdot 2 \\cdot \\sqrt{2}$' }],
          answer: '$(\\sqrt{2})^5 = 4\\sqrt{2}$',
        },
        { type: 'practice', generator: 'evaluate', level: 3, count: 2 },
      ],
    },
    {
      title: 'Azonos alapú hatványok',
      steps: [
        {
          type: 'theory',
          title: 'Szorzás és osztás',
          body: 'Azonos alapú hatványok szorzásakor a kitevőket összeadjuk, osztásakor kivonjuk. Hatvány hatványozásakor a kitevőket összeszorozzuk.',
          remember: '$a^m \\cdot a^n = a^{m+n}$, $a^m : a^n = a^{m-n}$\n$(a^m)^n = a^{m \\cdot n}$',
        },
        {
          type: 'check',
          question: {
            prompt: 'Igaz vagy hamis?\n\n$5^3 \\cdot 5^4 = 5^{12}$',
            answer: { type: 'truefalse', value: false },
            hint: 'Szorzásnál mi történik a kitevőkkel?',
            solution: ['A kitevőket összeadjuk, nem összeszorozzuk: $5^3 \\cdot 5^4 = 5^{3+4} = 5^7$.', 'Az állítás **hamis**.'],
          },
        },
        { type: 'practice', generator: 'exponent-rule', level: 1, count: 2 },
        { type: 'practice', generator: 'mistake', level: 1 },
        { type: 'practice', generator: 'exponent-rule', level: 2 },
      ],
    },
    {
      title: 'Szorzat és tört hatványa',
      steps: [
        {
          type: 'theory',
          title: 'Tényezőnként',
          body: 'Szorzatot és hányadost tényezőnként hatványozunk.',
          remember: '$(a \\cdot b)^n = a^n \\cdot b^n$\n$(a : b)^n = a^n : b^n$',
        },
        {
          type: 'example',
          title: 'Betűs kifejezés hatványa',
          problem: 'Végezd el! $(-2x^3y)^2$',
          steps: [{ text: '$(-2)^2 \\cdot (x^3)^2 \\cdot y^2$' }, { text: '$= 4 \\cdot x^6 \\cdot y^2$' }],
          answer: '$(-2x^3y)^2 = 4x^6y^2$',
        },
        { type: 'practice', generator: 'mistake', level: 2 },
        { type: 'practice', generator: 'letters', level: 2 },
        { type: 'practice', generator: 'letters', level: 3, count: 2 },
      ],
    },
  ],
  generators: [evaluate, signTrap, exponentRule, mistake, letters],
  miniTest: {
    items: [
      { generator: 'evaluate', level: 1 },
      { generator: 'sign', level: 2 },
      { generator: 'evaluate', level: 2 },
      { generator: 'evaluate', level: 3 },
      { generator: 'exponent-rule', level: 1 },
      { generator: 'mistake', level: 2 },
      { generator: 'exponent-rule', level: 2 },
      { generator: 'letters', level: 3 },
    ],
  },
});
