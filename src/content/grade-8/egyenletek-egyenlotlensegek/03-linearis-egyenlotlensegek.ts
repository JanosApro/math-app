/**
 * 8. osztály › Egyismeretlenes lineáris egyenletek és egyenlőtlenségek › 3. Egyismeretlenes lineáris egyenlőtlenségek
 *
 * Linear inequalities: equivalent transformations, the direction flips when multiplying or
 * dividing by a negative number; the solution set on a number line and as an interval
 * ((−∞, −2], [−2, +∞) as in the book); special cases (no solution / every number); the smallest
 * integer solution, the number of positive integer solutions; brackets and fractions;
 * L3: |x| < a, |x| ≥ a and the sign of a product (x + 5)(4 − x).
 */
import { choice, defineSubtopic, gcd, lcm, num, tex, textChoice, type Figure, type GeneratorDef, type Question, type Rng } from '../../../kit';
import { add, parenTex, poly, polyTex, type Poly } from '../../shared/poly';

// ---------------------------------------------------------------------------------------------
// 1. Helpers
// ---------------------------------------------------------------------------------------------

type Op = '<' | '>' | '<=' | '>=';
const OP_TEX: Record<Op, string> = { '<': '<', '>': '>', '<=': '\\le', '>=': '\\ge' };
const FLIP: Record<Op, Op> = { '<': '>', '>': '<', '<=': '>=', '>=': '<=' };
const STRICT: Record<Op, Op> = { '<': '<=', '<=': '<', '>': '>=', '>=': '>' }; // the closedness mistake

/** p/q in lowest terms (q may be negative) */
function frac(p: number, q: number): [number, number] {
  if (q < 0) [p, q] = [-p, -q];
  const g = gcd(Math.abs(p), q) || 1;
  return [p / g, q / g];
}
function fracTex(p: number, q: number): string {
  const [a, b] = frac(p, q);
  return b === 1 ? num(a) : `${a < 0 ? '-' : ''}\\frac{${num(Math.abs(a))}}{${num(b)}}`;
}

/** The solution set x op b as an interval: (b, +∞), [b, +∞), (−∞, b), (−∞, b]. */
function interval(bTex: string, op: Op): string {
  if (op === '>') return `(${bTex},\\ +\\infty)`;
  if (op === '>=') return `[${bTex},\\ +\\infty)`;
  if (op === '<') return `(-\\infty,\\ ${bTex})`;
  return `(-\\infty,\\ ${bTex}]`;
}

const lin = (a: number, b: number): Poly => add(poly([a, 'x'], [b]));
const nz = (rng: Rng, lo: number, hi: number, also: number[] = []) => rng.intExcept(lo, hi, [0, ...also]);
const termX = (k: number) => (k === 1 ? 'x' : k === -1 ? '-x' : `${num(k)}x`);

/** A number line with the ray x op b. */
function rayFigure(b: number, op: Op): Figure {
  const right = op === '>' || op === '>=';
  const closed = op === '>=' || op === '<=';
  const lo = Math.floor(b) - 4;
  const hi = Math.ceil(b) + 4;
  return {
    type: 'numberLine',
    min: lo,
    max: hi,
    step: 1,
    intervals: [right ? { from: b, to: Infinity, fromClosed: closed } : { from: -Infinity, to: b, toClosed: closed }],
  };
}

/**
 * Solve ax + b op cx + d step by step. Returns the lines, the final op and the boundary p/q.
 */
function solveIneq(a: number, b: number, c: number, d: number, op: Op): { lines: string[]; op: Op; p: number; q: number } {
  const lines: string[] = [];
  const k = a - c;
  const r = d - b;
  let cur = op;
  if (c !== 0 || b !== 0) lines.push(`$${termX(k)} ${OP_TEX[cur]} ${num(r)}$`);
  if (k !== 1) {
    if (k < 0) {
      lines.push(tex`Osztunk ezzel: $${num(k)}$. Negatív szám, ezért a reláció **megfordul**.`);
      cur = FLIP[cur];
    }
    lines.push(`$x ${OP_TEX[cur]} ${fracTex(r, k)}$`);
  }
  return { lines, op: cur, p: r, q: k };
}

