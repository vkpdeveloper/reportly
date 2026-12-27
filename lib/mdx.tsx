import { createElement, Fragment, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server.browser";
import type { RootContent } from "mdast";
import { unified } from "unified";
import remarkParse from "remark-parse";
import remarkMdx from "remark-mdx";
import remarkGfm from "remark-gfm";
import highlight from "highlight.js/lib/core";
import typescript from "highlight.js/lib/languages/typescript";
import json from "highlight.js/lib/languages/json";
import sql from "highlight.js/lib/languages/sql";
import bash from "highlight.js/lib/languages/bash";
import python from "highlight.js/lib/languages/python";
import { chartHtml, diffHtml, parseCsv, termHtml, testsHtml, jsonTests } from "../skills/reportly/scripts/blocks.mjs";

const parser = unified().use(remarkParse).use(remarkMdx).use(remarkGfm);
highlight.registerLanguage("typescript", typescript);
highlight.registerAliases(["js", "javascript", "jsx", "tsx"], { languageName: "typescript" });
highlight.registerLanguage("json", json);
highlight.registerLanguage("sql", sql);
highlight.registerLanguage("bash", bash);
highlight.registerLanguage("python", python);

function Code({ source, language, title }: { source: string; language: string; title: string }) {
  const html =
    highlight.getLanguage(language) && source.length < 50_000 ? highlight.highlight(source, { language }).value : null;
  return (
    <div className="code">
      <div className="head">
        <span>{title || language || "Code"}</span>
        <button type="button" className="btn copy">
          Copy
        </button>
      </div>
      <pre className="source">{html ? <code dangerouslySetInnerHTML={{ __html: html }} /> : <code>{source}</code>}</pre>
    </div>
  );
}

function Chart({ csv, title, type, sub }: { csv: string; title: string; type?: string; sub?: string }) {
  const rows = parseCsv(csv);
  const id = "plot-" + crypto.randomUUID();
  // Only the CLI's escaped, generated markup crosses this boundary.
  const html = chartHtml(rows, { id, title, type, sub });
  return <div className="plot" dangerouslySetInnerHTML={{ __html: html }} />;
}

function Compare({ before, after, alt }: { before: string; after: string; alt: string }) {
  return (
    <div className="cmp">
      {/* These images are served directly by the media Worker, outside Next. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={before} alt={"Current " + alt} />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={after} alt={"Proposed " + alt} className="after" />
      <div className="divider" />
      <div className="knob" aria-hidden="true">
        ↔
      </div>
      <span className="lbl b">Current</span>
      <span className="lbl a">Proposed</span>
      <input type="range" defaultValue="50" aria-label="Compare current and proposed" />
    </div>
  );
}

// Theme and bridge for the page inside the frame. An srcdoc document is never in
// quirks mode, so these can come before the page's own doctype and <head>.
const FRAME_HEAD =
  '<link rel="stylesheet" href="/theme.css"><link rel="stylesheet" href="/frame.css"><script src="/frame.js"></script>';
// The frame is as tall as its page, so a height taken from the frame never settles.
const VIEWPORT_HEIGHT = /[\w-]+\s*:[^;{}<>"]*\d[sdl]?v(?:h|b|max)\b/i;

function Interactive({ page, title, height }: { page: string; title: string; height: string }) {
  if (!/^\d{2,4}$/.test(height)) throw new Error("Interactive height must be a number of pixels, for example 420");
  const unit = page.match(VIEWPORT_HEIGHT)?.[0];
  if (unit) throw new Error(`Interactive pages size to their content, so use px instead of viewport units: ${unit}`);
  return (
    <figure className="interactive">
      <figcaption>
        <strong>{title}</strong>
        <button type="button" className="expand" aria-label="Open full screen" title="Open full screen">
          <svg width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
            <path className="open" d="M12 3.5h4.5V8M8 16.5H3.5V12M16 4l-5 5M4 16l5-5" />
            <path className="close" d="m5 5 10 10M15 5 5 15" />
          </svg>
        </button>
      </figcaption>
      <iframe
        title={title}
        sandbox="allow-scripts allow-popups allow-popups-to-escape-sandbox allow-downloads allow-modals"
        style={{ height: Number(height) }}
        srcDoc={FRAME_HEAD + page}
      />
    </figure>
  );
}

function children(nodes: RootContent[]) {
  return nodes.map((node, i) => <Fragment key={i}>{renderNode(node)}</Fragment>);
}

// Parse MDX as data only. Never compile, import or evaluate author code, and
// never pass through arbitrary JSX props (including event handlers or HTML).
// <Interactive> is the one place author code runs, inside its own sandboxed frame.
function component(node: Extract<RootContent, { type: "mdxJsxFlowElement" | "mdxJsxTextElement" }>): ReactNode {
  const props = new Map<string, string>();
  for (const attr of node.attributes) {
    if (attr.type !== "mdxJsxAttribute" || typeof attr.value !== "string")
      throw new Error("Use quoted text for component props");
    props.set(attr.name, attr.value);
  }
  function required(name: string) {
    const value = props.get(name);
    if (!value) throw new Error(`<${node.name}> needs ${name}`);
    return value;
  }
  const inner = children(node.children);
  switch (node.name) {
    case "Kicker":
      return <div className="kicker">{inner}</div>;
    case "Lead":
      return <p className="lede">{inner}</p>;
    case "Metrics":
      return <div className="verdict">{inner}</div>;
    case "Metric":
      return (
        <div>
          <b>{required("value")}</b>
          <span>{required("label")}</span>
        </div>
      );
    case "Callout":
      return <div className={`note ${props.get("tone") ?? ""}`}>{inner}</div>;
    case "Columns":
      return <div className="grid-2">{inner}</div>;
    case "Cards":
      return <div className="cards">{inner}</div>;
    case "Card":
      return (
        <div className="card" data-item={props.get("item")}>
          <h3>{required("title")}</h3>
          {inner}
        </div>
      );
    case "Badge":
      return <span className={`pill ${props.get("tone") ?? "ok"}`}>{inner}</span>;
    case "Tabs":
      return <div className="tabs">{inner}</div>;
    case "Tab":
      return <div data-tab={required("label")}>{inner}</div>;
    case "Gallery":
      return <div className="gallery">{inner}</div>;
    case "Compare":
      return <Compare before={required("before")} after={required("after")} alt={required("alt")} />;
    case "Video":
      return (
        <figure className="diagram">
          <figcaption>
            <strong>{required("title")}</strong>
          </figcaption>
          <video
            src={required("src")}
            poster={props.get("poster")}
            controls
            playsInline
            muted
            preload="metadata"
            aria-label={required("title")}
          />
        </figure>
      );
    case "Chart": {
      const data = node.children[0];
      if (data?.type !== "code" || node.children.length !== 1) throw new Error("Chart needs one fenced CSV block");
      return <Chart csv={data.value} title={required("title")} type={props.get("type")} sub={props.get("sub")} />;
    }
    case "Interactive": {
      const page = node.children[0];
      if (page?.type !== "code" || node.children.length !== 1) throw new Error("Interactive needs one fenced HTML block");
      return <Interactive page={page.value} title={required("title")} height={props.get("height") ?? "320"} />;
    }
    case "Check":
      return (
        <div className="check" data-item={required("item")} data-state={required("state")}>
          <div>
            <strong>{inner}</strong>
            <span>{props.get("note")}</span>
          </div>
        </div>
      );
    case "Log":
      return (
        <div className="log" data-state={props.get("state")}>
          <time dateTime={required("at")}>{required("at")}</time>
          <span>{inner}</span>
        </div>
      );
    case "Swatch":
      return <span className="hex">{required("color")}</span>;
    case "Command":
      return (
        <div className="cmd">
          <code>{required("text")}</code>
          <button type="button" className="btn" data-copy={required("text")}>
            Copy
          </button>
        </div>
      );
    default:
      throw new Error(`Unsupported component: ${node.name}`);
  }
}

function renderNode(node: RootContent): ReactNode {
  switch (node.type) {
    case "text":
      return node.value;
    case "heading":
      return createElement("h" + node.depth, null, children(node.children));
    case "paragraph":
      const first = node.children[0];
      if (node.children.length === 1 && (first.type === "image" || first.type === "mdxJsxTextElement"))
        return renderNode(first);
      // Block components written one per line (`<Card ...>text</Card>`) parse as
      // one paragraph of inline elements. A <p> around their <div>s would leave
      // an empty paragraph behind once the browser parses it.
      const jsx = node.children.filter((c) => c.type === "mdxJsxTextElement");
      const onlyJsx = node.children.every((c) => c.type === "mdxJsxTextElement" || (c.type === "text" && !c.value.trim()));
      if (onlyJsx && jsx.every((c) => c.name !== "Badge" && c.name !== "Swatch")) return children(jsx);
      return <p>{children(node.children)}</p>;
    case "strong":
      return <strong>{children(node.children)}</strong>;
    case "emphasis":
      return <em>{children(node.children)}</em>;
    case "delete":
      return <del>{children(node.children)}</del>;
    case "break":
      return <br />;
    case "thematicBreak":
      return <hr />;
    case "link":
      return <a href={node.url}>{children(node.children)}</a>;
    case "image":
      return (
        <figure className="diagram">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img loading="lazy" src={node.url} alt={node.alt ?? ""} />
          {node.title && <figcaption>{node.title}</figcaption>}
        </figure>
      );
    case "blockquote":
      return <blockquote>{children(node.children)}</blockquote>;
    case "list":
      return node.ordered ? <ol start={node.start ?? 1}>{children(node.children)}</ol> : <ul>{children(node.children)}</ul>;
    case "listItem":
      return (
        <li>
          {node.checked != null && <input type="checkbox" checked={node.checked} readOnly />} {children(node.children)}
        </li>
      );
    case "inlineCode":
      return <code>{node.value}</code>;
    case "code": {
      const { lang, value, meta } = node;
      if (lang === "mermaid")
        return (
          <figure className="diagram">
            <pre className="mermaid">{value}</pre>
          </figure>
        );
      if (lang === "diff") return <div dangerouslySetInnerHTML={{ __html: diffHtml(value, { name: meta ?? undefined }) }} />;
      if (lang === "terminal")
        return <div dangerouslySetInnerHTML={{ __html: termHtml(value, { cmd: meta ?? undefined }) }} />;
      if (lang === "tests")
        return (
          <div dangerouslySetInnerHTML={{ __html: testsHtml(jsonTests(JSON.parse(value)), { title: meta ?? undefined }) }} />
        );
      return <Code source={value} language={lang ?? ""} title={meta ?? ""} />;
    }
    case "table": {
      const [head, ...body] = node.children;
      return (
        <div className="tablewrap">
          <table>
            <thead>
              <tr>
                {head.children.map((cell, i) => (
                  <th key={i} style={{ textAlign: node.align?.[i] ?? undefined }}>
                    {children(cell.children)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {body.map((row, j) => (
                <tr key={j}>
                  {row.children.map((cell, i) => (
                    <td key={i} style={{ textAlign: node.align?.[i] ?? undefined }}>
                      {children(cell.children)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    }
    case "mdxJsxFlowElement":
    case "mdxJsxTextElement":
      return component(node);
    default:
      throw new Error(`Unsupported MDX syntax: ${node.type}`);
  }
}

export function renderMdx(source: string) {
  return renderToStaticMarkup(<>{children(parser.parse(source).children)}</>);
}
