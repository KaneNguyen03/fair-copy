import { useEffect, useMemo, useRef, useState } from "react";
import {
  type Address,
  addressIn,
  howAt,
  papersAt,
  queueAt,
  scorecardAt,
} from "./desk/address.ts";
import {
  answered,
  cleared,
  type Clearing,
  elsewhere,
  isEmpty,
  undone,
} from "./desk/clearing.ts";
import type { Answers } from "./desk/clerk.ts";
import { drawn } from "./desk/data.ts";
import { titleOf } from "./desk/headline.ts";
import {
  type Kept,
  putOn,
  type Shelf,
  shelfKey,
  takeFrom,
  withAnswers,
} from "./desk/kept.ts";
import { deskOf, rowsOn } from "./desk/queue.ts";
import type { Given } from "./screens/Cards.tsx";
import { How } from "./screens/How.tsx";
import { Paper } from "./screens/Paper.tsx";
import { Papers } from "./screens/Papers.tsx";
import { Queue } from "./screens/Queue.tsx";
import { Scorecard } from "./screens/Scorecard.tsx";

const desk = deskOf(drawn);
const papers = desk.map(({ opened }) => opened);
const ids = papers.map(({ paper }) => paper.id);
const none: Answers = {};

const Ways = ({ screen }: { screen: Address["screen"] }) => (
  <nav className="ways" aria-label="Pages">
    {(
      [
        ["Queue", queueAt, "queue"],
        ["How it works", howAt, "how"],
        ["Papers", papersAt, "papers"],
        ["Scorecard", scorecardAt, "scorecard"],
      ] as const
    ).map(([name, href, own]) => (
      <a
        key={own}
        href={href}
        aria-current={screen === own ? "page" : undefined}
      >
        {name}
      </a>
    ))}
  </nav>
);

export const App = ({ hash, shelf }: { hash: string; shelf: Shelf | null }) => {
  const [kept, setKept] = useState<Kept>(
    () => takeFrom(shelf, drawn.version, papers) ?? {},
  );
  const [isKept, setIsKept] = useState(true);
  const [clearing, setClearing] = useState<Clearing | null>(null);
  const main = useRef<HTMLElement>(null);
  const isFirst = useRef(true);
  const rows = useMemo(() => rowsOn(desk, drawn.records, kept), [kept]);
  const address = addressIn(hash, ids);
  const screen = address.screen === "paper" ? address.id : address.screen;
  const title = titleOf(address, rows);

  useEffect(() => {
    document.title = title;
  }, [title]);

  useEffect(() => {
    const takeOver = ({ key }: StorageEvent): void => {
      const theirs =
        key === null || key === shelfKey
          ? takeFrom(shelf, drawn.version, papers)
          : null;
      if (theirs !== null) {
        setKept(theirs);
        setIsKept(true);
        setClearing((before) => elsewhere(before, theirs, kept, isKept));
      }
    };
    window.addEventListener("storage", takeOver);
    return () => {
      window.removeEventListener("storage", takeOver);
    };
  }, [shelf, kept, isKept]);

  useEffect(() => {
    if (isFirst.current) {
      isFirst.current = false;
      return;
    }
    window.scrollTo(0, 0);
    main.current?.querySelector<HTMLElement>("h1")?.focus();
  }, [screen]);

  const keep = (next: Kept): void => {
    setKept(next);
    setIsKept(putOn(shelf, drawn.version, next));
  };
  const latest = (): Kept =>
    (isKept ? takeFrom(shelf, drawn.version, papers) : null) ?? kept;
  const giveOn = (id: string, given: Given): Answers => {
    const next = withAnswers(latest(), id, given);
    setClearing(answered);
    keep(next);
    return next[id] ?? none;
  };
  const clearOrUndo = (): void => {
    const undo = clearing?.undo ?? null;
    setClearing(undo === null ? cleared(latest()) : undone);
    keep(undo ?? {});
  };
  const row =
    address.screen === "paper"
      ? rows.find(({ paper }) => paper.id === address.id)
      : undefined;
  return (
    <>
      <a
        className="skip"
        href="#main"
        onClick={(event) => {
          event.preventDefault();
          main.current?.focus();
        }}
      >
        Skip to the content
      </a>
      <header className="masthead">
        <div className="page">
          <a className="wordmark" href={queueAt}>
            <span className="wordmark-mark" aria-hidden="true" />
            Fair Copy
          </a>
          <Ways screen={address.screen} />
          <span className="clearing">
            <span role="status">{clearing?.says}</span>{" "}
            {isEmpty(kept) && clearing === null ? null : (
              <button
                type="button"
                className="button button-quiet"
                onClick={(event) => {
                  clearOrUndo();
                  event.currentTarget.focus();
                }}
              >
                {clearing?.undo ? "Undo" : "Clear my answers"}
              </button>
            )}
          </span>
        </div>
      </header>
      <main className="page" id="main" ref={main} tabIndex={-1}>
        {isKept ? null : (
          <p className="nothing" role="status">
            This browser does not keep your new answers. They hold until you
            close the page.
          </p>
        )}
        {address.screen === "queue" ? (
          <Queue rows={rows} />
        ) : address.screen === "how" ? (
          <How />
        ) : address.screen === "papers" ? (
          <Papers />
        ) : address.screen === "scorecard" ? (
          <Scorecard />
        ) : row === undefined || address.screen !== "paper" ? (
          <section className="nothing">
            <h1 className="title" tabIndex={-1}>
              There is no such page
            </h1>
            <p>
              The address may be cut off. <a href={queueAt}>Go to the queue</a>
            </p>
          </section>
        ) : (
          <Paper
            key={row.paper.id}
            row={row}
            rows={rows}
            answers={kept[row.paper.id] ?? none}
            path={address.path}
            isPageOpen={address.isPageOpen}
            give={(given) => giveOn(row.paper.id, given)}
          />
        )}
      </main>
      <footer className="foot">
        <p className="page small muted">
          Fair Copy reads messy invoices and receipts into checked data and asks
          a person about the rest. A portfolio project by Kane Nguyen, MIT
          licence.{" "}
          <a href="https://github.com/KaneNguyen03/fair-copy">Source</a>
        </p>
      </footer>
    </>
  );
};
