import type { Document } from "@fair-copy/core";
import type { FormEvent, ReactNode } from "react";
import { paperAt } from "../desk/address.ts";
import { smallPicture } from "../desk/data.ts";
import {
  type Answer,
  type Answers,
  lineFromB,
  type Opened,
  type Question,
  type Settled,
  withoutColumn,
} from "../desk/clerk.ts";
import { type AnyField, fieldAt, hasValue, rowIn } from "../desk/fields.ts";
import type { Item } from "../desk/items.ts";
import {
  capital,
  counted,
  fieldLabel,
  languageOf,
  meaningOf,
  noneOn,
  noValueIn,
  pathLabel,
  refusalOf,
  whyWords,
} from "../desk/labels.ts";
import type { Placed, Reader } from "../desk/papers.ts";
import { shownFor, tableOf } from "../desk/places.ts";
import { WithNames } from "./Marks.tsx";
import { LineCut, PlaceCut, TableCut } from "./Page.tsx";

export type Given = Readonly<Record<string, Answer | null>>;

export type Work = {
  opened: Opened;
  placed: Placed;
  answers: Answers;
  settled: Settled;
  chosen: string | null;
  give: (given: Given) => void;
};

export const typedAt = (path: string): string => `typed-${path}`;

const snippet = (field: AnyField | null): string | null =>
  field?.text === undefined || field.text === "" ? null : field.text;

const Reading = ({
  reader,
  field,
  label,
  language,
  take,
}: {
  reader: Reader;
  field: AnyField | null;
  label: string;
  language: string | undefined;
  take: () => void;
}) => {
  const name = reader.toUpperCase();
  const text = snippet(field);
  if (!hasValue(field)) {
    return (
      <p className="reading reading-none">
        <span className="label">{name} reads</span>
        {field === null || text === null ? (
          "nothing"
        ) : (
          <span className="reading-refused">
            <s lang={language}>{text}</s>, {noValueIn(field)}
          </span>
        )}
      </p>
    );
  }
  return (
    <button type="button" className="reading" onClick={take}>
      <span className="label">{name} reads</span>
      <span className="reading-text" lang={language}>
        {text ?? "a value"}
      </span>
      <span className="reading-take">
        Take {name}'s<span className="visually-hidden"> for {label}</span>
      </span>
    </button>
  );
};

const Typing = ({
  work,
  path,
  label,
}: {
  work: Work;
  path: string;
  label: string;
}) => {
  const field = typedAt(path);
  const answer = work.answers[path];
  const typed = answer !== undefined && "typed" in answer ? answer.typed : "";
  const problem = work.settled.problems.get(path);
  const use = (event: FormEvent<HTMLFormElement>): void => {
    event.preventDefault();
    const text = new FormData(event.currentTarget).get("typed");
    work.give({ [path]: { typed: typeof text === "string" ? text : "" } });
  };
  return (
    <form className="typing" onSubmit={use} noValidate>
      <label htmlFor={field}>
        Or type it<span className="visually-hidden">: {label}</span>
      </label>
      <input
        id={field}
        name="typed"
        autoComplete="off"
        defaultValue={typed}
        aria-invalid={problem !== undefined}
        aria-describedby={
          problem === undefined ? undefined : `${field}-problem`
        }
      />
      <button type="submit" className="button">
        Use
      </button>
      {problem === undefined ? null : (
        <p className="problem" id={`${field}-problem`}>
          Not taken: {refusalOf(problem)}. The question stays open until you
          mend it or take it back.
        </p>
      )}
    </form>
  );
};

const onRecord = (
  { settled: { decided } }: Work,
  path: string,
): { record: string; id: string | null }[] =>
  (decided?.reasons ?? []).filter(
    ({ waitsFor, record }) =>
      waitsFor.some((input) => input === path) && record !== "",
  );

const Ways = ({
  work,
  question: { path, a, b },
}: {
  work: Work;
  question: Question;
}) => {
  const { opened, give } = work;
  const label = fieldLabel(path, opened.merged.document.kind).toLowerCase();
  const language = languageOf(opened);
  return (
    <>
      <div className="readings">
        {([a, b] as const).map((field, at) => {
          const reader = at === 0 ? "a" : "b";
          return (
            <Reading
              key={reader}
              reader={reader}
              field={field}
              label={label}
              language={language}
              take={() => {
                give({ [path]: { from: reader } });
              }}
            />
          );
        })}
      </div>
      <div className="other-ways">
        <Typing work={work} path={path} label={label} />
        <button
          type="button"
          className="button button-quiet"
          onClick={() => {
            give({ [path]: { from: "nobody" } });
          }}
        >
          The paper {noneOn(path)}
          <span className="visually-hidden">: {label}</span>
        </button>
      </div>
    </>
  );
};

