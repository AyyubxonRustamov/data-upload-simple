const latinToCyrl: Record<string, string> = {
  "G'": 'Ғ',
  "g'": 'ғ',
  "o'": 'ў',
  "O'": 'Ў',
  'G`': 'Ғ',
  'g`': 'ғ',
  'o`': 'ў',
  'O`': 'Ў',
  "'": 'ъ',
  '`': 'ъ',
  ye: 'е',
  Ye: 'Е',
  yu: 'ю',
  Yu: 'Ю',
  YU: 'Ю',
  ya: 'я',
  YA: 'Я',
  Ya: 'Я',
  yo: 'ё',
  Yo: 'Ё',
  YO: 'Ё',
  b: 'б',
  ch: 'ч',
  ts: 'ц',
  sh: 'ш',
  shch: 'щ',
  iu: 'ю',
  a: 'а',
  c: 'ц',
  d: 'д',
  e: 'е',
  f: 'ф',
  g: 'г',
  h: 'х',
  i: 'и',
  j: 'ж',
  k: 'к',
  l: 'л',
  m: 'м',
  n: 'н',
  o: 'о',
  p: 'п',
  q: 'қ',
  r: 'р',
  s: 'с',
  t: 'т',
  u: 'у',
  v: 'в',
  w: 'уа',
  x: 'х',
  y: 'й',
  z: 'з',
  B: 'Б',
  CH: 'Ч',
  TS: 'Ц',
  SH: 'Ш',
  SHCH: 'Щ',
  IU: 'Ю',
  A: 'А',
  C: 'Ц',
  D: 'Д',
  E: 'Е',
  F: 'Ф',
  G: 'Г',
  H: 'Х',
  I: 'И',
  J: 'Ж',
  K: 'К',
  L: 'Л',
  M: 'М',
  N: 'Н',
  O: 'О',
  P: 'П',
  Q: 'Қ',
  R: 'Р',
  S: 'С',
  T: 'Т',
  U: 'У',
  V: 'В',
  W: 'УА',
  X: 'Х',
  Y: 'Й',
  Z: 'З',
};

const cyrlToLatin: Record<string, string> = {
  Ғ: 'G`',
  ғ: 'g`',
  ў: 'o`',
  Ў: 'O`',
  ъ: '`',
  е: 'e',
  Е: 'E',
  ю: 'iu',
  Ю: 'IU',
  я: 'ya',
  Я: 'Ya',
  ё: 'yo',
  Ё: 'YO',
  б: 'b',
  ч: 'ch',
  ц: 'c',
  ш: 'sh',
  щ: 'shch',
  й: 'y',
  а: 'a',
  д: 'd',
  ф: 'f',
  г: 'g',
  х: 'h',
  и: 'i',
  ж: 'j',
  к: 'k',
  л: 'l',
  м: 'm',
  н: 'n',
  о: 'o',
  п: 'p',
  қ: 'q',
  р: 'r',
  с: 's',
  т: 't',
  у: 'u',
  в: 'v',
  уа: 'w',
  кс: 'x',
  з: 'z',
  Б: 'B',
  Ч: 'CH',
  Ц: 'C',
  Ш: 'SH',
  Щ: 'SHCH',
  Й: 'Y',
  А: 'A',
  Д: 'D',
  Ф: 'F',
  Г: 'G',
  Х: 'H',
  И: 'I',
  Ж: 'J',
  К: 'K',
  Л: 'L',
  М: 'M',
  Н: 'N',
  О: 'O',
  П: 'P',
  Қ: 'Q',
  Р: 'R',
  С: 'S',
  Т: 'T',
  У: 'U',
  В: 'V',
  УА: 'W',
  КС: 'X',
  З: 'Z',
};

export const textLatinToCyrl = (string: string, translateInsideTicks?: boolean, toUpperCase?: boolean) => {
  if (typeof string !== 'string') {
    return '';
  }

  let answer = '';
  let insideTicks = false;
  for (let i = 0; i < string.length; i++) {
    const str = string[i];

    if (str === '`' || (str === '"' && !translateInsideTicks)) {
      insideTicks = !insideTicks;
      answer += str;
      continue;
    }

    if (insideTicks) {
      answer += str;
      continue;
    }

    const nextChar = string[i + 1]?.toLocaleLowerCase(); // ? orqali xavfsiz chaqirilmoqda

    if (str.toLocaleLowerCase() === 's' && nextChar === 'h') {
      answer += 'ш';
      i++;
      continue;
    }
    if (str.toLocaleLowerCase() === 'y' && nextChar === 'o') {
      answer += 'ё';
      i++;
      continue;
    }
    if (str.toLocaleLowerCase() === 'y' && nextChar === 'a') {
      answer += 'я';
      i++;
      continue;
    }
    if (str.toLocaleLowerCase() === 'c' && nextChar === 'h') {
      answer += 'ч';
      i++;
      continue;
    }

    if (str === ' ') {
      answer += ' ';
    }

    if (latinToCyrl[str]) {
      answer += latinToCyrl[str];
    } else if (cyrlToLatin[str]) {
      answer += str;
    }
  }

  if (toUpperCase) {
    answer = answer.toLocaleUpperCase();
  }

  return !!answer ? answer : '';
};


export const textCyrlToLatin = (string: string) => {
  if (typeof string !== 'string') {
    return '';
  }

  let answer = '';
  for (const str of string) {
    if (cyrlToLatin[str]) {
      answer = answer + cyrlToLatin[str];
    } else if (latinToCyrl[str]) {
      answer = answer + str;
    }
  }

  return !!answer ? answer : '';
};

export const isLatin = (text: string): boolean => {
  if (typeof text !== 'string') return false;
  // Checks if it has at least one Latin letter and no Cyrillic letters
  return /[A-Za-z]/.test(text) && !/[\u0400-\u04FF]/.test(text);
};

export const isCyrill = (text: string): boolean => {
  if (typeof text !== 'string') return false;
  // Checks if it has at least one Cyrillic letter and no Latin letters
  return /[\u0400-\u04FF]/.test(text) && !/[A-Za-z]/.test(text);
};
