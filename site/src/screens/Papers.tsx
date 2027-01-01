import { type ReactNode, useEffect, useRef, useState } from "react";
import { queueAt, scorecardAt } from "../desk/address.ts";
import {
  capital,
  counted,
  fieldLabel,
  kindNames,
  pathLabel,
  spelled,
} from "../desk/labels.ts";
import { rowIn } from "../desk/fields.ts";
import { cutBy, damage, gallery, truth } from "../gallery/data.ts";
import type {
  Cut,
  Damaged,
  Gallery,
  Picture,
  WrongPaper,
} from "../gallery/gallery.ts";
import {
  differing,
  kindsOfDamage,
  notes,
  printedOn,
  spotOf,
} from "../gallery/words.ts";
import { grouped } from "../score/words.ts";
import { Attribution, SourceOf } from "./Page.tsx";

const docs = "https://github.com/KaneNguyen03/fair-copy/blob/main/";
const folder = "gallery/";

type Source = WrongPaper["source"];

type Large = { picture: Picture; name: string; source: Source };

export const LargePage = ({
  page,
  close,
}: {
  page: Large | null;
  close: () => void;
}) => {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    if (page === null) {
      dialog.current?.close();
    } else {
      dialog.current?.showModal();
    }
  }, [page]);
  return (
    <dialog
      ref={dialog}
      className="page-dialog"
      aria-label="The page, large"
      onClose={close}
    >
      {page === null ? null : (
        <>
          <p className="page-dialog-bar">
            <button
              type="button"
              className="button button-primary"
              onClick={close}
            >
              Back to the papers
            </button>
          </p>
          <div
            className="page-dialog-pages"
            tabIndex={0}
            role="group"
            aria-label={page.name}
          >
            <figure className="sheet sheet-large">
              <img
                src={`${folder}${page.picture.picture}`}
                width={page.picture.width}
                height={page.picture.height}
                alt={page.name}
              />
              <figcaption className="small muted">
                {page.name}. <SourceOf source={page.source} />
              </figcaption>
            </figure>
          </div>
        </>
      )}
    </dialog>
  );
};

type Opens = (page: Large) => void;

const nameOf = ({ kind, damage: done }: WrongPaper): string =>
  [
    kindNames[kind] ?? kind,
    ...(done === null ? [] : [`${done.kind}, ${done.level}`]),
  ].join(" · ");

const OpenLarge = ({
  paper,
  cut: { page },
  name,
  open,
}: {
  paper: WrongPaper;
  cut: Cut;
  name: string;
  open: Opens;
}) => (
  <button
    type="button"
    className="button button-quiet"
    onClick={() => {
      open({ picture: page, name, source: paper.source });
    }}
  >
    Open the page large<span className="visually-hidden">: {name}</span>
  </button>
);

const ReadOtherwise = ({
  text,
  printed,
}: {
  text: string;
  printed: string | null;
}) => {
  const { before, other, after } =
    printed === null
      ? { before: text, other: "", after: "" }
      : differing(printed, text);
  return (
    <>
      {before}
      {other === "" ? null : <mark>{other}</mark>}
      {after}
    </>
  );
};

const CutWithBox = ({ cut, what }: { cut: Cut; what: string }) => {
  const [left, top, width, height] = cut.box.map(
    (share) => `${(share * 100).toFixed(2)}%`,
  );
  return (
    <span className="wrong-cut">
      <img
        src={`${folder}${cut.cut.picture}`}
        width={cut.cut.width}
        height={cut.cut.height}
        loading="lazy"
        alt={`${capital(spotOf(cut))}, around ${what}`}
      />
      <span className="cut-mark" style={{ left, top, width, height }} />
    </span>
  );
};

const placeOf = ({ path, line }: WrongPaper): string =>
  rowIn(path) === null
    ? fieldLabel(path, "invoice")
    : line === null
      ? `${fieldLabel(path, "invoice")} of a line that is not there`
      : pathLabel(path.replace(/\.\d+\./u, `.${String(line - 1)}.`), "invoice");

const Card = ({
  paper,
  cut,
  cause,
  says,
  open,
  children,
}: {
  paper: WrongPaper;
  cut: Cut;
  cause: string;
  says: string | null;
  open: Opens;
  children: ReactNode;
}) => (
  <li className="wrong">
    <div>
      <h3>{cause}</h3>
      <p className="small muted">
        {placeOf(paper)} · {nameOf(paper)}
      </p>
    </div>
    <figure>
      <CutWithBox cut={cut} what={placeOf(paper).toLowerCase()} />
      <figcaption className="small muted">
        <SourceOf source={paper.source} />
        <OpenLarge
          paper={paper}
          cut={cut}
          name={`${nameOf(paper)}. ${cause}`}
          open={open}
        />
      </figcaption>
    </figure>
    <dl className="read-as">{children}</dl>
    {says === null ? null : <p className="small">{says}</p>}
  </li>
);

