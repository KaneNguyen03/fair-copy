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
export type Invoice = {
  supplierTaxId: string | null;
  supplierName: string | null;
  bankAccount: string | null;
  number: string;
  issueDate: string;
  total: { minor: number; currency: string };
  poNumber: string | null;
  quantities: number[];
};
export type Verdict = {
  decision: "auto-accepted" | "needs review" | "on hold";
  reasons: string[];
};

type Supplier = Records["suppliers"][number];
type Order = Records["orders"][number];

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
const holding: readonly Reason[] = ["supplier", "bank account", "duplicate"];
const noteOnly: Reason = "found by total";

const normalName = (text: string): string =>
  text.normalize("NFC").toLowerCase().replace(/\s+/gu, " ").trim();
const normalNumber = (text: string): string =>
  text.toUpperCase().replace(/[\s\-./\\_#:]/gu, "");
const normalTaxId = (text: string): string => text.replace(/\D/gu, "");
const normalAccount = (text: string): string =>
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
  const byTaxId = supplierTaxId
    ? onlyOne(
        suppliers.filter(
          ({ taxId }) => taxId !== null && normalTaxId(taxId) === supplierTaxId,
        ),
      )
    : undefined;
  if (byTaxId || !supplierName) return byTaxId;
  const printed = normalName(supplierName);
  return onlyOne(
    suppliers.filter(({ name }) => withinOneLetter(normalName(name), printed)),
  );
};

const sameAccount = (invoice: Invoice, supplier: Supplier): boolean =>
  invoice.bankAccount !== null &&
  supplier.bankAccount !== null &&
  normalAccount(supplier.bankAccount) === invoice.bankAccount;

const sameCurrency = (
  invoice: Invoice,
  record: { currency: string },
): boolean =>
  normalCurrency(record.currency) === normalCurrency(invoice.total.currency);

const isDuplicate = (
  invoice: Invoice,
  earlier: Records["invoices"][number],
): boolean => {
  const sameNumber = normalNumber(earlier.number) === invoice.number;
  const sameAmount =
    sameCurrency(invoice, earlier) && earlier.total === invoice.total.minor;
  const apart = Math.abs(
    Date.parse(earlier.issued) - Date.parse(invoice.issueDate),
  );
  return (
    sameNumber ||
    (sameAmount && apart <= duplicateWindowInDays * dayInMilliseconds)
  );
};

const amountMatches = (invoice: Invoice, order: Order): boolean => {
  const difference = Math.abs(invoice.total.minor - order.total);
  const fixedTolerance =
    normalCurrency(order.currency) === "VND" ? 10_000 : 100;
  const withinOnePercent = difference * 100 <= Math.abs(order.total);
  return (
    sameCurrency(invoice, order) &&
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

const verdictOf = (found: ReadonlySet<Reason>): Verdict => {
  const reasons = reasonsInOrder.filter((reason) => found.has(reason));
  if (reasons.some((reason) => holding.includes(reason)))
    return { decision: "on hold", reasons };
  if (reasons.some((reason) => reason !== noteOnly))
    return { decision: "needs review", reasons };
  return { decision: "auto-accepted", reasons };
};

export const decide = (invoice: Invoice, records: Records): Verdict => {
  const supplier = findSupplier(invoice, records.suppliers);
  if (!supplier) return verdictOf(new Set<Reason>(["supplier"]));

  const found = new Set<Reason>();
  if (!sameAccount(invoice, supplier)) found.add("bank account");
  if (
    records.invoices.some(
      (earlier) =>
        earlier.supplier === supplier.id && isDuplicate(invoice, earlier),
    )
  ) {
    found.add("duplicate");
  }

  const openOrders = records.orders.filter(
    (order) => order.supplier === supplier.id && order.status === "open",
  );
  const { poNumber } = invoice;
  const order = onlyOne(
    openOrders.filter((candidate) =>
      poNumber === null
        ? amountMatches(invoice, candidate)
        : candidate.number !== null &&
          normalNumber(candidate.number) === poNumber,
    ),
  );
  if (!order) {
    found.add(poNumber === null ? "no order named" : "purchase order");
    return verdictOf(found);
  }
  if (poNumber === null) found.add("found by total");
  if (!amountMatches(invoice, order)) found.add("amount");
  if (!linesMatch(invoice, order)) found.add("line items");
  return verdictOf(found);
};
