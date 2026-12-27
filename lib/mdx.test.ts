import assert from "node:assert/strict";
import { test } from "node:test";
import { renderMdx } from "./mdx";
import { createBodySchema, opSchema } from "./document-ops";
import { interactiveMdx } from "../skills/reportly/scripts/blocks.mjs";

test("creation defaults to findings and keeps HTML intact alongside MDX blocks", () => {
  const doc = createBodySchema.parse({
    title: "Delivery",
    project: "checkout",
    sections: [
      { key: "answer", html: "<h1>Delivery</h1>", blocks: [{ key: "note", mdx: "<Callout>**Start here**</Callout>" }] },
    ],
  });
  assert.equal(doc.type, "findings");
  const section = doc.sections?.[0];
  assert.equal(section?.html, "<h1>Delivery</h1>");
  assert.match(section!.blocks![0].html, /^<div class="note.*<strong>Start here<\/strong>/);
  assert.equal(section?.blocks?.[0].mdx, "<Callout>**Start here**</Callout>");
  assert.equal(createBodySchema.safeParse({ title: "A", project: "B", type: "other" }).success, false);
});

test("MDX accepts Markdown tables, regexes, charts and escaped code", () => {
  const html = renderMdx(
    [
      "## Rates",
      "",
      "| City | Cost |",
      "| --- | ---: |",
      "| Pune | 12 |",
      "",
      "`/^\\d{6}$/`",
      "",
      "```text",
      "<script>test</script>",
      "```",
      "",
      '<Chart title="Cost by city">',
      "",
      "```csv",
      "City,Cost",
      "Pune,12",
      "```",
      "",
      "</Chart>",
    ].join("\n"),
  );
  assert.match(html, /<table>/);
  assert.match(html, /&lt;script&gt;test&lt;\/script&gt;/);
  assert.ok(html.includes("/^\\d{6}$/"));
  assert.match(html, /report\.chart\("plot-/);
});

test("author code and ambiguous writes are rejected", () => {
  for (const mdx of [
    'import x from "x"',
    "{1 + 2}",
    "<script>alert(1)</script>",
    "<Card title={1} />",
    "<Card {...props} />",
  ]) {
    assert.throws(() => renderMdx(mdx));
  }
  assert.throws(() => opSchema.parse({ op: "section", key: "a", mdx: "# Hi", html: "<p>Hi</p>" }));
  assert.throws(() => opSchema.parse({ op: "block", section: "a" }));
});

test("one-line cards are not wrapped in a paragraph, inline badges are", () => {
  const cards = renderMdx('<Cards>\n  <Card title="A" item="a">One.</Card>\n  <Card title="B" item="b">Two.</Card>\n</Cards>');
  assert.match(cards, /^<div class="cards"><div class="card" data-item="a">/);
  assert.doesNotMatch(cards, /<p>/);
  assert.match(renderMdx("<Badge>Ready</Badge> <Badge tone=\"no\">Blocked</Badge>"), /^<p><span class="pill ok">Ready<\/span> <span/);
});

test("an interactive page reaches its frame unchanged and stays inside the sandbox", () => {
  const page = '<p id="a">1 < 2 & "x"</p>\n\n<script>\nconst md = "```";\nel.innerHTML = `</iframe>${1 + 2}`;\n</script>';
  const html = renderMdx(interactiveMdx(page, { title: 'Try "it"', height: 420 }));
  const [, srcdoc] = html.match(/srcDoc="([^"]*)"/i)!;
  const decoded = srcdoc
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#x27;/g, "'")
    .replace(/&amp;/g, "&");
  assert.ok(decoded.endsWith(page));
  assert.equal(html.match(/<\/iframe>/g)?.length, 1);
  assert.match(html, /<strong>Try &quot;it&quot;<\/strong>/);
  assert.match(html, /style="height:420px"/);
  assert.match(html, /sandbox="allow-scripts /);
  assert.doesNotMatch(html, /allow-same-origin/);
});

test("interactive pages that would never settle on a height are refused", () => {
  for (const css of ["min-height: 100vh", "height:calc(100dvh - 40px)"]) {
    assert.throws(() => renderMdx(interactiveMdx(`<div style="${css}"></div>`, { title: "A" })), /instead of viewport units/);
  }
  assert.throws(() => renderMdx(interactiveMdx("<p>Hi</p>", { title: "A", height: "tall" })), /number of pixels/);
  assert.doesNotThrow(() => renderMdx(interactiveMdx("<p>We measured 100vh on phones: fine.</p>", { title: "A" })));
});

test("Markdown and components sent as html are refused instead of stored as raw source", () => {
  const send = (html: string) => opSchema.parse({ op: "section", key: "tabs", html });
  for (const html of ["## Options\n\n<Tabs></Tabs>", "**My pick.** Keep it.", '\n<Tabs><Tab label="A">x</Tab></Tabs>'])
    assert.throws(() => send(html), /send mdx instead/);
  for (const html of ["", "\n  <h2>Options</h2>", "<!-- note --><p>Hi</p>"]) assert.doesNotThrow(() => send(html));
});
