import type { ReactNode } from "react";
import { Link } from "wouter";

/** Renders text with internal markdown links: [label](/path). */
export default function LinkedText({ text }: { text: string }) {
  const nodes: ReactNode[] = [];
  const re = /\[([^\]]+)\]\((\/[^)]+)\)/g;
  let last = 0;
  let match: RegExpExecArray | null;
  while ((match = re.exec(text)) !== null) {
    if (match.index > last) {
      nodes.push(text.slice(last, match.index));
    }
    nodes.push(
      <Link
        key={match.index}
        href={match[2]}
        className="text-[#1a3d1a] font-semibold underline-offset-2 hover:text-[#F5C518] hover:underline"
      >
        {match[1]}
      </Link>,
    );
    last = match.index + match[0].length;
  }
  if (last < text.length) {
    nodes.push(text.slice(last));
  }
  return <>{nodes}</>;
}