/** Multiple choice of intervals with the typical mistakes. */
function intervalChoice(rng: Rng, p: number, q: number, op: Op) {
  const [a, b] = frac(p, q);
  const bt = fracTex(a, b);
  const neg = fracTex(-a, b);
  const wrongs = [interval(bt, FLIP[op]), interval(bt, STRICT[op]), interval(neg, op), interval(neg, FLIP[op])];
  return choice(rng, `$${interval(bt, op)}$`, wrongs.map((w) => `$${w}$`), { fallback: (_r, i) => `$${interval(fracTex(a + (i + 1) * b, b), op)}$` });
}

// ---------------------------------------------------------------------------------------------
// 2. Generators
// ---------------------------------------------------------------------------------------------

/** Is the number a solution? (true/false) */
const isSolution: GeneratorDef = {
  id: 'is-solution',
  title: 'Megoldás-e?',
  levels: [1],
  generate(rng): Question {
    const a = nz(rng, -5, 6, [1]);
    const b = nz(rng, -9, 9);
    const c = rng.int(-15, 15);
    const op = rng.pick(['<', '>', '<=', '>='] as Op[]);
    // pick a candidate near the boundary, sometimes exactly on it
    const boundary = (c - b) / a;
    const cand = rng.chance(0.3) && Number.isInteger(boundary) ? boundary : Math.round(boundary) + rng.int(-2, 2);
    const lv = a * cand + b;
    const ok = op === '<' ? lv < c : op === '>' ? lv > c : op === '<=' ? lv <= c : lv >= c;
    return {
      prompt: tex`Igaz vagy hamis?\n\n**Az $x = ${num(cand)}$ megoldása ennek az egyenlőtlenségnek: $${polyTex(lin(a, b))} ${OP_TEX[op]} ${num(c)}$**`,
      answer: { type: 'truefalse', value: ok },
      hint: 'Írd be a számot! Igaz-e a kapott számok között a reláció?',
      solution: [tex`Bal oldal: $${num(lv)}$, és $${num(lv)} ${OP_TEX[op]} ${num(c)}$ ${ok ? 'igaz' : 'hamis'}.`, `Az állítás **${ok ? 'igaz' : 'hamis'}**.`],
    };
  },
};

/** Which inequality does the number line show? */
const numberLine: GeneratorDef = {
  id: 'number-line',
  title: 'Számegyenes és intervallum',
  levels: [1, 2],
  generate(rng, level): Question {
    const b = rng.int(-6, 6);
    const op = rng.pick(['<', '>', '<=', '>='] as Op[]);
    if (level === 1) {
      const all: Op[] = ['<', '>', '<=', '>='];
      return {
        prompt: 'Melyik egyenlőtlenség megoldásait mutatja a számegyenes?',
        figure: rayFigure(b, op),
        answer: choice(rng, `$x ${OP_TEX[op]} ${num(b)}$`, all.filter((o) => o !== op).map((o) => `$x ${OP_TEX[o]} ${num(b)}$`)),
        hint: 'Tömör pont: a szám is megoldás ($\\le$, $\\ge$). Üres karika: a szám nem megoldás ($<$, $>$).',
        solution: [tex`A félegyenes ${op === '>' || op === '>=' ? 'jobbra' : 'balra'} mutat, a $${num(b)}$-nál ${op === '<=' || op === '>=' ? 'tömör pont' : 'üres karika'} van.`, tex`Tehát **$x ${OP_TEX[op]} ${num(b)}$**.`],
      };
    }
    return {
      prompt: 'Melyik intervallum a számegyenesen jelölt megoldáshalmaz?',
      figure: rayFigure(b, op),
      answer: intervalChoice(rng, b, 1, op),
      hint: 'Szögletes zárójel: a végpont is benne van. Kerek zárójel: nincs benne. A végtelen mellett mindig kerek zárójel áll.',
      solution: [tex`$x ${OP_TEX[op]} ${num(b)}$, intervallummal: **$${interval(num(b), op)}$**.`],
    };
  },
};

