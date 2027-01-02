import type { ReactNode } from "react";
import { capital } from "../desk/labels.ts";
import { figures } from "../score/data.ts";
import {
  aloneOn,
  type ByReader,
  damageLevels,
  type Figure,
  type Figures,
  type Line as Side,
  type Opened,
  type Share,
  type Source,
  type SourceName,
  sourceNames,
} from "../score/figures.ts";
import {
  additionsSaid,
  along,
  between,
  counted,
  fewerWritten,
  fieldTitle,
  grouped,
  hasFewer,
  hasMore,
  inHundred,
  level,
  lineWords,
  moreRead,
  percent,
  scaleTop,
  shareOf,
  shownOf,
  sourceTitles,
  span,
  whyNoShare,
  withoutBSaid,
} from "../score/words.ts";
import { Attribution } from "./Page.tsx";

const docs = "https://github.com/KaneNguyen03/fair-copy/blob/main/";
const inThree = ["cord", "fatura", "ours"] as const;
type OfThree = (typeof inThree)[number];

const Interval = ({
  share,
  isNamedAbove = false,
}: {
  share: Share;
  isNamedAbove?: boolean;
}) => (
  <span>
    <span className={isNamedAbove ? "visually-hidden" : undefined}>
      {level}
      <span className="visually-hidden"> interval</span>:{" "}
    </span>
    {span(share)}
    {share.approximate ? ", approximate" : ""}
  </span>
);

const Amount = ({
  figure,
  isNamedAbove = false,
}: {
  figure: Figure;
  isNamedAbove?: boolean;
}) => {
  const why = whyNoShare(figure);
  return "lower" in figure ? (
    <>
      <span className="amount">{percent(figure)}</span>{" "}
      <span className="backing">
        <span>{shownOf(figure)}</span>{" "}
        <Interval share={figure} isNamedAbove={isNamedAbove} />
      </span>
    </>
  ) : figure.of === 0 ? (
    <span className="backing">{why}</span>
  ) : (
    <>
      <span className="amount">{shownOf(figure)}</span>
      {why === null ? null : <span className="backing"> {why}</span>}
    </>
  );
};

const Lane = ({
  name,
  figure,
  aim,
  top,
  line,
  isPart = false,
  children,
}: {
  name: string;
  figure: Share;
  aim: number;
  top: number;
  line: Side;
  isPart?: boolean;
  children?: ReactNode;
}) => (
  <li className={isPart ? "lane lane-part" : "lane"}>
    <span className="lane-name">{name}</span>
    <Amount figure={figure} />
    <span className="lane-track" aria-hidden="true">
      <span className="lane-aim" style={{ left: along(aim, top) }} />
      <span
        className="lane-range"
        style={{
          left: along(figure.lower, top),
          width: along(figure.upper - figure.lower, top),
        }}
      />
      <span
        className="lane-mark"
        style={{ left: along(shareOf(figure), top) }}
      />
    </span>
    <span className="lane-side small muted">
      {children}
      <span
        className={
          line === "over" || line === "under" ? "visually-hidden" : undefined
        }
      >
        {capital(lineWords[line])}.
      </span>
    </span>
  </li>
);

const ticks = [0, 0.25, 0.5, 0.75, 1];

const Faults = ({ aim, sources, printedAsAdditions }: Figures) => {
  const top = scaleTop(sourceNames.map((name) => sources[name].faults));
  return (
    <figure className="faults">
      <figcaption>
        Not right, of the values that pass without a person and that our answer
        key can judge
      </figcaption>
      <p className="small muted">
        <span className="aim-key" aria-hidden="true" />
        The line stands at {inHundred(aim)}%, the most that our plan allows over
        all papers. By source it is a comparison. Not right is a misread value,
        and one where the key has nothing.
      </p>
      <ul className="lanes">
        {sourceNames.map((name) => (
          <Lane
            key={name}
            name={sourceTitles[name]}
            figure={sources[name].faults}
            aim={aim}
            top={top}
            line={sources[name].line}
            isPart={name === "vietnamese"}
          >
            {name === "cord" ? (
              <>
                {additionsSaid(
                  sources.cord.faults,
                  printedAsAdditions.test,
                )}{" "}
              </>
            ) : null}
          </Lane>
        ))}
      </ul>
      <p className="axis" aria-hidden="true">
        {ticks.map((tick) => (
          <span key={tick}>{inHundred(tick * top)}%</span>
        ))}
      </p>
    </figure>
  );
};

