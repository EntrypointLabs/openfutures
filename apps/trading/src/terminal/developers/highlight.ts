export type CodeLanguage = "curl" | "node" | "python" | "go" | "rust" | "json";

export interface CodeToken {
  /** Text of the token. */
  t: string;
  /** Class: `tk-` plus s(tring), c(omment), n(umber), k(eyword), t(ype), i(dentifier), f(lag), w(hitespace) or p(unctuation). */
  k: string;
}

export interface CodeLine {
  toks: CodeToken[];
}

const KEYWORDS: Record<CodeLanguage, string[]> = {
  curl: ["curl"],
  node: ["import", "from", "const", "await", "new", "async", "function", "return"],
  python: ["import", "from", "as", "def", "return", "async", "await", "with", "for", "in"],
  go: ["package", "import", "func", "if", "nil", "return", "var", "for", "defer", "err"],
  rust: ["use", "async", "fn", "let", "await", "mut", "pub", "Ok", "while", "Some"],
  json: ["true", "false", "null"],
};

const TOKEN =
  /((?:https?|wss?):\/\/[^\s\\]+)|("(?:[^"\\]|\\.)*")|(\/\/.*$|#(?!\[).*$)|(\b\d+(?:\.\d+)?\b)|([A-Za-z_][A-Za-z0-9_]*)|(--?[a-z][a-z-]*)|(\s+)|([\s\S])/g;

/** Splits a code sample into lines of classed tokens for the console's code blocks. */
export function highlightCode(code: string, language: CodeLanguage): CodeLine[] {
  const keywords = KEYWORDS[language] || [];
  return code.split("\n").map((line) => {
    const toks: CodeToken[] = [];
    const pattern = new RegExp(TOKEN.source, "g");
    let match: RegExpExecArray | null;
    while ((match = pattern.exec(line))) {
      const text = match[0];
      let kind = "p";
      if (match[1] || match[2]) {
        kind = "s";
      } else if (match[3]) {
        kind = language === "curl" || language === "json" ? "p" : "c";
      } else if (match[4]) {
        kind = "n";
      } else if (match[5]) {
        kind = keywords.indexOf(text) > -1 ? "k" : /^[A-Z]/.test(text) ? "t" : "i";
      } else if (match[6]) {
        kind = "f";
      } else if (match[7]) {
        kind = "w";
      }
      toks.push({ t: text, k: "tk-" + kind });
    }
    return { toks: toks.length ? toks : [{ t: " ", k: "tk-w" }] };
  });
}
