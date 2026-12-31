export type Records = {
  suppliers: {
    id: number;
    name: string;
    taxId: string | null;
    bankAccount: string | null;
  }[];
  orders: {
    id: number;
    supplier: number;
    number: string | null;
    status: "open" | "closed";
    currency: string;
    total: number;
    lines: { ordered: number; received: number }[];
  }[];
  invoices: {
    id: number;
    supplier: number;
    number: string;
    issued: string;
    currency: string;
    total: number;
  }[];
};
export type Unreadable = { unreadable: true };
export type Account =
  | { scheme: "iban"; number: string }
  | {
      scheme: "domestic";
      number: string;
      bankCode: string | null;
      bankName: string | null;
    };
export type Invoice = {
  supplierTaxId: string | Unreadable | null;
  supplierName: string | Unreadable | null;
  bankAccount: Account | Unreadable | null;
  number: string | Unreadable;
  issueDate: string | Unreadable;
  total: { minor: number; currency: string } | Unreadable;
  poNumber: string | Unreadable | null;
  quantities: (number | Unreadable)[];
};
export type Verdict = {
  decision: "auto-accepted" | "needs review" | "on hold";
  reasons: string[];
};

type Supplier = Records["suppliers"][number];
type Order = Records["orders"][number];
type Decision = Verdict["decision"];

const dayInMilliseconds = 86_400_000;
const duplicateWindowInDays = 7;
const reasonsInOrder = [
  "supplier",
  "bank account",
  "duplicate",
  "purchase order",
  "no order named",
  "amount",
  "line items",
  "found by total",
] as const;
type Reason = (typeof reasonsInOrder)[number];
const worstFirst: readonly Decision[] = ["on hold", "needs review"];
const noBank = "no bank";

const isUnreadable = (value: unknown): value is Unreadable =>
  typeof value === "object" && value !== null && "unreadable" in value;

const normalText = (text: string): string =>
  text.normalize("NFC").toLowerCase().replace(/\s+/gu, " ").trim();
