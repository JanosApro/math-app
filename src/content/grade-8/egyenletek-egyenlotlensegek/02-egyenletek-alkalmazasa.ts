/**
 * 8. osztály › Egyismeretlenes lineáris egyenletek és egyenlőtlenségek › 2. Egyismeretlenes elsőfokú (lineáris) egyenletek alkalmazása
 *
 * Word problems solved with a linear equation: numbers and consecutive integers, ages, prices
 * (dinár) and percentages, geometry (angles of a triangle, perimeter), motion (s = v·t), joint
 * work, mixtures; which equation models the text; rearranging formulas.
 * L1 one relation, L2 two related quantities, L3 motion / work / mixture.
 */
import { article, choice, defineSubtopic, num, suffix, tex, textChoice, type GeneratorDef, type Question } from '../../../kit';

// ---------------------------------------------------------------------------------------------
// 1. Helpers
// ---------------------------------------------------------------------------------------------

/** "kétszer", "háromszor" … */
const TIMES: Record<number, string> = { 2: 'kétszer', 3: 'háromszor', 4: 'négyszer', 5: 'ötször' };
/** "-mal / -mel" after 1–12 */
const WITH: Record<number, string> = { 1: '1-gyel', 2: '2-vel', 3: '3-mal', 4: '4-gyel', 5: '5-tel', 6: '6-tal', 7: '7-tel', 8: '8-cal', 9: '9-cel', 10: '10-zel', 11: '11-gyel', 12: '12-vel' };

const NAMES = ['Anna', 'Bence', 'Csilla', 'Dávid', 'Emma', 'Gergő', 'Hanna', 'Levente'];

/** "kétszerese", "háromszorosa" … (the multiple as a word) */
const MULT: Record<number, string> = { 2: 'kétszerese', 3: 'háromszorosa', 4: 'négyszerese', 5: 'ötszöröse' };
/** "3-szorosánál", "4-szeresénél", "5-szörösénél"; 2 is read "két": 2-szeresénél */
const multAt = (k: number) => `${k}-${k === 2 ? 'szeresénél' : suffix(k, 'szorosánál', 'szeresénél', 'szörösénél')}`;

// ---------------------------------------------------------------------------------------------
// 2. Generators
// ---------------------------------------------------------------------------------------------

/** Numbers: consecutive integers, "a number's k-fold minus m" (L1); ages (L2). */
const numbers: GeneratorDef = {
  id: 'numbers',
  title: 'Számok és életkorok',
  levels: [1, 2],
  generate(rng, level): Question {
    if (level === 1) {
      if (rng.chance(0.5)) {
        const n = rng.int(3, 4);
        const x = rng.int(-5, 60);
        const even = rng.chance(0.4);
        const d = even ? 2 : 1;
        const start = even ? 2 * Math.round(x / 2) : x;
        const sum = Array.from({ length: n }, (_, i) => start + i * d).reduce((a, b) => a + b, 0);
        const terms = Array.from({ length: n }, (_, i) => (i === 0 ? 'x' : `(x + ${i * d})`)).join(' + ');
        return {
          prompt: tex`${n === 3 ? 'Három' : 'Négy'} egymást követő ${even ? 'páros ' : ''}egész szám összege $${num(sum)}$. Melyik a legkisebb?`,
          answer: { type: 'number', value: start },
          inputLabel: '$x =$',
          hint: even ? 'Az egymást követő páros számok $2$-vel követik egymást: $x$, $x + 2$, …' : 'Legyen a legkisebb $x$, a többi $x + 1$, $x + 2$, …',
          solution: [tex`$${terms} = ${num(sum)}$`, tex`$${n}x + ${n * (n - 1) * d / 2} = ${num(sum)}$, így $x = ${num(start)}$.`, tex`Ellenőrzés: $${Array.from({ length: n }, (_, i) => num(start + i * d)).join(' + ')} = ${num(sum)}$ ✓`, tex`A legkisebb szám **${num(start)}**.`],
        };
      }
      const k = rng.int(2, 9);
      const m = rng.int(1, 12);
      const x = rng.int(-6, 15);
      const minus = rng.chance(0.5);
      const v = minus ? k * x - m : k * x + m;
      return {
        prompt: tex`Egy szám ${multAt(k)} ${WITH[m]} ${minus ? 'kisebb' : 'nagyobb'} szám $${num(v)}$. Melyik ez a szám?`,
        answer: { type: 'number', value: x },
        inputLabel: '$x =$',
        hint: 'Írd fel egyenlettel: a szám legyen $x$.',
        solution: [tex`$${k}x ${minus ? '-' : '+'} ${m} = ${num(v)}$`, tex`$${k}x = ${num(minus ? v + m : v - m)}$, így $x = ${num(x)}$.`, tex`A szám **${num(x)}**.`],
      };
    }
    // level 2: ages — now the older is k times as old; in t years twice as old
    const k = rng.pick([3, 4, 5]);
    const b = rng.int(2, 9);
    const t = b * (k - 2); // k·b + t = 2(b + t)
    const [big, small] = rng.sample(NAMES, 2);
    return {
      prompt: tex`${big} most ${TIMES[k]} annyi idős, mint ${small}. $${t}$ év múlva csak kétszer annyi idős lesz. Hány éves most ${small}?`,
      answer: { type: 'number', value: b, unit: 'év' },
      inputLabel: '$x =$',
      hint: tex`Legyen ${small} kora $x$. Akkor ${big} most $${k}x$ éves. Írd fel a korukat $${t}$ év múlva!`,
      solution: [tex`$${k}x + ${t} = 2(x + ${t})$`, tex`$${k}x + ${t} = 2x + ${2 * t} \quad / -2x - ${t}$`, tex`$${k - 2 === 1 ? '' : k - 2}x = ${t}$, így $x = ${b}$.`, tex`Ellenőrzés: most $${k * b}$ és $${b}$ év, $${t}$ év múlva $${k * b + t}$ és $${b + t}$ ✓`, tex`${small} most **${b} éves**.`],
    };
  },
};

