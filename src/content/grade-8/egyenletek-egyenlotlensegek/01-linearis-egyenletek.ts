/**
 * 8. osztály › Egyismeretlenes lineáris egyenletek és egyenlőtlenségek › 1. Egyismeretlenes lineáris egyenletek
 *
 * Equation, solution, checking a solution; identity (azonosság); the equivalent transformations
 * written as "/ −3" steps; brackets and numeric denominators; the cases of ax = b (one solution,
 * none, every number); equations where the squares cancel; |x − a| = b; a product or quotient
 * equal to zero.
 */
import { choice, defineSubtopic, gcd, lcm, num, tex, textChoice, type GeneratorDef, type Question, type Rng } from '../../../kit';
import { add, mul, parenTex, poly, polyTex, sub, type Poly } from '../../shared/poly';

// ---------------------------------------------------------------------------------------------
// 1. Helpers
// ---------------------------------------------------------------------------------------------

/** "/ +6", "/ −6", "/ :4", "/ \cdot 3" — the transformation written next to the equation. */
const step = (op: string) => `\\quad / ${op}`;
const plusMinus = (k: number) => (k < 0 ? `+${num(-k)}` : `-${num(k)}`); // the opposite of the term k
const divBy = (k: number) => `:${k < 0 ? `(${num(k)})` : num(k)}`;

/** p/q in lowest terms as LaTeX. */
function fracTex(p: number, q: number): string {
  if (q < 0) [p, q] = [-p, -q];
  const g = gcd(Math.abs(p), q) || 1;
  const [a, b] = [p / g, q / g];
  return b === 1 ? num(a) : `${a < 0 ? '-' : ''}\\frac{${num(Math.abs(a))}}{${num(b)}}`;
}

/** ax + b as a polynomial in x */
const lin = (a: number, b: number): Poly => add(poly([a, 'x'], [b]));

/**
 * The standard solution of ax + b = cx + d (a ≠ c): collect x on the left, numbers on the right,
 * divide. Returns the LaTeX lines and the solution p/q.
 */
function solveLinear(a: number, b: number, c: number, d: number): { lines: string[]; p: number; q: number } {
  const lines: string[] = [];
  let L = lin(a, b);
  let R = lin(c, d);
  if (c !== 0) {
    lines.push(`$${polyTex(L)} = ${polyTex(R)} ${step(c < 0 ? `+${termX(-c)}` : `-${termX(c)}`)}$`);
    L = lin(a - c, b);
    R = lin(0, d);
  }
  if (b !== 0) {
    lines.push(`$${polyTex(L)} = ${polyTex(R)} ${step(plusMinus(b))}$`);
    L = lin(a - c, 0);
    R = lin(0, d - b);
  }
  const k = a - c;
  const rhs = d - b;
  if (k !== 1) lines.push(`$${polyTex(L)} = ${polyTex(R)} ${step(divBy(k))}$`);
  lines.push(`$x = ${fracTex(rhs, k)}$`);
  return { lines, p: rhs, q: k };
}
const termX = (k: number) => (k === 1 ? 'x' : `${num(k)}x`);

/** The answer spec for p/q (whole numbers as numbers, fractions as fractions). */
function solutionAnswer(p: number, q: number) {
  if (q < 0) [p, q] = [-p, -q];
  return p % q === 0 ? ({ type: 'number', value: p / q } as const) : ({ type: 'fraction', num: p, den: q, requireSimplified: true } as const);
}

const nz = (rng: Rng, lo: number, hi: number, also: number[] = []) => rng.intExcept(lo, hi, [0, ...also]);

// ---------------------------------------------------------------------------------------------
// 2. Generators
// ---------------------------------------------------------------------------------------------

