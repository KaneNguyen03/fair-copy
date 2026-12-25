import type { AST, Rule, SourceCode } from "eslint";

type Comment = ReturnType<SourceCode["getAllComments"]>[number];

const documentationHosts = new Set([
  "developers.cloudflare.com",
  "developer.mozilla.org",
  "nodejs.org",
  "docs.npmjs.com",
  "www.typescriptlang.org",
  "eslint.org",
  "typescript-eslint.io",
  "prettier.io",
  "vitest.dev",
  "vite.dev",
  "react.dev",
  "docs.github.com",
  "docs.python.org",
  "peps.python.org",
  "docs.astral.sh",
  "docs.pytest.org",
  "www.rfc-editor.org",
  "datatracker.ietf.org",
]);

const spdxIdentifiers = ["MIT", "Apache-2.0"];
const copyrightHolders = ["Kane Nguyen"];

const linkOnHost = /^https:\/\/([a-z0-9.-]+)\/\S+$/;
const linkToThisRepository =
  /^https:\/\/github\.com\/KaneNguyen03\/fair-copy\/(?:issues|pull)\/\d+(?:#(?:issuecomment|pullrequestreview)-\d+)?$/;
const copyrightLine = /^Copyright (?:\(c\) )?\d{4}(?:-\d{4})? (.+)$/;
const licenceStart = /^(?:SPDX-License-Identifier|Copyright)/;
const toolDirective =
  /^(?:eslint|globals?\b|exported\b|jshint|jslint|istanbul\b|c8\b|v8\b|prettier-ignore|@ts-|@jsx|@vitest-environment|@vite-ignore|@flow|@license|@preserve|[#@]__|webpack)/;
const typeScriptPragma = /@ts-|@jsx/i;

const ruleNames = String.raw`[@\w][\w@/.-]*(?:, [@\w][\w@/.-]*)*`;
const lineSuppression = new RegExp(
  String.raw`^ eslint-disable(?:-next-line|-line) (${ruleNames}) -- \S.*$`,
);
const blockSuppression = new RegExp(
  String.raw`^ eslint-disable (${ruleNames}) -- \S[^\n]* $`,
);
const blockEnable = new RegExp(String.raw`^ eslint-enable (${ruleNames}) $`);
const expectErrorWithReason = /^ @ts-expect-error \S/;
const docComment = /^\*(?!\*)[\s\S]*[^\s*]/;
const testFile =
  /\.(?:test|spec|test-d)\.[cm]?[jt]sx?$|(?:^|[\\/])__tests__[\\/]/;

const literalTokenTypes = new Set([
  "String",
  "Template",
  "Numeric",
  "Boolean",
  "Null",
  "RegularExpression",
  "Punctuator",
]);
const literalKeywords = new Set(["void", "typeof", "await"]);
const memberAccess = new Set([".", "?."]);

const linesOf = (comment: Comment) =>
  comment.value
    .split("\n")
    .map((line) => line.replace(/^[\s*/]*/, "").trimEnd())
    .filter((line) => line !== "");

const kindOf = (comment: Comment) => {
  const lines = linesOf(comment);
  if (
    String(comment.type) === "Shebang" ||
    (comment.type === "Block" && comment.value.startsWith("!")) ||
    (comment.type === "Line" && comment.value.startsWith("/")) ||
    typeScriptPragma.test(comment.value) ||
    lines.some((line) => toolDirective.test(line))
  ) {
    return "directive";
  }
  if (licenceStart.test(lines[0] ?? "")) {
    return "licence";
  }
  if (comment.type === "Block" && comment.value.startsWith("*")) {
    return "doc";
  }
  return "plain";
};

const isAllowedDirective = (comment: Comment) => {
  if (comment.type === "Line" && expectErrorWithReason.test(comment.value)) {
    return true;
  }
  const match =
    comment.type === "Line"
      ? lineSuppression.exec(comment.value)
      : (blockSuppression.exec(comment.value) ??
        blockEnable.exec(comment.value));
  const names = match?.[1];
  return (
    names !== undefined && !names.split(", ").includes("local/no-comments")
  );
};

const isLicenceLine = (line: string) =>
  spdxIdentifiers.some((id) => line === `SPDX-License-Identifier: ${id}`) ||
  copyrightHolders.includes(copyrightLine.exec(line)?.[1] ?? "");

const hasKeptLink = (comment: Comment) =>
  comment.value
    .split(/\s+/)
    .some(
      (token) =>
        linkToThisRepository.test(token) ||
        documentationHosts.has(linkOnHost.exec(token)?.[1] ?? ""),
    );

const isLiteralOnly = (token: AST.Token, previous: AST.Token | undefined) =>
  literalTokenTypes.has(token.type) ||
  (token.type === "Identifier" && memberAccess.has(previous?.value ?? "")) ||
  (token.type === "Keyword" && literalKeywords.has(token.value));

const rule: Rule.RuleModule = {
  meta: {
    type: "suggestion",
    docs: {
      description:
        "Disallow code comments except the kept kinds listed in AGENTS.md",
    },
    messages: {
      comment:
        "Remove this comment and let names, types and structure say it. AGENTS.md lists the comments that may stay.",
      stringStatement:
        "Remove this statement: a string used as a statement counts as a comment.",
    },
    schema: [],
  },
  create(context) {
    const { sourceCode } = context;
    const inTestFile = testFile.test(context.filename);

    const documentsExportedDeclaration = (comment: Comment) => {
      const next = sourceCode.getTokenAfter(comment, { includeComments: true });
      if (next?.type !== "Keyword" || next.value !== "export") {
        return false;
      }
      const node = sourceCode.getNodeByRangeIndex(next.range[0]);
      return (
        node?.type === "ExportDefaultDeclaration" ||
        (node?.type === "ExportNamedDeclaration" && Boolean(node.declaration))
      );
    };

    const isKept = (comment: Comment) => {
      switch (kindOf(comment)) {
        case "directive":
          return isAllowedDirective(comment);
        case "licence":
          return (
            sourceCode.getTokenBefore(comment) === null &&
            linesOf(comment).every(isLicenceLine)
          );
        case "doc":
          return (
            !inTestFile &&
            docComment.test(comment.value) &&
            documentsExportedDeclaration(comment)
          );
        case "plain":
          return hasKeptLink(comment);
      }
    };

    return {
      Program() {
        for (const comment of sourceCode.getAllComments()) {
          if (!isKept(comment)) {
            context.report({
              loc: sourceCode.getLoc(comment),
              messageId: "comment",
            });
          }
        }
      },
      ExpressionStatement(node) {
        const tokens = sourceCode.getTokens(node);
        if (
          tokens.some(
            (token) => token.type === "String" || token.type === "Template",
          ) &&
          tokens.every((token, index) =>
            isLiteralOnly(token, tokens[index - 1]),
          )
        ) {
          context.report({ node, messageId: "stringStatement" });
        }
      },
    };
  },
};

export default rule;
