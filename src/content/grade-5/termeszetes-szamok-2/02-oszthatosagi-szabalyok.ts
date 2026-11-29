/**
 * 5. osztály › Természetes számok és az oszthatóság – második rész › 2. Oszthatóság meghatározott számokkal
 *
 * Divisibility rules for 2, 5 (last digit), 4 (last two digits), 8 (last three digits),
 * 3 and 9 (digit sum) and 6 (by 2 and by 3); links between the rules (9 ⇒ 3, 8 ⇒ 4 ⇒ 2, 6 ⇔ 2 and 3,
 * never the other way round); missing-digit tasks; the remainder read off the last digits or the
 * digit sum. Only these seven divisors (the teacher's choice): no 10, 25, 100.
 */
import { Article, article, choice, defineSubtopic, joinHu, num, tex, textChoice, type GeneratorDef, type Question, type Rng } from '../../../kit';

// ---------------------------------------------------------------------------------------------
// 1. Helpers
// ---------------------------------------------------------------------------------------------

type Divisor = 2 | 3 | 4 | 5 | 6 | 8 | 9;

/** "osztható 4-gyel": the divisor with its -val/-vel ending. */
const BY: Record<Divisor, string> = { 2: '2-vel', 3: '3-mal', 4: '4-gyel', 5: '5-tel', 6: '6-tal', 8: '8-cal', 9: '9-cel' };

const digitsOf = (n: number) => String(n).split('').map(Number);
const digitSum = (n: number) => digitsOf(n).reduce((a, b) => a + b, 0);
/** "4 + 7 + 3 + 8 + 5" */
const sumText = (n: number) => digitsOf(n).join(' + ');

/** A random number with `len` digits (no leading zero) that satisfies `ok`. */
function numberWhere(rng: Rng, len: number, ok: (n: number) => boolean): number {
  for (let i = 0; i < 5000; i++) {
    const n = rng.int(10 ** (len - 1), 10 ** len - 1);
    if (ok(n)) return n;
  }
  throw new Error(`numberWhere: no ${len}-digit number found`);
}

/** The last k digits as written ("072"), and as a number when it differs ("072, azaz 72"). */
function tail(n: number, k: number): string {
  const v = n % 10 ** k;
  const written = String(n).slice(-k);
  return written === String(v) ? `$${num(v)}$` : `$${written}$, azaz $${num(v)}$`;
}

/** The part of the number the rule looks at, as a short sentence piece (LaTeX). */
function rulePiece(n: number, d: Divisor): string {
  if (d === 2 || d === 5) return tex`Az utolsó jegye $${n % 10}$.`;
  if (d === 4) return `Az utolsó két jegyéből álló szám: ${tail(n, 2)}.`;
  if (d === 8) return n >= 1000 ? `Az utolsó három jegyéből álló szám: ${tail(n, 3)}.` : tex`A szám háromjegyű, magát vizsgáljuk: $${num(n)}$.`;
  return tex`A számjegyek összege: $${sumText(n)} = ${digitSum(n)}$.`;
}

/** Why `n` is or is not divisible by `d`, in 1–3 short lines. */
function explain(n: number, d: Divisor): string[] {
  const yes = n % d === 0;
  const verdict = tex`Tehát ${article(n)} $${num(n)}$ ${yes ? '' : 'nem '}osztható ${BY[d]}.`;
  if (d === 6) {
    const e2 = n % 2 === 0;
    const e3 = n % 3 === 0;
    return [
      tex`${e2 ? 'Páros' : 'Páratlan'}: az utolsó jegye $${n % 10}$, ezért ${e2 ? '' : 'nem '}osztható 2-vel.`,
      tex`A számjegyek összege $${digitSum(n)}$, ezért ${e3 ? '' : 'nem '}osztható 3-mal.`,
      tex`6-tal az osztható, ami 2-vel és 3-mal is. ${Article(n)} $${num(n)}$ ${yes ? '' : 'nem '}osztható 6-tal.`,
    ];
  }
  const part = d === 2 || d === 5 ? n % 10 : d === 4 ? n % 100 : d === 8 ? n % 1000 : digitSum(n);
  const check = part % d === 0 ? tex`$${num(part)} = ${d} \cdot ${num(part / d)}$, ez osztható ${BY[d]}.` : tex`$${num(part)} : ${d} = ${Math.floor(part / d)}$, maradék $${part % d}$.`;
  if (d === 2) return [rulePiece(n, d), yes ? 'Páros számjegy, tehát a szám páros.' : 'Páratlan számjegy, tehát a szám páratlan.', verdict];
  if (d === 5) return [rulePiece(n, d), yes ? 'Ez $0$ vagy $5$.' : 'Ez nem $0$ és nem $5$.', verdict];
  return [rulePiece(n, d), check, verdict];
}