/** Is x₀ a solution? (true/false, by substitution) */
const checkSolution: GeneratorDef = {
  id: 'check-solution',
  title: 'Megoldás-e?',
  levels: [1, 2],
  generate(rng, level): Question {
    const x0 = nz(rng, -6, 9);
    const truth = rng.chance(0.5);
    const cand = truth ? x0 : x0 + rng.pick([1, -1, 2]);
    let Ltex: string;
    let R: Poly;
    let lv: number;
    let rv: number;
    if (level === 1) {
      const a = nz(rng, -5, 6, [1]);
      const b = nz(rng, -9, 9);
      Ltex = polyTex(lin(a, b));
      R = lin(0, a * x0 + b);
      lv = a * cand + b;
      rv = a * x0 + b;
    } else {
      // a(x + b) = cx + d with x0 as the solution
      const a = nz(rng, 2, 5);
      const b = nz(rng, -6, 6);
      const c = nz(rng, -4, 4, [a]);
      const d = a * (x0 + b) - c * x0;
      Ltex = `${num(a)}${parenTex(lin(1, b))}`;
      R = lin(c, d);
      lv = a * (cand + b);
      rv = c * cand + d;
    }
    return {
      prompt: tex`Igaz vagy hamis?\n\n**Az $x = ${num(cand)}$ megoldása ennek az egyenletnek: $${Ltex} = ${polyTex(R)}$**`,
      answer: { type: 'truefalse', value: lv === rv },
      hint: 'Írd be a számot az $x$ helyére mindkét oldalon! Ha a két oldal egyenlő, a szám megoldás.',
      solution: [tex`Bal oldal: $${num(lv)}$, jobb oldal: $${num(rv)}$.`, lv === rv ? 'A két oldal egyenlő, tehát megoldás.' : 'A két oldal nem egyenlő, tehát nem megoldás.', `Az állítás **${lv === rv ? 'igaz' : 'hamis'}**.`],
    };
  },
};

/** Which transformation was used? (multiple choice) */
const transformation: GeneratorDef = {
  id: 'transformation',
  title: 'Melyik átalakítás?',
  levels: [1, 2],
  generate(rng, level): Question {
    const x0 = nz(rng, -9, 9);
    const a = level === 1 ? nz(rng, 2, 9) : nz(rng, -9, -2);
    const b = nz(rng, -12, 12);
    const kind = rng.pick(['add', 'div'] as const);
    let before: string;
    let after: string;
    let right: string;
    let wrongs: string[];
    if (kind === 'add') {
      before = `${polyTex(lin(a, b))} = ${num(a * x0 + b)}`;
      after = `${termX(a)} = ${num(a * x0)}`;
      right = plusMinus(b);
      wrongs = [plusMinus(-b), divBy(a), `\\cdot ${num(Math.abs(b))}`];
    } else {
      before = `${termX(a)} = ${num(a * x0)}`;
      after = `x = ${num(x0)}`;
      right = divBy(a);
      wrongs = [divBy(-a), plusMinus(a), `\\cdot ${a < 0 ? `(${num(a)})` : num(a)}`];
    }
    return {
      prompt: tex`Melyik átalakítással kaptuk a második egyenletet az elsőből?\n\n$${before}$\n\n$${after}$`,
      answer: choice(rng, `$/ ${right}$`, wrongs.map((w) => `$/ ${w}$`)),
      hint: kind === 'add' ? 'Mi tűnt el a bal oldalról? Annak az ellentettjét adtuk mindkét oldalhoz.' : 'Mivel osztottuk mindkét oldalt, hogy csak $x$ maradjon?',
      solution: [
        kind === 'add'
          ? tex`A bal oldalról eltűnt egy tag: $${num(b)}$. Ehhez mindkét oldalhoz az ellentettjét adtuk: $${num(-b)}$.`
          : tex`Mindkét oldalt elosztottuk az $x$ együtthatójával: $${num(a)}$.`,
        tex`Az átalakítás: **$/ ${right}$**.`,
      ],
    };
  },
};

