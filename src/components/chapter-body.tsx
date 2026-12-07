import { Markdown } from "@/components/markdown";
import { Exercise } from "@/components/interactive/exercise";
import { InlineQuestion } from "@/components/interactive/inline-question";
import { LiveCode } from "@/components/interactive/live-code";
import type { Segment } from "@/lib/interactive";

/** Renders a chapter: Markdown text with interactive blocks in between (see lib/interactive.ts). */
export function ChapterBody({ segments, storePrefix }: { segments: Segment[]; storePrefix: string }) {
  return (
    <div className="prose">
      {segments.map((s, i) => {
        switch (s.kind) {
          case "markdown":
            return <Markdown key={i} bare>{s.text}</Markdown>;
          case "live":
            return <LiveCode key={i} title={s.title} height={s.height} files={s.files} tabs={s.tabs} />;
          case "uebung":
            return (
              <Exercise
                key={`${i}-${s.id}`}
                storeKey={`${storePrefix}/${s.id}`}
                title={s.title}
                task={<Markdown bare>{s.task}</Markdown>}
                hints={s.hints}
                checks={s.checks}
                height={s.height}
                files={s.files}
                solution={s.solution}
                tabs={s.tabs}
              />
            );
          case "frage":
            return <InlineQuestion key={i} question={s.question} />;
        }
      })}
    </div>
  );
}