/** Prices in dinár (L1) and percentages (L2). */
const price: GeneratorDef = {
  id: 'price',
  title: 'Árak és százalékok',
  levels: [1, 2],
  generate(rng, level): Question {
    if (level === 1) {
      const items = rng.pick([
        ['füzet', 'ceruza'],
        ['könyv', 'füzet'],
        ['tolltartó', 'radír'],
        ['labda', 'síp'],
      ]);
      const x = rng.int(3, 30) * 10; // the cheaper one
      const d = rng.int(2, 15) * 10;
      const p = rng.int(2, 4);
      const q = rng.int(1, 5);
      const total = p * (x + d) + q * x;
      return {
        prompt: tex`Egy ${items[0]} $${d}$ dinárral drágább, mint egy ${items[1]}. $${p}$ ${items[0]} és $${q}$ ${items[1]} ára összesen $${num(total)}$ dinár. Mennyibe kerül egy ${items[1]}?`,
        answer: { type: 'number', value: x, unit: 'dinár' },
        inputLabel: '$x =$',
        hint: tex`Legyen a ${items[1]} ára $x$, akkor a ${items[0]} ára $x + ${d}$.`,
        solution: [tex`$${p}(x + ${d}) + ${q === 1 ? '' : q}x = ${num(total)}$`, tex`$${p + q}x + ${num(p * d)} = ${num(total)}$`, tex`$${p + q}x = ${num(total - p * d)}$, így $x = ${num(x)}$.`, tex`Egy ${items[1]} **${num(x)} dinár**.`],
      };
    }
    const pct = rng.pick([10, 15, 20, 25, 30, 40]);
    const up = rng.chance(0.4);
    const original = rng.int(4, 60) * 100;
    const now = (original * (100 + (up ? pct : -pct))) / 100;
    const thing = rng.pick(['kabát', 'kerékpár', 'telefon', 'cipő', 'társasjáték']);
    const factor = (100 + (up ? pct : -pct)) / 100;
    return {
      prompt: tex`Egy ${thing} árát $${pct}$%-kal ${up ? 'emelték' : 'csökkentették'}, most $${num(now)}$ dinárba kerül. Mennyi volt az eredeti ára?`,
      answer: { type: 'number', value: original, unit: 'dinár' },
      inputLabel: '$x =$',
      hint: tex`Az új ár az eredeti $${up ? 100 + pct : 100 - pct}$%-a, azaz $${num(factor)}x$.`,
      solution: [tex`$${num(factor)}x = ${num(now)}$`, tex`$x = ${num(now)} : ${num(factor)} = ${num(original)}$`, tex`Ellenőrzés: $${num(original)}$ ${up ? '+' : '−'} $${pct}$% $= ${num(now)}$ ✓`, tex`Az eredeti ár **${num(original)} dinár** volt.`],
    };
  },
};