/** Solve: one or two steps (L1), brackets and fractions (L2), squares that cancel (L3). */
const solve: GeneratorDef = {
  id: 'solve',
  title: 'Egyenlet megoldása',
  levels: [1, 2, 3],
  generate(rng, level): Question {
    if (level === 1) {
      const x0 = nz(rng, -9, 9);
      const a = nz(rng, -6, 9, [1]);
      const b = nz(rng, -15, 15);
      const twoSided = rng.chance(0.5);
      const c = twoSided ? nz(rng, -5, 5, [a]) : 0;
      const d = a * x0 + b - c * x0;
      const s = solveLinear(a, b, c, d);
      return {
        prompt: tex`Oldd meg az egyenletet!\n\n$${polyTex(lin(a, b))} = ${polyTex(lin(c, d))}$`,
        answer: solutionAnswer(s.p, s.q),
        inputLabel: '$x =$',
        hint: 'Az $x$-es tagok kerüljenek az egyik, a számok a másik oldalra; végül oszd el az $x$ együtthatójával!',
        solution: [...s.lines, tex`A megoldás **$x = ${fracTex(s.p, s.q)}$**.`],
      };
    }
    if (level === 2) {
      if (rng.chance(0.5)) {
        // brackets: a(x + b) − c(x − d) = e, the solution may be a fraction
        const a = nz(rng, 2, 6);
        const b = nz(rng, -6, 6);
        const c = nz(rng, 2, 5, [a]);
        const d = nz(rng, -6, 6);
        const e = nz(rng, -20, 20);
        const L = sub(mul(poly([a]), lin(1, b)), mul(poly([c]), lin(1, -d)));
        const A = L.find((t) => t.v.x)?.c ?? 0;
        const B = L.find((t) => !t.v.x)?.c ?? 0;
        const shown = `${num(a)}${parenTex(lin(1, b))} - ${num(c)}${parenTex(lin(1, -d))} = ${num(e)}`;
        const s = solveLinear(A, B, 0, e);
        return {
          prompt: tex`Oldd meg az egyenletet!\n\n$${shown}$`,
          answer: solutionAnswer(s.p, s.q),
          inputLabel: '$x =$',
          hint: 'Bontsd fel a zárójeleket (a mínusz előtti zárójelben minden előjel megfordul), vond össze, aztán rendezd!',
          solution: [tex`Zárójelbontás: $${polyTex([...mul(poly([a]), lin(1, b)), ...mul(poly([-c]), lin(1, -d))])} = ${num(e)}$`, ...s.lines, tex`A megoldás **$x = ${fracTex(s.p, s.q)}$**.`],
        };
      }
      // fractions: (x + p)/m + (x + q)/n = r, whole solution
      for (;;) {
        const m = rng.pick([2, 3, 4, 5, 6]);
        const n = rng.pick([2, 3, 4, 6].filter((v) => v !== m));
        const x0 = nz(rng, -9, 12);
        const p = nz(rng, -7, 7);
        const q = nz(rng, -7, 7);
        const L = lcm(m, n);
        const num1 = (x0 + p) * (L / m) + (x0 + q) * (L / n);
        if (num1 % L !== 0) continue;
        const r = num1 / L;
        const A = L / m + L / n;
        const B = p * (L / m) + q * (L / n);
        const s = solveLinear(A, B, 0, r * L);
        return {
          prompt: tex`Oldd meg az egyenletet!\n\n$\frac{${polyTex(lin(1, p))}}{${m}} + \frac{${polyTex(lin(1, q))}}{${n}} = ${num(r)}$`,
          answer: solutionAnswer(s.p, s.q),
          inputLabel: '$x =$',
          hint: tex`Szorozd meg mindkét oldalt a nevezők legkisebb közös többszörösével: $${L}$.`,
          solution: [
            tex`$/ \cdot ${L}$: $${L / m === 1 ? '' : L / m}${parenTex(lin(1, p))} + ${L / n === 1 ? '' : L / n}${parenTex(lin(1, q))} = ${num(r * L)}$`,
            tex`Zárójelbontás: $${polyTex([...mul(poly([L / m]), lin(1, p)), ...mul(poly([L / n]), lin(1, q))])} = ${num(r * L)}$`,
            ...s.lines,
            tex`A megoldás **$x = ${fracTex(s.p, s.q)}$**.`,
          ],
        };
      }
    }
    // level 3: the squares cancel
    const x0 = nz(rng, -7, 9);
    if (rng.chance(0.5)) {
      // (x + p)² − (x + q)(x + r) = s
      for (;;) {
        const p = nz(rng, -6, 6);
        const q = nz(rng, -6, 6);
        const r = nz(rng, -6, 6);
        const k = 2 * p - q - r;
        if (k === 0) continue;
        const sVal = k * x0 + p * p - q * r;
        const left = sub(mul(lin(1, p), lin(1, p)), mul(lin(1, q), lin(1, r)));
        const s = solveLinear(k, p * p - q * r, 0, sVal);
        return {
          prompt: tex`Oldd meg az egyenletet!\n\n$${parenTex(lin(1, p))}^2 - ${parenTex(lin(1, q))}${parenTex(lin(1, r))} = ${num(sVal)}$`,
          answer: solutionAnswer(s.p, s.q),
          inputLabel: '$x =$',
          hint: 'Végezd el a négyzetre emelést és a szorzást! Az $x^2$-es tagok kiesnek.',
          solution: [tex`$${polyTex(mul(lin(1, p), lin(1, p)))} - ${parenTex(mul(lin(1, q), lin(1, r)))} = ${num(sVal)}$`, tex`Az $x^2$ kiesik: $${polyTex(left)} = ${num(sVal)}$`, ...s.lines.slice(-2), tex`A megoldás **$x = ${fracTex(s.p, s.q)}$**.`],
        };
      }
    }
    // (x + p)(x − p) − x(x − q) = s
    const p = rng.int(1, 6);
    const q = nz(rng, -6, 6);
    const sVal = q * x0 - p * p;
    const s = solveLinear(q, -p * p, 0, sVal);
    return {
      prompt: tex`Oldd meg az egyenletet!\n\n$(x + ${p})(x - ${p}) - x${parenTex(lin(1, -q))} = ${num(sVal)}$`,
      answer: solutionAnswer(s.p, s.q),
      inputLabel: '$x =$',
      hint: 'Az első szorzat négyzetek különbsége. Bontsd fel a zárójeleket — az $x^2$ kiesik!',
      solution: [tex`$x^2 - ${p * p} - ${parenTex(mul(poly([1, 'x']), lin(1, -q)))} = ${num(sVal)}$`, tex`$${polyTex(lin(q, -p * p))} = ${num(sVal)}$`, ...s.lines.slice(-2), tex`A megoldás **$x = ${fracTex(s.p, s.q)}$**.`],
    };
  },
};

