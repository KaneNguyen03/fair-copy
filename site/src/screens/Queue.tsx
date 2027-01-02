import { type MouseEvent, useRef } from "react";
import { paperAt, scorecardAt } from "../desk/address.ts";
import { drawn, placedBy, smallPicture } from "../desk/data.ts";
import {
  capital,
  counted,
  damageOf,
  kindOf,
  languageOf,
  shownOn,
  phraseOf,
  spelled,
  totalOn,
} from "../desk/labels.ts";
import { headlineOf } from "../desk/headline.ts";
import { type Counts, countsOf, type Row } from "../desk/queue.ts";
import { InDoubt, Stamp } from "./Marks.tsx";
import { Attribution } from "./Page.tsx";

const onTheDesk = [
  "generated-vn1-000107",
  "generated-receipt-000016",
  "generated-000372",
];
const firstOnHold = "generated-000372";
const rulePage =
  "https://github.com/KaneNguyen03/fair-copy/blob/main/docs/screens.md";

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
              {...smallPicture(placedBy.get(id))}
              alt={`${kindOf(paper)}, ${damageOf(paper) ?? "clean"}`}
            />
            <Stamp standing={settled.standing} isLarge />
          </a>
        </li>,
      ];
    })}
  </ul>
);

const nextOf = (rows: readonly Row[]): { id: string; says: string } | null => {
  const held = rows.filter(({ settled }) => settled.standing === "on hold");
  const hold = held.find(({ paper }) => paper.id === firstOnHold) ?? held[0];
  const open = rows.find(({ settled }) => settled.open.length > 0);
  return hold !== undefined
    ? { id: hold.paper.id, says: "Open an invoice on hold" }
    : open !== undefined
      ? { id: open.paper.id, says: "Open the next paper" }
      : null;
};

const Hero = ({ rows, counts }: { rows: readonly Row[]; counts: Counts }) => {
  const next = nextOf(rows);
  const headline = headlineOf(rows);
  return (
    <section className="hero" aria-labelledby="title">
      <div className="hero-words">
        <h1 className="title" id="title" tabIndex={-1}>
          {headline.desk} <em>{headline.next}</em>
        </h1>
        <p className="lede">
          Two models have read every paper: a text recogniser and a vision
          model. Where both give the same value, it stands: {counts.alike} of{" "}
          {counts.values} values. You are asked about the rest. Where the shop
          has a value on record, your answer is held against it at once.
        </p>
        {next === null ? null : (
          <p>
            <a className="button button-primary" href={paperAt(next.id)}>
              {next.says}
            </a>
          </p>
        )}
        <p className="small muted">Your answers stay in this browser.</p>
      </div>
      <DeskPapers rows={rows} />
    </section>
  );
};

const phrasesOn = ({ settled }: Row): string =>
  capital(
    [
      ...new Set(
        (settled.decided?.reasons ?? [])
          .filter(({ level }) => level !== "note")
          .map(phraseOf),
      ),
    ].join(" · "),
  );