/** Geometry: angles of a triangle (L1), the perimeter of a rectangle (L2). */
const geometry: GeneratorDef = {
  id: 'geometry',
  title: 'Szögek és kerület',
  levels: [1, 2],
  generate(rng, level): Question {
    if (level === 1) {
      for (;;) {
        const k = rng.int(2, 3);
        const x = rng.int(15, 45);
        const d = 180 - (k + 2) * x;
        if (d < 5 || d > 80) continue;
        return {
          prompt: tex`Egy háromszög egyik szöge ${TIMES[k]} akkora, mint a legkisebb, a harmadik pedig $${d}°$-kal nagyobb a legkisebbnél. Mekkora a legkisebb szög?`,
          answer: { type: 'number', value: x, unit: '°' },
          inputLabel: '$x =$',
          hint: 'A háromszög szögeinek összege $180°$. A legkisebb szög legyen $x$.',
          solution: [tex`$x + ${k}x + (x + ${d}) = 180$`, tex`$${k + 2}x + ${d} = 180$, így $${k + 2}x = ${180 - d}$, $x = ${x}$.`, tex`A szögek: $${x}°$, $${k * x}°$, $${x + d}°$; összegük $180°$ ✓`, tex`A legkisebb szög **${x}°**.`],
        };
      }
    }
    const a = rng.int(4, 25);
    const d = rng.int(2, 12);
    const P = 2 * a + 2 * (a + d);
    return {
      prompt: tex`Egy téglalap hosszabb oldala $${d}$ cm-rel hosszabb a rövidebbnél. A kerülete $${P}$ cm. Milyen hosszú a rövidebb oldal?`,
      figure: { type: 'quadrilateral', shape: 'rectangle', a: a + d, b: a, sideLabels: { a: `x + ${d}`, b: 'x' } },
      answer: { type: 'number', value: a, unit: 'cm' },
      inputLabel: '$x =$',
      hint: 'A téglalap kerülete: $K = 2a + 2b$.',
      solution: [tex`$2x + 2(x + ${d}) = ${P}$`, tex`$4x + ${2 * d} = ${P}$, így $4x = ${P - 2 * d}$, $x = ${a}$.`, tex`A rövidebb oldal **${a} cm**.`],
    };
  },
};

/** Motion (s = v·t): towards each other, or catching up. */
const motion: GeneratorDef = {
  id: 'motion',
  title: 'Mozgásos feladatok',
  levels: [3],
  generate(rng): Question {
    if (rng.chance(0.5)) {
      const t = rng.int(1, 5);
      const v1 = rng.int(4, 12) * 5;
      const v2 = rng.int(4, 16) * 5;
      const s = (v1 + v2) * t;
      return {
        prompt: tex`Két város távolsága $${s}$ km. Egyszerre indul egymás felé egy autó $${v2}$ km/h és egy kerékpáros $${v1}$ km/h sebességgel. Hány óra múlva találkoznak?`,
        answer: { type: 'number', value: t, unit: 'óra' },
        inputLabel: '$t =$',
        hint: 'Egy óra alatt együtt a két sebesség összegével kerülnek közelebb egymáshoz.',
        solution: [tex`$${v2}t + ${v1}t = ${s}$`, tex`$${v1 + v2}t = ${s}$, így $t = ${t}$.`, tex`**${t} óra** múlva találkoznak.`],
      };
    }
    // catching up: v2·t = v1·(t + d)
    for (;;) {
      const v1 = rng.int(3, 10) * 5;
      const d = rng.int(1, 3);
      const v2 = v1 + rng.int(1, 8) * 5;
      const t = (v1 * d) / (v2 - v1);
      if (!Number.isInteger(t) || t < 1 || t > 6) continue;
      return {
        prompt: tex`Egy kerékpáros $${v1}$ km/h sebességgel elindul. $${d}$ órával később ugyanonnan egy motoros indul utána $${v2}$ km/h sebességgel. Hány óra alatt éri utol?`,
        answer: { type: 'number', value: t, unit: 'óra' },
        inputLabel: '$t =$',
        hint: tex`Amikor utoléri, ugyanannyi utat tettek meg. A kerékpáros $${d}$ órával tovább ment.`,
        solution: [tex`$${v2}t = ${v1}(t + ${d})$`, tex`$${v2}t = ${v1}t + ${v1 * d}$, így $${v2 - v1}t = ${v1 * d}$, $t = ${t}$.`, tex`Ellenőrzés: $${v2} \cdot ${t} = ${v1} \cdot ${t + d} = ${v2 * t}$ km ✓`, tex`A motoros **${t} óra** alatt éri utol.`],
      };
    }
  },
};

