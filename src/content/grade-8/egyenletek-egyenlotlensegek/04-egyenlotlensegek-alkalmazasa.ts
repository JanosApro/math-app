/**
 * 8. osztály › Egyismeretlenes lineáris egyenletek és egyenlőtlenségek › 4. Egyismeretlenes lineáris egyenlőtlenségek alkalmazása
 *
 * Word problems leading to linear inequalities: "legalább / legfeljebb / több mint / kevesebb
 * mint", budgets (dinár), comparing two tariffs, the score needed for an average, the triangle
 * inequality; the solution set read in context (usually whole numbers).
 * L1 direct, L2 two tariffs / an average, L3 two conditions combined.
 */
import { choice, defineSubtopic, num, tex, textChoice, type GeneratorDef, type Question } from '../../../kit';

// ---------------------------------------------------------------------------------------------
// 1. Helpers
// ---------------------------------------------------------------------------------------------

const WORDS = [
  { w: 'legalább', op: '\\ge' },
  { w: 'legfeljebb', op: '\\le' },
  { w: 'több, mint', op: '>' },
  { w: 'kevesebb, mint', op: '<' },
] as const;
const ALL_OPS = ['\\ge', '\\le', '>', '<'];

/** "-mal / -mel" after 1–12 */
const WITH: Record<number, string> = { 1: '1-gyel', 2: '2-vel', 3: '3-mal', 4: '4-gyel', 5: '5-tel', 6: '6-tal', 7: '7-tel', 8: '8-cal', 9: '9-cel', 10: '10-zel', 11: '11-gyel', 12: '12-vel' };
const TIMES: Record<number, string> = { 2: 'kétszeresénél', 3: 'háromszorosánál', 4: 'négyszeresénél', 5: 'ötszörösénél' };
const NAMES = ['Dóra', 'Máté', 'Luca', 'Bálint', 'Zsófi', 'Ádám', 'Réka', 'Olivér'];

// ---------------------------------------------------------------------------------------------
// 2. Generators
// ---------------------------------------------------------------------------------------------

/** Words → inequality (multiple choice). */
const whichInequality: GeneratorDef = {
  id: 'which-inequality',
  title: 'Melyik egyenlőtlenség illik a szöveghez?',
  levels: [1, 2],
  generate(rng, level): Question {
    const word = rng.pick(WORDS);
    const k = rng.int(2, 5);
    const m = rng.int(1, 12);
    const v = rng.int(10, 60);
    if (level === 1) {
      const right = `${k}x - ${m} ${word.op} ${v}`;
      const wrongs = [...ALL_OPS.filter((o) => o !== word.op).slice(0, 2).map((o) => `${k}x - ${m} ${o} ${v}`), `${k}(x - ${m}) ${word.op} ${v}`];
      return {
        prompt: tex`Melyik egyenlőtlenség írja le? **Egy szám ${TIMES[k]} ${WITH[m]} kisebb szám ${word.w} $${v}$.**`,
        answer: choice(rng, `$${right}$`, wrongs.map((w) => `$${w}$`)),
        hint: 'legalább: $\\ge$, legfeljebb: $\\le$, több mint: $>$, kevesebb mint: $<$.',
        solution: [tex`„${word.w}” jele: $${word.op}$.`, tex`Tehát **$${right}$**.`],
      };
    }
    // level 2: a context
    const price = rng.int(3, 12) * 50;
    const fee = rng.int(2, 10) * 100;
    const budget = rng.int(20, 60) * 100;
    const right = `${price}x + ${fee} \\le ${budget}`;
    return {
      prompt: tex`Egy belépő $${price}$ dinár, a buszjegy összesen $${fee}$ dinár. Melyik egyenlőtlenség fejezi ki, hogy $x$ belépő és a busz együtt legfeljebb $${num(budget)}$ dinár?`,
      answer: choice(rng, `$${right}$`, [`$${price}x + ${fee} \\ge ${budget}$`, `$${price}(x + ${fee}) \\le ${budget}$`, `$${price}x + ${fee} < ${budget}$`]),
      hint: 'A teljes költség: belépők ára + busz. „Legfeljebb”: $\\le$.',
      solution: [tex`Költség: $${price}x + ${fee}$; legfeljebb a keret: $\le ${num(budget)}$.`, tex`Tehát **$${right}$**.`],
    };
  },
};