const heldSaid = (count: number): string =>
  count === 0
    ? ""
    : `On ${grouped(count)} nothing is left open, and ${
        count === 1
          ? "it is on hold: its"
          : `${count === 2 ? "both" : "all"} are on hold: their`
      } bank account is not the one on record. `;

const Top = ({ papers, headline }: Figures) => (
  <div className="score-head">
    <h1 className="title" id="title" tabIndex={-1}>
      What both readers give alike passes without a person.{" "}
      <em>
        On our own papers it is {headline.ours}, on the papers of others it{" "}
        {headline.others}.
      </em>
    </h1>
    <p className="lede">
      <strong>
        No paper of the {papers.read} goes through without a person.
      </strong>{" "}
      {heldSaid(papers.withoutAQuestion)}Half of the papers have{" "}
      {counted(papers.questions, "question", "questions")} or fewer.
    </p>
  </div>
);

const WhatWasRead = ({ papers, sources }: Figures) => (
  <section className="score-read" aria-labelledby="read">
    <h2 id="read">What was read</h2>
    <p>
      These results come from {papers.read} test documents:{" "}
      {sources.cord.papers} real Indonesian shop receipts (CORD, scored on sums
      and lines only), {sources.fatura.papers} synthetic invoices on layouts
      copied from real ones (FATURA), and {sources.ours.papers} invoices,
      receipts and orders that we generated and damaged by software. Supplier
      matching is tested on generated records only.
    </p>
    <p className="small muted">
      {papers.sealed} more are sealed until the end. Not here yet: receipts
      photographed by the author, and papers printed, folded and photographed.
    </p>
  </section>
);

const Row = ({
  name,
  figure,
  children,
}: {
  name: string;
  figure: Figure;
  children?: ReactNode;
}) => (
  <div>
    <dt>{name}</dt>
    <dd>
      <Amount figure={figure} /> {children}
    </dd>
  </div>
);

type Kind = { what: string; note: string; isReal: boolean };

const kindOf = ({ papers, sources }: Figures): Record<SourceName, Kind> => ({
  cord: {
    what: "Real · Indonesian shops, CORD",
    note: "The source labels no date and no shop.",
    isReal: true,
  },
  fatura: {
    what: "Synthetic · layouts copied from real ones",
    note: "No line of a table is labelled, and its labels disagree with its own pages on many dates and totals.",
    isReal: false,
  },
  ours: {
    what: "Synthetic · damaged by software",
    note: "We drew them, and we wrote the rules that read them. They show what damage does, and not the variety of real paper.",
    isReal: false,
  },
  vietnamese: {
    what: `Synthetic · part of the ${String(sources.ours.papers)}`,
    note: `All ${String(papers.heldOut)} papers of a layout that no rule had seen are among them.`,
    isReal: false,
  },
});

const Passed = ({ passes, faults, beyondTheKey }: Source) => {
  const elsewhere = faults.of - passes.right;
  return (
    <span className="small muted note">
      {grouped(faults.of)} that the key can judge pass
      {elsewhere === 0
        ? ""
        : `: the ${grouped(passes.right)} above, and ${grouped(elsewhere)} where the key has nothing`}
      .
      {beyondTheKey === 0
        ? ""
        : ` ${grouped(beyondTheKey)} more pass that it cannot judge.`}
    </span>
  );
};

const Block = ({ name, all }: { name: SourceName; all: Figures }) => {
  const source = all.sources[name];
  const { what, note, isReal } = kindOf(all)[name];
  return (
    <section
      className={isReal ? "block block-real" : "block"}
      aria-labelledby={`source-${name}`}
    >
      <header>
        <p className="label">{what}</p>
        <h3 id={`source-${name}`}>
          {sourceTitles[name]}{" "}
          <span className="muted">{source.papers} papers</span>
        </h3>
      </header>
      <dl>
        <Row name="Printed values read right" figure={source.read}>
          {name === "cord" ? (
            <span className="small note">
              The readers may have seen these receipts in training: this is no
              accuracy on unseen papers.
            </span>
          ) : null}
        </Row>
        <Row name="Pass without a person" figure={source.passes}>
          {source.untold === 0 ? null : (
            <span className="small muted note">
              Neither reader gives {grouped(source.untold)} of those printed,
              and nobody is asked.
            </span>
          )}
        </Row>
        <Row name="Not right, of what passes" figure={source.faults}>
          {name === "cord" ? (
            <span className="small muted note">
              {additionsSaid(source.faults, all.printedAsAdditions.test)}
            </span>
          ) : null}
          <Passed {...source} />
          <span className="small muted note">
            On calibration {percent(source.onCalibration)},{" "}
            <Interval share={source.onCalibration} />;{" "}
            {name === "cord"
              ? additionsSaid(
                  source.onCalibration,
                  all.printedAsAdditions.calibration,
                )
              : `${shownOf(source.onCalibration)}.`}
          </span>
        </Row>
        <Row name="Papers read wholly right" figure={source.whole} />
        <Row
          name="Papers on which nothing is left open"
          figure={source.withoutAQuestion}
        >
          {name === "cord" ? (
            <span className="small muted note">
              None can pass: this project withholds their texts.
              {all.papers.openForTheirTextsAlone === 0
                ? ""
                : ` On ${grouped(all.papers.openForTheirTextsAlone)} nothing else is open.`}
            </span>
          ) : null}
        </Row>
      </dl>
      <p className="caveat">{note}</p>
    </section>
  );
};

