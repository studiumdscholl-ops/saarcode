import { Fragment } from "react";

/**
 * Minimal inline formatting for quiz texts: `code` and **bold**.
 * Quiz texts are short, so a full Markdown renderer would only bloat the client bundle.
 */
export function RichText({ text }: { text: string }) {
  const tokens = text.split(/(`[^`]+`|\*\*[^*]+\*\*)/g);
  return (
    <>
      {tokens.map((t, i) => {
        if (t.startsWith("`") && t.endsWith("`") && t.length > 1) return <code key={i}>{t.slice(1, -1)}</code>;
        if (t.startsWith("**") && t.endsWith("**") && t.length > 3) return <strong key={i}>{t.slice(2, -2)}</strong>;
        return <Fragment key={i}>{t}</Fragment>;
      })}
    </>
  );
}