/** How many solutions? (one / none / every number; L3 also |x − a| = b) */
const countSolutions: GeneratorDef = {
  id: 'count-solutions',
  title: 'Hány megoldás van?',
  levels: [2, 3],
  generate(rng, level): Question {
    const options = ['pontosan egy', 'nincs megoldás', 'minden szám megoldás', 'pontosan kettő'];
    if (level === 3 && rng.chance(0.5)) {
      const a = nz(rng, -6, 6);
      const b = rng.pick([-3, -1, 0, 2, 4, 5]);
      const right = b < 0 ? 'nincs megoldás' : b === 0 ? 'pontosan egy' : 'pontosan kettő';
      return {
        prompt: tex`Hány megoldása van az egyenletnek?\n\n$|x ${a < 0 ? '+' : '-'} ${Math.abs(a)}| = ${num(b)}$`,
        answer: textChoice(right, options.filter((o) => o !== right)),
        hint: 'Az abszolút érték sosem negatív. Ha pozitív számmal egyenlő, két szám is lehet a zárójelben.',
        solution: [b < 0 ? tex`Az abszolút érték nem lehet negatív, ezért **nincs megoldás**.` : b === 0 ? tex`Csak $x ${a < 0 ? '+' : '-'} ${Math.abs(a)} = 0$ lehet: $x = ${num(a)}$, **pontosan egy** megoldás.` : tex`$x ${a < 0 ? '+' : '-'} ${Math.abs(a)} = ${b}$ vagy $x ${a < 0 ? '+' : '-'} ${Math.abs(a)} = -${b}$: $x = ${num(a + b)}$ vagy $x = ${num(a - b)}$ — **pontosan kettő**.`],
      };
    }
    // a(x + b) + c·x = (a + c)x + d, with d = ab (identity), d ≠ ab (none), or a different x-coefficient (one)
    const a = nz(rng, 2, 6);
    const b = nz(rng, -6, 6);
    const c = nz(rng, -4, 4, [-a]);
    const kind = rng.pick(['all', 'none', 'one'] as const);
    const d = kind === 'all' ? a * b : a * b + nz(rng, -5, 5);
    const k = kind === 'one' ? a + c + nz(rng, -3, 3) : a + c;
    const left = `${num(a)}${parenTex(lin(1, b))} ${c < 0 ? '-' : '+'} ${termX(Math.abs(c))}`;
    const right = polyTex(lin(k, d));
    const after = `${polyTex(lin(a + c, a * b))} = ${right}`;
    const verdict = kind === 'all' ? 'minden szám megoldás' : kind === 'none' ? 'nincs megoldás' : 'pontosan egy';
    return {
      prompt: tex`Hány megoldása van az egyenletnek?\n\n$${left} = ${right}$`,
      answer: textChoice(verdict, options.filter((o) => o !== verdict)),
      hint: 'Bontsd fel a zárójelet, vond össze, és vidd az $x$-es tagokat egy oldalra! Mi marad?',
      solution: [
        tex`$${after}$`,
        kind === 'one'
          ? tex`Az $x$ együtthatója a két oldalon különböző, így $x$-re egyetlen szám jön ki: **pontosan egy** megoldás.`
          : kind === 'all'
            ? 'A két oldal teljesen egyforma ($0 \\cdot x = 0$): ez azonosság, **minden szám megoldás**.'
            : tex`Az $x$-es tagok kiesnek, és $${num(a * b)} = ${num(d)}$ hamis ($0 \cdot x = ${num(d - a * b)}$): **nincs megoldás**.`,
      ],
    };
  },
};