/** The rule as one short sentence (for hints). */
const RULE: Record<Divisor, string> = {
  2: 'Egy szám akkor osztható 2-vel, ha az utolsó jegye $0, 2, 4, 6$ vagy $8$.',
  5: 'Egy szám akkor osztható 5-tel, ha az utolsó jegye $0$ vagy $5$.',
  4: 'Egy szám akkor osztható 4-gyel, ha az utolsó két jegyéből álló szám osztható 4-gyel.',
  8: 'Egy szám akkor osztható 8-cal, ha az utolsó három jegyéből álló szám osztható 8-cal.',
  3: 'Egy szám akkor osztható 3-mal, ha a számjegyeinek összege osztható 3-mal.',
  9: 'Egy szám akkor osztható 9-cel, ha a számjegyeinek összege osztható 9-cel.',
  6: 'Egy szám akkor osztható 6-tal, ha 2-vel és 3-mal is osztható.',
};

/**
 * A number that is NOT divisible by d but looks like it could be (the typical mistake):
 * 3/9 → the last digit is 3, 6 or 9; 9 → the digit sum is divisible by 3; 4 → ends in 4 or 8;
 * 8 → the last two digits are divisible by 4; 6 → even, or the digit sum is divisible by 3;
 * 2 → the first digit is even; 5 → a 5 or 0 inside the number.
 */
function trap(rng: Rng, len: number, d: Divisor, kind: number): number {
  const no = (n: number) => n % d !== 0;
  const traps: Record<Divisor, ((n: number) => boolean)[]> = {
    2: [(n) => digitsOf(n)[0] % 2 === 0, (n) => digitSum(n) % 2 === 0],
    5: [(n) => digitsOf(n).slice(0, -1).some((x) => x === 5 || x === 0), (n) => digitsOf(n)[0] === 5],
    3: [(n) => [3, 6, 9].includes(n % 10), (n) => n % 2 === 0],
    9: [(n) => n % 3 === 0, (n) => n % 10 === 9],
    4: [(n) => n % 10 === 4 || n % 10 === 8, (n) => n % 2 === 0],
    8: [(n) => n % 4 === 0, (n) => n % 10 === 8],
    6: [(n) => n % 2 === 0, (n) => n % 3 === 0],
  };
  const t = traps[d][kind % traps[d].length];
  return numberWhere(rng, len, (n) => no(n) && t(n));
}

/** The number with one digit replaced by a box, grouped in threes from 5 digits on (LaTeX). */
function boxed(digits: number[], at: number): string {
  const cells = digits.map((x, i) => (i === at ? '\\square' : String(x)));
  if (cells.length < 5) return cells.join('');
  let out = '';
  cells.forEach((c, i) => {
    const fromRight = cells.length - i;
    out += c + (fromRight > 1 && (fromRight - 1) % 3 === 0 ? '\\,' : '');
  });
  return out;
}

// ---------------------------------------------------------------------------------------------
// 2. Generators
// ---------------------------------------------------------------------------------------------

/** True/false: "A 3 456 osztható 4-gyel." */
const ruleTf: GeneratorDef = {
  id: 'rule-tf',
  title: 'Osztható-e? (igaz-hamis)',
  levels: [1, 2, 3],
  generate(rng, level): Question {
    // level 1: 2 and 5; level 2: 4, 8, 3, 9; level 3: 6, and tricky cases of 4, 8, 9 with long numbers
    const d: Divisor = level === 1 ? rng.pick([2, 5] as const) : level === 2 ? rng.pick([4, 8, 3, 9] as const) : rng.pick([6, 6, 4, 8, 9] as const);
    const len = level === 1 ? rng.int(3, 4) : level === 2 ? rng.int(4, 5) : rng.int(5, 6);
    const truth = rng.chance(0.5);
    const n = truth ? numberWhere(rng, len, (x) => x % d === 0) : level === 3 ? trap(rng, len, d, 0) : trap(rng, len, d, rng.int(0, 1));
    return {
      prompt: tex`Igaz vagy hamis?\n\n**${Article(n)} $${num(n)}$ osztható ${BY[d]}.**`,
      answer: { type: 'truefalse', value: truth },
      hint: RULE[d],
      solution: [...explain(n, d), `Az állítás **${truth ? 'igaz' : 'hamis'}**.`],
    };
  },
};

