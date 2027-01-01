import { paperAt, queueAt, standings } from "../desk/address.ts";
import type { Standing } from "../desk/clerk.ts";
import { drawn, placedBy } from "../desk/data.ts";
import {
  capital,
  counted,
  damageOf,
  kindOf,
  languageOf,
  shownOn,
  spelled,
  standingWords,
  totalOn,
} from "../desk/labels.ts";
import { type Counts, countsOf, type Row } from "../desk/queue.ts";
import { InDoubt, Stamp } from "./Marks.tsx";

const onTheDesk = [
  "generated-vn1-000107",
  "generated-receipt-000016",
  "generated-000372",
];
export const aPaperOnHold = "generated-000372";
const rulePage =
  "https://github.com/KaneNguyen03/fair-copy/blob/main/docs/screens.md";

const whatWaits = ({ waitForOne, waitForMore }: Counts): string =>
  waitForOne > 0
    ? `${capital(spelled(waitForOne))} ${waitForOne === 1 ? "waits" : "wait"} for a single answer.`
    : waitForMore > 0
      ? `${capital(spelled(waitForMore))} ${waitForMore === 1 ? "waits" : "wait"} for your answers.`
      : "No decision waits for an answer.";

const smallPicture = (id: string): string =>
  `papers/${placedBy.get(id)?.small ?? ""}`;

const DeskPapers = ({ rows }: { rows: readonly Row[] }) => (
  <ul className="desk">
    {onTheDesk.flatMap((id) => {
      const row = rows.find(({ paper }) => paper.id === id);
      if (row === undefined) {
        return [];
      }
      const { paper, settled } = row;
      return [
        <li key={id} className={`desk-paper desk-${paper.kind}`}>
          <a href={paperAt(id)}>
            <img
              src={smallPicture(id)}
              alt={`${kindOf(paper)}, ${damageOf(paper) ?? "clean"}`}
            />
            <Stamp standing={settled.standing} isLarge />
          </a>
        </li>,
      ];
    })}
  </ul>
);

const Hero = ({ rows, counts }: { rows: readonly Row[]; counts: Counts }) => (
  <section className="hero" aria-labelledby="title">
    <div className="hero-words">
      <h1 className="title" id="title" tabIndex={-1}>
        {capital(spelled(counts.papers))} papers are on the desk.{" "}
        <em>{whatWaits(counts)}</em>
      </h1>
      <p className="lede">
        Two readers have read every paper. Where both give the same value, it
        stands: {counts.alike} of {counts.values} values. You are asked about
        the rest, and each answer is held against the shop's records at once.
      </p>
      <p className="hero-actions">
        <a className="button button-primary" href={paperAt(aPaperOnHold)}>
          Open an invoice on hold
        </a>
      </p>
      <p className="small muted">Your answers stay in this browser.</p>
    </div>
    <DeskPapers rows={rows} />
  </section>
);

const Tally = ({
  rows,
  only,
  open,
}: {
  rows: readonly Row[];
  only: Standing | null;
  open: number;
}) => {
  const some = standings.flatMap((standing) => {
    const count = rows.filter(
      ({ settled }) => settled.standing === standing,
    ).length;
    return count === 0 && only !== standing ? [] : [{ standing, count }];
  });
  return (
    <nav className="tally" aria-label="Papers by how they stand">
      <a href={queueAt()} aria-current={only === null ? "page" : undefined}>
        <span className="label">All</span>
        <strong className="figure">{rows.length}</strong>
        <span className="tally-note">{counted(open, "question")}</span>
      </a>
      {some.map(({ standing, count }) => (
        <a
          key={standing}
          href={queueAt(standing)}
          aria-current={only === standing ? "page" : undefined}
        >
          <Stamp standing={standing} />
          <strong className="figure">{count}</strong>
        </a>
      ))}
    </nav>
  );
};

