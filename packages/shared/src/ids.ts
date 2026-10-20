/**
 * İstemcide üretilen kimlikler. Sunucu kimlikleri GUID olduğu için çevrimdışı oluşturulan kayıtlar da
 * UUID biçiminde üretilir; böylece kayıt sonradan aynı kimlikle gönderilir.
 */

const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function isUuid(value: string): boolean {
  return uuidPattern.test(value);
}

function format(hex: string, version: string): string {
  // Sürüm ve varyant bitleri RFC 4122 biçimine uysun diye sabitlenir.
  const variant = ((parseInt(hex[16]!, 16) & 0x3) | 0x8).toString(16);
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${version}${hex.slice(13, 16)}-${variant}${hex.slice(17, 20)}-${hex.slice(20, 32)}`;
}

/** Rastgele UUID (v4). Güvenlik amaçlı değildir; yalnızca kayıt kimliği içindir. */
export function createUuid(): string {
  const bytes = new Uint8Array(16);
  const cryptoApi = (globalThis as { crypto?: { getRandomValues?: (array: Uint8Array) => Uint8Array } }).crypto;
  if (cryptoApi?.getRandomValues) cryptoApi.getRandomValues(bytes);
  else for (let index = 0; index < bytes.length; index += 1) bytes[index] = Math.floor(Math.random() * 256);
  return format(Array.from(bytes, byte => byte.toString(16).padStart(2, "0")).join(""), "4");
}

/** cyrb128: hızlı, kriptografik olmayan 128 bit karma. */
function hash128(value: string): number[] {
  let h1 = 1779033703;
  let h2 = 3144134277;
  let h3 = 1013904242;
  let h4 = 2773480762;
  for (let index = 0; index < value.length; index += 1) {
    const code = value.charCodeAt(index);
    h1 = h2 ^ Math.imul(h1 ^ code, 597399067);
    h2 = h3 ^ Math.imul(h2 ^ code, 2869860233);
    h3 = h4 ^ Math.imul(h3 ^ code, 951274213);
    h4 = h1 ^ Math.imul(h4 ^ code, 2716044179);
  }
  h1 = Math.imul(h3 ^ (h1 >>> 18), 597399067);
  h2 = Math.imul(h4 ^ (h2 >>> 22), 2869860233);
  h3 = Math.imul(h1 ^ (h3 >>> 17), 951274213);
  h4 = Math.imul(h2 ^ (h4 >>> 19), 2716044179);
  h1 ^= h2 ^ h3 ^ h4;
  h2 ^= h1;
  h3 ^= h1;
  h4 ^= h1;
  return [h1, h2, h3, h4].map(part => part >>> 0);
}

/** Metinden her seferinde aynı UUID'yi türetir (ör. eski yerel kimlikleri ya da "kural@gün" örneklerini çevirmek için). */
export function uuidFromString(value: string): string {
  return format(
    hash128(value)
      .map(part => part.toString(16).padStart(8, "0"))
      .join(""),
    "5"
  );
}

/** UUID değilse aynı metinden türetilmiş UUID'ye çevirir. */
export function toUuid(value: string): string {
  return isUuid(value) ? value.toLowerCase() : uuidFromString(value);
}