/** Multiple choice: which number is divisible by d? The others are typical traps. */
const whichDivisible: GeneratorDef = {
  id: 'which-divisible',
  title: 'Melyik szám osztható…?',
  levels: [1, 2, 3],
  generate(rng, level): Question {
    const d: Divisor = level === 1 ? rng.pick([2, 5] as const) : level === 2 ? rng.pick([3, 4, 9] as const) : rng.pick([6, 8] as const);
    const len = level === 1 ? rng.int(3, 4) : level === 2 ? 4 : rng.int(4, 5);
    const correct = numberWhere(rng, len, (x) => x % d === 0);
    const wrongs: number[] = [];
    for (let k = 0; wrongs.length < 3; k++) {
      const w = trap(rng, len, d, k);
      if (!wrongs.includes(w) && w !== correct) wrongs.push(w);
    }
    return {
      prompt: tex`Melyik szám osztható ${BY[d]}?`,
      answer: choice(rng, correct, wrongs, { format: (x: number) => `$${num(x)}$` }),
      hint: RULE[d],
      solution: [
        ...explain(correct, d),
        ...wrongs.slice(0, 1).map((w) => {
          const why = d === 2 || d === 5 ? tex`az utolsó jegye $${w % 10}$.` : explain(w, d)[d === 6 ? (w % 2 === 0 ? 1 : 0) : 1];
          return tex`Például ${article(w)} $${num(w)}$ nem jó: ${why}`;
        }),
      ],
    };
  },
};

/** The missing digit: smallest / largest / how many digits make the number divisible by d. */
const missingDigit: GeneratorDef = {
  id: 'missing-digit',
  title: 'Hiányzó számjegy',
  levels: [1, 2, 3],
  generate(rng, level): Question {
    const d: Divisor = level === 1 ? rng.pick([2, 5, 3] as const) : level === 2 ? rng.pick([9, 4, 3] as const) : rng.pick([6, 8, 9] as const);
    const mode = level === 1 ? rng.pick(['smallest', 'largest'] as const) : rng.pick(['smallest', 'largest', 'count'] as const);
    for (let attempt = 0; attempt < 500; attempt++) {
      const len = level === 1 ? 4 : level === 2 ? rng.int(4, 5) : rng.int(5, 6);
      const digits = digitsOf(rng.int(10 ** (len - 1), 10 ** len - 1));
      // where the box can be: the last digit for 2 and 5, the last two for 4, the last three for 8
      const at = d === 2 || d === 5 ? len - 1 : d === 4 ? len - rng.int(1, 2) : d === 8 ? len - rng.int(1, 3) : rng.int(0, len - 1);
      const from = at === 0 ? 1 : 0;
      const good: number[] = [];
      for (let x = from; x <= 9; x++) {
        const ds = digits.slice();
        ds[at] = x;
        if (Number(ds.join('')) % d === 0) good.push(x);
      }
      if (good.length === 0 || (mode !== 'count' && good.length === 10 - from)) continue;
      if (mode === 'count' && good.length === 1 && level === 3 && rng.chance(0.5)) continue;
      const value = mode === 'smallest' ? good[0] : mode === 'largest' ? good[good.length - 1] : good.length;
      if (mode === 'smallest' && good[0] === 0 && rng.chance(0.7)) continue;
      const ask =
        mode === 'smallest'
          ? 'Melyik a legkisebb számjegy, amelyet a $\\square$ helyére írhatunk'
          : mode === 'largest'
            ? 'Melyik a legnagyobb számjegy, amelyet a $\\square$ helyére írhatunk'
            : 'Hány számjegy írható a $\\square$ helyére';
      const shown = boxed(digits, at);
      // the explanation: the rule applied to the known digits
      const known = digits.filter((_, i) => i !== at).reduce((a, b) => a + b, 0);
      const why =
        d === 3 || d === 9
          ? tex`A többi jegy összege $${known}$. A $${known} + \square$ összeg legyen osztható ${BY[d]}.`
          : d === 6
            ? tex`A szám legyen páros, és a jegyek összege ($${known} + \square$) legyen osztható 3-mal.`
            : d === 2 || d === 5
              ? 'Csak az utolsó jegy számít.'
              : tex`Csak az utolsó ${d === 4 ? 'két' : 'három'} jegy számít.`;
      return {
        prompt: tex`$${shown}$\n\n${ask}, hogy a szám osztható legyen ${BY[d]}?`,
        answer: { type: 'number', value },
        inputLabel: mode === 'count' ? 'számjegy:' : '$\\square =$',
        hint: RULE[d],
        solution: [
          why,
          good.length === 1 ? tex`Csak egy jegy jó: $${good[0]}$.` : `A jó jegyek: ${joinHu(good.map((g) => `$${g}$`))}.`,
          mode === 'count' ? `Tehát **${good.length}** számjegy írható a helyére.` : `A keresett számjegy: **${value}**.`,
        ],
      };
    }
    throw new Error('missing-digit: no task found');
  },
};