const Blocks = (all: Figures) => (
  <section className="score" aria-labelledby="sources">
    <h2 id="sources">Source by source</h2>
    <p className="small muted">
      The same five figures in the same order. Sources are not added up.{" "}
      <a href={`${docs}docs/metrics.md`}>How a value is counted as right</a>.
      The plan sets its gate over all papers, at most {inHundred(all.aim)}% not
      right of what passes and the key can judge, and there it is{" "}
      {percent(all.overAll)}: {shownOf(all.overAll)},{" "}
      <Interval share={all.overAll} />. {grouped(all.sources.ours.faults.of)} of
      these values are on our own papers.
    </p>
    <div className="blocks">
      {sourceNames.map((name) => (
        <Block key={name} name={name} all={all} />
      ))}
    </div>
    <p className="small muted">
      <Attribution of="cord" />
    </p>
  </section>
);

type Line = {
  title: string;
  says?: string | null;
  adds?: string | null;
  figures: readonly Figure[];
};

const Table = ({
  name,
  heads,
  lines,
}: {
  name: string;
  heads: readonly string[];
  lines: readonly Line[];
}) => (
  <table className="figures">
    <caption>
      {name}
      {lines.some(({ figures: cells }) =>
        cells.some((one) => "lower" in one),
      ) ? (
        <span className="muted">, with {level} intervals</span>
      ) : null}
    </caption>
    <thead>
      <tr>
        <td />
        {heads.map((head) => (
          <th scope="col" key={head}>
            {head}
          </th>
        ))}
      </tr>
    </thead>
    <tbody>
      {lines.map(({ title, says = null, adds = null, figures: cells }) => (
        <tr key={title}>
          <th scope="row">
            {title}
            {says === null ? null : <span className="says">{says}</span>}
            {adds === null ? null : <span className="adds">{adds}</span>}
          </th>
          {cells.map((figure, at) => (
            <td key={heads[at]} data-head={heads[at]}>
              <Amount figure={figure} isNamedAbove />
            </td>
          ))}
        </tr>
      ))}
    </tbody>
  </table>
);

const ByReaders = ({
  name,
  rows,
}: {
  name: string;
  rows: {
    title: string;
    by: ByReader;
    says?: string | null;
    adds?: string | null;
  }[];
}) => (
  <Table
    name={name}
    heads={["A alone", "B alone", "Both"]}
    lines={rows.map(({ title, by, says, adds }) => ({
      title,
      says: says ?? null,
      adds: adds ?? null,
      figures: [by.a, by.b, by.merge],
    }))}
  />
);

const Fold = ({ title, children }: { title: string; children: ReactNode }) => (
  <details className="fold">
    <summary>
      <h3>{title}</h3>
    </summary>
    <div className="fold-in">{children}</div>
  </details>
);

const WithoutB = ({
  on = "test",
  ...all
}: Figures & { on?: keyof Figures["withoutB"] }) => {
  const says = withoutBSaid(all, on);
  return says === null ? null : <p className="small muted">{says}</p>;
};

const Told = ({ figure }: { figure: Share }) => (
  <>
    {percent(figure)}, {shownOf(figure)}, <Interval share={figure} />
  </>
);