/** Budget: at most how many (L1); at least how many days of saving (L2). */
const budget: GeneratorDef = {
  id: 'budget',
  title: 'Költségvetés',
  levels: [1, 2],
  generate(rng, level): Question {
    const name = rng.pick(NAMES);
    if (level === 1) {
      const price = rng.int(6, 40) * 10;
      const extra = rng.int(1, 9) * 50;
      const money = rng.int(15, 60) * 100;
      const x = Math.floor((money - extra) / price);
      if (x < 1) return budget.generate(rng, level);
      const item = rng.pick(['füzetet', 'mozijegyet', 'matricát', 'könyvet']);
      return {
        prompt: tex`${name} pénztárcájában $${num(money)}$ dinár van. Vesz egy $${extra}$ dináros tollat, és ${item} is szeretne, darabját $${price}$ dinárért. Legfeljebb hány darabot vehet?`,
        answer: { type: 'number', value: x, unit: 'darab' },
        inputLabel: '$x =$',
        hint: 'Az összes költés legfeljebb annyi lehet, amennyi pénz van.',
        solution: [tex`$${price}x + ${extra} \le ${num(money)}$`, tex`$${price}x \le ${num(money - extra)}$, így $x \le ${num(Math.round(((money - extra) / price) * 100) / 100)}$`, tex`Darabszám csak egész lehet: legfeljebb **${x} darab**.`],
      };
    }
    const goal = rng.int(10, 40) * 1000;
    const have = rng.int(1, 9) * 500;
    const perDay = rng.int(3, 12) * 100;
    const days = Math.ceil((goal - have) / perDay);
    if (have >= goal) return budget.generate(rng, level);
    return {
      prompt: tex`Egy osztálykirándulásra legalább $${num(goal)}$ dinárt kell összegyűjteni. Már van $${num(have)}$ dinár, és naponta $${perDay}$ dinár gyűlik. Legalább hány nap kell?`,
      answer: { type: 'number', value: days, unit: 'nap' },
      inputLabel: '$x =$',
      hint: '„Legalább annyi legyen”: $\\ge$. A napok száma egész szám.',
      solution: [tex`$${num(have)} + ${perDay}x \ge ${num(goal)}$`, tex`$${perDay}x \ge ${num(goal - have)}$, így $x \ge ${num(Math.round(((goal - have) / perDay) * 100) / 100)}$`, tex`A legkisebb egész: **${days} nap**.`],
    };
  },
};

/** Two tariffs: from how many units is B cheaper? */
const tariff: GeneratorDef = {
  id: 'tariff',
  title: 'Két ajánlat összehasonlítása',
  levels: [2],
  generate(rng): Question {
    const ctx = rng.pick([
      { what: 'Telefon', unit: 'perc', per: 'percenként', base: 'havi alapdíj' },
      { what: 'Taxi', unit: 'km', per: 'kilométerenként', base: 'alapdíj' },
      { what: 'Kerékpárkölcsönző', unit: 'óra', per: 'óránként', base: 'alapdíj' },
    ]);
    for (;;) {
      const a1 = rng.int(1, 10) * 50;
      const a2 = a1 + rng.int(2, 20) * 50;
      const k1 = rng.int(5, 20) * 2;
      const k2 = rng.int(1, k1 / 2 - 1) * 2;
      const bound = (a2 - a1) / (k1 - k2);
      const x = Math.floor(bound) + 1; // B cheaper strictly: x > bound
      if (x > 200) continue;
      return {
        prompt: tex`${ctx.what}. „A”: $${a1}$ dinár ${ctx.base} + $${k1}$ dinár/${ctx.unit}. „B”: $${a2}$ dinár ${ctx.base} + $${k2}$ dinár/${ctx.unit}. Legalább hány ${ctx.unit} esetén olcsóbb a „B”?`,
        answer: { type: 'number', value: x, unit: ctx.unit },
        inputLabel: '$x =$',
        hint: 'Írd fel mindkét költséget $x$-szel, és nézd meg, mikor kisebb a „B”: $B < A$.',
        solution: [
          tex`$${a2} + ${k2}x < ${a1} + ${k1}x$`,
          tex`$${a2 - a1} < ${k1 - k2}x$, így $x > ${num(Math.round(bound * 100) / 100)}$`,
          Number.isInteger(bound) ? tex`Pontosan $${bound}$ ${ctx.unit} esetén egyformák, ezért a következő egész kell.` : 'A határ nem egész szám: a fölötte lévő legkisebb egész kell.',
          tex`Legalább **${x} ${ctx.unit}** esetén olcsóbb a „B”.`,
        ],
      };
    }
  },
};