/** |x − a| = b and a product equal to zero: two solutions (numeric fields, smaller first). */
const twoSolutions: GeneratorDef = {
  id: 'two-solutions',
  title: 'Visszavezethető egyenletek',
  levels: [3],
  generate(rng): Question {
    const kind = rng.pick(['abs', 'product'] as const);
    let shown: string;
    let roots: [number, number];
    let lines: string[];
    if (kind === 'abs') {
      const a = nz(rng, -8, 8);
      const b = rng.int(1, 9);
      shown = `|x ${a < 0 ? '+' : '-'} ${Math.abs(a)}| = ${b}`;
      roots = [a - b, a + b];
      lines = [tex`$x ${a < 0 ? '+' : '-'} ${Math.abs(a)} = ${b}$ vagy $x ${a < 0 ? '+' : '-'} ${Math.abs(a)} = -${b}$`, tex`$x = ${num(a + b)}$ vagy $x = ${num(a - b)}$`];
    } else {
      const p = nz(rng, -9, 9);
      let q = nz(rng, -9, 9);
      if (q === p) q = p + 1;
      const k = rng.pick([1, 2, 3]);
      // (x − p)(k·x − k·q) = 0
      shown = `${parenTex(lin(1, -p))}${parenTex(lin(k, -k * q))} = 0`;
      roots = [Math.min(p, q), Math.max(p, q)];
      lines = ['Egy szorzat akkor $0$, ha valamelyik tényezője $0$.', tex`$${polyTex(lin(1, -p))} = 0$ vagy $${polyTex(lin(k, -k * q))} = 0$`, tex`$x = ${num(p)}$ vagy $x = ${num(q)}$`];
    }
    return {
      prompt: tex`Oldd meg az egyenletet! A két megoldást növekvő sorrendben add meg!\n\n$${shown}$`,
      answer: {
        type: 'numbers',
        fields: [
          { label: '$x_1 =$', value: roots[0] },
          { label: '$x_2 =$', value: roots[1] },
        ],
      },
      hint: kind === 'abs' ? 'Az abszolút értéken belül a szám lehet pozitív vagy negatív is.' : 'Melyik tényező lehet nulla?',
      solution: [...lines, tex`A megoldások: **$${num(roots[0])}$ és $${num(roots[1])}$**.`],
    };
  },
};

