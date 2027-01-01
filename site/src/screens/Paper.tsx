import { useEffect, useMemo, useRef, useState } from "react";
import type { Reason } from "@fair-copy/core/reconcile";
import { paperAt, queueAt } from "../desk/address.ts";
import {
  type Answer,
  type Answers,
  type Mark,
  questionAt,
  settle,
  type Settled,
} from "../desk/clerk.ts";
import { drawn, placedBy } from "../desk/data.ts";
import {
  fieldAt,
  hasValue,
  isUnusable,
  nameIn,
  rowIn,
  rowsOf,
} from "../desk/fields.ts";
import { allOf, type Item, itemAt, itemsOf } from "../desk/items.ts";
import {
  capital,
  counted,
  damageOf,
  fieldLabel,
  kindOf,
  languageOf,
  pathLabel,
  phraseOf,
  shownOn,
  spelled,
  totalOn,
} from "../desk/labels.ts";
import type { Placed } from "../desk/papers.ts";
import type { Row } from "../desk/queue.ts";
import { around } from "../desk/region.ts";
import { readable } from "../desk/words.ts";
import { type Give, ItemCard, type Work } from "./Cards.tsx";
import { InDoubt, Stamp } from "./Marks.tsx";
import { type Box, Credit, PageDialog, PageView } from "./Page.tsx";

const Parts = ({ text }: { text: string }) =>
  text.split("; ").map((part, at) => (
    <span className="part" key={at}>
      {part}
    </span>
  ));

const ReasonItem = ({ work, reason }: { work: Work; reason: Reason }) => {
  const { paper } = work.opened;
  const {
    level,
    paper: printed,
    record,
    id,
    unchecked,
  } = readable(reason, "en-GB");
  return (
    <li className={`reason reason-${level}`}>
      <h3>{capital(phraseOf(reason))}</h3>
      <dl>
        <dt>The paper</dt>
        <dd>
          <Parts text={printed} />
        </dd>
        <dt>The record</dt>
        <dd>
          <Parts text={record} />
          {id === null ? null : <span className="muted part">{id}</span>}
        </dd>
      </dl>
      {reason.oneReadingFits ? (
        <p className="small">One reading is the record's account.</p>
      ) : null}
      {reason.waitsFor.length === 0 ? null : (
        <p className="small">
          Waits for{" "}
          {reason.waitsFor.map((input, at) => (
            <span key={input}>
              {at === 0 ? null : ", "}
              {input === "quantities" ? (
                "the quantities"
              ) : (
                <a href={paperAt(paper.id, input)}>
                  {fieldLabel(
                    input,
                    work.opened.merged.document.kind,
                  ).toLowerCase()}
                </a>
              )}
            </span>
          ))}
        </p>
      )}
      {unchecked.length === 0 ? null : (
        <p className="small muted">Not checked: {unchecked.join(", ")}.</p>
      )}
    </li>
  );
};

const sumsOf = (marks: readonly Mark[]): [string, string[]][] => {
  const byReason = new Map<string, string[]>();
  for (const { flag } of marks.filter(
    ({ flag }) => flag.rule !== "value-invalid",
  )) {
    byReason.set(flag.reason, [
      ...(byReason.get(flag.reason) ?? []),
      flag.detail,
    ]);
  }
  return [...byReason];
};

const headingOf = ({ decided, standing }: Settled): string => {
  const holds = (decided?.reasons ?? []).filter(
    ({ level }) => level === "hold",
  ).length;
  return holds > 0
    ? `On hold for ${holds === 1 ? "one reason" : `${spelled(holds)} reasons`}`
    : standing === "matches"
      ? "It matches the shop's records"
      : decided === null
        ? "No records are kept for this paper"
        : "Held against the shop's records";
};

