import type { ReactNode } from "react";
import {
  formatAmount,
  formatQuantity,
  formatTaxId,
  type Money,
  type TaxId,
} from "@fair-copy/core";
import { papersAt, scorecardAt } from "../desk/address.ts";
import { type AnyField, fieldAt } from "../desk/fields.ts";
import {
  capital,
  counted,
  fieldLabel,
  pathLabel,
  spelled,
} from "../desk/labels.ts";
import { around } from "../desk/region.ts";
import { damage, gallery } from "../gallery/data.ts";
import { kindsOfDamage } from "../gallery/words.ts";
import { figures } from "../score/data.ts";
import { grouped } from "../score/words.ts";
import { type Followed, followed } from "../walk/data.ts";
import { Stamp } from "./Marks.tsx";
import { SourceOf } from "./Page.tsx";

const repository = "https://github.com/KaneNguyen03/fair-copy/";
const file = (path: string): string => `${repository}blob/main/${path}`;

const ThePage = ({
  one: { placed },
  alt,
  isCut = false,
  children,
}: {
  one: Followed;
  alt: string;
  isCut?: boolean;
  children?: ReactNode;
}) => {
  const [page] = placed.pages;
  return page === undefined ? null : (
    <figure className={isCut ? "how-page how-page-cut" : "how-page"}>
      <div className="how-window">
        <div className="sheet">
          <img
            src={`gallery/${page.picture}`}
            width={page.width}
            height={page.height}
            alt={alt}
          />
          {children}
        </div>
      </div>
      <figcaption className="small muted">
        <SourceOf source="generated" />
      </figcaption>
    </figure>
  );
};

const share = (part: number): string => `${(100 * part).toFixed(3)}%`;

const BoxesOfA = ({ one }: { one: Followed }) =>
  Object.entries(one.placed.values).flatMap(([path, places]) =>
    places.flatMap((place, at) => {
      const region = around([place]);
      return region === null
        ? []
        : [
            <span
              key={`${path} ${String(at)}`}
              className="cut-mark"
              style={{
                left: share(region.left),
                top: share(region.top),
                width: share(region.width),
                height: share(region.height),
              }}
            />,
          ];
    }),
  );

const wrongOn = ({ outcome }: Followed): string[] =>
  outcome.verdicts
    .filter(({ verdict }) => verdict === "wrong" || verdict === "invented")
    .map(({ path }) => path);

const onceAnswered = "Once the person has answered that none is printed";

const Stamps = ({
  first,
  one: { settled, answered },
}: {
  first: string;
  one: Followed;
}) => (
  <dl className="how-ends">
    <div>
      <dt>{first}</dt>
      <dd>
        <Stamp standing={settled.standing} />
      </dd>
    </div>
    <div>
      <dt>{onceAnswered}</dt>
      <dd>
        <Stamp standing={answered.standing} />
      </dd>
    </div>
  </dl>
);

const Head = ({ one }: { one: Followed }) => {
  const { opened, settled } = one;
  const passed = opened.accepted.size;
  const wrong = wrongOn(one).filter((path) => opened.accepted.has(path)).length;
  return (
    <div className="how-head">
      <div className="score-head how-words">
        <h1 className="title" id="title" tabIndex={-1}>
          One invoice, from its picture to the decision.{" "}
          <em>
            {wrong === 0
              ? `All ${String(passed)} printed values passed and are right, and still a person is asked ${settled.open.length === 1 ? "once" : `${spelled(settled.open.length)} times`}.`
              : `${String(passed)} values passed, and ${spelled(wrong)} of them ${wrong === 1 ? "is" : "are"} wrong.`}
          </em>
        </h1>
        {settled.open.some(({ path }) => path === "series") ? (
          <p className="lede">
            Two programs, A and B, read it. B also gave a series, the symbol
            that Vietnamese VAT invoices print beside their number. This invoice
            prints none, and A gave none. So a person is asked.
          </p>
        ) : null}
        <Stamps first="The decision" one={one} />
        <p>
          The invoice and the shop's records are invented. What each step gave
          is what the programs really gave, though not all on one day.
        </p>
      </div>
      <ThePage one={one} alt="The invoice, with a shadow over half of it" />
    </div>
  );
};

const Step = ({
  title,
  code,
  doc,
  children,
}: {
  title: string;
  code: string;
  doc: string;
  children: ReactNode;
}) => (
  <li>
    <h2>{title}</h2>
    <div className="step-in">
      {children}
      <p className="small muted">
        <a href={file(code)}>Code of this step</a>,{" "}
        <a href={file(doc)}>notes on this step</a>.
      </p>
    </div>
  </li>
);