/** Solve and pick the interval: a > 0 (L1), a negative coefficient or brackets (L2), fractions (L3). */
const solve: GeneratorDef = {
  id: 'solve',
  title: 'Egyenlőtlenség megoldása',
  levels: [1, 2, 3],
  generate(rng, level): Question {
    const op = rng.pick(['<', '>', '<=', '>='] as Op[]);
    if (level === 3) {
      // (x + p)/m − (x + r)/n op s
      for (;;) {
        const m = rng.pick([2, 3, 4]);
        const n = rng.pick([2, 3, 4, 6].filter((v) => v !== m));
        const p = nz(rng, -6, 6);
        const r = nz(rng, -6, 6);
        const s = rng.int(-3, 4);
        const L = lcm(m, n);
        const A = L / m - L / n; // x-coefficient after multiplying by L
        if (A === 0) continue;
        const B = (L / m) * p - (L / n) * r;
        const sol = solveIneq(A, B, 0, s * L, op);
        const expanded = [...poly([L / m, 'x'], [(L / m) * p]), ...poly([-(L / n), 'x'], [-(L / n) * r])];
        return {
          prompt: tex`Oldd meg az egyenlőtlenséget!\n\n$\frac{${polyTex(lin(1, p))}}{${m}} - \frac{${polyTex(lin(1, r))}}{${n}} ${OP_TEX[op]} ${num(s)}$`,
          answer: intervalChoice(rng, sol.p, sol.q, sol.op),
          hint: tex`Szorozd meg mindkét oldalt ezzel: $${L}$ (pozitív, a reláció marad). Figyelj a mínusz előtti zárójelre!`,
          solution: [tex`$/ \cdot ${L}$: $${L / m === 1 ? '' : L / m}${parenTex(lin(1, p))} - ${L / n === 1 ? '' : L / n}${parenTex(lin(1, r))} ${OP_TEX[op]} ${num(s * L)}$`, tex`$${polyTex(expanded)} ${OP_TEX[op]} ${num(s * L)}$`, ...sol.lines, tex`Megoldáshalmaz: **$${interval(fracTex(sol.p, sol.q), sol.op)}$**`],
        };
      }
    }
    let a: number;
    let b: number;
    let c: number;
    let d: number;
    let shown: string;
    let first: string[] = [];
    if (level === 1) {
      a = nz(rng, 2, 9);
      b = nz(rng, -12, 12);
      c = 0;
      const x0 = rng.int(-6, 8);
      d = a * x0 + b + (rng.chance(0.3) ? rng.int(1, a - 1) : 0);
      shown = `${polyTex(lin(a, b))} ${OP_TEX[op]} ${num(d)}`;
    } else if (rng.chance(0.5)) {
      // a negative x-coefficient after collecting: ax + b op cx + d with a < c
      a = nz(rng, -6, 4);
      c = nz(rng, -3, 7, [a]);
      if (a > c) [a, c] = [c, a];
      b = nz(rng, -12, 12);
      d = rng.int(-15, 15);
      shown = `${polyTex(lin(a, b))} ${OP_TEX[op]} ${polyTex(lin(c, d))}`;
    } else {
      // brackets: k(x + e) − m(2x − f) op g → (k − 2m)x + (ke + mf) op g
      const k = nz(rng, 2, 5);
      const e = nz(rng, -5, 5);
      const m = nz(rng, 2, 4);
      const f = nz(rng, -5, 5);
      const g = rng.int(-12, 12);
      a = k - 2 * m;
      if (a === 0) return solve.generate(rng, level);
      b = k * e + m * f;
      c = 0;
      d = g;
      shown = `${k}${parenTex(lin(1, e))} - ${m}${parenTex(lin(2, -f))} ${OP_TEX[op]} ${num(g)}`;
      first = [tex`Zárójelbontás: $${polyTex([...poly([k, 'x'], [k * e]), ...poly([-2 * m, 'x'], [m * f])])} ${OP_TEX[op]} ${num(g)}$`];
    }
    const sol = solveIneq(a, b, c, d, op);
    return {
      prompt: tex`Oldd meg az egyenlőtlenséget! Melyik a megoldáshalmaz?\n\n$${shown}$`,
      answer: intervalChoice(rng, sol.p, sol.q, sol.op),
      hint: level === 1 ? 'Úgy rendezd, mint egy egyenletet: a számok a jobb oldalra, aztán oszd el az $x$ együtthatójával.' : 'Ha negatív számmal osztasz vagy szorzol, a reláció megfordul!',
      solution: [...first, ...sol.lines, tex`Megoldáshalmaz: **$${interval(fracTex(sol.p, sol.q), sol.op)}$**`],
    };
  },
};