const Larger = ({ work, path }: { work: Work; path: string }) => (
  <p className="small">
    <a href={paperAt(work.opened.paper.id, path, true)}>Open the page large</a>
  </p>
);

const Sight = ({ work, path }: { work: Work; path: string }) => {
  const { opened, placed } = work;
  const shown = shownFor(opened, placed, path);
  const label = fieldLabel(path, opened.merged.document.kind);
  const large = paperAt(opened.paper.id, path, true);
  return shown.kind === "place" ? (
    <PlaceCut
      placed={placed}
      places={shown.places}
      name={`${label} on the paper, where reader A found it`}
    />
  ) : shown.kind === "table" ? (
    <>
      <TableCut placed={placed} strips={shown.strips} />
      <Larger work={work} path={path} />
    </>
  ) : (
    <div className="no-place">
      <a className="no-place-page" href={large}>
        <img {...smallPicture(placed)} alt="The whole page, open it large" />
      </a>
      <p>
        No place is known for this one: only reader A names places.{" "}
        <a href={large}>Look for it on the page</a>
      </p>
    </div>
  );
};

const meaningAt = (path: string): string => `meaning-${path}`;

const Meaning = ({ path, kind }: { path: string; kind: Document["kind"] }) => {
  const meaning = meaningOf(path, kind);
  return meaning === null ? null : (
    <p className="small" id={meaningAt(path)}>
      {meaning}
    </p>
  );
};

const describedBy = (
  path: string,
  kind: Document["kind"],
): string | undefined =>
  meaningOf(path, kind) === null ? undefined : meaningAt(path);

const CardHead = ({
  number,
  title,
  why,
  description,
}: {
  number: number | null;
  title: string;
  why: string;
  description?: string | undefined;
}) => (
  <header
    className={number === null ? "card-head card-head-alone" : "card-head"}
  >
    {number === null ? null : (
      <span className="card-number" aria-hidden="true">
        {number}
      </span>
    )}
    <h3 tabIndex={-1} aria-describedby={description}>
      {title}
    </h3>
    <p>{why}</p>
  </header>
);

const FieldCard = ({
  work,
  question,
  number,
}: {
  work: Work;
  question: Question;
  number: number | null;
}) => {
  const { opened, settled } = work;
  const { kind } = opened.merged.document;
  return (
    <>
      <CardHead
        number={number}
        title={pathLabel(question.path, kind)}
        why={whyWords[question.why]}
        description={describedBy(question.path, kind)}
      />
      <Meaning path={question.path} kind={kind} />
      <Sight work={work} path={question.path} />
      {onRecord(work, question.path).map(({ record, id }) => (
        <p className="on-record" key={`${record} ${id ?? ""}`}>
          <span className="label">On record</span>{" "}
          <WithNames opened={opened} settled={settled} text={record} />
          {id === null ? null : <span className="muted"> ({id})</span>}
        </p>
      ))}
      <Ways work={work} question={question} />
    </>
  );
};

const ColumnCard = ({
  work,
  item,
  number,
}: {
  work: Work;
  item: Extract<Item, { kind: "column" }>;
  number: number | null;
}) => {
  const { opened, placed, give } = work;
  const { column } = item;
  const label = fieldLabel(column.name, opened.merged.document.kind);
  const strips = tableOf(opened, placed);
  return (
    <>
      <CardHead
        number={number}
        title={`Is there a column “${label}”?`}
        why={`${counted(column.open.length, "cell")} in question, none given by both readers`}
      />
      <TableCut placed={placed} strips={strips} />
      <Larger work={work} path={item.path} />
      <p>
        If the table prints no such column, one tap answers all of them, and
        each can still be changed alone. If there is one, the table opens at its
        first open cell.
      </p>
      <p className="two-ways">
        <button
          type="button"
          className="button"
          onClick={() => {
            give(withoutColumn(column));
          }}
        >
          The paper has no such column: answer {column.open.length}
        </button>
        <a
          className="button"
          href={paperAt(opened.paper.id, column.open[0] ?? item.path)}
        >
          There is one
        </a>
      </p>
    </>
  );
};

const CellCut = ({ work, path }: { work: Work; path: string }) => {
  const { opened, placed } = work;
  const shown = shownFor(opened, placed, path);
  return shown.kind === "place" ? (
    <PlaceCut
      placed={placed}
      places={shown.places}
      name="The cell on the paper, where reader A found it"
    />
  ) : null;
};