/** The remainder, read off the last digit(s) or the digit sum. */
const remainder: GeneratorDef = {
  id: 'remainder',
  title: 'Maradék a szabály alapján',
  levels: [2, 3],
  generate(rng, level): Question {
    // level 2: 2, 5, 4 (last digits); level 3: 3 and 9 (digit sum)
    const d: Divisor = level === 2 ? rng.pick([2, 5, 4] as const) : rng.pick([3, 9] as const);
    const len = level === 2 ? rng.int(4, 5) : rng.int(5, 6);
    const n = numberWhere(rng, len, (x) => x % d !== 0);
    const r = n % d;
    const part = d === 4 ? n % 100 : d === 3 || d === 9 ? digitSum(n) : n % 10;
    return {
      prompt: tex`Mennyi maradékot ad ${article(n)} $${num(n)}$ ${BY[d]} osztva?`,
      answer: { type: 'number', value: r },
      inputLabel: 'maradék:',
      hint:
        d === 3 || d === 9
          ? 'A szám ugyanannyi maradékot ad, mint a számjegyeinek összege.'
          : d === 4
            ? 'A szám ugyanannyi maradékot ad, mint az utolsó két jegyéből álló szám.'
            : 'A szám ugyanannyi maradékot ad, mint az utolsó jegye.',
      solution: [
        d === 3 || d === 9 ? tex`A számjegyek összege: $${sumText(n)} = ${part}$.` : d === 4 ? `Az utolsó két jegyből álló szám: ${tail(n, 2)}.` : tex`Az utolsó jegy: $${part}$.`,
        tex`$${part} : ${d} = ${Math.floor(part / d)}$, maradék $${part % d}$.`,
        `A maradék **${r}**.`,
      ],
    };
  },
};

/** True/false about the links between the rules. */
const LINKS: { text: string; value: boolean; why: string }[] = [
  { text: 'Ha egy szám osztható 9-cel, akkor 3-mal is osztható.', value: true, why: 'A $9$ többszörösei a $3$-nak is többszörösei: $9 = 3 \\cdot 3$.' },
  { text: 'Ha egy szám osztható 3-mal, akkor 9-cel is osztható.', value: false, why: 'Ellenpélda: a $12$ osztható 3-mal, de 9-cel nem.' },
  { text: 'Ha egy szám osztható 8-cal, akkor 4-gyel is osztható.', value: true, why: '$8 = 4 \\cdot 2$, ezért a $8$ többszörösei a $4$-nek is többszörösei.' },
  { text: 'Ha egy szám osztható 4-gyel, akkor 8-cal is osztható.', value: false, why: 'Ellenpélda: a $12$ osztható 4-gyel, de 8-cal nem.' },
  { text: 'Ha egy szám osztható 4-gyel, akkor páros.', value: true, why: '$4 = 2 \\cdot 2$, ezért a $4$ többszörösei párosak.' },
  { text: 'Ha egy szám páros, akkor 4-gyel is osztható.', value: false, why: 'Ellenpélda: a $6$ páros, de 4-gyel nem osztható.' },
  { text: 'Ha egy szám 2-vel és 3-mal is osztható, akkor 6-tal is osztható.', value: true, why: 'Ez éppen a 6-tal való oszthatóság szabálya.' },
  { text: 'Ha egy szám osztható 6-tal, akkor 3-mal is osztható.', value: true, why: '$6 = 2 \\cdot 3$, ezért a $6$ többszörösei a $3$-nak is többszörösei.' },
  { text: 'Ha egy szám osztható 3-mal, akkor 6-tal is osztható.', value: false, why: 'Ellenpélda: a $9$ osztható 3-mal, de páratlan, így 6-tal nem.' },
  { text: 'Ha egy szám utolsó jegye 4, akkor osztható 4-gyel.', value: false, why: 'Ellenpélda: a $14$ utolsó jegye 4, de $14 : 4 = 3$, maradék $2$.' },
  { text: 'Ha egy szám osztható 5-tel, akkor az utolsó jegye 5.', value: false, why: 'Az utolsó jegy $0$ is lehet, például a $20$ osztható 5-tel.' },
  { text: 'Ha egy szám utolsó jegye 9, akkor osztható 9-cel.', value: false, why: 'Ellenpélda: a $19$ utolsó jegye 9, de 9-cel nem osztható.' },
  { text: 'Ha egy szám 2-vel és 4-gyel is osztható, akkor 8-cal is osztható.', value: false, why: 'Ellenpélda: a $12$ osztható 2-vel és 4-gyel, de 8-cal nem.' },
  { text: 'Ha egy páros szám osztható 9-cel, akkor 6-tal is osztható.', value: true, why: 'Páros, tehát osztható 2-vel; 9-cel osztható, tehát 3-mal is. Így 6-tal is.' },
];