/** The smallest / largest integer solution, or the number of positive integer solutions. */
const integers: GeneratorDef = {
  id: 'integers',
  title: 'Egész megoldások',
  levels: [2, 3],
  generate(rng, level): Question {
    const a = level === 2 ? nz(rng, 2, 7) : nz(rng, -7, -2);
    const b = nz(rng, -15, 15);
    const c = rng.int(-10, 30);
    const op = rng.pick(['<', '>', '<=', '>='] as Op[]);
    const sol = solveIneq(a, b, 0, c, op);
    const bound = sol.p / sol.q;
    const right = sol.op === '>' || sol.op === '>=';
    const closed = sol.op === '>=' || sol.op === '<=';
    const onEdge = Number.isInteger(bound);
    const kind = right ? 'smallest' : rng.pick(['largest', 'count'] as const);
    let value: number;
    let ask: string;
    let why: string;
    const bt = fracTex(sol.p, sol.q);
    const edge = onEdge ? (closed ? tex`A határ, $${bt}$, maga is megoldás` : tex`A határ, $${bt}$, nem megoldás`) : tex`A határ, $${bt}$, nem egész szám`;
    if (kind === 'smallest') {
      value = onEdge ? (closed ? bound : bound + 1) : Math.ceil(bound);
      ask = 'Melyik a legkisebb egész megoldás?';
      why = tex`${edge}; a legkisebb jó egész: $${num(value)}$.`;
    } else if (kind === 'largest') {
      value = onEdge ? (closed ? bound : bound - 1) : Math.floor(bound);
      ask = 'Melyik a legnagyobb egész megoldás?';
      why = tex`${edge}; a legnagyobb jó egész: $${num(value)}$.`;
    } else {
      const top = onEdge ? (closed ? bound : bound - 1) : Math.floor(bound);
      if (top < 1) return integers.generate(rng, level);
      value = top;
      ask = 'Hány pozitív egész megoldása van?';
      const list = top <= 5 ? Array.from({ length: top }, (_, i) => i + 1).join(', ') : `1, 2, \\ldots, ${num(top)}`;
      why = tex`A pozitív egész megoldások: $${list}$ — összesen $${top}$ darab.`;
    }
    return {
      prompt: tex`Oldd meg! ${ask}\n\n$${polyTex(lin(a, b))} ${OP_TEX[op]} ${num(c)}$`,
      answer: { type: 'number', value },
      inputLabel: kind === 'count' ? 'darab:' : '$x =$',
      hint: a < 0 ? 'Negatív számmal osztasz: a reláció megfordul! Aztán nézd meg a határt a számegyenesen.' : 'Oldd meg, aztán nézd meg: a határ benne van-e, és melyik egész esik a megoldáshalmazba?',
      solution: [...sol.lines, why, kind === 'count' ? `**${value}** darab.` : `A keresett szám: **${num(value)}**.`],
    };
  },
};

/** No solution or every number (multiple choice). */
const special: GeneratorDef = {
  id: 'special',
  title: 'Nincs megoldás, minden szám',
  levels: [2],
  generate(rng): Question {
    const k = nz(rng, 2, 5);
    const e = nz(rng, -6, 6);
    const extra = nz(rng, -8, 8);
    const op = rng.pick(['<', '>', '<=', '>='] as Op[]);
    // k(x + e) op kx + (k·e + extra): x cancels, k·e op k·e + extra  ⇔  0 op extra
    const truth = op === '<' ? 0 < extra : op === '>' ? 0 > extra : op === '<=' ? 0 <= extra : 0 >= extra;
    const options = ['minden szám megoldás', 'nincs megoldás', 'csak a $0$', `csak az $x > ${num(extra)}$ számok`];
    const right = truth ? options[0] : options[1];
    return {
      prompt: tex`Mi az egyenlőtlenség megoldása?\n\n$${k}${parenTex(lin(1, e))} ${OP_TEX[op]} ${polyTex(lin(k, k * e + extra))}$`,
      answer: textChoice(right, options.filter((o) => o !== right)),
      hint: 'Bontsd fel a zárójelet! Mi marad, ha az $x$-es tagok kiesnek?',
      solution: [tex`$${polyTex(lin(k, k * e))} ${OP_TEX[op]} ${polyTex(lin(k, k * e + extra))}$`, tex`Az $x$-es tagok kiesnek: $${num(k * e)} ${OP_TEX[op]} ${num(k * e + extra)}$, ez ${truth ? 'mindig igaz' : 'mindig hamis'}.`, `Tehát **${right}**.`],
    };
  },
};