const normalNumber = (text: string): string =>
  text.toUpperCase().replace(/[\s\-\u2010-\u2015\u2212./\\_#:]/gu, "");
const normalTaxId = (text: string): string => text.replace(/\D/gu, "");
const normalIban = (text: string): string =>
  text.toUpperCase().replace(/\s/gu, "");
const normalCurrency = (text: string): string => text.trim().toUpperCase();

const onlyOne = <T>(found: readonly T[]): T | undefined =>
  found.length === 1 ? found[0] : undefined;

const withinOneLetter = (left: string, right: string): boolean => {
  const a = [...left];
  const b = [...right];
  let same = 0;
  while (same < a.length && a[same] === b[same]) same += 1;
  const rest = (letters: string[], from: number): string =>
    letters.slice(from).join("");
  const changed = rest(a, same + 1) === rest(b, same + 1);
  const added = rest(a, same + 1) === rest(b, same);
  const missing = rest(a, same) === rest(b, same + 1);
  return changed || added || missing;
};

const findSupplier = (
  invoice: Invoice,
  suppliers: Supplier[],
): Supplier | undefined => {
  const { supplierTaxId, supplierName } = invoice;
  const byTaxId =
    supplierTaxId && !isUnreadable(supplierTaxId)
      ? onlyOne(
          suppliers.filter(
            ({ taxId }) =>
              taxId !== null && normalTaxId(taxId) === supplierTaxId,
          ),
        )
      : undefined;
  if (byTaxId || !supplierName || isUnreadable(supplierName)) return byTaxId;
  const printed = normalText(supplierName);
  return onlyOne(
    suppliers.filter(({ name }) => withinOneLetter(normalText(name), printed)),
  );
};

const sameAccount = (invoice: Invoice, supplier: Supplier): boolean => {
  const { bankAccount } = invoice;
  const recorded = supplier.bankAccount;
  if (bankAccount === null || isUnreadable(bankAccount) || recorded === null)
    return false;
  if (bankAccount.scheme === "iban")
    return normalIban(recorded) === bankAccount.number;
  const bank = bankAccount.bankCode || bankAccount.bankName || noBank;
  return normalText(recorded) === normalText(`${bank} ${bankAccount.number}`);
};

const sameCurrency = (
  left: { currency: string },
  right: { currency: string },
): boolean => normalCurrency(left.currency) === normalCurrency(right.currency);

const isDuplicate = (
  { number, issueDate, total }: Invoice,
  earlier: Records["invoices"][number],
): boolean => {
  const sameNumber =
    !isUnreadable(number) &&
    normalNumber(earlier.number) === normalNumber(number);
  const sameAmount =
    !isUnreadable(total) &&
    sameCurrency(total, earlier) &&
    earlier.total === total.minor;
  const closeInTime =
    !isUnreadable(issueDate) &&
    Math.abs(Date.parse(earlier.issued) - Date.parse(issueDate)) <=
      duplicateWindowInDays * dayInMilliseconds;
  return sameNumber || (sameAmount && closeInTime);
};

const amountMatches = ({ total }: Invoice, order: Order): boolean => {
  if (isUnreadable(total)) return false;
  const difference = Math.abs(total.minor - order.total);
  const fixedTolerance =
    normalCurrency(order.currency) === "VND" ? 10_000 : 100;
  const withinOnePercent = difference * 100 <= Math.abs(order.total);
  return (
    sameCurrency(total, order) &&
    withinOnePercent &&
    difference <= fixedTolerance
  );
};

const linesMatch = (invoice: Invoice, order: Order): boolean =>
  invoice.quantities.length === order.lines.length &&
  order.lines.every(
    ({ ordered, received }, line) =>
      ordered === received && invoice.quantities[line] === ordered,
  );

const verdictOf = (found: ReadonlyMap<Reason, Decision>): Verdict => {
  const decisions = [...found.values()];
  return {
    decision:
      worstFirst.find((decision) => decisions.includes(decision)) ??
      "auto-accepted",
    reasons: reasonsInOrder.filter((reason) => found.has(reason)),
  };
};

export const decide = (invoice: Invoice, records: Records): Verdict => {
  const found = new Map<Reason, Decision>();
  const supplier = findSupplier(invoice, records.suppliers);
  const supplierInQuestion =
    isUnreadable(invoice.supplierTaxId) ||
    (!supplier && isUnreadable(invoice.supplierName));
  if (supplierInQuestion) found.set("supplier", "needs review");
  else if (!supplier) found.set("supplier", "on hold");
  if (isUnreadable(invoice.bankAccount)) found.set("bank account", "on hold");
  if (!supplier) return verdictOf(found);

  if (!sameAccount(invoice, supplier)) found.set("bank account", "on hold");
  if (
    records.invoices.some(
      (earlier) =>
        earlier.supplier === supplier.id && isDuplicate(invoice, earlier),
    )
  ) {
    found.set("duplicate", "on hold");
  } else if (
    [invoice.number, invoice.total, invoice.issueDate].some(isUnreadable)
  ) {
    found.set("duplicate", "needs review");
  }

  const openOrders = records.orders.filter(
    (order) => order.supplier === supplier.id && order.status === "open",
  );
  const { poNumber } = invoice;
  if (
    isUnreadable(poNumber) ||
    (poNumber === null && isUnreadable(invoice.total))
  ) {
    found.set("purchase order", "needs review");
    return verdictOf(found);
  }
  const order = onlyOne(
    openOrders.filter((candidate) =>
      poNumber === null
        ? amountMatches(invoice, candidate)
        : candidate.number !== null &&
          normalNumber(candidate.number) === normalNumber(poNumber),
    ),
  );
  if (!order) {
    found.set(
      poNumber === null ? "no order named" : "purchase order",
      "needs review",
    );
    return verdictOf(found);
  }
  if (poNumber === null) found.set("found by total", "auto-accepted");
  if (!amountMatches(invoice, order)) found.set("amount", "needs review");
  if (!linesMatch(invoice, order)) found.set("line items", "needs review");
  return verdictOf(found);
};