const links: GeneratorDef = {
  id: 'links',
  title: 'Összefüggések a szabályok között',
  levels: [2],
  generate(rng): Question {
    const s = rng.pick(LINKS);
    return {
      prompt: `Igaz vagy hamis?\n\n**${s.text}**`,
      answer: { type: 'truefalse', value: s.value },
      hint: 'Próbáld ki néhány számon! Egyetlen ellenpélda elég ahhoz, hogy az állítás hamis legyen.',
      solution: [s.why, `Az állítás **${s.value ? 'igaz' : 'hamis'}**.`],
    };
  },
};

// ---------------------------------------------------------------------------------------------
// 3. The lesson
// ---------------------------------------------------------------------------------------------

export default defineSubtopic({
  id: 'g5-termeszetes-szamok-2-02',
  goals: [
    'eldönteni egy számról, hogy osztható-e 2-vel, 3-mal, 4-gyel, 5-tel, 6-tal, 8-cal vagy 9-cel,',
    'megtalálni a hiányzó számjegyet, hogy a szám osztható legyen,',
    'osztás nélkül megmondani a maradékot.',
  ],
  parts: [
    {
      title: 'Oszthatóság 2-vel és 5-tel',
      steps: [
        {
          type: 'theory',
          title: 'Mit jelent az oszthatóság?',
          body: 'Egy szám **osztható** egy másikkal, ha az osztás maradéka $0$: $35 : 5 = 7$, maradék $0$, tehát a $35$ osztható 5-tel. A szabályokkal osztás nélkül is eldöntheted.',
        },
        {
          type: 'theory',
          title: '2-vel és 5-tel',
          body: 'Csak az **utolsó jegyet** kell megnézni. A 2-vel osztható számok a **páros** számok.',
          remember: '2-vel: utolsó jegy $0, 2, 4, 6, 8$\n5-tel: utolsó jegy $0$ vagy $5$',
        },
        {
          type: 'check',
          question: {
            prompt: 'Melyik szám osztható 5-tel?',
            answer: textChoice('$3\\,470$', ['$5\\,123$', '$2\\,558$', '$1\\,054$']),
            hint: 'Csak az utolsó jegyet nézd!',
            solution: ['5-tel az osztható, aminek az utolsó jegye $0$ vagy $5$.', 'A $3\\,470$ utolsó jegye $0$, ez a jó. Az első jegy nem számít.'],
          },
        },
        { type: 'practice', generator: 'rule-tf', level: 1, count: 2 },
        { type: 'practice', generator: 'which-divisible', level: 1 },
      ],
    },
    {
      title: 'Oszthatóság 4-gyel és 8-cal',
      steps: [
        {
          type: 'theory',
          title: '4-gyel és 8-cal',
          body: 'A $100$ osztható 4-gyel, az $1\\,000$ pedig 8-cal, ezért elég a szám végét vizsgálni.',
          remember: '4-gyel: az utolsó **két** jegy számít\n8-cal: az utolsó **három** jegy számít',
        },
        {
          type: 'example',
          title: 'Osztható-e a $7\\,316$ 4-gyel?',
          problem: 'Osztható-e a $7\\,316$ 4-gyel?',
          steps: [{ text: 'Az utolsó két jegyből álló szám: $16$.' }, { text: '$16 = 4 \\cdot 4$, ez osztható 4-gyel.' }],
          answer: 'Igen, a $7\\,316$ osztható 4-gyel.',
        },
        {
          type: 'check',
          question: {
            prompt: 'Igaz vagy hamis?\n\n**Az $5\\,134$ osztható 4-gyel, mert az utolsó jegye 4.**',
            answer: { type: 'truefalse', value: false },
            hint: 'Nem az utolsó jegyet, hanem az utolsó két jegyet kell nézni.',
            solution: ['Az utolsó két jegyből álló szám: $34$.', '$34 : 4 = 8$, maradék $2$, tehát a szám **nem** osztható 4-gyel. Az állítás hamis.'],
          },
        },
        { type: 'practice', generator: 'rule-tf', level: 2 },
        { type: 'practice', generator: 'missing-digit', level: 2 },
      ],
    },
    {
      title: 'Oszthatóság 3-mal és 9-cel',
      steps: [
        {
          type: 'theory',
          title: 'A számjegyek összege',
          body: 'Itt nem a szám vége számít: össze kell adni **az összes számjegyet**.',
          remember: '3-mal: a jegyek összege osztható 3-mal\n9-cel: a jegyek összege osztható 9-cel',
        },
        {
          type: 'example',
          title: 'Osztható-e a $47\\,385$ 9-cel?',
          problem: 'Osztható-e a $47\\,385$ 3-mal, illetve 9-cel?',
          steps: [{ text: 'A jegyek összege: $4 + 7 + 3 + 8 + 5 = 27$.' }, { text: '$27 = 9 \\cdot 3$: osztható 9-cel, és így 3-mal is.' }],
          answer: 'A $47\\,385$ osztható 3-mal és 9-cel is.',
        },
        { type: 'practice', generator: 'which-divisible', level: 2, count: 2 },
        { type: 'practice', generator: 'missing-digit', level: 1 },
        { type: 'practice', generator: 'remainder', level: 2 },
      ],
    },
    {
      title: 'Oszthatóság 6-tal, összefüggések',
      steps: [
        {
          type: 'theory',
          title: '6-tal',
          body: 'Mivel $6 = 2 \\cdot 3$, a 6-tal osztható szám **páros**, és a jegyeinek összege osztható 3-mal.',
          remember: '6-tal: 2-vel **és** 3-mal is osztható',
        },
        {
          type: 'check',
          question: {
            prompt: 'Osztható-e a $2\\,451$ 6-tal?',
            answer: textChoice('Nem, mert páratlan.', ['Igen, mert a jegyek összege osztható 3-mal.', 'Igen, mert az utolsó jegye 1.', 'Nem, mert a jegyek összege nem osztható 3-mal.']),
            hint: 'Két feltételt kell nézni: páros-e, és osztható-e 3-mal.',
            solution: ['A jegyek összege $2 + 4 + 5 + 1 = 12$, ez osztható 3-mal.', 'De a szám páratlan, ezért 2-vel nem osztható — így 6-tal sem.'],
          },
        },
        { type: 'practice', generator: 'links', level: 2, count: 2 },
        { type: 'practice', generator: 'rule-tf', level: 3 },
        { type: 'practice', generator: 'which-divisible', level: 3 },
      ],
    },
    {
      title: 'Hiányzó jegyek és maradékok',
      steps: [
        {
          type: 'example',
          title: 'Hiányzó számjegy',
          problem: '$5\\square 72$\n\nMelyik számjegy írható a $\\square$ helyére, hogy a szám osztható legyen 9-cel?',
          steps: [{ text: 'Az ismert jegyek összege: $5 + 7 + 2 = 14$.' }, { text: 'A $14 + \\square$ legyen $18$ (a következő 9-cel osztható szám).' }, { text: 'Tehát $\\square = 4$.' }],
          answer: 'A hiányzó jegy $4$: az $5\\,472$ osztható 9-cel.',
        },
        { type: 'practice', generator: 'missing-digit', level: 2 },
        { type: 'practice', generator: 'missing-digit', level: 3 },
        { type: 'practice', generator: 'remainder', level: 3 },
      ],
    },
  ],
  generators: [ruleTf, whichDivisible, missingDigit, remainder, links],
  miniTest: {
    items: [
      { generator: 'rule-tf', level: 1 },
      { generator: 'which-divisible', level: 1 },
      { generator: 'rule-tf', level: 2 },
      { generator: 'which-divisible', level: 2 },
      { generator: 'missing-digit', level: 1 },
      { generator: 'links', level: 2 },
      { generator: 'missing-digit', level: 2 },
      { generator: 'remainder', level: 3 },
    ],
  },
});
