const rnd = (len: number): string =>
  Array.from({ length: len }, () => Math.floor(Math.random() * 10)).join("");

export const makeId = (): string => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);

export const makeRef = (): string => {
  const d = new Date();
  const p = (n: number) => String(n).padStart(2, "0");
  return `MD${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}${rnd(8)}`;
};

/** Token PLN simulasi: 20 digit, dikelompokkan 4-4-4-4-4. */
export const makePlnToken = (): string =>
  Array.from({ length: 5 }, () => rnd(4)).join("-");
