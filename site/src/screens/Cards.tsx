import { type FormEvent, type ReactNode, useId } from "react";
import { paperAt } from "../desk/address.ts";
import {
  type Answer,
  type Answers,
  lineFromB,
  type Opened,
  type Problem,
  type Question,
  settle,
  type Settled,
  withoutColumn,
} from "../desk/clerk.ts";
import { drawn } from "../desk/data.ts";
import { type AnyField, fieldAt, hasValue, rowIn } from "../desk/fields.ts";
import type { Item } from "../desk/items.ts";
import {
  capital,
  counted,
  fieldLabel,
  languageOf,
  pathLabel,
  whyWords,
} from "../desk/labels.ts";
import type { Placed, Reader } from "../desk/papers.ts";
import { shownFor, tableOf } from "../desk/places.ts";
import { LineCut, PlaceCut, TableCut } from "./Page.tsx";

export type Give = (given: Readonly<Record<string, Answer | null>>) => void;
type GiveAndStay = (
  given: Readonly<Record<string, Answer | null>>,
  refusedAt?: string,
) => void;

export type Work = {
  opened: Opened;
  placed: Placed;
  answers: Answers;
  settled: Settled;
  give: GiveAndStay;
};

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
        {text === null ? "nothing" : <s lang={language}>{text}</s>}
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

const problemWith = (
  { opened, answers }: Work,
  path: string,
  typed: string,
): Problem | undefined =>
  settle(opened, { ...answers, [path]: { typed } }, drawn.records).problems.get(
    path,
  );

const Typing = ({
  work,
  path,
  label,
}: {
  work: Work;
  path: string;
  label: string;
}) => {
  const field = useId();
  const answer = work.answers[path];
  const typed = answer !== undefined && "typed" in answer ? answer.typed : "";
  const problem = work.settled.problems.get(path);
  const use = (event: FormEvent<HTMLFormElement>): void => {
    event.preventDefault();
    const text = new FormData(event.currentTarget).get("typed");
    const given = typeof text === "string" ? text : "";
    const isRefused = problemWith(work, path, given) !== undefined;
    work.give({ [path]: { typed: given } }, isRefused ? path : undefined);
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
        <p className="problem" id={`${field}-problem`} role="alert">
          Not taken:{" "}
          {problem.kind === "ambiguous"
            ? `it can be read as ${problem.candidates.map((one) => (typeof one === "string" ? one : JSON.stringify(one))).join(" or ")}`
            : problem.reason}
          . The question stays open until you mend it or take it back.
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

const markOn = ({ settled: { marks } }: Work, path: string): string | null =>
  marks.find(
    ({ flag, paths }) => flag.rule === "value-invalid" && paths.includes(path),
  )?.flag.detail ?? null;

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
  const wrong = markOn(work, path);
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
      {wrong === null ? null : <p className="small">{wrong}.</p>}
      <div className="other-ways">
        <Typing work={work} path={path} label={label} />
        <button
          type="button"
          className="button button-quiet"
          onClick={() => {
            give({ [path]: { from: "nobody" } });
          }}
        >
          The paper prints none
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
        <img
          src={`papers/${placed.small}`}
          alt="The whole page, open it large"
        />
      </a>
      <p>
        No place is known for this one: only reader A names places.{" "}
        <a href={large}>Look for it on the page</a>
      </p>
    </div>
  );
};

const CardHead = ({
  number,
  title,
  why,
}: {
  number: number;
  title: string;
  why: string;
}) => (
  <header className="card-head">
    <span className="card-number" aria-hidden="true">
      {number}
    </span>
    <h3 tabIndex={-1}>{title}</h3>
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
  number: number;
}) => {
  const { kind } = work.opened.merged.document;
  return (
    <>
      <CardHead
        number={number}
        title={pathLabel(question.path, kind)}
        why={whyWords[question.why]}
      />
      <Sight work={work} path={question.path} />
      {onRecord(work, question.path).map(({ record, id }) => (
        <p className="on-record" key={`${record} ${id ?? ""}`}>
          <span className="label">On record</span> {record}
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
  number: number;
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
        If the table prints no such column, one tap answers all of them. Each
        can still be changed alone. If there is one, go line by line below.
      </p>
      <p>
        <button
          type="button"
          className="button button-primary"
          onClick={() => {
            give(withoutColumn(column));
          }}
        >
          The paper has no such column: answer {column.open.length}
        </button>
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
  number: number;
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
          <li key={question.path}>
            <h4>
              {fieldLabel(question.path, kind)}{" "}
              <span className="muted">{whyWords[question.why]}</span>
            </h4>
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
  const [a, b] = [snippet(item.question.a), snippet(item.question.b)];
  return (
    <>
      {(
        [
          ["A", a],
          ["B", b],
        ] as const
      ).map(([name, text]) =>
        text === null ? null : (
          <span key={name} className="gist-reading">
            <span className="label">{name}</span> {text}
          </span>
        ),
      )}
    </>
  );
};

export const ItemCard = ({
  work,
  item,
  number,
  isCurrent,
}: {
  work: Work;
  item: Item;
  number: number;
  isCurrent: boolean;
}) => {
  const language = languageOf(work.opened);
  return isCurrent ? (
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
      <span className="gist" lang={language}>
        {gistOf(item, work)}
      </span>
    </a>
  );
};