const ReadAs = ({ name, children }: { name: string; children: ReactNode }) => (
  <div>
    <dt>{name}</dt>
    <dd>{children}</dd>
  </div>
);

const readers = ["a", "b"] as const;

const Misread = ({ paper, open }: { paper: WrongPaper; open: Opens }) => {
  const cut = cutBy.get(paper.id);
  const { printed, language } = paper;
  const { cause, says } = notes[paper.id] ?? { cause: "", says: null };
  return cut === undefined ? null : (
    <Card paper={paper} cut={cut} cause={cause} says={says} open={open}>
      <ReadAs name="Printed">
        {printed === null ? (
          "no such line"
        ) : (
          <span className="figure" lang={language}>
            {printed}
          </span>
        )}
      </ReadAs>
      {readers.map((reader) => (
        <ReadAs key={reader} name={`${reader.toUpperCase()} reads`}>
          <span className="figure" lang={language}>
            <ReadOtherwise text={paper[reader]} printed={printed} />
          </span>
        </ReadAs>
      ))}
    </Card>
  );
};

const GivenTwice = ({ paper, open }: { paper: WrongPaper; open: Opens }) => {
  const cut = cutBy.get(paper.id);
  const { printed, twice } = paper;
  return cut === undefined || twice === null ? null : (
    <Card
      paper={paper}
      cut={cut}
      cause="One amount under two names"
      says={`A reader may leave the currency sign out. What is compared is the value, here ${twice.amount}.`}
      open={open}
    >
      <ReadAs name="Printed">
        {twice.label} <span className="figure">{printed}</span>
      </ReadAs>
      {readers.map((reader) => (
        <ReadAs key={reader} name={`${reader.toUpperCase()} reads`}>
          <span className="figure">{paper[reader]}</span>, as the total and as
          the amount due
        </ReadAs>
      ))}
    </Card>
  );
};

const Head = ({ all }: { all: Gallery }) => {
  const { of, receipts } = all;
  const twice = all.papers.filter((paper) => paper.twice !== null).length;
  const count = all.papers.length;
  return (
    <div className="papers-head">
      <div className="score-head">
        <h1 className="title" id="title" tabIndex={-1}>
          On {spelled(count)} of the {of.papers} papers that may be shown, a
          value passed that our answer key calls wrong, and nobody was asked.{" "}
          <em>Here are all {spelled(count)}.</em>
        </h1>
        <p className="lede">
          On {receipts.papers} real receipts, which are not shown, it happened
          on {receipts.wrong}: {receipts.faults} of {grouped(receipts.passed)}{" "}
          values, and at least {receipts.printedAsAdditions} of these are
          printed on the receipt as additions, for which our key has no place.
        </p>
      </div>
      <div className="papers-words">
        <p>
          <strong>
            Two programs, A and B, read every paper. Where both give the same,
            the value passes and no person is asked. The key is the list of
            right answers.
          </strong>{" "}
          These are calibration papers: on these {of.papers} it was chosen when
          a value may pass.
        </p>
        <p>
          {capital(spelled(count - twice))} are on papers of our own, misread or
          made up. {capital(spelled(twice))} are on papers of FATURA, a public
          set of invented invoices: the amount is read rightly and given under
          two names, and the key has one of them.
        </p>
        <p>
          Another {of.withoutALabel + of.unsure} values passed there that the
          key cannot judge: {of.withoutALabel} on FATURA, whose key has no label
          for them, such as the lines of its tables, and {of.unsure} on our own
          papers, where damage may have made the value unreadable.
        </p>
        <p className="small muted">
          The {spelled(count)} are {count} of the {grouped(of.passed)} values
          that passed and that the key can judge. {of.untold} printed values are
          given by neither program, and nobody is asked about them.{" "}
          <a href={scorecardAt}>The scorecard</a> has the shares.
        </p>
      </div>
    </div>
  );
};

const byTheNotes = Object.keys(notes);

