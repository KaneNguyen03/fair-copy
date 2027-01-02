import { type CSSProperties, useEffect, useRef } from "react";
import { paperAt } from "../desk/address.ts";
import { drawn } from "../desk/data.ts";
import { kindOf } from "../desk/labels.ts";
import type { DeskPaper, Place, Placed, Side, Strip } from "../desk/papers.ts";
import { around, type Region, withPrintAround } from "../desk/region.ts";

export type Box = {
  path: string;
  number: number | null;
  isFirst: boolean;
  side: Side | null;
  name: string;
  region: Region;
};

const share = (part: number): string => `${(100 * part).toFixed(3)}%`;
const at = ({ left, top, width, height }: Region): CSSProperties => ({
  left: share(left),
  top: share(top),
  width: share(width),
  height: share(height),
});

const Cut = ({
  placed,
  region,
  marks,
  name,
}: {
  placed: Placed;
  region: Region;
  marks: readonly Region[];
  name: string;
}) => {
  const page = placed.pages[region.page - 1];
  if (page === undefined) {
    return null;
  }
  return (
    <div className="cut">
      <div
        className="cut-sheet"
        style={{
          aspectRatio: `${String(region.width * page.width)} / ${String(region.height * page.height)}`,
        }}
      >
        <img
          src={`papers/${page.picture}`}
          alt={name}
          style={{
            width: share(1 / region.width),
            left: share(-region.left / region.width),
            top: share(-region.top / region.height),
          }}
        />
        {marks
          .filter((mark) => mark.page === region.page)
          .map((mark) => (
            <span
              key={`${String(mark.left)} ${String(mark.top)}`}
              className="cut-mark"
              style={at({
                page: mark.page,
                left: (mark.left - region.left) / region.width,
                top: (mark.top - region.top) / region.height,
                width: mark.width / region.width,
                height: mark.height / region.height,
              })}
            />
          ))}
      </div>
    </div>
  );
};

const eachAround = (places: readonly Place[]): Region[] =>
  places.flatMap((place) => around([place]) ?? []);

export const PlaceCut = ({
  placed,
  places,
  name,
}: {
  placed: Placed;
  places: readonly Place[];
  name: string;
}) => {
  const region = around(places);
  return region === null ? null : (
    <Cut
      placed={placed}
      region={withPrintAround(region)}
      marks={eachAround(places)}
      name={name}
    />
  );
};

export const LineCut = ({
  placed,
  places,
  name,
}: {
  placed: Placed;
  places: readonly Place[];
  name: string;
}) => {
  const region = around(places);
  return region === null ? null : (
    <Cut
      placed={placed}
      region={withPrintAround(region, true)}
      marks={eachAround(places)}
      name={name}
    />
  );
};

const headOfTheTable = 0.022;

export const TableCut = ({
  placed,
  strips,
}: {
  placed: Placed;
  strips: readonly Strip[];
}) =>
  strips.map(([page = 1, first = 0, bottom = 1]) => {
    const top = Math.max(0, first - headOfTheTable);
    return (
      <Cut
        key={page}
        placed={placed}
        region={{ page, left: 0, top, width: 1, height: bottom - top }}
        marks={[]}
        name="The table"
      />
    );
  });

const Sheet = ({
  paper,
  placed,
  page,
  boxes,
  current,
}: {
  paper: DeskPaper;
  placed: Placed;
  page: number;
  boxes: readonly Box[];
  current: string | null;
}) => {
  const picture = placed.pages[page - 1];
  return picture === undefined ? null : (
    <div className="sheet">
      <img
        src={`papers/${picture.picture}`}
        loading="lazy"
        width={picture.width}
        height={picture.height}
        alt={`${kindOf(paper)}, page ${String(page)} of ${String(placed.pages.length)}`}
      />
      {boxes
        .filter(({ region }) => region.page === page)
        .map(({ path, number, isFirst, side, name, region }) => (
          <a
            key={`${path} ${String(region.top)} ${String(region.left)}`}
            className={number === null ? "box box-alike" : "box"}
            href={paperAt(paper.id, path)}
            {...(number === null || !isFirst
              ? { tabIndex: -1, "aria-hidden": true }
              : { "aria-label": name })}
            aria-current={path === current ? "true" : undefined}
            style={at(region)}
          >
            {number === null || side === null ? null : (
              <span className={`box-number box-number-${side}`}>{number}</span>
            )}
          </a>
        ))}
    </div>
  );
};