/** |x| < a, |x| ≥ a and the sign of (x − p)(q − x). */
const absProduct: GeneratorDef = {
  id: 'abs-product',
  title: 'Abszolút érték és szorzat',
  levels: [3],
  generate(rng): Question {
    const kind = rng.pick(['abs-in', 'abs-out', 'product'] as const);
    if (kind !== 'product') {
      const a = rng.int(1, 9);
      const strict = rng.chance(0.5);
      const inside = kind === 'abs-in';
      const op = inside ? (strict ? '<' : '\\le') : strict ? '>' : '\\ge';
      const L = strict ? '(' : '[';
      const R = strict ? ')' : ']';
      const right = inside ? `${L}-${a},\\ ${a}${R}` : `(-\\infty,\\ -${a}${R} \\cup ${L}${a},\\ +\\infty)`;
      const wrongs = inside
        ? [`(-\\infty,\\ -${a}${R} \\cup ${L}${a},\\ +\\infty)`, `${L}0,\\ ${a}${R}`, `(-\\infty,\\ ${a}${R}`]
        : [`${L}-${a},\\ ${a}${R}`, `${L}${a},\\ +\\infty)`, `(-\\infty,\\ -${a}${R}`];
      return {
        prompt: tex`Melyik a megoldáshalmaz?\n\n$|x| ${op} ${a}$`,
        answer: choice(rng, `$${right}$`, wrongs.map((w) => `$${w}$`)),
        hint: '$|x|$ a szám távolsága a $0$-tól a számegyenesen.',
        solution: [inside ? tex`A $0$-tól ${strict ? 'kevesebb, mint' : 'legfeljebb'} $${a}$ távolságra lévő számok: $-${a} ${op} x ${op} ${a}$.` : tex`A $0$-tól ${strict ? 'több, mint' : 'legalább'} $${a}$ távolságra lévő számok: két félegyenes.`, tex`**$${right}$**`],
      };
    }
    // (x − p)(q − x) > 0  ⇔  p < x < q   (p < q)
    const p = rng.int(-8, 3);
    const q = rng.int(p + 2, 9);
    const positive = rng.chance(0.5);
    const op = positive ? '>' : '<';
    const right = positive ? `(${num(p)},\\ ${num(q)})` : `(-\\infty,\\ ${num(p)}) \\cup (${num(q)},\\ +\\infty)`;
    const other = positive ? `(-\\infty,\\ ${num(p)}) \\cup (${num(q)},\\ +\\infty)` : `(${num(p)},\\ ${num(q)})`;
    return {
      prompt: tex`Melyik a megoldáshalmaz?\n\n$${parenTex(lin(1, -p))}${parenTex(lin(-1, q))} ${op} 0$`,
      answer: choice(rng, `$${right}$`, [`$${other}$`, `$[${num(p)},\\ ${num(q)}]$`, `$(${num(-q)},\\ ${num(-p)})$`], { fallback: (_r, i) => `$(${num(p + i + 1)},\\ +\\infty)$` }),
      hint: 'Egy szorzat pozitív, ha a tényezők azonos előjelűek, és negatív, ha különbözők. Hol vált előjelet a két tényező?',
      solution: [
        tex`$x ${p < 0 ? '+' : '-'} ${Math.abs(p)}$ előjelet vált $x = ${num(p)}$-nél, $${num(q)} - x$ pedig $x = ${num(q)}$-nél.`,
        tex`A kettő között mindkét tényező pozitív, így a szorzat pozitív; kívül az egyik negatív.`,
        tex`**$${right}$**`,
      ],
    };
  },
};