const Wrong = ({ all, open }: { all: Gallery; open: Opens }) => {
  const ours = all.papers
    .filter(({ twice }) => twice === null)
    .toSorted(
      (one, other) => byTheNotes.indexOf(one.id) - byTheNotes.indexOf(other.id),
    );
  const [first, ...others] = all.papers.filter(({ twice }) => twice !== null);
  const { papers, passed, byOneReader } = all.numbered;
  return (
    <>
      <section className="gallery" aria-labelledby="misread">
        <h2 id="misread">
          Misread or made up <span className="muted">{ours.length}</span>
        </h2>
        <ul className="wrongs">
          {ours.map((paper) => (
            <Misread key={paper.id} paper={paper} open={open} />
          ))}
        </ul>
        <p>
          The Vietnamese VAT invoice numbers its columns in a row under the
          headings. The row is printed on all {papers} of these invoices in
          calibration. On {passed} both programs took its 1 for a quantity, so
          it passed. On {byOneReader} more one of them did, and it did not pass.
        </p>
      </section>
      {first?.twice === null || first === undefined ? null : (
        <section className="gallery" aria-labelledby="named">
          <h2 id="named">
            Read rightly, and given twice{" "}
            <span className="muted">{others.length + 1}</span>
          </h2>
          <p>
            One layout of FATURA prints “{first.twice.label}”. Both programs
            give the amount as the total, which is right, and again as the
            amount due, which the key does not have. So the second counts as
            wrong.
          </p>
          <div className="one-and-others">
            <ul className="wrongs-one">
              <GivenTwice paper={first} open={open} />
            </ul>
            <div>
              <h3>The same on {spelled(others.length)} more</h3>
              <ul className="others">
                {others.flatMap((paper) => {
                  const cut = cutBy.get(paper.id);
                  return cut === undefined
                    ? []
                    : [
                        <li key={paper.id}>
                          <span>
                            {paper.twice?.label}{" "}
                            <span className="figure">{paper.printed}</span>
                          </span>
                          <OpenLarge
                            paper={paper}
                            cut={cut}
                            name={`${nameOf(paper)}, ${paper.printed ?? ""}`}
                            open={open}
                          />
                        </li>,
                      ];
                })}
              </ul>
            </div>
          </div>
        </section>
      )}
    </>
  );
};

const Receipts = ({ receipts }: Gallery) => (
  <section className="gallery gallery-closed" aria-labelledby="closed">
    <h2 id="closed">Not shown: {receipts.papers} real receipts</h2>
    <p>
      They are photographs of real purchases, and Kane Nguyen, whose project
      this is, has not yet approved showing any of them. On {receipts.wrong} of
      them a value passed that counts as a fault: {receipts.faults} of{" "}
      {grouped(receipts.passed)} values, and at least{" "}
      {receipts.printedAsAdditions} of these are printed on the receipt as
      additions, such as a choice of sauce, for which our key has no place. Most
      of the others are amounts put in another place than their own.
    </p>
  </section>
);

const levels = ["light", "medium", "heavy"];

const Thumb = ({ page, open }: { page: Damaged; open: Opens }) => {
  const [kind = page.kind] = kindsOfDamage[page.kind] ?? [];
  const name = `${kind}, ${page.level}`;
  return (
    <button
      type="button"
      className="thumb-page"
      onClick={() => {
        open({ picture: page.large, name, source: "generated" });
      }}
    >
      <span className="thumb-frame">
        <img
          src={`${folder}${page.small.picture}`}
          width={page.small.width}
          height={page.small.height}
          loading="lazy"
          alt=""
        />
      </span>
      <span className="visually-hidden">Open large: {kind}, </span>
      <span>{page.level}</span>
      {page.surely === damage.values ? null : (
        <span className="thumb-count">
          <span className="visually-hidden">, can surely still be read: </span>
          {page.surely} of {damage.values}
        </span>
      )}
    </button>
  );
};

const schemaName = (path: string): string => path.split(".").at(-1) ?? path;

const isWide = (): boolean =>
  typeof window === "undefined" ||
  window.matchMedia("(min-width: 48rem)").matches;

