import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeHighlight from "rehype-highlight";

/** Markdown with GitHub extras and code highlighting. `bare` renders without the .prose wrapper. */
export function Markdown({ children, bare = false }: { children: string; bare?: boolean }) {
  const md = (
    <ReactMarkdown remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeHighlight]}>
      {children}
    </ReactMarkdown>
  );
  return bare ? md : <div className="prose">{md}</div>;
}
