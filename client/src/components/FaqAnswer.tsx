import type { ReactNode } from "react";

const OPEN = "[[nosnippet]]";
const CLOSE = "[[/nosnippet]]";

/** Visible FAQ text. Text between [[nosnippet]] markers stays on the page but is marked so Google does not use it in a snippet. */
export function FaqAnswer({ text }: { text: string }) {
  const nodes: ReactNode[] = [];
  let rest = text;
  let key = 0;
  while (rest.includes(OPEN)) {
    const start = rest.indexOf(OPEN);
    const end = rest.indexOf(CLOSE, start + OPEN.length);
    if (end === -1) break;
    if (start > 0) nodes.push(rest.slice(0, start));
    nodes.push(
      <span key={key++} data-nosnippet="">
        {rest.slice(start + OPEN.length, end)}
      </span>,
    );
    rest = rest.slice(end + CLOSE.length);
  }
  if (rest) nodes.push(rest);
  return <>{nodes}</>;
}

/** FAQ schema text with nosnippet spans removed, including a leading " at " before the span. */
export function faqAnswerForSchema(text: string): string {
  return text
    .replace(/ at \[\[nosnippet\]\][\s\S]*?\[\[\/nosnippet\]\]/g, "")
    .replace(/\[\[nosnippet\]\][\s\S]*?\[\[\/nosnippet\]\]/g, "")
    .replace(/\s+([.,])/g, "$1")
    .replace(/\s{2,}/g, " ")
    .trim();
}