const PaperRow = ({
  row,
  toCredit,
}: {
  row: Row;
  toCredit: (event: MouseEvent) => void;
}) => {
  const { paper, opened, settled } = row;
  const [name, number, total] = [
    shownOn(settled, "supplierName"),
    shownOn(settled, "number"),
    totalOn(settled),
  ];
  const damage = damageOf(paper);
  const phrases = phrasesOn(row);
  return (
    <li className="row">
      <img
        className="thumb"
        {...smallPicture(placedBy.get(paper.id))}
        alt=""
        loading="lazy"
      />
      <div className="row-words">
        <h4>
          <a href={paperAt(paper.id)}>
            {name === null ? (
              kindOf(paper)
            ) : (
              <InDoubt isAsked={name.isAsked}>
                <span lang={languageOf(opened)}>{name.text}</span>
              </InDoubt>
            )}
          </a>
        </h4>
        <p className="row-meta">
          {name === null ? null : `${kindOf(paper)} · `}
          {number === null ? "no number read" : null}
          {number === null ? null : (
            <InDoubt isAsked={number.isAsked}>
              <span className="figure">{number.text}</span>
            </InDoubt>
          )}
          {damage === null ? null : ` · ${damage}`}
          {paper.source === "fatura" ? (
            <>
              {" · "}
              <a className="row-credit" href="#credit" onClick={toCredit}>
                FATURA, CC BY 4.0
              </a>
            </>
          ) : null}
        </p>
        {phrases === "" ? null : <p className="row-phrases">{phrases}</p>}
      </div>
      <p className="row-total figure">
        {total === null ? (
          "no total read"
        ) : (
          <InDoubt isAsked={total.isAsked}>{total.text}</InDoubt>
        )}
      </p>
      <div className="row-state">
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
      </div>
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
        <h4>{capital(spelled(papers))} real receipts, closed</h4>
        <p className="row-meta">
          They belong to this queue and stay shut until each has been checked
          for personal data. Both readers agree on {alike} of their {values}{" "}
          values. They are not in the other counts.
        </p>
      </div>
    </li>
  );
};

const groups: {
  title: string;
  holds: (row: Row) => boolean;
}[] = [
  {
    title: "On hold",
    holds: ({ settled }) => settled.standing === "on hold",
  },
  {
    title: "Held against the shop's records",
    holds: ({ paper, settled }) =>
      paper.hasRecords && settled.standing !== "on hold",
  },
  {
    title: "No records to hold them against",
    holds: ({ paper }) => !paper.hasRecords,
  },
];

const doneOn = (rows: readonly Row[], { open }: Counts): string => {
  const count = (standing: string): number =>
    rows.filter(({ settled }) => settled.standing === standing).length;
  const [released, settled] = [count("matches"), count("settled")];
  return [
    `${counted(open, "question")} open`,
    ...(released === 0 ? [] : [`${String(released)} released`]),
    ...(settled === 0 ? [] : [`${String(settled)} settled`]),
  ].join(" · ");
};

export const Queue = ({ rows }: { rows: readonly Row[] }) => {
  const counts = countsOf(rows);
  const credit = useRef<HTMLParagraphElement>(null);
  const toCredit = (event: MouseEvent): void => {
    event.preventDefault();
    credit.current?.scrollIntoView({ block: "center" });
    credit.current?.focus({ preventScroll: true });
  };
  return (
    <>
      <Hero rows={rows} counts={counts} />
      <section aria-labelledby="queue">
        <div className="section-head">
          <h2 id="queue">Queue</h2>
          <p className="small muted">{doneOn(rows, counts)}</p>
        </div>
        {groups.map(({ title, holds }, at) => {
          const some = rows.filter(holds);
          const isLast = at === groups.length - 1;
          return some.length === 0 && !isLast ? null : (
            <section
              key={title}
              className="group"
              aria-labelledby={`group-${String(at)}`}
            >
              <h3 id={`group-${String(at)}`}>
                {title} <span className="muted">{some.length}</span>
              </h3>
              <ul className="ledger">
                {some.map((row) => (
                  <PaperRow key={row.paper.id} row={row} toCredit={toCredit} />
                ))}
                {isLast ? <ClosedReceipts /> : null}
              </ul>
            </section>
          );
        })}
        <div className="notes small muted">
          <p>
            These sixteen are calibration papers: on them and 184 others it was
            set when a reading may stand without a person, and how two readings
            become one. So they prove nothing about new papers;{" "}
            <a href={scorecardAt}>the scorecard</a> says what others showed.{" "}
            <a href={rulePage}>A rule written before the draw</a> picked them,
            not their looks. Our own papers are invented, as the shop's records
            are, and drawn by this project, MIT.
          </p>
          <p id="credit" ref={credit} tabIndex={-1}>
            <Attribution of="fatura" />
          </p>
          <p>
            <Attribution of="cord" />
          </p>
        </div>
      </section>
    </>
  );
};