const OneAlone = (all: Figures) => (
  <Fold title="What one reader alone could let pass">
    <p>
      A value passes here by its reader's own score: for A the lowest of the
      lines it came from, for B the lowest probability inside it. The threshold
      is drawn for at most {inHundred(all.aim)}% not right, on other papers than
      it is read on. These are the {grouped(all.papers.calibration)} papers of
      calibration.
    </p>
    <ByReaders
      name="Passes, and how much of it is not right"
      rows={aloneOn.flatMap((name) => {
        const title = name === "all" ? "All papers" : sourceTitles[name];
        const { passes, faults } = all.alone[name];
        return [
          { title: `${title}: would pass`, by: passes },
          {
            title: `${title}: not right of it`,
            by: faults,
            adds:
              name === "cord" && "lower" in faults.merge
                ? `Both: ${additionsSaid(faults.merge, all.printedAsAdditions.calibration)}`
                : null,
          },
        ];
      })}
    />
    <p className="small muted">
      All papers are read by one threshold, as both readers together have one
      rule. Each source has one of its own beneath, which favours the one
      reader: no program knows where a paper comes from. On receipts, printed
      additions count as faults for one reader too.{" "}
      <a href={`${docs}docs/merge.md#one-reader-alone`}>How it was counted</a>
    </p>
    <p>
      Of A's {grouped(all.alone.ours.faults.a.right)} faults on our own papers{" "}
      {grouped(all.aOnOurs.vietnamese.faults.right)} stand on the{" "}
      {all.aOnOurs.vietnamese.papers} Vietnamese invoices, which are read by a
      threshold drawn without them: of what passes there{" "}
      <Told figure={all.aOnOurs.vietnamese.faults} />, is not right. On the{" "}
      {all.aOnOurs.largest.papers} English papers of the largest group{" "}
      <Told figure={all.aOnOurs.largest.passes} />, would pass, and of these{" "}
      <Told figure={all.aOnOurs.largest.faults} />, are not right. Both together
      need no threshold: of what they let pass on the Vietnamese invoices{" "}
      <Told figure={all.sources.vietnamese.onCalibration} />, is not right.
    </p>
    <WithoutB {...all} on="calibration" />
  </Fold>
);

const TwoReaders = (all: Figures) => {
  const { sources } = all;
  const rowsOf = (
    by: (source: Source) => ByReader,
    says: (by: ByReader) => string | null,
  ) =>
    sourceNames.map((name) => ({
      title: sourceTitles[name],
      by: by(sources[name]),
      says: says(by(sources[name])),
    }));
  return (
    <section className="score" aria-labelledby="readers">
      <h2 id="readers">Why two readers</h2>
      <p>
        <strong>
          Of A alone or of B alone no value may pass without a person; where
          both give the same it may, and that is{" "}
          {between(sourceNames.map((name) => sources[name].passes))} of 100
          printed values, by source.
        </strong>{" "}
        That no value of one reader passes is our choice, and calibration bears
        it out: by its own scores and one threshold over all papers A alone lets
        less pass than both and misses the {inHundred(all.aim)}%, and B alone
        lets nothing pass.
      </p>
      <p>
        A is PP-OCRv5, a text recogniser, with our rules; B is Qwen3-VL-2B, a
        vision model. Where they differ, A's value is taken until a person
        answers. Where one of them alone does better, the row says so, here and
        in the tables further down.
      </p>
      <ByReaders
        name="Printed values read right"
        rows={rowsOf(({ readRight }) => readRight, moreRead)}
      />
      <WithoutB {...all} />
      <OneAlone {...all} />
      <Fold title="What two readers cost">
        <ByReaders
          name="Written where the key has nothing"
          rows={rowsOf(({ writtenIn }) => writtenIn, fewerWritten)}
        />
        <p className="small muted">
          A person is asked about each of these, except where both readers write
          the same.
        </p>
        <ByReaders
          name="Papers read wholly right"
          rows={rowsOf(({ readWhole }) => readWhole, hasMore)}
        />
        <WithoutB {...all} />
      </Fold>
    </section>
  );
};

const matchedSaid = (count: number): string | null =>
  count === 0
    ? null
    : `On ${count === 1 ? "this one" : `each of the ${grouped(count)}`} a reading is still in question`;