/** Joint work: two taps fill a pool together. */
const work: GeneratorDef = {
  id: 'work',
  title: 'Közös munka',
  levels: [3],
  generate(rng): Question {
    const pairs: [number, number][] = [[6, 3], [12, 6], [4, 12], [10, 15], [20, 30], [6, 12], [3, 6], [8, 24], [5, 20], [9, 18], [10, 40], [12, 24], [15, 30], [6, 30], [12, 36]];
    const [a, b] = rng.pick(pairs);
    const t = (a * b) / (a + b);
    const what = rng.pick([
      ['csap', 'medencét', 'tölti meg'],
      ['festő', 'kerítést', 'festi le'],
      ['traktor', 'szántóföldet', 'szántja fel'],
    ]);
    return {
      prompt: tex`Egy ${what[1]} az egyik ${what[0]} $${a}$ óra, a másik $${b}$ óra alatt ${what[2]}. Együtt hány óra alatt végeznek?`,
      answer: { type: 'number', value: t, unit: 'óra' },
      inputLabel: '$t =$',
      hint: tex`Egy óra alatt az egyik a munka $\frac{1}{${a}}$ részét, a másik $\frac{1}{${b}}$ részét végzi el.`,
      solution: [tex`$\frac{t}{${a}} + \frac{t}{${b}} = 1$`, tex`$/ \cdot ${a * b}$: $${b}t + ${a}t = ${a * b}$`, tex`$${a + b}t = ${a * b}$, így $t = ${num(t)}$.`, tex`Együtt **${num(t)} óra** alatt végeznek.`],
    };
  },
};

/** Mixtures: how many litres of the stronger solution? */
const mixture: GeneratorDef = {
  id: 'mixture',
  title: 'Keverés',
  levels: [3],
  generate(rng): Question {
    for (;;) {
      const p1 = rng.pick([30, 40, 50, 60, 80]);
      const p2 = rng.pick([5, 10, 20]);
      const target = rng.pick([15, 20, 25, 30, 35, 40, 50]);
      if (!(p2 < target && target < p1)) continue;
      const b = rng.int(1, 6) * 5; // litres of the weaker
      const x = (b * (target - p2)) / (p1 - target);
      if (!Number.isInteger(x) || x < 1 || x > 60) continue;
      return {
        prompt: tex`Hány liter $${p1}$%-os sóoldatot kell $${b}$ liter $${p2}$%-oshoz önteni, hogy $${target}$%-os oldatot kapjunk?`,
        answer: { type: 'number', value: x, unit: 'liter' },
        inputLabel: '$x =$',
        hint: 'A só mennyisége a keverés előtt és után ugyanannyi: mennyiség × százalék.',
        solution: [tex`$${num(p1 / 100)}x + ${num(p2 / 100)} \cdot ${b} = ${num(target / 100)}(x + ${b})$`, tex`$/ \cdot 100$: $${p1}x + ${p2 * b} = ${target}x + ${target * b}$`, tex`$${p1 - target}x = ${(target - p2) * b}$, így $x = ${x}$.`, tex`**${x} liter** kell.`],
      };
    }
  },
};