const licence = "CC BY 4.0";
const licencePage = "https://creativecommons.org/licenses/by/4.0/";

export const Attribution = ({ of }: { of: keyof typeof drawn.attribution }) =>
  drawn.attribution[of]
    .split(/(CC BY 4\.0|https:\S+[^\s.,])/u)
    .map((part, at) => {
      const page = part === licence ? licencePage : part;
      return page.startsWith("https:") ? (
        <a key={at} href={page}>
          {part}
        </a>
      ) : (
        part
      );
    });

const sources: Record<DeskPaper["source"], string> = {
  generated: "Drawn by this project, MIT",
  fatura: "FATURA, CC BY 4.0",
};

export const SourceOf = ({ source }: { source: DeskPaper["source"] }) =>
  sources[source];

export const Credit = ({ paper: { source } }: { paper: DeskPaper }) => (
  <p className="small muted credit">
    {source === "fatura" ? (
      <Attribution of="fatura" />
    ) : (
      <SourceOf source={source} />
    )}
  </p>
);

type Viewing = {
  paper: DeskPaper;
  placed: Placed;
  boxes: readonly Box[];
  current: string | null;
};

const scrollToCurrent = (frame: HTMLElement | null): void => {
  const box = frame?.querySelector<HTMLElement>('.box[aria-current="true"]');
  if (frame === null || box === null || box === undefined) {
    return;
  }
  const [outer, inner] = [
    frame.getBoundingClientRect(),
    box.getBoundingClientRect(),
  ];
  if (inner.top >= outer.top && inner.bottom <= outer.bottom) {
    return;
  }
  frame.scrollBy({
    left: inner.left - outer.left - (outer.width - inner.width) / 2,
    top: inner.top - outer.top - outer.height / 3,
  });
};

export const PageView = ({
  paper,
  placed,
  boxes,
  current,
  isChosen,
}: Viewing & { isChosen: boolean }) => {
  const frame = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (isChosen) {
      scrollToCurrent(frame.current);
    }
  }, [current, isChosen]);
  return (
    <section className="viewer" aria-labelledby="the-paper">
      <h2 className="visually-hidden" id="the-paper">
        The paper
      </h2>
      <div
        className="viewer-pages"
        ref={frame}
        tabIndex={0}
        role="group"
        aria-label="Pages of the paper"
      >
        {placed.pages.map((_, index) => (
          <Sheet
            key={index}
            paper={paper}
            placed={placed}
            page={index + 1}
            boxes={boxes}
            current={current}
          />
        ))}
      </div>
      <p className="viewer-legend small muted">
        <span>
          <span className="legend" aria-hidden="true" /> in question
        </span>
        <span className="legend-of-alike">
          <span className="legend legend-alike" aria-hidden="true" /> settled
        </span>
        <a href={paperAt(paper.id, current, true)}>Open the page large</a>
      </p>
      <Credit paper={paper} />
    </section>
  );
};

export const PageDialog = ({
  paper,
  placed,
  boxes,
  current,
  isOpen,
}: Viewing & { isOpen: boolean }) => {
  const dialog = useRef<HTMLDialogElement>(null);
  const frame = useRef<HTMLDivElement>(null);
  const back = paperAt(paper.id, current);
  useEffect(() => {
    if (isOpen) {
      dialog.current?.showModal();
      scrollToCurrent(frame.current);
    } else {
      dialog.current?.close();
    }
  }, [isOpen, current]);
  return (
    <dialog
      ref={dialog}
      className="page-dialog"
      aria-label="The page, large"
      onCancel={(event) => {
        event.preventDefault();
        window.location.hash = back;
      }}
    >
      {isOpen ? (
        <>
          <p className="page-dialog-bar">
            <a className="button button-primary" href={back}>
              Back to the questions
            </a>
          </p>
          <div
            className="page-dialog-pages"
            ref={frame}
            tabIndex={0}
            role="group"
            aria-label="Pages of the paper"
          >
            {placed.pages.map((_, index) => (
              <Sheet
                key={index}
                paper={paper}
                placed={placed}
                page={index + 1}
                boxes={boxes}
                current={current}
              />
            ))}
            <Credit paper={paper} />
          </div>
        </>
      ) : null}
    </dialog>
  );
};
