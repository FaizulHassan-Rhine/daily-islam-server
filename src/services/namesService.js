import { names } from "../data/names.js";

export function listNames({ q } = {}) {
  let items = names;
  if (q) {
    const needle = String(q).toLowerCase();
    items = items.filter(
      (n) =>
        n.transliteration.toLowerCase().includes(needle) ||
        n.meaning.en.toLowerCase().includes(needle) ||
        n.meaning.bn.includes(q) ||
        n.arabic.includes(q) ||
        String(n.number) === needle
    );
  }
  return items;
}

export function getName(number) {
  return names.find((n) => n.number === Number(number)) || null;
}

export function getNameOfDay(date = new Date()) {
  const day = Math.floor(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()) / 86400000);
  return names[day % names.length];
}