const Records = (all: Figures) => {
  const { records } = all;
  const released = records.wronglyReleasedAfterAnswers;
  const other = records.rightForOtherReasons;
  return (
    <section className="score" aria-labelledby="records">
      <h2 id="records">Against the shop's records</h2>
      <p>
        <strong>No real document has records.</strong> These are{" "}
        {records.papers} invoices of our own from {records.suppliers} suppliers,
        against records that a program dealt. The intervals are drawn by
        supplier.
      </p>
      <ByReaders
        name="Held, released and decided"
        rows={[
          {
            title: "A changed bank account is held",
            by: records.bank,
            says: hasMore(records.bank),
          },
          {
            title: "Released, and must not be",
            by: records.wronglyReleased,
            says: hasFewer(records.wronglyReleased),
          },
          {
            title: "The right decision at once",
            by: records.right,
            says: hasMore(records.right),
          },
        ]}
      />
      <p>
        Of the {grouped(records.right.merge.right)} that both together decide
        rightly at once, {grouped(other.merge)} are right for another reason
        than their case's; of A's {grouped(records.right.a.right)} it is{" "}
        {grouped(other.a)}, and of B's {grouped(records.right.b.right)} it is{" "}
        {grouped(other.b)}.
      </p>
      <p>
        After right answers to what both together ask,{" "}
        {shownOf(records.rightAfterAnswers)} decisions are right,{" "}
        <Interval share={records.rightAfterAnswers} />, and{" "}
        {released === 0 ? "nothing is" : counted(released, "is", "are")}{" "}
        released that must not be.
      </p>
      <WithoutB {...all} />
      <Fold title="What is asked and what is held for nothing">
        <ByReaders
          name="Held and asked"
          rows={[
            {
              title: "A second copy is held",
              by: records.copy,
              says: hasMore(records.copy),
            },
            {
              title: "Held, and need not be",
              by: records.wronglyHeld,
              says: hasFewer(records.wronglyHeld),
            },
            {
              title: "Found to match the records, of those that do",
              by: records.matched,
              says: hasMore(records.matched),
              adds: matchedSaid(records.matched.merge.right),
            },
            {
              title: "Decided without a question",
              by: records.withoutAQuestion,
              says: hasMore(records.withoutAQuestion),
            },
          ]}
        />
        <p className="small muted">
          One reader alone is taken at its word, so it has less to ask.
        </p>
        <WithoutB {...all} />
      </Fold>
    </section>
  );
};

const plot = { left: 30, right: 290, top: 22, bottom: 122 };
const across = (share: number): number =>
  plot.left + share * (plot.right - plot.left);
const up = (share: number): number =>
  plot.bottom - share * (plot.bottom - plot.top);
const point = (x: number, y: number): string =>
  `${across(x).toFixed(1)} ${up(y).toFixed(1)}`;

const Curve = ({ name, opened }: { name: OfThree; opened: Opened }) => {
  const { papers, faults, found, at } = opened;
  const [, half] = at;
  const end = (found.at(-1) ?? 0) / faults;
  const line = [0, ...found].map((count, opens) =>
    point(opens / papers, count / faults),
  );
  return (
    <figure className="curve">
      <figcaption>
        {sourceTitles[name]}{" "}
        <span className="backing">
          {papers} papers, {grouped(faults)} faults
        </span>
      </figcaption>
      <svg viewBox="0 0 300 145" fontSize={11} aria-hidden="true">
        <text x={0} y={10}>
          faults found, %
        </text>
        {[0, 0.5, 1].map((tick) => (
          <g key={tick}>
            <line
              className="curve-grid"
              x1={plot.left}
              x2={plot.right}
              y1={up(tick)}
              y2={up(tick)}
            />
            <text x={plot.left - 6} y={up(tick) + 4} textAnchor="end">
              {inHundred(tick)}
            </text>
          </g>
        ))}
        <path className="curve-any" d={`M${point(0, 0)}L${point(1, end)}`} />
        <path className="curve-line" d={`M${line.join("L")}`} />
        {half === undefined ? null : (
          <circle cx={across(0.5)} cy={up(shareOf(half))} r={4} />
        )}
        <text x={plot.left} y={138} textAnchor="middle">
          0
        </text>
        <text x={across(0.5)} y={138} textAnchor="middle">
          papers opened
        </text>
        <text x={plot.right} y={138} textAnchor="end">
          {papers}
        </text>
      </svg>
    </figure>
  );
};

const openedNames = ["A quarter", "Half", "Three quarters", "All"];