const rulesOn = ({ settled }: Row): string =>
  capital(
    (settled.decided?.reasons ?? [])
      .filter(({ level }) => level !== "note")
      .map(({ rule, state }) => (state === "told" ? rule : `${rule} ${state}`))
      .filter((one, at, all) => all.indexOf(one) === at)
      .join(" · "),
  );

const PaperRow = ({ row }: { row: Row }) => {
  const { paper, opened, settled } = row;
  const [name, number, total] = [
    shownOn(settled, "supplierName"),
    shownOn(settled, "number"),
    totalOn(settled),
  ];
  const damage = damageOf(paper);
  const rules = rulesOn(row);
  return (
    <li className="row">
      <img
        className="thumb"
        src={smallPicture(paper.id)}
        alt=""
        loading="lazy"
      />
      <div className="row-words">
        <h3 lang={name === null ? undefined : languageOf(opened)}>
          <a href={paperAt(paper.id)}>
            {name === null ? (
              kindOf(paper)
            ) : (
              <InDoubt isAsked={name.isAsked}>{name.text}</InDoubt>
            )}
          </a>
        </h3>
        <p className="row-meta">
          {name === null ? null : `${kindOf(paper)} · `}
          {number === null ? "no number read" : null}
          {number === null ? null : (
            <InDoubt isAsked={number.isAsked}>
              <span className="figure">{number.text}</span>
            </InDoubt>
          )}
          {damage === null ? null : ` · ${damage}`}
          {paper.source === "fatura" ? " · FATURA, CC BY 4.0" : null}
        </p>
        {rules === "" ? null : <p className="row-rules">{rules}</p>}
      </div>
      <p className="row-total figure">
        {total === null ? (
          "no total read"
        ) : (
          <InDoubt isAsked={total.isAsked}>{total.text}</InDoubt>
        )}
      </p>
      <p className="row-open">
        <strong>
          {settled.open.length === 0
            ? "nothing to answer"
            : `${String(settled.open.length)} to answer`}
        </strong>
        {settled.waitsFor.length === 0 ? null : (
          <span>the decision waits for {settled.waitsFor.length}</span>
        )}
      </p>
      <p className="row-stands">
        <Stamp standing={settled.standing} />
      </p>
    </li>
  );
};

const ClosedReceipts = () => {
  const { papers, values, alike } = drawn.closed;
  return (
    <li className="row row-closed">
      <span className="thumb thumb-closed" aria-hidden="true">
        CORD
      </span>
      <div className="row-words">
        <h3>{capital(spelled(papers))} real receipts, closed</h3>
        <p className="row-meta">
          They belong to this queue and stay shut until each has been checked
          for personal data. Both readers agree on {alike} of their {values}{" "}
          values. They are not in the counts above.
        </p>
      </div>
    </li>
  );
};

export const Queue = ({
  rows,
  only,
}: {
  rows: readonly Row[];
  only: Standing | null;
}) => {
  const counts = countsOf(rows);
  const shown = rows.filter(
    ({ settled }) => only === null || settled.standing === only,
  );
  return (
    <>
      <Hero rows={rows} counts={counts} />
      <section aria-labelledby="queue">
        <div className="section-head">
          <h2 id="queue">Queue</h2>
          <p className="small muted">On hold first, then papers with records</p>
        </div>
        <Tally rows={rows} only={only} open={counts.open} />
        {shown.length === 0 && only !== null ? (
          <p className="nothing">
            No paper stands at “{standingWords[only].toLowerCase()}”.{" "}
            <a href={queueAt()}>Show all {rows.length}</a>
          </p>
        ) : null}
        <ul className="ledger">
          {shown.map((row) => (
            <PaperRow key={row.paper.id} row={row} />
          ))}
          {only === null ? <ClosedReceipts /> : null}
        </ul>
        <div className="notes small muted">
          <p>
            These are calibration papers: the readers were tuned on them and 276
            others, so they prove nothing about new ones.{" "}
            <a href={rulePage}>A rule written before the draw</a> picked them,
            not their looks. Our own papers are invented.
          </p>
          <p>{drawn.attribution}</p>
        </div>
      </section>
    </>
  );
};