/** Identity or not? (true/false) */
const identity: GeneratorDef = {
  id: 'identity',
  title: 'Azonosság-e?',
  levels: [1],
  generate(rng): Question {
    const a = rng.int(2, 7);
    const b = rng.int(1, 9);
    const forms: { s: string; ok: boolean; why: string }[] = [
      { s: `${a}(x + ${b}) = ${a}x + ${a * b}`, ok: true, why: tex`A zárójel felbontásával a bal oldal pontosan a jobb oldal: minden $x$-re igaz.` },
      { s: `${a}(x + ${b}) = ${a}x + ${b}`, ok: false, why: tex`A zárójelben a $${b}$-et is szorozni kell: $${a}x + ${a * b}$. Például $x = 0$-ra a két oldal $${a * b}$ és $${b}$.` },
      { s: `(x + ${b})^2 = x^2 + ${b * b}`, ok: false, why: tex`Hiányzik a $${2 * b}x$ tag. Például $x = 1$-re: $${(1 + b) ** 2} \ne ${1 + b * b}$.` },
      { s: `(x - ${b})(x + ${b}) = x^2 - ${b * b}`, ok: true, why: 'Ez a négyzetek különbsége, minden $x$-re igaz.' },
      { s: `${a}x - (${a}x - ${b}) = ${b}`, ok: true, why: tex`$${a}x - ${a}x + ${b} = ${b}$: minden $x$-re igaz.` },
      { s: `${a}x + ${b} = ${a + b}x`, ok: false, why: tex`Csak $x = 1$-re igaz, más számra nem (pl. $x = 0$: $${b} \ne 0$).` },
    ];
    const f = rng.pick(forms);
    return {
      prompt: tex`Igaz vagy hamis?\n\n**Ez az egyenlőség azonosság (minden $x$-re igaz): $${f.s}$**`,
      answer: { type: 'truefalse', value: f.ok },
      hint: 'Alakítsd át az egyik oldalt! Ha hamis, elég egyetlen szám, amelyre nem teljesül.',
      solution: [f.why, `Az állítás **${f.ok ? 'igaz' : 'hamis'}**.`],
    };
  },
};

// ---------------------------------------------------------------------------------------------
// 3. The lesson
// ---------------------------------------------------------------------------------------------