// ---------------------------------------------------------------------------------------------
// 3. The lesson
// ---------------------------------------------------------------------------------------------

export default defineSubtopic({
  id: 'g8-egyenletek-egyenlotlensegek-03',
  goals: [
    'egyenlőtlenséget megoldani, és tudni, mikor fordul meg a reláció,',
    'a megoldáshalmazt számegyenesen és intervallummal megadni,',
    'megtalálni a legkisebb, legnagyobb egész és a pozitív egész megoldásokat,',
    'abszolút értékes és szorzatos egyenlőtlenséget megoldani.',
  ],
  parts: [
    {
      title: 'Egyenlőtlenség, számegyenes',
      steps: [
        {
          type: 'theory',
          title: 'Megoldáshalmaz',
          body: 'Az egyenlőtlenségnek általában végtelen sok megoldása van: egy félegyenes a számegyenesen. **Tömör pont**: a szám is megoldás, **üres karika**: nem.',
          figure: rayFigure(-2, '>='),
          remember: '$x \\ge -2$ intervallummal: $[-2,\\ +\\infty)$',
        },
        { type: 'practice', generator: 'is-solution', level: 1, count: 2 },
        { type: 'practice', generator: 'number-line', level: 1 },
        { type: 'practice', generator: 'number-line', level: 2 },
      ],
    },
    {
      title: 'A reláció megfordul',
      steps: [
        {
          type: 'theory',
          title: 'Átalakítások',
          body: 'Ugyanúgy rendezünk, mint az egyenletnél. De ha **negatív számmal** szorzunk vagy osztunk, a reláció megfordul: $-2x < 6 \\Rightarrow x > -3$.',
          remember: 'negatív szorzó / osztó → $<$ és $>$ helyet cserél',
        },
        {
          type: 'check',
          question: {
            prompt: 'Mi lesz a $-3x \\ge 12$ egyenlőtlenségből, ha elosztjuk $-3$-mal?',
            answer: textChoice('$x \\le -4$', ['$x \\ge -4$', '$x \\le 4$', '$x \\ge 4$']),
            hint: 'Negatív számmal osztunk.',
            solution: ['$12 : (-3) = -4$, és a reláció megfordul: $x \\le -4$.'],
          },
        },
        { type: 'practice', generator: 'solve', level: 1, count: 2 },
        { type: 'practice', generator: 'solve', level: 2, count: 2 },
      ],
    },
    {
      title: 'Egész megoldások, különleges esetek',
      steps: [
        {
          type: 'example',
          title: 'Pozitív egész megoldások',
          problem: 'Hány pozitív egész megoldása van: $3x - 7 < 11$?',
          steps: [{ text: '$3x < 18$, így $x < 6$.' }, { text: 'A pozitív egészek: $1, 2, 3, 4, 5$.' }],
          answer: '$5$ darab pozitív egész megoldás van.',
        },
        { type: 'practice', generator: 'integers', level: 2, count: 2 },
        { type: 'practice', generator: 'special', level: 2 },
        { type: 'practice', generator: 'integers', level: 3 },
      ],
    },
    {
      title: 'Törtek, abszolút érték, szorzat',
      steps: [
        { type: 'practice', generator: 'solve', level: 3, count: 2 },
        {
          type: 'theory',
          title: 'Abszolút érték és szorzat',
          body: '$|x| < 3$: a $0$-tól $3$-nál közelebbi számok, $(-3,\\ 3)$. Egy szorzat pozitív, ha a tényezők azonos előjelűek.',
          remember: '$|x| < a \\Leftrightarrow -a < x < a$',
        },
        { type: 'practice', generator: 'abs-product', level: 3, count: 3 },
      ],
    },
  ],
  generators: [isSolution, numberLine, solve, integers, special, absProduct],
  miniTest: {
    items: [
      { generator: 'is-solution', level: 1 },
      { generator: 'number-line', level: 2 },
      { generator: 'solve', level: 1 },
      { generator: 'solve', level: 2 },
      { generator: 'integers', level: 2 },
      { generator: 'special', level: 2 },
      { generator: 'solve', level: 3 },
      { generator: 'abs-product', level: 3 },
    ],
  },
});