const Drawn = ({ seed, paper, readable }: Followed) => {
  const { kind = "", level = "" } = paper.damage ?? {};
  return (
    <Step
      title="The paper"
      code="batch/src/fair_copy_batch/damage/kinds.py"
      doc="docs/damage.md"
    >
      <p>
        An invented invoice, drawn by our generator from the number {seed} and
        then damaged: {(kindsOfDamage[kind]?.[0] ?? kind).toLowerCase()},{" "}
        {level}. A hash picked it among the development invoices that both
        programs had read, before anybody had looked at how it came out.
      </p>
      <p>
        No score of this site counts it. Only the numbers under its{" "}
        {damage.pages.length} damaged pages, on <a href={papersAt}>Papers</a>,
        stand on it. Our rule's estimate is that{" "}
        {readable.surely === readable.of ? "all" : String(readable.surely)} of
        its {readable.of} values can surely still be read.
      </p>
    </Step>
  );
};

const FileChecked = ({ door }: Followed) => (
  <Step
    title="The file is checked"
    code="batch/src/fair_copy_batch/guard/door.py"
    doc="docs/guard.md"
  >
    <p>
      A file can be broken, enormous or something else than it says. So its
      first bytes, its size and its measures are looked at before any program
      opens it, and it is opened in a process of its own first. This one is a{" "}
      {door.kind.toUpperCase()} of {grouped(door.bytes)} bytes and{" "}
      {grouped(door.width)} by {grouped(door.height)} pixels; up to{" "}
      {grouped(door.mostBytes)} bytes and {grouped(door.mostPixels)} pixels may
      pass.
    </p>
    <p className="small muted">
      This check was built on 31 December 2026, after both programs had read the
      invoice. It has let the same picture in since.
    </p>
  </Step>
);

const runAt = ({ run }: { run: number }): string =>
  `${repository}actions/runs/${String(run)}`;

const dayOf = (started: string): string => `${started.slice(8, 10)} December`;

const ReadByA = ({ one }: { one: Followed }) => (
  <Step
    title="Program A reads the print"
    code="batch/src/fair_copy_batch/mapper/rules.py"
    doc="docs/extractor-a.md"
  >
    <p>
      A is a text recogniser, PP-OCRv5. It found {one.lines} pieces of print.
      Rules of ours made {counted(Object.keys(one.figures.a).length, "value")}{" "}
      of them, each from where its box stands. It read the paper on{" "}
      {dayOf(one.runs.a.started)}, in{" "}
      <a href={runAt(one.runs.a)}>a run on GitHub</a>.
    </p>
    <ThePage
      one={one}
      isCut
      alt="The printed part of the invoice, with a box around the print of each value that A gives"
    >
      <BoxesOfA one={one} />
    </ThePage>
  </Step>
);

const leastSure = ({ figures, paper }: Followed): [string, number] => {
  const given = Object.entries(figures.b)
    .filter(([path]) => fieldAt(paper.readings.b, path)?.text !== undefined)
    .map(([path, [lowest = 0]]): [string, number] => [path, lowest]);
  return given.toSorted(([, one], [, other]) => one - other)[0] ?? ["", 0];
};

const ReadByB = ({ one }: { one: Followed }) => {
  const given = Object.keys(one.figures.b).filter(
    (path) => fieldAt(one.paper.readings.b, path)?.text !== undefined,
  );
  const [path, lowest] = leastSure(one);
  return (
    <Step
      title="Program B looks at the page"
      code="batch/src/fair_copy_batch/vision/form.py"
      doc="docs/extractor-b.md"
    >
      <p>
        B is a vision model, Qwen3-VL-2B. It looked at the same picture, without
        A's words, and filled in one form, the same for every paper. It gave{" "}
        {counted(given.length, "value")}. It was least sure of the{" "}
        {pathLabel(path, "invoice").toLowerCase()}: the lowest probability in it
        is {lowest.toFixed(2)}, where 1 is certain. That figure plays no part in
        the decision. It read the paper on {dayOf(one.runs.b.started)}, in{" "}
        <a href={runAt(one.runs.b)}>another run</a>.
      </p>
      <details className="fold">
        <summary>
          <h3>Its answer, as it gave it</h3>
        </summary>
        <pre tabIndex={0} className="truth-whole">
          {one.answer}
        </pre>
      </details>
    </Step>
  );
};

const textIn = (field: AnyField | null): string | null => field?.text ?? null;

const isTheNumberAgain = (path: string, { paper }: Followed): boolean =>
  path !== "number" &&
  textIn(fieldAt(paper.readings.b, path)) ===
    textIn(fieldAt(paper.readings.b, "number"));

