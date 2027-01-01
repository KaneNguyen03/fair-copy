import type { ReactNode } from "react";
import type { Opened, Settled, Standing } from "../desk/clerk.ts";
import { drawn } from "../desk/data.ts";
import { fieldAt } from "../desk/fields.ts";
import { languageOf, standingWords } from "../desk/labels.ts";

const shapes: Record<Standing, string> = {
  "on hold": "stamp stamp-hold",
  "needs review": "stamp",
  matches: "stamp stamp-done",
  settled: "stamp stamp-done",
};

export const Stamp = ({
  standing,
  isLarge = false,
}: {
  standing: Standing;
  isLarge?: boolean;
}) => (
  <span className={`${shapes[standing]}${isLarge ? " stamp-large" : ""}`}>
    {standingWords[standing]}
  </span>
);

export const InDoubt = ({
  isAsked,
  children,
}: {
  isAsked: boolean;
  children: ReactNode;
}) =>
  isAsked ? (
    <span className="in-doubt">
      {children}
      <span className="in-doubt-mark"> in question</span>
    </span>
  ) : (
    children
  );

const namesOn = ({ paper }: Opened, { document }: Settled): string[] =>
  [
    ...[paper.readings.a, paper.readings.b, document].map(
      (one) => fieldAt(one, "supplierName")?.value,
    ),
    ...drawn.records.suppliers.map(({ name }) => name),
  ].filter((name) => typeof name === "string" && name !== "") as string[];

const literal = (text: string): string =>
  text.replace(/[.*+?^${}()|[\]\\]/gu, "\\$&");

export const WithNames = ({
  opened,
  settled,
  text,
}: {
  opened: Opened;
  settled: Settled;
  text: string;
}) => {
  const language = languageOf(opened);
  const names = namesOn(opened, settled).sort(
    (one, other) => other.length - one.length,
  );
  return language === undefined
    ? text
    : text
        .split(new RegExp(`(${names.map(literal).join("|")})`, "u"))
        .map((part, at) =>
          at % 2 === 0 ? (
            part
          ) : (
            <span key={at} lang={language}>
              {part}
            </span>
          ),
        );
};