/** Which equation models the text? (multiple choice) */
const whichEquation: GeneratorDef = {
  id: 'which-equation',
  title: 'Melyik egyenlet illik a szöveghez?',
  levels: [1, 2],
  generate(rng, level): Question {
    const k = rng.int(2, 5);
    const m = rng.intExcept(2, 12, [k]);
    const v = rng.int(20, 90);
    if (level === 1) {
      const kind = rng.int(0, 2);
      if (kind === 0) {
        return {
          prompt: tex`Egy szám és ${article(m)} $${m}$ összegének ${MULT[k]} $${v}$. Melyik egyenlet írja le?`,
          answer: choice(rng, `$${k}(x + ${m}) = ${v}$`, [`$${k}x + ${m} = ${v}$`, `$x + ${k * m} = ${v}$`, `$${k} + x + ${m} = ${v}$`]),
          hint: 'Előbb összeadunk, aztán szorzunk: ezért kell a zárójel.',
          solution: [tex`Az összeg: $x + ${m}$, ennek a ${MULT[k]}: $${k}(x + ${m})$.`],
        };
      }
      if (kind === 1) {
        return {
          prompt: tex`Egy szám ${TIMES[k]} akkora, mint egy másik, és a kettő összege $${v}$. Melyik egyenlet írja le, ha a kisebb szám $x$?`,
          answer: choice(rng, `$x + ${k}x = ${v}$`, [`$${k}x = ${v}$`, `$x + ${k} = ${v}$`, `$x \\cdot ${k}x = ${v}$`]),
          hint: tex`A nagyobb szám $${k}x$. Mi a két szám összege?`,
          solution: [tex`A két szám $x$ és $${k}x$, összegük $x + ${k}x = ${v}$.`],
        };
      }
      return {
        prompt: tex`Egy számnál ${WITH[m]} nagyobb szám ${TIMES[k]} akkora, mint maga a szám. Melyik egyenlet írja le?`,
        answer: choice(rng, `$x + ${m} = ${k}x$`, [`$${k}(x + ${m}) = x$`, `$x = ${k}x + ${m}$`, `$x + ${k} = ${m}x$`]),
        hint: 'A számnál nagyobb szám: $x + \\ldots$, ez egyenlő a szám többszörösével.',
        solution: [tex`$x + ${m}$ ugyanannyi, mint $${k}x$: $x + ${m} = ${k}x$.`],
      };
    }
    // level 2: ages and money
    const t = rng.int(2, 9);
    if (rng.chance(0.5)) {
      return {
        prompt: tex`Az apa most ${TIMES[k]} annyi idős, mint a fia. $${t}$ év múlva életkoruk összege $${v}$ lesz. Melyik egyenlet írja le? (A fiú most $x$ éves.)`,
        answer: choice(rng, `$(x + ${t}) + (${k}x + ${t}) = ${v}$`, [`$x + ${k}x + ${t} = ${v}$`, `$x + ${k}(x + ${t}) = ${v}$`, `$(x + ${t}) \\cdot ${k} = ${v}$`]),
        hint: tex`$${t}$ év múlva mindketten $${t}$ évvel lesznek idősebbek.`,
        solution: [tex`$${t}$ év múlva a fiú $x + ${t}$, az apa $${k}x + ${t}$ éves.`, tex`Összegük: $(x + ${t}) + (${k}x + ${t}) = ${v}$.`],
      };
    }
    const d = rng.int(2, 9) * 10;
    return {
      prompt: tex`Egy könyv $${d}$ dinárral drágább egy füzetnél. $${k}$ füzet annyiba kerül, mint egy könyv és $${m}$ dinár. Melyik egyenlet írja le? (A füzet ára $x$.)`,
      answer: choice(rng, `$${k}x = x + ${d} + ${m}$`, [`$${k}x = x + ${d}$`, `$${k}(x + ${d}) = x + ${m}$`, `$x + ${k} = ${d} + ${m}$`]),
      hint: tex`A könyv ára $x + ${d}$ dinár.`,
      solution: [tex`$${k}$ füzet: $${k}x$; egy könyv és $${m}$ dinár: $x + ${d} + ${m}$.`, tex`Az egyenlet: $${k}x = x + ${d} + ${m}$.`],
    };
  },
};