const Why = ({ work }: { work: Work }) => {
  const { settled } = work;
  const reasons = settled.decided?.reasons ?? [];
  const sums = sumsOf(settled.marks);
  return (
    <section
      className={`why${settled.standing === "on hold" ? " why-hold" : ""}`}
      aria-labelledby="why"
    >
      <h2 id="why">{headingOf(settled)}</h2>
      {settled.decided === null ? (
        <p className="small muted">
          Its values are checked against each other and against nothing else.
        </p>
      ) : null}
      {reasons.length === 0 ? null : (
        <ul className="reasons">
          {reasons.map((reason) => (
            <ReasonItem
              key={`${reason.rule} ${reason.state} ${reason.id ?? ""}`}
              work={work}
              reason={reason}
            />
          ))}
        </ul>
      )}
      {sums.length === 0 ? null : (
        <div className="sums">
          <h3>Does not add up</h3>
          <ul>
            {sums.map(([reason, details]) => (
              <li key={reason}>
                <strong>{capital([...new Set(details)].join("; "))}.</strong>{" "}
                <span className="small muted">{reason}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
};

const endOf = ({ standing, decided, marks }: Settled): string => {
  const phrases = (level: string): string =>
    (decided?.reasons ?? [])
      .filter((reason) => reason.level === level)
      .map(phraseOf)
      .join(", ");
  return standing === "on hold"
    ? `It stays on hold: ${phrases("hold")}.`
    : standing === "matches"
      ? "Everything matches the records, so the paper is released."
      : standing === "settled"
        ? "The paper is settled. There is no record to hold it against."
        : marks.length > 0
          ? "It stays to be looked at: it does not add up."
          : `It stays to be looked at: ${phrases("look")}.`;
};

type Given = { key: string; label: string; said: string; paths: string[] };

const saidOf = (answer: Answer, work: Work, path: string): string =>
  "typed" in answer
    ? work.settled.problems.has(path)
      ? `“${answer.typed.trim()}” is not taken, the question stays open`
      : `${answer.typed.trim()}, typed by you`
    : answer.from === "nobody"
      ? "the paper prints none"
      : `${fieldAt(work.settled.document, path)?.text ?? ""}, as reader ${answer.from.toUpperCase()} has it`;

const givenOn = (work: Work): Given[] => {
  const { kind } = work.opened.merged.document;
  const entries = Object.entries(work.answers);
  const isNone = ([path, answer]: [string, Answer]): boolean =>
    "from" in answer &&
    answer.from === "nobody" &&
    rowIn(path) !== null &&
    path !== itemAt(path);
  const columns = new Map<string, string[]>();
  for (const [path] of entries.filter(isNone)) {
    columns.set(nameIn(path), [...(columns.get(nameIn(path)) ?? []), path]);
  }
  const whole = [...columns].filter(([, paths]) => paths.length > 1);
  const taken = new Set(whole.flatMap(([, paths]) => paths));
  return [
    ...whole.map(([name, paths]) => ({
      key: `column.${name}`,
      label: `Column “${fieldLabel(name, kind)}”`,
      said: `the paper prints none on ${counted(paths.length, "line")}`,
      paths,
    })),
    ...entries
      .filter(([path]) => !taken.has(path))
      .map(([path, answer]) => ({
        key: path,
        label: pathLabel(path, kind),
        said:
          path === itemAt(path) && rowIn(path) !== null
            ? "left out: the paper has no such line"
            : saidOf(answer, work, path),
        paths: [path],
      })),
  ];
};

const takenBack = (paths: readonly string[]): Record<string, null> =>
  Object.fromEntries(paths.map((path) => [path, null]));

const Given = ({ work }: { work: Work }) => {
  const given = givenOn(work);
  return given.length === 0 ? null : (
    <section aria-labelledby="given">
      <h2 id="given">Answered by you</h2>
      <ul className="given">
        {given.map(({ key, label, said, paths }) => (
          <li key={key}>
            <strong>{label}</strong>
            <span>{said}</span>
            <button
              type="button"
              className="button button-quiet"
              onClick={() => {
                work.give(takenBack(paths));
              }}
            >
              Take back<span className="visually-hidden">: {label}</span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
};

const cellNames = [
  "description",
  "quantity",
  "unitPrice",
  "discount",
  "taxRate",
  "amount",
];

const Alike = ({ work }: { work: Work }) => {
  const { opened, settled } = work;
  const { kind } = opened.merged.document;
  const isAlike = (path: string): boolean =>
    opened.accepted.has(path) && work.answers[path] === undefined;
  const header = [...opened.accepted].filter(
    (path) => rowIn(path) === null && isAlike(path),
  );
  const rows = rowsOf(opened.merged.document).map((_, row) => row);
  const pathOf = (row: number, name: string): string =>
    `lineItems.${String(row)}.${name}`;
  const columns = cellNames.filter((name) =>
    rows.some((row) => isAlike(pathOf(row, name))),
  );
  const language = languageOf(opened);
  return (
    <details className="alike">
      <summary>
        Both readers agree on {opened.accepted.size} of {opened.values} values
      </summary>
      <p className="small muted">
        They stand without you. If one is wrong, open it and change it.
      </p>
      <dl>
        {header.map((path) => (
          <div key={path}>
            <dt>
              <a href={paperAt(opened.paper.id, path)}>
                {fieldLabel(path, kind)}
              </a>
            </dt>
            <dd lang={language}>{fieldAt(settled.document, path)?.text}</dd>
          </div>
        ))}
      </dl>
      {columns.length === 0 ? null : (
        <div
          className="alike-lines"
          tabIndex={0}
          role="group"
          aria-label="Lines of the table"
        >
          <table>
            <thead>
              <tr>
                <th scope="col">Line</th>
                {columns.map((name) => (
                  <th scope="col" key={name}>
                    {fieldLabel(name, kind)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row}>
                  <th scope="row">{row + 1}</th>
                  {columns.map((name) => {
                    const path = pathOf(row, name);
                    return (
                      <td key={name} lang={language}>
                        {isAlike(path) ? (
                          <a href={paperAt(opened.paper.id, path)}>
                            {fieldAt(opened.merged.document, path)?.text}
                          </a>
                        ) : null}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </details>
  );
};

const Missing = ({ work }: { work: Work }) => {
  const { opened, settled, answers } = work;
  const { kind, fields } = opened.merged.document;
  const asked = new Set(settled.open.map(({ path }) => path));
  const missing = Object.entries(fields).flatMap(([path, { status }]) =>
    ["absent", "not-looked-for"].includes(status) &&
    !asked.has(path) &&
    answers[path] === undefined
      ? [path]
      : [],
  );
  return missing.length === 0 ? null : (
    <p className="small missing">
      <span className="muted">
        Neither reader gives these. If the paper prints one, add it:
      </span>{" "}
      {missing.map((path, at) => (
        <span key={path}>
          {at === 0 ? null : ", "}
          <a href={paperAt(opened.paper.id, path)}>
            {fieldLabel(path, kind).toLowerCase()}
          </a>
        </span>
      ))}
    </p>
  );
};

const Silent = ({ work }: { work: Work }) => {
  const { refused, readings } = work.opened.paper;
  return (["a", "b"] as const).map((reader) =>
    readings[reader] === null ? (
      <p key={reader} className="silent">
        <strong>
          Reader {reader.toUpperCase()} has no reading of this paper
        </strong>
        {refused[reader] === null ? "." : `: ${refused[reader]}.`} So nothing
        stands without you.
      </p>
    ) : null,
  );
};

const againAt = (work: Work, path: string | null): Item | null => {
  const { opened } = work;
  const field = fieldAt(opened.merged.document, path);
  return path === null || field === null
    ? null
    : {
        kind: "field",
        path,
        question: questionAt(
          opened.paper,
          opened.pathIn,
          path,
          "neither reader gives it",
        ),
      };
};

const boxesOn = (
  work: Work,
  numberOf: (path: string) => number,
  asked: ReadonlySet<string>,
): Box[] => {
  const { opened, placed } = work;
  const { kind } = opened.merged.document;
  return opened.merged.places.flatMap(({ path }) => {
    const inA = opened.pathIn(path).a ?? "";
    const places = placed.values[inA] ?? [];
    const [numbered, side = null] = placed.sides[inA] ?? [];
    const field = fieldAt(opened.merged.document, path);
    const isAsked = asked.has(path);
    const number = isAsked ? numberOf(itemAt(path)) : null;
    const label = pathLabel(path, kind);
    const name = isAsked
      ? `Question ${String(number)}, ${label.toLowerCase()}${hasValue(field) && !isUnusable(field) ? "" : ", no value"}`
      : `${label}, ${work.answers[path] === undefined ? "both readers agree" : "answered by you"}`;
    return places.flatMap((place, at) => {
      const region = around([place]);
      return region === null
        ? []
        : [
            {
              path,
              number,
              isFirst: at === 0,
              side: numbered === at ? side : null,
              name,
              region,
            },
          ];
    });
  });
};

const Neighbours = ({ rows, id }: { rows: readonly Row[]; id: string }) => {
  const at = rows.findIndex(({ paper }) => paper.id === id);
  const [before, after] = [rows[at - 1], rows[at + 1]];
  return (
    <p className="neighbours">
      {before === undefined ? null : (
        <a href={paperAt(before.paper.id)}>Previous</a>
      )}
      <span>
        {at + 1} of {rows.length}
      </span>
      {after === undefined ? null : <a href={paperAt(after.paper.id)}>Next</a>}
    </p>
  );
};

const leftOn = ({ open, waitsFor }: Settled): string =>
  `${String(open.length)} to answer${waitsFor.length === 0 ? "" : `, the decision waits for ${String(waitsFor.length)}`}`;

const Head = ({
  row,
  placed,
  toAnswer,
  current,
}: {
  row: Row;
  placed: Placed;
  toAnswer: string | undefined;
  current: string | null;
}) => {
  const { paper, opened, settled } = row;
  const [name, number, total] = [
    shownOn(settled, "supplierName"),
    shownOn(settled, "number"),
    totalOn(settled),
  ];
  const damage = damageOf(paper);
  return (
    <header className="paper-head">
      <div className="paper-name">
        <p className="label">
          {[
            kindOf(paper),
            paper.source === "fatura" ? "FATURA" : "invented",
            ...(damage === null ? [] : [`damaged: ${damage}`]),
            counted(placed.pages.length, "page"),
          ].join(" · ")}
        </p>
        <h1 className="title" id="title" tabIndex={-1}>
          {name === null ? (
            kindOf(paper)
          ) : (
            <span lang={languageOf(opened)}>
              <InDoubt isAsked={name.isAsked}>{name.text}</InDoubt>
            </span>
          )}
        </h1>
        <p className="paper-number">
          {fieldLabel("number", opened.merged.document.kind)}{" "}
          {number === null ? (
            "not read"
          ) : (
            <InDoubt isAsked={number.isAsked}>
              <span className="figure">{number.text}</span>
            </InDoubt>
          )}
        </p>
      </div>
      <div className="paper-stands">
        <Stamp standing={settled.standing} isLarge />
        <p className="small">
          {toAnswer === undefined ? (
            "Nothing left to answer"
          ) : (
            <a href={paperAt(paper.id, toAnswer)}>{leftOn(settled)}</a>
          )}
        </p>
        <p className="figure paper-total">
          {total === null ? (
            "no total read"
          ) : (
            <InDoubt isAsked={total.isAsked}>{total.text}</InDoubt>
          )}
        </p>
      </div>
      <a className="paper-small" href={paperAt(paper.id, current, true)}>
        <img
          src={`papers/${placed.small}`}
          alt={`The whole page${placed.pages.length > 1 ? ", the first of two or more" : ""}`}
        />
        <span>Open large</span>
      </a>
      <div className="head-credit">
        <Credit paper={paper} />
      </div>
    </header>
  );
};

export const Paper = ({
  row,
  rows,
  answers,
  path,
  isPageOpen,
  give,
}: {
  row: Row;
  rows: readonly Row[];
  answers: Answers;
  path: string | null;
  isPageOpen: boolean;
  give: Give;
}) => {
  const { paper, opened, settled } = row;
  const [answered, setAnswered] = useState(0);
  const questions = useRef<HTMLDivElement>(null);
  const placed = placedBy.get(paper.id);
  const atFirst = useMemo(() => {
    const before = settle(opened, {}, drawn.records);
    return allOf(itemsOf(opened, {}, before)).map((item) => item.path);
  }, [opened]);

  useEffect(() => {
    if (answered > 0 || path !== null) {
      questions.current
        ?.querySelector<HTMLElement>(".card-current h3, .end")
        ?.focus();
    }
  }, [answered, path]);

  if (placed === undefined) {
    return null;
  }
  const work: Work = {
    opened,
    placed,
    answers,
    settled,
    give: (given, refusedAt) => {
      give(given);
      if (refusedAt === undefined) {
        setAnswered((count) => count + 1);
      }
      window.location.hash = paperAt(paper.id, refusedAt);
    },
  };
  const grouped = itemsOf(opened, answers, settled);
  const { first, rest, lines } = grouped;
  const items = allOf(grouped);
  const wanted = path === null ? null : itemAt(path);
  const isOpen =
    path === wanted || settled.open.some((question) => question.path === path);
  const listed = isOpen
    ? items.find((item) => item.path === wanted)
    : undefined;
  const again = listed === undefined ? againAt(work, path) : null;
  const current = listed ?? again ?? items[0] ?? null;
  const numbers = [
    ...atFirst,
    ...items.map((item) => item.path).filter((one) => !atFirst.includes(one)),
  ];
  const numberOf = (one: string): number => numbers.indexOf(one) + 1;
  const asked = new Set(settled.open.map((question) => question.path));
  const boxes = boxesOn(work, numberOf, asked);
  const inCurrent = boxes.find((box) => itemAt(box.path) === current?.path);
  const currentPath = path ?? inCurrent?.path ?? null;
  const list = (some: readonly Item[]) => (
    <ol className="cards">
      {some.map((item) => (
        <li key={item.path}>
          <ItemCard
            work={work}
            item={item}
            number={numberOf(item.path)}
            isCurrent={item.path === current?.path}
          />
        </li>
      ))}
    </ol>
  );
  return (
    <>
      <nav className="crumbs small" aria-label="Where you are">
        <a href={queueAt}>Queue</a>
        <span className="figure">{paper.id}</span>
        <Neighbours rows={rows} id={paper.id} />
      </nav>
      <Head
        row={row}
        placed={placed}
        current={currentPath}
        toAnswer={items[0]?.path}
      />
      <div className="paper-grid">
        <PageView
          paper={paper}
          placed={placed}
          boxes={boxes}
          current={currentPath}
          isChosen={path !== null || answered > 0}
        />
        <div className="paper-work">
          <Silent work={work} />
          <Why work={work} />
          <div ref={questions} className="questions">
            <p className="visually-hidden" role="status">
              {answered === 0
                ? ""
                : `Taken. ${counted(settled.open.length, "question")} left.`}
            </p>
            {items.length === 0 && again === null ? null : (
              <p className="small muted">
                Reader A is a text recogniser, reader B a vision model.
              </p>
            )}
            {again === null ? null : (
              <section aria-labelledby="again">
                <h2 id="again">Look again</h2>
                {list([again])}
              </section>
            )}
            {first.length === 0 ? null : (
              <section aria-labelledby="first">
                <h2 id="first">The decision waits for</h2>
                {list(first)}
              </section>
            )}
            {rest.length === 0 ? null : (
              <section aria-labelledby="rest">
                <h2 id="rest">
                  {first.length === 0 ? "To answer" : "Also in question"}
                </h2>
                {list(rest)}
              </section>
            )}
            {lines.length === 0 ? null : (
              <details
                className="lines"
                open={current?.kind === "line"}
                key={`lines ${String(current?.kind === "line")}`}
              >
                <summary>
                  <h2>
                    The table{" "}
                    <span className="muted">
                      {counted(lines.length, "line")} in question
                    </span>
                  </h2>
                </summary>
                {list(lines)}
              </details>
            )}
            {items.length > 0 ? null : (
              <p className="end" tabIndex={-1}>
                <strong>Nothing is left to ask.</strong> {endOf(settled)}{" "}
                <a href={queueAt}>Back to the queue</a>
              </p>
            )}
            <Given work={work} />
          </div>
          <Alike work={work} />
          <Missing work={work} />
        </div>
      </div>
      <PageDialog
        paper={paper}
        placed={placed}
        boxes={boxes}
        current={currentPath}
        isOpen={isPageOpen}
      />
    </>
  );
};
