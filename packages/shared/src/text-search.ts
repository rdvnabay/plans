/**
 * Türkçe metin araması: büyük/küçük harf ve Türkçe karakterden bağımsız ("kurk" → "Kürk", "SAHIN" → "Şahin").
 * Sorgu boşluklarla kelimelere bölünür; her kelime alanlardan birinde geçmelidir (sıra önemsiz).
 */

const FOLD: Record<string, string> = { ç: "c", ğ: "g", ı: "i", i: "i", ö: "o", ş: "s", ü: "u", â: "a", î: "i", û: "u" };

export function foldTurkish(text: string): string {
  return text
    .toLocaleLowerCase("tr-TR")
    .replace(/[çğıiöşüâîû]/g, char => FOLD[char] ?? char)
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

/** Önceden katlanmış alan metniyle (bkz. `foldTurkish`) sorguyu karşılaştırır. */
export function matchesFolded(foldedHaystack: string, query: string): boolean {
  const terms = foldTurkish(query).split(" ").filter(Boolean);
  return terms.every(term => foldedHaystack.includes(term));
}

export function matchesQuery(fields: readonly (string | null | undefined)[], query: string): boolean {
  return matchesFolded(foldTurkish(fields.filter(Boolean).join(" ")), query);
}