/** Rearranging a formula (multiple choice). */
const FORMULAS: { f: string; ask: string; right: string; wrong: string[]; why: string }[] = [
  { f: 's = v \\cdot t', ask: 't', right: 't = \\frac{s}{v}', wrong: ['t = \\frac{v}{s}', 't = s \\cdot v', 't = s - v'], why: 'Mindkét oldalt elosztjuk $v$-vel.' },
  { f: 's = v \\cdot t', ask: 'v', right: 'v = \\frac{s}{t}', wrong: ['v = \\frac{t}{s}', 'v = s \\cdot t', 'v = s - t'], why: 'Mindkét oldalt elosztjuk $t$-vel.' },
  { f: 'K = 2a + 2b', ask: 'a', right: 'a = \\frac{K - 2b}{2}', wrong: ['a = K - 2b', 'a = \\frac{K - b}{2}', 'a = \\frac{K}{2} - 2b'], why: 'Előbb kivonjuk a $2b$-t, aztán osztunk $2$-vel.' },
  { f: 'T = a \\cdot b', ask: 'b', right: 'b = \\frac{T}{a}', wrong: ['b = T - a', 'b = \\frac{a}{T}', 'b = T \\cdot a'], why: 'Mindkét oldalt elosztjuk $a$-val.' },
  { f: 'F = m \\cdot a', ask: 'm', right: 'm = \\frac{F}{a}', wrong: ['m = F - a', 'm = \\frac{a}{F}', 'm = F \\cdot a'], why: 'Mindkét oldalt elosztjuk $a$-val.' },
  { f: 'V = a \\cdot b \\cdot c', ask: 'c', right: 'c = \\frac{V}{a \\cdot b}', wrong: ['c = V - a \\cdot b', 'c = \\frac{a \\cdot b}{V}', 'c = \\frac{V}{a} \\cdot b'], why: 'Mindkét oldalt elosztjuk $a \\cdot b$-vel.' },
  { f: 'K = 4a', ask: 'a', right: 'a = \\frac{K}{4}', wrong: ['a = K - 4', 'a = 4K', 'a = \\frac{4}{K}'], why: 'Mindkét oldalt elosztjuk $4$-gyel.' },
  { f: 'y = 3x - 6', ask: 'x', right: 'x = \\frac{y + 6}{3}', wrong: ['x = \\frac{y - 6}{3}', 'x = 3y + 6', 'x = \\frac{y}{3} - 6'], why: 'Előbb hozzáadunk $6$-ot, aztán osztunk $3$-mal.' },
  { f: 'T = \\frac{a \\cdot m}{2}', ask: 'm', right: 'm = \\frac{2T}{a}', wrong: ['m = \\frac{T}{2a}', 'm = 2T - a', 'm = \\frac{a}{2T}'], why: 'Szorzunk $2$-vel, aztán osztunk $a$-val.' },
  { f: 'P = 2a^2 + 4am', ask: 'm', right: 'm = \\frac{P - 2a^2}{4a}', wrong: ['m = \\frac{P}{4a} - 2a^2', 'm = P - 2a^2 - 4a', 'm = \\frac{P - 2a}{4a}'], why: 'Kivonjuk a $2a^2$-et, aztán osztunk $4a$-val.' },
];

const formula: GeneratorDef = {
  id: 'formula',
  title: 'Képletek átrendezése',
  levels: [2],
  generate(rng): Question {
    const f = rng.pick(FORMULAS);
    return {
      prompt: tex`Fejezd ki a képletből ezt a betűt: $${f.ask}$\n\n$${f.f}$`,
      answer: choice(rng, `$${f.right}$`, f.wrong.map((w) => `$${w}$`)),
      hint: 'Úgy rendezd át, mint egy egyenletet: a kifejezendő betű legyen egyedül az egyik oldalon.',
      solution: [f.why, tex`$${f.right}$`],
    };
  },
};

// ---------------------------------------------------------------------------------------------
// 3. The lesson
// ---------------------------------------------------------------------------------------------

