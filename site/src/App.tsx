import { useEffect, useMemo, useRef, useState } from "react";
import { addressIn, queueAt } from "./desk/address.ts";
import type { Answer } from "./desk/clerk.ts";
import { drawn } from "./desk/data.ts";
import {
  type Kept,
  putOn,
  type Shelf,
  takeFrom,
  withAnswers,
} from "./desk/kept.ts";
import { deskOf, rowsOn } from "./desk/queue.ts";
import { Paper } from "./screens/Paper.tsx";
import { Queue } from "./screens/Queue.tsx";

const desk = deskOf(drawn);
const ids = desk.map(({ opened }) => opened.paper.id);

export const App = ({ hash, shelf }: { hash: string; shelf: Shelf | null }) => {
  const [kept, setKept] = useState<Kept>(() =>
    takeFrom(
      shelf,
      drawn.version,
      desk.map(({ opened }) => opened),
    ),
  );
  const [isKept, setIsKept] = useState(true);
  const main = useRef<HTMLElement>(null);
  const isFirst = useRef(true);
  const rows = useMemo(() => rowsOn(desk, drawn.records, kept), [kept]);
  const address = addressIn(hash, ids);
  const screen = address.screen === "paper" ? address.id : address.screen;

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
        <p className="page">
          <a className="wordmark" href={queueAt()}>
            <span className="wordmark-mark" aria-hidden="true" />
            Fair Copy
          </a>
          {Object.keys(kept).length === 0 ? null : (
            <button
              type="button"
              className="button button-quiet"
              onClick={() => {
                keep({});
              }}
            >
              Clear my answers
            </button>
          )}
        </p>
      </header>
      <main className="page" id="main" ref={main} tabIndex={-1}>
        {isKept ? null : (
          <p className="nothing" role="status">
            This browser keeps nothing for this page. Your answers hold until
            you close it.
          </p>
        )}
        {address.screen === "queue" ? (
          <Queue rows={rows} only={address.only} />
        ) : row === undefined || address.screen !== "paper" ? (
          <section className="nothing">
            <h1 className="title" tabIndex={-1}>
              There is no such page
            </h1>
            <p>
              The address may be cut off.{" "}
              <a href={queueAt()}>Go to the queue</a>
            </p>
          </section>
        ) : (
          <Paper
            key={row.paper.id}
            row={row}
            rows={rows}
            answers={kept[row.paper.id] ?? {}}
            path={address.path}
            isPageOpen={address.isPageOpen}
            give={(given: Readonly<Record<string, Answer | null>>) => {
              keep(withAnswers(kept, row.paper.id, given));
            }}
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
