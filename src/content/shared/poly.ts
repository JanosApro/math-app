/**
 * Small polynomial helpers shared by the algebra lessons (grade 7 polynomials, grade 8 equations).
 * This folder is not a topic: the content loader and `npm run check` only read `grade-N/<topic>/`.
 *
 * A polynomial is a list of terms { c, v } with an integer (or decimal) coefficient and the
 * exponents of its letters, e.g. 3x²y → { c: 3, v: { x: 2, y: 1 } }.
 *
 *   const p = mul(poly([2, 'x'], [3]), poly([1, 'x'], [-4]));   // (2x + 3)(x − 4)
 *   polyTex(p)  → "2x^{2} - 5x - 12"      (for prompts and solutions, inside $…$)
 *   polyStr(p)  → "2x^2-5x-12"            (for `expression` answers)
 */
import { num } from '../../kit';

export type Vars = Record<string, number>;
export interface Term {
  c: number;
  v: Vars;
}
export type Poly = Term[];

const cleanVars = (v: Vars): Vars => Object.fromEntries(Object.entries(v).filter(([, e]) => e !== 0));
const varKey = (v: Vars) =>
  Object.keys(v)
    .filter((k) => v[k])
    .sort()
    .map((k) => `${k}${v[k]}`)
    .join('');

/** Degree of a term (sum of the exponents). */
export const termDegree = (t: Term) => Object.values(t.v).reduce((a, b) => a + b, 0);
/** Degree of a polynomial (0 for a constant, −∞ is never needed here). */
export const degree = (p: Poly) => p.reduce((m, t) => Math.max(m, termDegree(t)), 0);

/** Parses a monomial spec: 'x' → x, 'x2y' → x²y, '' → constant. */
function parseVars(spec: string): Vars {
  const v: Vars = {};
  for (const m of spec.matchAll(/([a-zA-Z])(\d*)/g)) v[m[1]] = (v[m[1]] ?? 0) + (m[2] ? Number(m[2]) : 1);
  return v;
}

/** One term: term(3, 'x2y') = 3x²y, term(-1, 'a') = −a, term(5) = 5. */
export const term = (c: number, vars = ''): Term => ({ c, v: parseVars(vars) });

/** A polynomial from [coef, vars] pairs: poly([2, 'x'], [3]) = 2x + 3 (not normalized). */
export const poly = (...terms: [number, string?][]): Poly => terms.map(([c, v]) => term(c, v ?? ''));

/** Sort order: higher degree first, then by the letters (x² before xy before y²). */
function compareTerms(a: Term, b: Term): number {
  const d = termDegree(b) - termDegree(a);
  if (d !== 0) return d;
  const letters = [...new Set([...Object.keys(a.v), ...Object.keys(b.v)])].sort();
  for (const l of letters) {
    const diff = (b.v[l] ?? 0) - (a.v[l] ?? 0);
    if (diff !== 0) return diff;
  }
  return 0;
}

/** Combines like terms, drops zero terms and orders by degree (rendezett alak). */
export function normalize(p: Poly): Poly {
  const map = new Map<string, Term>();
  for (const t of p) {
    const k = varKey(t.v);
    const prev = map.get(k);
    const c = Math.round(((prev?.c ?? 0) + t.c) * 1e9) / 1e9;
    map.set(k, { c, v: cleanVars(t.v) });
  }
  return [...map.values()].filter((t) => t.c !== 0).sort(compareTerms);
}

export const neg = (p: Poly): Poly => p.map((t) => ({ c: -t.c, v: t.v }));
export const add = (...ps: Poly[]): Poly => normalize(ps.flat());
export const sub = (a: Poly, b: Poly): Poly => add(a, neg(b));
export const scale = (p: Poly, k: number): Poly => normalize(p.map((t) => ({ c: t.c * k, v: t.v })));

function mulTerms(a: Term, b: Term): Term {
  const v: Vars = { ...a.v };
  for (const [k, e] of Object.entries(b.v)) v[k] = (v[k] ?? 0) + e;
  return { c: a.c * b.c, v: cleanVars(v) };
}
export const mul = (...ps: Poly[]): Poly => ps.reduce((acc, p) => normalize(acc.flatMap((s) => p.map((t) => mulTerms(s, t)))), [term(1)]);
export const pow = (p: Poly, n: number): Poly => mul(...Array<Poly>(n).fill(p));

/** Coefficient of the term with exactly these letters ('x2' → coefficient of x²; '' → constant). */
export function coefOf(p: Poly, vars: string): number {
  const k = varKey(parseVars(vars));
  return normalize(p).find((t) => varKey(t.v) === k)?.c ?? 0;
}

/** Value of the polynomial for the given letters. */
export const evaluate = (p: Poly, vals: Record<string, number>): number =>
  p.reduce((s, t) => s + t.c * Object.entries(t.v).reduce((m, [k, e]) => m * (vals[k] ?? 0) ** e, 1), 0);

// ---------------------------------------------------------------------------------------------
// Formatting
// ---------------------------------------------------------------------------------------------

const varsTex = (v: Vars) =>
  Object.keys(v)
    .sort()
    .map((k) => (v[k] === 1 ? k : `${k}^{${v[k]}}`))
    .join('');
const varsStr = (v: Vars) =>
  Object.keys(v)
    .sort()
    .map((k) => (v[k] === 1 ? k : `${k}^${v[k]}`))
    .join('');

/** One term in LaTeX without its sign: 3x^{2}, x, 5. */
export function termBodyTex(t: Term): string {
  const vars = varsTex(t.v);
  const a = Math.abs(t.c);
  if (!vars) return num(a);
  return (a === 1 ? '' : num(a)) + vars;
}

/** One term in LaTeX with its own sign (for a single monomial): -3x^{2}. */
export const termTex = (t: Term) => (t.c < 0 ? '-' : '') + termBodyTex(t);

/** The polynomial in LaTeX, in the given term order: 2x^{2} - 5x - 12. Empty → 0. */
export function polyTex(p: Poly): string {
  if (p.length === 0) return '0';
  return p.map((t, i) => (i === 0 ? termTex(t) : `${t.c < 0 ? ' - ' : ' + '}${termBodyTex(t)}`)).join('');
}

/** (2x - 3) — with parentheses, for products. */
export const parenTex = (p: Poly) => `(${polyTex(p)})`;

/** The polynomial as a student would type it (for `expression` answers): 2x^2-5x-12. */
export function polyStr(p: Poly): string {
  if (p.length === 0) return '0';
  return p
    .map((t, i) => {
      const vars = varsStr(t.v);
      const a = Math.abs(t.c);
      const body = vars ? (a === 1 ? '' : String(a)) + vars : String(a);
      return (t.c < 0 ? '-' : i === 0 ? '' : '+') + body;
    })
    .join('');
}

/** A term as a student would type it: -3x^2y. */
export const termStr = (t: Term) => polyStr([t]);