/** The score needed on the next test for an average of at least t. */
const average: GeneratorDef = {
  id: 'average',
  title: 'Átlag',
  levels: [2],
  generate(rng): Question {
    for (;;) {
      const n = rng.int(2, 4);
      const scores = Array.from({ length: n }, () => rng.int(55, 95));
      const target = rng.int(14, 18) * 5;
      const sum = scores.reduce((a, b) => a + b, 0);
      const need = target * (n + 1) - sum;
      if (need < 40 || need > 100) continue;
      const name = rng.pick(NAMES);
      return {
        prompt: tex`${name} dolgozatai eddig: ${scores.map((s) => `$${s}$`).join(', ')} pont (max. $100$). Legalább hány pont kell a következőn, hogy az átlag legalább $${target}$ legyen?`,
        answer: { type: 'number', value: need, unit: 'pont' },
        inputLabel: '$x =$',
        hint: tex`Az átlag: az összeg osztva a dolgozatok számával (most $${n + 1}$).`,
        solution: [tex`$\frac{${sum} + x}{${n + 1}} \ge ${target}$`, tex`$${sum} + x \ge ${target * (n + 1)}$, így $x \ge ${need}$`, tex`Legalább **${need} pont** kell.`],
      };
    }
  },
};

/** Triangle inequality: how many whole lengths, or the range with a perimeter condition. */
const triangle: GeneratorDef = {
  id: 'triangle',
  title: 'Háromszög-egyenlőtlenség',
  levels: [3],
  generate(rng): Question {
    if (rng.chance(0.5)) {
      const a = rng.int(3, 12);
      const b = rng.intExcept(3, 15, [a]);
      const lo = Math.abs(a - b);
      const hi = a + b;
      const kind = rng.pick(['count', 'smallest', 'largest'] as const);
      const value = kind === 'count' ? hi - lo - 1 : kind === 'smallest' ? lo + 1 : hi - 1;
      const ask = kind === 'count' ? 'Hány különböző egész cm hosszú lehet a harmadik oldal?' : kind === 'smallest' ? 'Legalább hány egész cm a harmadik oldal?' : 'Legfeljebb hány egész cm a harmadik oldal?';
      return {
        prompt: tex`Egy háromszög két oldala $${a}$ cm és $${b}$ cm. ${ask}`,
        answer: { type: 'number', value, unit: kind === 'count' ? 'féle' : 'cm' },
        inputLabel: '$x =$',
        hint: 'Bármely két oldal összege nagyobb a harmadiknál: $|a - b| < c < a + b$.',
        solution: [tex`$${lo} < c < ${hi}$`, kind === 'count' ? tex`Az egészek: $${lo + 1}, \ldots, ${hi - 1}$ — összesen $${value}$ darab.` : tex`A keresett egész: $${value}$.`, `Az eredmény **${value}**.`],
      };
    }
    // isosceles: legs x, base b, perimeter at most P → b/2 < x ≤ (P − b)/2
    for (;;) {
      const b = rng.int(4, 16);
      const P = b + 2 * rng.int(Math.floor(b / 2) + 2, b + 8);
      const lo = Math.floor(b / 2) + 1;
      const hi = Math.floor((P - b) / 2);
      if (hi < lo) continue;
      const count = hi - lo + 1;
      return {
        prompt: tex`Egy egyenlő szárú háromszög alapja $${b}$ cm, a kerülete legfeljebb $${P}$ cm. Hány különböző egész cm hosszú lehet a szára?`,
        answer: { type: 'number', value: count, unit: 'féle' },
        inputLabel: '$x =$',
        hint: tex`Két feltétel: a két szár együtt hosszabb az alapnál ($2x > ${b}$), és $2x + ${b} \le ${P}$.`,
        solution: [tex`$2x > ${b}$, így $x > ${num(b / 2)}$`, tex`$2x + ${b} \le ${P}$, így $x \le ${num((P - b) / 2)}$`, tex`Az egészek: $${lo}, \ldots, ${hi}$ — összesen **${count}** féle.`],
      };
    }
  },
};

