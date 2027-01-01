import type { ReactNode } from "react";
import type { Standing } from "../desk/clerk.ts";
import { standingWords } from "../desk/labels.ts";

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