export default defineSubtopic({
  id: 'g8-egyenletek-egyenlotlensegek-02',
  goals: [
    'szöveges feladatot egyenlettel felírni és megoldani,',
    'számokkal, árakkal, százalékokkal, életkorokkal és szögekkel kapcsolatos feladatokat megoldani,',
    'mozgásos, közös munka és keveréses feladatokat megoldani,',
    'képletből kifejezni egy mennyiséget.',
  ],
  parts: [
    {
      title: 'Szövegből egyenlet',
      steps: [
        {
          type: 'theory',
          title: 'A megoldás lépései',
          body: '1. Jelöld $x$-szel az ismeretlent. 2. Írd fel a többi mennyiséget $x$-szel. 3. Írd fel az egyenletet és oldd meg. 4. Ellenőrizd a szöveg alapján!',
          remember: 'ismeretlen → egyenlet → megoldás → ellenőrzés',
        },
        {
          type: 'check',
          question: {
            prompt: 'Három egymást követő egész szám összege $57$. Melyik egyenlet írja le, ha a legkisebb $x$?',
            answer: textChoice('$x + (x + 1) + (x + 2) = 57$', ['$3x = 57 + 3$', '$x + x + x = 57$', '$x + 1 + 2 = 57$']),
            hint: 'A következő szám mindig eggyel nagyobb.',
            solution: ['A számok $x$, $x + 1$, $x + 2$.', '$3x + 3 = 57$, így $x = 18$: $18 + 19 + 20 = 57$ ✓'],
          },
        },
        { type: 'practice', generator: 'numbers', level: 1, count: 2 },
        { type: 'practice', generator: 'which-equation', level: 1 },
      ],
    },
    {
      title: 'Árak és százalékok',
      steps: [
        {
          type: 'example',
          title: 'Árleszállítás',
          problem: 'Egy cipő árát $20$%-kal csökkentették, most $4\\,800$ dinár. Mennyi volt az eredeti ár?',
          steps: [{ text: 'Az új ár az eredeti $80$%-a: $0,8x = 4\\,800$' }, { text: '$x = 4\\,800 : 0,8 = 6\\,000$' }],
          answer: 'Az eredeti ár $6\\,000$ dinár volt.',
        },
        { type: 'practice', generator: 'price', level: 1, count: 2 },
        { type: 'practice', generator: 'price', level: 2, count: 2 },
      ],
    },
    {
      title: 'Szögek, kerület, életkor',
      steps: [
        { type: 'practice', generator: 'geometry', level: 1 },
        { type: 'practice', generator: 'geometry', level: 2 },
        {
          type: 'example',
          title: 'Életkor',
          problem: 'Apa most $4$-szer annyi idős, mint Bence. $12$ év múlva kétszer annyi idős lesz. Hány éves Bence?',
          steps: [{ text: '$4x + 12 = 2(x + 12)$' }, { text: '$4x + 12 = 2x + 24$, így $2x = 12$, $x = 6$' }],
          answer: 'Bence $6$ éves (apa $24$; $12$ év múlva $36$ és $18$ ✓).',
        },
        { type: 'practice', generator: 'numbers', level: 2 },
        { type: 'practice', generator: 'which-equation', level: 2 },
      ],
    },
    {
      title: 'Mozgás, munka, keverés',
      steps: [
        {
          type: 'theory',
          title: 'Hasznos összefüggések',
          body: 'Mozgás: út = sebesség · idő. Közös munka: egy óra alatt a munka $\\frac{1}{a}$ részét végzi, aki $a$ óra alatt végezne. Keverés: a só mennyisége nem változik.',
          remember: '$s = v \\cdot t$',
        },
        { type: 'practice', generator: 'motion', level: 3, count: 2 },
        { type: 'practice', generator: 'work', level: 3 },
        { type: 'practice', generator: 'mixture', level: 3 },
      ],
    },
    {
      title: 'Képletek átrendezése',
      steps: [
        {
          type: 'example',
          title: 'Képlet átrendezése',
          problem: 'Fejezd ki $b$-t a $K = 2a + 2b$ képletből!',
          steps: [{ text: '$K - 2a = 2b \\quad / :2$' }],
          answer: '$b = \\frac{K - 2a}{2}$',
        },
        { type: 'practice', generator: 'formula', level: 2, count: 3 },
      ],
    },
  ],
  generators: [numbers, price, geometry, motion, work, mixture, whichEquation, formula],
  miniTest: {
    items: [
      { generator: 'numbers', level: 1 },
      { generator: 'which-equation', level: 1 },
      { generator: 'price', level: 2 },
      { generator: 'geometry', level: 1 },
      { generator: 'numbers', level: 2 },
      { generator: 'formula', level: 2 },
      { generator: 'motion', level: 3 },
      { generator: 'work', level: 3 },
    ],
  },
});