export default defineSubtopic({
  id: 'g8-egyenletek-egyenlotlensegek-01',
  goals: [
    'ellenőrizni, hogy egy szám megoldása-e az egyenletnek,',
    'lineáris egyenletet megoldani ekvivalens átalakításokkal (zárójellel, törttel is),',
    'eldönteni, hány megoldása van egy egyenletnek,',
    'abszolút értékes és szorzatos egyenleteket megoldani.',
  ],
  parts: [
    {
      title: 'Egyenlet és megoldás',
      steps: [
        {
          type: 'theory',
          title: 'Egyenlet, megoldás',
          body: 'Az egyenlet megoldása az a szám, amelyet $x$ helyére írva a két oldal egyenlő lesz. Az **azonosság** minden számra igaz egyenlőség, például $2(x + 1) = 2x + 2$.',
          remember: 'Ellenőrzés: behelyettesítés mindkét oldalba',
        },
        {
          type: 'check',
          question: {
            prompt: 'Melyik szám megoldása a $3x - 4 = 11$ egyenletnek?',
            answer: textChoice('$5$', ['$\\frac{7}{3}$', '$15$', '$-5$']),
            hint: 'Próbáld ki a számokat!',
            solution: ['$3 \\cdot 5 - 4 = 11$ ✓', 'A többi számra a bal oldal nem $11$.'],
          },
        },
        { type: 'practice', generator: 'check-solution', level: 1, count: 2 },
        { type: 'practice', generator: 'identity', level: 1 },
      ],
    },
    {
      title: 'Ekvivalens átalakítások',
      steps: [
        {
          type: 'theory',
          title: 'Átalakítások',
          body: 'Mindkét oldalhoz hozzáadhatjuk ugyanazt a számot (vagy $x$-es tagot), és mindkét oldalt szorozhatjuk vagy oszthatjuk ugyanazzal a **nem nulla** számmal. Ettől a megoldás nem változik.',
          remember: '$4x - 6 = 10 \\quad / +6$\n$4x = 16 \\quad / :4$\n$x = 4$',
        },
        { type: 'practice', generator: 'transformation', level: 1 },
        { type: 'practice', generator: 'solve', level: 1, count: 2 },
        { type: 'practice', generator: 'transformation', level: 2 },
      ],
    },
    {
      title: 'Zárójelek és törtek',
      steps: [
        {
          type: 'example',
          title: 'Törtes egyenlet',
          problem: 'Oldd meg! $\\frac{x + 1}{2} + \\frac{x - 3}{3} = 4$',
          steps: [{ text: '$/ \\cdot 6$: $3(x + 1) + 2(x - 3) = 24$' }, { text: '$5x - 3 = 24 \\quad / +3$' }, { text: '$5x = 27 \\quad / :5$' }],
          answer: 'A megoldás $x = \\frac{27}{5}$.',
        },
        { type: 'practice', generator: 'check-solution', level: 2 },
        { type: 'practice', generator: 'solve', level: 2, count: 3 },
      ],
    },
    {
      title: 'Hány megoldás van?',
      steps: [
        {
          type: 'theory',
          title: 'Az $ax = b$ esetei',
          body: 'Ha $a \\ne 0$, pontosan egy megoldás van: $x = \\frac{b}{a}$. Ha $0 \\cdot x = 0$, minden szám megoldás; ha $0 \\cdot x = b$ és $b \\ne 0$, nincs megoldás.',
          remember: 'egy · nincs · minden szám',
        },
        { type: 'practice', generator: 'count-solutions', level: 2, count: 2 },
        {
          type: 'example',
          title: 'A négyzetek kiesnek',
          problem: 'Oldd meg! $(x + 3)^2 - x(x + 2) = 13$',
          steps: [{ text: '$x^2 + 6x + 9 - x^2 - 2x = 13$' }, { text: '$4x + 9 = 13 \\quad / -9$' }, { text: '$4x = 4 \\quad / :4$' }],
          answer: 'A megoldás $x = 1$.',
        },
        { type: 'practice', generator: 'solve', level: 3, count: 2 },
      ],
    },
    {
      title: 'Abszolút érték, szorzat',
      steps: [
        {
          type: 'theory',
          title: 'Két megoldás is lehet',
          body: '$|x - 2| = 5$ azt jelenti, hogy $x$ távolsága a $2$-től $5$: $x = 7$ vagy $x = -3$. A szorzat pedig akkor $0$, ha valamelyik tényezője $0$.',
          remember: '$|x - a| = b > 0 \\Rightarrow x = a \\pm b$',
        },
        { type: 'practice', generator: 'two-solutions', level: 3, count: 2 },
        { type: 'practice', generator: 'count-solutions', level: 3 },
      ],
    },
  ],
  generators: [checkSolution, transformation, solve, countSolutions, twoSolutions, identity],
  miniTest: {
    items: [
      { generator: 'check-solution', level: 1 },
      { generator: 'transformation', level: 1 },
      { generator: 'solve', level: 1 },
      { generator: 'solve', level: 2 },
      { generator: 'count-solutions', level: 2 },
      { generator: 'solve', level: 3 },
      { generator: 'two-solutions', level: 3 },
      { generator: 'identity', level: 1 },
    ],
  },
});