const TruthPanel = () => {
  const [isOpen] = useState(isWide);
  const printed = printedOn(truth);
  const absent = Object.entries(truth.fields)
    .filter(([, { status }]) => status === "absent")
    .map(([name]) => fieldLabel(name, truth.kind).toLowerCase());
  return (
    <details className="fold truth" open={isOpen}>
      <summary>
        <h3>Its truth, {counted(printed.length, "value")}</h3>
      </summary>
      <div className="fold-in">
        <p className="small muted">
          Written by the generator and not read off the page: each value of our
          schema as it is printed, and what it is.
        </p>
        <table className="truth-table">
          <thead>
            <tr>
              <th scope="col">Value of the schema</th>
              <th scope="col">Printed</th>
              <th scope="col">Is</th>
            </tr>
          </thead>
          <tbody>
            {printed.map(({ path, text, value }) => (
              <tr key={path}>
                <th scope="row">
                  {pathLabel(path, truth.kind)}{" "}
                  <span className="figure muted">{schemaName(path)}</span>
                </th>
                <td data-head="Printed">{text}</td>
                <td data-head="Is">
                  {value ?? <span className="muted">as printed</span>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="small muted">Not printed: {absent.join(", ")}.</p>
        <details className="fold">
          <summary>
            <h4>The same as the file has it, with every place</h4>
          </summary>
          <pre tabIndex={0} className="truth-whole">
            {JSON.stringify(truth, null, 2)}
          </pre>
        </details>
      </div>
    </details>
  );
};

const DamagedPaper = ({ open }: { open: Opens }) => {
  const kinds = [...new Set(damage.pages.map(({ kind }) => kind))];
  const { clean, values, pages } = damage;
  const lower = pages.filter(({ surely }) => surely < values).length;
  return (
    <section className="gallery" aria-labelledby="damaged">
      <h2 id="damaged">One invoice, damaged on purpose</h2>
      <p>
        <strong>No program has read these {pages.length} pages.</strong> They
        show what our software does to one invented invoice of the development
        papers: {spelled(kinds.length)} kinds of damage at three levels. What
        damage does to the reading stands on{" "}
        <a href={scorecardAt}>the scorecard</a>.
      </p>
      <p>
        The number under {spelled(lower)} of them is our rule's estimate of how
        many of the {values} values can surely still be read. It may be too
        strict. All the others keep {values}.
      </p>
      <div className="clean-and-truth">
        <figure className="clean">
          <button
            type="button"
            className="thumb-page"
            onClick={() => {
              open({
                picture: clean.large,
                name: "Clean, as drawn",
                source: "generated",
              });
            }}
          >
            <span className="thumb-frame">
              <img
                src={`${folder}${clean.large.picture}`}
                width={clean.large.width}
                height={clean.large.height}
                loading="lazy"
                alt=""
              />
            </span>
            <span className="visually-hidden">Open large: </span>
            <span>Clean, as drawn</span>
          </button>
          <figcaption className="small muted">
            <SourceOf source="generated" />
          </figcaption>
        </figure>
        <TruthPanel />
      </div>
      <figure>
        <ul className="kinds">
          {kinds.map((kind) => {
            const [name = kind, how = ""] = kindsOfDamage[kind] ?? [];
            return (
              <li key={kind}>
                <h3>
                  {name}, <span className="muted">{how}</span>
                </h3>
                <div className="levels">
                  {levels.flatMap((level) =>
                    pages
                      .filter((one) => one.kind === kind && one.level === level)
                      .map((page) => (
                        <Thumb key={level} page={page} open={open} />
                      )),
                  )}
                </div>
              </li>
            );
          })}
        </ul>
        <figcaption className="small muted">
          All {pages.length}: <SourceOf source="generated" />
        </figcaption>
      </figure>
    </section>
  );
};

const Sources = () => (
  <section className="gallery" aria-labelledby="from">
    <h2 id="from">Where the papers come from</h2>
    <dl className="from">
      <div>
        <dt>Our own</dt>
        <dd>
          Every name, number and account on them is invented. Drawn and damaged
          by the program in this repository, under its MIT licence.
        </dd>
      </div>
      <div>
        <dt>FATURA</dt>
        <dd>
          <Attribution />
        </dd>
      </div>
      <div>
        <dt>CORD</dt>
        <dd>
          Photographs of real receipts, CC BY 4.0. Counted, and not shown.{" "}
          <a href={`${docs}docs/data/licences.md`}>
            What was taken from whom, and what is shown
          </a>
        </dd>
      </div>
    </dl>
    <p className="small muted">
      No paper of the test set is shown, only papers of calibration and
      development. Sixteen more papers of calibration, drawn by a rule, can be
      worked through in <a href={queueAt}>the queue</a>.
    </p>
  </section>
);

export const Papers = ({ all = gallery }: { all?: Gallery }) => {
  const [page, setPage] = useState<Large | null>(null);
  return (
    <>
      <Head all={all} />
      <Wrong all={all} open={setPage} />
      <Receipts {...all} />
      <DamagedPaper open={setPage} />
      <Sources />
      <LargePage
        page={page}
        close={() => {
          setPage(null);
        }}
      />
    </>
  );
};