const Merged = ({ one }: { one: Followed }) => {
  const { opened } = one;
  const { a, b } = one.paper.readings;
  const paths = opened.merged.places.map(({ path }) => path);
  return (
    <Step
      title="The two are laid side by side"
      code="core/src/merge.ts"
      doc="docs/merge.md"
    >
      <p>
        Where both give the same value it passes: {opened.accepted.size} of{" "}
        {paths.length}. A person is asked about the rest.
      </p>
      <dl className="asked">
        {opened.questions.map(({ path, a: inA, b: inB }) => (
          <div key={path}>
            <dt>{pathLabel(path, "invoice")}, asked</dt>
            <dd>
              A gives {textIn(inA) ?? "none"}, B gives{" "}
              <span className="figure">{textIn(inB) ?? "none"}</span>.
              {isTheNumberAgain(path, one)
                ? " That is the invoice number once more, and no series. The person answers that none is printed."
                : null}
            </dd>
          </div>
        ))}
      </dl>
      <details className="fold">
        <summary>
          <h3>All {paths.length}, as each program wrote them</h3>
        </summary>
        <table className="truth-table">
          <thead>
            <tr>
              <th scope="col">Value</th>
              <th scope="col">A</th>
              <th scope="col">B</th>
            </tr>
          </thead>
          <tbody>
            {paths.map((path) => {
              const places = opened.pathIn(path);
              return (
                <tr key={path}>
                  <th scope="row">
                    {pathLabel(path, "invoice")}{" "}
                    <span className="muted">
                      {opened.accepted.has(path) ? "passes" : "asked"}
                    </span>
                  </th>
                  <td data-head="A">
                    {textIn(fieldAt(a, places.a)) ?? "none"}
                  </td>
                  <td data-head="B">
                    {textIn(fieldAt(b, places.b)) ?? "none"}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </details>
    </Step>
  );
};

const Checked = ({ settled: { marks } }: Followed) => (
  <Step
    title="The values are checked against each other"
    code="core/src/rules.ts"
    doc="docs/schema.md"
  >
    <p>
      Rules look whether the lines and the tax add up to the total, whether the
      tax fits its rate, whether the dates follow each other and whether the
      check digits of a number are right. They mark, and never change a value.{" "}
      {marks.length === 0 ? (
        <strong>On this paper none of them has anything to say.</strong>
      ) : (
        <strong>
          On this paper {spelled(marks.length)} of them{" "}
          {marks.length === 1 ? "objects" : "object"}:{" "}
          {marks.map(({ flag }) => flag.detail).join("; ")}.
        </strong>
      )}
    </p>
  </Step>
);

const amountOf = (minor: number, currency: string): string =>
  formatAmount({ minor, currency } as Money, "en-GB");

const inFours = (account: string): string =>
  account.replace(/(.{4})(?=.)/gu, "$1 ");

export const recordsFor = ({ settled, records }: Followed) => {
  const { document } = settled;
  const valueOf = (path: string): unknown => fieldAt(document, path)?.value;
  const taxId = (valueOf("supplierTaxId") as { id: string } | undefined)?.id;
  const supplier = records.suppliers.find((one) => one.taxId === taxId);
  const order = records.orders.find(
    ({ number, supplier: of }) =>
      of === supplier?.id &&
      number?.replaceAll(/[\s-]/gu, "") === valueOf("poNumber"),
  );
  const earlier = records.invoices.filter(
    ({ supplier: of }) => of === supplier?.id,
  );
  return { supplier, order, earlier };
};

const Held = ({ one }: { one: Followed }) => {
  const { settled } = one;
  const { supplier, order, earlier } = recordsFor(one);
  const on = (path: string): string =>
    textIn(fieldAt(settled.document, path)) ?? "none";
  const reasons = settled.decided?.reasons ?? [];
  const isOtherName =
    supplier !== undefined &&
    supplier.name !== on("supplierName") &&
    supplier.bankAccount?.replaceAll(" ", "") ===
      on("bankAccount").replaceAll(" ", "");
  const rows: [string, ReactNode, ReactNode][] = [
    [
      "Supplier",
      <>
        {on("supplierName")}, {on("supplierTaxId")}
      </>,
      supplier === undefined ? (
        "none with this tax number"
      ) : (
        <>
          {supplier.name},{" "}
          {supplier.taxId === null
            ? "no number"
            : formatTaxId({ country: "GB", id: supplier.taxId } as TaxId)}
        </>
      ),
    ],
    [
      "Bank account",
      on("bankAccount"),
      inFours(supplier?.bankAccount ?? "none"),
    ],
    [
      "Order",
      `${on("poNumber")}, ${on("total")}`,
      order === undefined
        ? "none with this number"
        : `${order.number ?? ""}, ${order.status}, ${amountOf(order.total, order.currency)}`,
    ],
    [
      "Quantity, line 1",
      on("lineItems.0.quantity"),
      order?.lines[0] === undefined
        ? "none"
        : `ordered ${formatQuantity({ milli: order.lines[0].ordered }, "en-GB")}, received ${formatQuantity({ milli: order.lines[0].received }, "en-GB")}`,
    ],
    [
      "Entered before?",
      on("number"),
      `${counted(earlier.length, "earlier invoice")} of this supplier, ${
        reasons.some(({ rule }) => rule === "duplicate")
          ? "and one looks like this"
          : "none with this number, or with this total within a week"
      }`,
    ],
  ];
  return (
    <Step
      title="The paper is held against the shop's records"
      code="core/src/reconcile.ts"
      doc="docs/reconcile.md"
    >
      <p>
        A supplier is found by its tax number, and by its name only where no
        number helps.
      </p>
      <table className="truth-table">
        <thead>
          <tr>
            <th scope="col">Rule</th>
            <th scope="col">The paper</th>
            <th scope="col">The record</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(([rule, paper, record]) => (
            <tr key={rule}>
              <th scope="row">{rule}</th>
              <td data-head="The paper">{paper}</td>
              <td data-head="The record">{record}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {isOtherName ? (
        <p>
          <strong>The names differ, and the rule lets that pass,</strong> since
          the tax number and the bank account are the ones on record. We set
          this trap on purpose. It tests that a supplier is found by its number
          and not by its name, and the right outcome is a match. The other name
          is reported nowhere, and a bookkeeper may want to know of it.
        </p>
      ) : null}
      <p>
        {reasons.length === 0
          ? "None of the rules objects."
          : `${capital(spelled(reasons.length))} of the rules ${reasons.length === 1 ? "objects" : "object"}.`}
      </p>
    </Step>
  );
};

const Decided = ({ one }: { one: Followed }) => {
  const { open, marks, decided } = one.settled;
  const objections = decided?.reasons.length ?? 0;
  return (
    <Step
      title="The decision"
      code="site/src/desk/clerk.ts"
      doc="docs/screens.md"
    >
      <p>
        {marks.length === 0 && objections === 0 && open.length > 0 ? (
          <>
            {capital(spelled(open.length))}{" "}
            {open.length === 1 ? "reading is" : "readings are"} open, and that
            alone sends the invoice to a person.{" "}
          </>
        ) : null}
        A mark in step 6 or an objection in step 7 would have done the same. The
        gravest objections, such as another bank account than the one on record,
        put an invoice on hold.
      </p>
      <Stamps first="Now" one={one} />
    </Step>
  );
};

const Truth = ({ one }: { one: Followed }) => {
  const { opened, settled } = one;
  const wrong = wrongOn(one);
  const passed = wrong.filter((path) => opened.accepted.has(path));
  const named = (paths: readonly string[]): string =>
    paths.map((path) => fieldLabel(path, "invoice").toLowerCase()).join(", ");
  return (
    <Step
      title="Against the truth"
      code="evals/src/document.ts"
      doc="docs/metrics.md"
    >
      <p>
        The generator knows what it printed.{" "}
        {passed.length === 0
          ? `All ${String(opened.accepted.size)} values that passed are right.`
          : `Of the ${String(opened.accepted.size)} values that passed ${spelled(passed.length)} ${passed.length === 1 ? "is" : "are"} wrong: ${named(passed)}.`}{" "}
        {wrong.length > passed.length ? (
          <>
            B also gives a{" "}
            {named(wrong.filter((path) => !passed.includes(path)))}, which the
            paper does not print. A gives none, so it did not pass, and a person
            is asked {settled.open.length === 1 ? "once" : "again"}.
          </>
        ) : null}{" "}
        <strong>
          That is what it costs on an easy paper: half of our{" "}
          {gallery.questions.papers} papers in calibration leave{" "}
          {gallery.questions.half} questions or more.
        </strong>
      </p>
      <p>
        One paper proves nothing. <a href={scorecardAt}>The scorecard</a> counts{" "}
        {figures.papers.read} others. <a href={papersAt}>The papers</a> show{" "}
        {spelled(gallery.papers.length)} others, from calibration, on which a
        value passed that our key calls wrong. Those on real receipts are
        counted there and not shown.
      </p>
    </Step>
  );
};

export const How = ({ one = followed() }: { one?: Followed }) => (
  <>
    <Head one={one} />
    <ol className="steps">
      <Drawn {...one} />
      <FileChecked {...one} />
      <ReadByA one={one} />
      <ReadByB one={one} />
      <Merged one={one} />
      <Checked {...one} />
      <Held one={one} />
      <Decided one={one} />
      <Truth one={one} />
    </ol>
  </>
);
