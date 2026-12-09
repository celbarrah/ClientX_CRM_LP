import type { Block } from "@/lib/site-content";

/** Renders the structured blocks of an article or legal page. */
export function Prose({ blocks }: { blocks: Block[] }) {
  return (
    <div className="prose-cx">
      {blocks.map((b, i) => {
        if (b.t === "h2") return <h2 key={i} id={`s${i}`}>{b.v as string}</h2>;
        if (b.t === "h3") return <h3 key={i}>{b.v as string}</h3>;
        if (b.t === "q") return <blockquote key={i}>{b.v as string}</blockquote>;
        if (b.t === "ul") return <ul key={i}>{(b.v as string[]).map((x, j) => <li key={j}>{x}</li>)}</ul>;
        if (b.t === "ol") return <ol key={i}>{(b.v as string[]).map((x, j) => <li key={j}>{x}</li>)}</ol>;
        return <p key={i}>{b.v as string}</p>;
      })}
    </div>
  );
}
