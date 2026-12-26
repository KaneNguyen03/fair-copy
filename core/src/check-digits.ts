import type { BankAccount, TaxId } from "./document.generated.ts";

const weighted = (digits: string, weights: readonly number[]): number =>
  [...digits].reduce(
    (total, digit, index) => total + Number(digit) * (weights[index] ?? 0),
    0,
  );

export const vietnamCheckDigit = (firstNine: string): string | null => {
  const check =
    10 - (weighted(firstNine, [31, 29, 23, 19, 17, 13, 7, 5, 3]) % 11);
  return check === 10 ? null : String(check);
};

export const luhnValid = (digits: string): boolean =>
  [...digits].reverse().reduce((total, digit, index) => {
    const doubled = Number(digit) * (index % 2 === 1 ? 2 : 1);
    return total + (doubled > 9 ? doubled - 9 : doubled);
  }, 0) %
    10 ===
  0;

export const britishVatChecksum = (nine: string): number =>
  weighted(nine, [8, 7, 6, 5, 4, 3, 2, 10, 1]) % 97;

export const ibanValid = (iban: string): boolean => {
  let remainder = 0;
  for (const character of iban.slice(4) + iban.slice(0, 4)) {
    const value = /\d/.test(character)
      ? character
      : String(character.charCodeAt(0) - 55);
    for (const digit of value) {
      remainder = (remainder * 10 + Number(digit)) % 97;
    }
  }
  return remainder === 1;
};

export const routingValid = (nine: string): boolean =>
  /^\d{9}$/.test(nine) &&
  weighted(nine, [3, 7, 1, 3, 7, 1, 3, 7, 1]) % 10 === 0;

const taxIdFormats: Record<NonNullable<TaxId["country"]>, RegExp> = {
  VN: /^(?:\d{2}(?!0{7})\d{7}\d(?:(?!000)\d{3})?|\d{12})$/,
  ID: /^\d{15,16}$/,
  GB: /^(?:\d{9}|\d{12}|GD[0-4]\d{2}|HA[5-9]\d{2})$/,
  US: /^\d{9}$/,
};

export const taxIdWellFormed = (taxId: TaxId): boolean | null =>
  taxId.country ? taxIdFormats[taxId.country].test(taxId.id) : null;

export const taxIdCheckDigitHolds = (taxId: TaxId): boolean | null => {
  const { country, id } = taxId;
  if (!taxIdWellFormed(taxId)) {
    return null;
  }
  if (country === "VN" && (id.length === 10 || id.length === 13)) {
    return vietnamCheckDigit(id.slice(0, 9)) === id[9];
  }
  if (country === "ID" && id.length === 15) {
    return luhnValid(id.slice(0, 9));
  }
  if (country === "ID" && id.startsWith("0")) {
    return luhnValid(id.slice(0, 10));
  }
  if (country === "GB" && /^\d+$/.test(id)) {
    const checksum = britishVatChecksum(id.slice(0, 9));
    return Number(id.slice(0, 3)) >= 100
      ? [0, 42, 55].includes(checksum)
      : checksum === 0;
  }
  return null;
};

export const bankAccountHolds = (account: BankAccount): boolean | null => {
  if (account.scheme === "iban") {
    return ibanValid(account.number);
  }
  if (account.country === "GB" && account.bankCode !== null) {
    return /^\d{6}$/.test(account.bankCode) && /^\d{8}$/.test(account.number);
  }
  if (account.country === "US" && account.bankCode !== null) {
    return routingValid(account.bankCode);
  }
  return null;
};