const OpenedPapers = ({ opened, papers }: Figures) => (
  <Fold title="How many papers must be opened">
    <p>
      Whoever opens the half with the most questions, and answers rightly, finds{" "}
      {between(inThree.flatMap((name) => opened[name].at.slice(1, 2)))} of 100
      faults; a half drawn at random would find about half. Whoever opens every
      paper misses those that passed, and the{" "}
      {grouped(papers.untoldOnCalibration)} printed values that neither reader
      gives, which the curve does not count.
    </p>
    <div className="curves">
      {inThree.map((name) => (
        <Curve key={name} name={name} opened={opened[name]} />
      ))}
    </div>
    <Table
      name="Faults found by papers opened"
      heads={inThree.map((name) => sourceTitles[name])}
      lines={openedNames.map((title, row) => ({
        title,
        figures: inThree.flatMap((name) => opened[name].at.slice(row, row + 1)),
      }))}
    />
    <p className="small muted">
      The papers with the most questions come first; the dotted line is an order
      drawn at random. These are the {papers.calibration} papers of calibration:
      test's curve is drawn when the sealed papers are opened. On receipts,
      printed additions count as faults here too.
    </p>
  </Fold>
);

const Fields = ({ fields }: Figures) => (
  <Fold title="Field by field">
    <Table
      name="Printed values read right"
      heads={inThree.map((name) => sourceTitles[name])}
      lines={fields.map(({ field, in: on }) => ({
        title: fieldTitle(field),
        figures: inThree.map((name) => on[name]),
      }))}
    />
    <p className="small muted">
      What both together give, accepted or asked about. An approximate interval
      stands on few suppliers and holds the true share less often than it says.
    </p>
  </Fold>
);

const levelNames = { light: "Light", medium: "Medium", heavy: "Heavy" };

const damageRows = [
  ["Printed values read right", "read"],
  ["Pass without a person", "passes"],
  ["Not right, of what passes", "faults"],
] as const;

const Damage = ({ damage }: Figures) => (
  <Fold title="By level of damage">
    <Table
      name="Our own papers"
      heads={damageLevels.map(
        (one) => `${levelNames[one]}, ${String(damage[one].papers)} papers`,
      )}
      lines={damageRows.map(([title, which]) => ({
        title,
        figures: damageLevels.map((one) => damage[one][which]),
      }))}
    />
    <p className="small muted">
      Damage may have made more values unreadable. They are not counted here:{" "}
      {damage.light.unsure} on the light papers, {damage.medium.unsure} on the
      medium and {damage.heavy.unsure} on the heavy.
    </p>
  </Fold>
);

const NotSaid = ({ papers, sources }: Figures) => (
  <section className="score" aria-labelledby="not-said">
    <h2 id="not-said">What these figures do not say</h2>
    <ul className="not-said small">
      <li>How good this is on a real invoice: none is among the papers.</li>
      <li>
        That test was a blind trial. What both readers together give was scored
        there once, with everything frozen, but each reader's own results there
        were known.{" "}
        <a href={`${docs}docs/evals/test-looks.md`}>Every look at test</a>
      </li>
      <li>
        Anything new where calibration is named: the rule was chosen on{" "}
        {papers.fitted} of its {papers.calibration} papers.
      </li>
      <li>
        That all the rest is asked about: neither reader gives{" "}
        {grouped(papers.untold)} printed values, {grouped(sources.cord.untold)}{" "}
        of them on real receipts, and nobody is asked about those.
      </li>
      <li>
        How likely a single value is to be right. Where both readers agree, the
        program is as sure of a receipt as of our own papers, and it should not
        be.
      </li>
      <li>
        What an instruction printed on a paper does to a reader:{" "}
        {papers.withAnInstruction} papers carry one, too few for a share.{" "}
        <a href={`${docs}docs/guard.md`}>How that is guarded</a>
      </li>
    </ul>
    <p className="small muted">
      Every figure on this page comes from{" "}
      <a href="https://github.com/KaneNguyen03/fair-copy/tree/main/evals/results">
        the results files
      </a>
      , which are made again from committed readings at each change, with no
      model running; but for the sealed papers, which are counted in{" "}
      <a href={`${docs}docs/golden/sets.json`}>the list of the sets</a>.
    </p>
  </section>
);

export const Scorecard = ({ all = figures }: { all?: Figures }) => (
  <>
    <div className="score-top">
      <Top {...all} />
      <Faults {...all} />
      <WhatWasRead {...all} />
    </div>
    <Blocks {...all} />
    <TwoReaders {...all} />
    <Records {...all} />
    <section className="score" aria-labelledby="detail">
      <h2 id="detail">In detail</h2>
      <div>
        <OpenedPapers {...all} />
        <Fields {...all} />
        <Damage {...all} />
      </div>
    </section>
    <NotSaid {...all} />
  </>
);