// ---------------------------------------------------------------------------------------------
// 3. The lesson
// ---------------------------------------------------------------------------------------------

export default defineSubtopic({
  id: 'g8-egyenletek-egyenlotlensegek-04',
  goals: [
    'a „legalább, legfeljebb, több, kevesebb” szavakat relációjellé alakítani,',
    'költségvetési és árösszehasonlító feladatokat egyenlőtlenséggel megoldani,',
    'a megoldást a feladat szövege szerint értelmezni (gyakran csak egész szám jó).',
  ],
  parts: [
    {
      title: 'Szavakból relációjel',
      steps: [
        {
          type: 'theory',
          title: 'Legalább, legfeljebb',
          body: 'A szöveg szavaiból kapjuk a relációjelet. Figyelj: a „legalább” a számot is megengedi, a „több mint” nem.',
          remember: 'legalább: $\\ge$ · legfeljebb: $\\le$\ntöbb mint: $>$ · kevesebb mint: $<$',
        },
        {
          type: 'check',
          question: {
            prompt: 'Egy liftbe **legfeljebb** $8$ ember szállhat. Melyik egyenlőtlenség igaz az utasok számára ($x$)?',
            answer: textChoice('$x \\le 8$', ['$x < 8$', '$x \\ge 8$', '$x > 8$']),
            hint: 'Szállhat-e pontosan $8$ ember?',
            solution: ['Pontosan $8$ ember is beszállhat, de több nem: $x \\le 8$.'],
          },
        },
        { type: 'practice', generator: 'which-inequality', level: 1, count: 2 },
        { type: 'practice', generator: 'which-inequality', level: 2 },
      ],
    },
    {
      title: 'Költségvetés',
      steps: [
        {
          type: 'example',
          title: 'Hány darabot vehet?',
          problem: 'Lilla $2\\,500$ dinárt költhet. Egy könyv $400$ dinár, és $300$ dinárért vesz egy tollat. Legfeljebb hány könyvet vehet?',
          steps: [{ text: '$400x + 300 \\le 2\\,500$' }, { text: '$400x \\le 2\\,200$, így $x \\le 5,5$' }],
          answer: 'Darabszám csak egész lehet: legfeljebb $5$ könyvet.',
        },
        { type: 'practice', generator: 'budget', level: 1, count: 2 },
        { type: 'practice', generator: 'budget', level: 2 },
      ],
    },
    {
      title: 'Két ajánlat',
      steps: [
        {
          type: 'example',
          title: 'Melyik olcsóbb?',
          problem: 'A: $500$ dinár + percenként $10$ dinár. B: $1\\,100$ dinár + percenként $4$ dinár. Hány perctől olcsóbb a B?',
          steps: [{ text: '$1\\,100 + 4x < 500 + 10x$' }, { text: '$600 < 6x$, így $x > 100$' }],
          answer: 'Legalább $101$ perc esetén olcsóbb a B.',
        },
        { type: 'practice', generator: 'tariff', level: 2, count: 2 },
        { type: 'practice', generator: 'average', level: 2 },
      ],
    },
    {
      title: 'Háromszög-egyenlőtlenség',
      steps: [
        {
          type: 'theory',
          title: 'Mikor létezik a háromszög?',
          body: 'Egy háromszögben bármely két oldal összege nagyobb a harmadiknál. Ezért a harmadik oldal a másik kettő különbségénél nagyobb, összegüknél kisebb.',
          remember: '$|a - b| < c < a + b$',
        },
        { type: 'practice', generator: 'triangle', level: 3, count: 3 },
      ],
    },
  ],
  generators: [whichInequality, budget, tariff, average, triangle],
  miniTest: {
    items: [
      { generator: 'which-inequality', level: 1 },
      { generator: 'which-inequality', level: 2 },
      { generator: 'budget', level: 1 },
      { generator: 'budget', level: 2 },
      { generator: 'tariff', level: 2 },
      { generator: 'average', level: 2 },
      { generator: 'triangle', level: 3 },
    ],
  },
});