const LineCard = ({
  work,
  item,
  number,
}: {
  work: Work;
  item: Extract<Item, { kind: "line" }>;
  number: number | null;
}) => {
  const { opened, placed, settled, give } = work;
  const { kind } = opened.merged.document;
  const { line, questions } = item;
  const fromB = lineFromB(settled, line);
  const [count, language] = [Object.keys(fromB).length, languageOf(opened)];
  const places = opened.merged.places
    .filter(({ path }) => rowIn(path) === line)
    .flatMap(({ path }) => placed.values[opened.pathIn(path).a ?? ""] ?? []);
  const text = snippet(
    fieldAt(settled.document, `lineItems.${String(line)}.description`),
  );
  return (
    <>
      <CardHead
        number={number}
        title={`Line ${String(line + 1)} of the table`}
        why={counted(questions.length, "question")}
      />
      {places.length > 0 ? (
        <LineCut
          placed={placed}
          places={places}
          name={`Line ${String(line + 1)}, where reader A found it`}
        />
      ) : (
        <TableCut placed={placed} strips={tableOf(opened, placed)} />
      )}
      <Larger work={work} path={item.path} />
      {text === null ? null : (
        <p className="visually-hidden" lang={language}>
          {text}
        </p>
      )}
      {count < 2 ? null : (
        <p>
          <button
            type="button"
            className="button button-primary"
            onClick={() => {
              give(fromB);
            }}
          >
            Take B's for this line: {counted(count, "value")}
          </button>
        </p>
      )}
      <ol className="cells">
        {questions.map((question) => (
          <li
            key={question.path}
            className={
              question.path === work.chosen ? "cell-chosen" : undefined
            }
          >
            <h4
              tabIndex={-1}
              aria-describedby={describedBy(question.path, kind)}
            >
              {fieldLabel(question.path, kind)}{" "}
              <span className="muted">{whyWords[question.why]}</span>
            </h4>
            <Meaning path={question.path} kind={kind} />
            <CellCut work={work} path={question.path} />
            <Ways work={work} question={question} />
          </li>
        ))}
      </ol>
      <p>
        <button
          type="button"
          className="button button-quiet"
          onClick={() => {
            give({ [`lineItems.${String(line)}`]: { from: "nobody" } });
          }}
        >
          The paper has no such line: leave it out
        </button>
      </p>
    </>
  );
};

const titleOf = (item: Item, { opened }: Work): string => {
  const { kind } = opened.merged.document;
  return item.kind === "field"
    ? fieldLabel(item.path, kind)
    : item.kind === "column"
      ? `Column “${fieldLabel(item.column.name, kind)}”`
      : `Line ${String(item.line + 1)}`;
};

const gistOf = (item: Item, { opened }: Work): ReactNode => {
  const language = languageOf(opened);
  if (item.kind === "column") {
    return counted(item.column.open.length, "cell");
  }
  if (item.kind === "line") {
    return capital(
      item.questions
        .map(({ path }) =>
          fieldLabel(path, opened.merged.document.kind).toLowerCase(),
        )
        .join(", "),
    );
  }
  return (["a", "b"] as const).map((reader) => {
    const field = item.question[reader];
    const text = snippet(field);
    return text === null ? null : (
      <span key={reader} className="gist-reading">
        <span className="label">{reader.toUpperCase()}</span>{" "}
        {hasValue(field) ? (
          <span lang={language}>{text}</span>
        ) : (
          <>
            <s lang={language}>{text}</s>, no value
          </>
        )}
      </span>
    );
  });
};

export const ItemCard = ({
  work,
  item,
  number,
  isCurrent,
}: {
  work: Work;
  item: Item;
  number: number | null;
  isCurrent: boolean;
}) =>
  isCurrent ? (
    <article className="card card-current" key={item.path}>
      {item.kind === "field" ? (
        <FieldCard work={work} question={item.question} number={number} />
      ) : item.kind === "column" ? (
        <ColumnCard work={work} item={item} number={number} />
      ) : (
        <LineCard work={work} item={item} number={number} />
      )}
    </article>
  ) : (
    <a
      className="card card-closed"
      href={paperAt(work.opened.paper.id, item.path)}
    >
      <span className="card-number" aria-hidden="true">
        {number}
      </span>
      <strong>{titleOf(item, work)}</strong>
      <span className="gist">{gistOf(item, work)}</span>
    </a>
  );
