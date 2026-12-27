export const templateCss = String.raw`
*{box-sizing:border-box}
html{-webkit-text-size-adjust:100%;scroll-padding-top:24px}
body{margin:0;background:var(--bg);color:var(--read);font:400 clamp(17px,.45vw + 12.5px,19px)/1.65 var(--sans);overflow-wrap:anywhere;-webkit-font-smoothing:antialiased}
a{color:var(--calm);text-decoration:underline;text-decoration-thickness:1px;text-underline-offset:.18em}
a:hover{text-decoration-thickness:2px}
:focus-visible{outline:2px solid var(--calm);outline-offset:3px}
h1,h2,h3,h4{color:var(--ink);margin:0;text-wrap:balance;position:relative;font-family:var(--serif);font-weight:400}
h1{font-size:clamp(2rem,3.6vw,2.35rem);line-height:1.12;letter-spacing:-.02em}
h2{font-size:1.42em;line-height:1.25;letter-spacing:-.01em;margin:2.1em 0 .55em}
h3,h4{font-size:1.16em;line-height:1.3;margin:1.8em 0 .45em}
p{margin:0 0 1em;text-wrap:pretty}
strong{color:var(--ink);font-weight:650}
code,pre{font-family:var(--mono);font-variant-ligatures:none}
code{font-size:.86em;background:var(--panel-2);padding:.12em .38em;border-radius:5px;color:var(--ink)}
pre{overflow:auto}
main :is(ul,ol){padding-left:1.4em;margin:0 0 1.1em}
main li::marker{color:var(--ink)}
main li+li{margin-top:.45em}
img,svg,canvas,video,audio{max-width:100%}
img{height:auto}

/* Top bar: wordmark and live status. It scrolls away with the article. */
.mast{font:500 15px/1.4 var(--sans)}
.bar,.shell{width:calc(100% - 32px);max-width:var(--page-width);margin:auto}
.bar{display:flex;align-items:center;gap:16px;min-height:64px}
.wordmark{display:flex;align-items:center;gap:8px;text-decoration:none;font:600 17px/1 var(--sans);letter-spacing:-.02em;color:var(--ink)}
.status{margin-left:auto;display:flex;align-items:center;gap:14px;white-space:nowrap;font-size:14px}
.when{color:var(--faint)}
@media(max-width:600px){.when{display:none}}
.state{display:flex;align-items:center;gap:7px;color:var(--calm)}
.state::before{content:"";width:6px;height:6px;border-radius:50%;background:currentColor}
.status[data-status="done"]>*{display:none}

/* Byline: date and project, as small pills under the h1. */
.byline{display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin:.75em 0 2em;font:500 15px/1 var(--sans);color:var(--ink)}
.byline span{display:inline-flex;align-items:center;gap:6px;padding:6px 9px;border-radius:7px;background:var(--panel-2)}
.byline span.dot{padding:0;background:none;color:var(--dim)}
.byline svg{color:var(--dim)}
h1+.byline+p:not(.lede){margin-top:0}

/* Bottom dock: floating toolbar, then the pinned composer. */
.dock{position:fixed;left:0;right:0;bottom:0;z-index:10;display:flex;flex-direction:column;align-items:center;pointer-events:none;font-family:var(--sans)}
.dock>*{pointer-events:auto}
.tools{position:relative;display:flex;align-items:center;padding:2px;margin-bottom:10px;background:var(--panel);border:1px solid var(--line-2);border-radius:10px;box-shadow:0 4px 18px #0009}
.tools button{display:flex;align-items:center;justify-content:center;gap:2px;height:28px;min-width:30px;padding:0 7px;border:0;border-radius:7px;background:none;color:var(--dim);cursor:pointer;font:inherit}
.tools button:hover,.tools button[aria-expanded=true]{background:var(--panel-2);color:var(--ink)}
@media(pointer:coarse){.tools button{height:34px;min-width:38px}}
.contents[aria-expanded=true] .chev{transform:rotate(180deg)}
.ask-band{width:100%;background:var(--bg);border-top:1px solid var(--line);padding:12px 16px calc(12px + env(safe-area-inset-bottom))}
.ask{position:relative;max-width:760px;margin:auto}
.composer{display:flex;align-items:flex-end;gap:8px;background:var(--panel-2);border:1px solid var(--line-2);border-radius:22px;padding:6px 6px 6px 18px}
.composer:focus-within{border-color:var(--faint)}
.composer textarea{flex:1;min-width:0;height:36px;max-height:160px;margin:0;padding:6px 0;resize:none;border:0;outline:none;background:none;color:var(--ink);font:400 16px/1.5 var(--sans)}
.composer textarea::placeholder{color:var(--faint)}
.send{flex:none;display:grid;place-items:center;width:36px;height:36px;border:0;border-radius:50%;background:var(--ink);color:var(--bg);cursor:pointer}
.send:disabled{background:var(--line-2);color:var(--dim);cursor:default}

/* Contents menu opens upward from the toolbar. */
nav.side{display:none;position:absolute;left:50%;bottom:calc(100% + 8px);transform:translateX(-50%);width:min(340px,calc(100vw - 32px));max-height:60dvh;overflow:auto;padding:8px;background:var(--panel);border:1px solid var(--line-2);border-radius:14px;box-shadow:0 18px 48px #000c;font-size:15px}
nav.side.open{display:block}
.brand{display:block;padding:8px 10px 12px;font:400 17px/1.3 var(--serif);text-decoration:none;color:var(--ink)}
nav ol{list-style:none;margin:0;padding:0}
nav ol a{display:grid;grid-template-columns:21px minmax(0,1fr) 14px;gap:9px;align-items:baseline;padding:9px 10px;border-radius:8px;color:var(--read);text-decoration:none;font-size:14px;line-height:1.35}
nav .n{font:500 13px var(--mono);color:var(--faint)}
nav ol a:hover{background:var(--panel-2)}
nav ol a[aria-current]{background:var(--panel-2);color:var(--ink);font-weight:600}
nav a:focus-visible{outline-offset:-2px}
.progress{align-self:center;border-radius:50%;border:1px solid currentColor;width:12px;height:12px}
[data-state="Done"] .progress{border:0;color:var(--ok)}
[data-state="Done"] .progress::before{content:"";display:block;transform:rotate(45deg);height:10px;width:5px;margin-left:4px;border:solid currentColor;border-width:0 1.7px 1.7px 0}
[data-state="Writing"] .progress{color:var(--calm);background:linear-gradient(90deg,currentColor 50%,transparent 50%)}
nav ol a.fresh .n::after{content:"";display:inline-block;width:6px;height:6px;margin-left:2px;border-radius:50%;background:var(--calm);vertical-align:.15em}
nav a[data-state="Writing"] span:nth-child(2)::after,nav a[data-state="Pending"] span:nth-child(2)::after{display:block;margin-top:3px;font:500 12px var(--mono);color:var(--faint)}
nav a[data-state="Writing"] span:nth-child(2)::after{content:"Writing";color:var(--calm)}
nav a[data-state="Pending"] span:nth-child(2)::after{content:"Pending"}
section[id]:empty::before{content:attr(id);font:400 1.42em/1.3 var(--serif);color:var(--dim)}
section[id][data-nav]:empty::before{content:attr(data-nav)}
section[id]:empty::after{content:"Pending";margin-left:14px;font:500 14px var(--mono);color:var(--faint)}

/* Chat: one thread at a time, above the composer. */
.chat{position:absolute;left:0;right:0;bottom:calc(100% + 10px);display:flex;flex-direction:column;max-height:min(480px,55dvh);background:var(--panel);border:1px solid var(--line-2);border-radius:18px;box-shadow:0 18px 48px #000c;overflow:hidden}
.chat[hidden]{display:none}
.chat-head{display:flex;align-items:center;gap:10px;padding:8px 8px 8px 16px;border-bottom:1px solid var(--line);font-size:14px}
.chat-head b{flex:1;min-width:0;font-weight:600;color:var(--ink);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.chat-head input{width:9.5em;min-width:0;height:32px;padding:0 10px;font:inherit;color:var(--ink);background:var(--panel-2);border:1px solid var(--line-2);border-radius:8px}
.chat-head input::placeholder{color:var(--faint)}
.chat-x{flex:none;display:grid;place-items:center;width:32px;height:32px;border:0;border-radius:8px;background:none;color:var(--dim);cursor:pointer}
.chat-x:hover{background:var(--panel-2);color:var(--ink)}
.chat-list{flex:1;min-height:0;overflow-y:auto;display:flex;flex-direction:column;gap:16px;padding:16px}
.chat-empty{margin:0;color:var(--faint);font-size:14px}
.msg{max-width:88%;font-size:15px;line-height:1.55}
.msg.me{align-self:flex-end;padding:9px 14px;background:var(--panel-2);border-radius:16px 16px 4px 16px}
.msg .who{display:flex;gap:8px;align-items:baseline;margin-bottom:3px;font-size:12.5px;color:var(--faint)}
.msg .who b{font-weight:600;color:var(--dim)}
.msg.agent .who b{color:var(--calm)}
.msg.me .who b{color:var(--hl,var(--dim))}
.msg .del{margin-left:auto;padding:0 0 0 10px;border:0;background:none;color:var(--faint);font:inherit;cursor:pointer}
.msg .del:hover{color:var(--no)}
.msg.focus{box-shadow:0 0 0 1px var(--hl,var(--line-2))}
.msg blockquote{margin:0 0 6px;padding-left:10px;border-left:2px solid var(--hl,var(--line-2));color:var(--dim);font-size:14px;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}
.msg p{margin:0;color:var(--read);white-space:pre-wrap;overflow-wrap:anywhere}
.cmt-err{margin:0;padding:0 16px 12px;font-size:14px;color:var(--no)}
.cmt-err[hidden]{display:none}

/* Commented passages, tinted with each author's colour (--hl). */
mark.hl{color:inherit;background:color-mix(in srgb,var(--hl) 22%,transparent);box-shadow:inset 0 -2px 0 color-mix(in srgb,var(--hl) 70%,transparent);border-radius:2px;cursor:pointer;-webkit-box-decoration-break:clone;box-decoration-break:clone}
mark.hl:hover{background:color-mix(in srgb,var(--hl) 34%,transparent)}
::highlight(reportly-pick){background-color:#5aa7f550}

/* The box that opens next to selected text. */
.pick{position:absolute;z-index:12;width:min(340px,calc(100vw - 32px));padding:6px;background:var(--panel);border:1px solid var(--line-2);border-radius:20px;box-shadow:0 18px 48px #000c;font-family:var(--sans)}
.pick[hidden]{display:none}
.pick .composer{background:var(--panel-2);border-radius:16px}
.pick input{display:block;width:100%;height:32px;margin-top:6px;padding:0 12px;font:400 14px/1 var(--sans);color:var(--ink);background:var(--panel-2);border:1px solid var(--line-2);border-radius:10px}
.pick input::placeholder{color:var(--faint)}
.pick input[hidden]{display:none}
.pick .cmt-err{padding:8px 10px 2px}

/* Sans for controls, captions and structured data. */
figcaption,table,.note,.log,.gallery,.tests,.legend,.cap,.tabs .tablist,footer{font-family:var(--sans)}
main blockquote{margin:1.5em 0;border-left:2px solid var(--line-2);padding:2px 0 2px 1.1em;color:var(--ink)}
:is(li,blockquote,.note,[data-tab])>p:last-child{margin-bottom:0}
hr{border:none;border-top:1px solid var(--line);margin:2em 0}
.hljs-keyword,.hljs-literal,.hljs-type{color:#c6a9f7}
.hljs-string,.hljs-regexp,.hljs-addition{color:var(--ok)}
.hljs-title,.hljs-attr,.hljs-built_in{color:#8cc3fa}
.hljs-number,.hljs-variable{color:#f0b37e}
.hljs-comment{color:var(--faint)}
.diagram img+figcaption{margin:10px 0 0;font-size:.88rem;color:var(--dim)}
.plot{min-width:0}
.chart canvas{touch-action:pan-y}
.chart-readout{display:block;color:var(--read);font:500 .88rem/1.5 var(--mono);min-height:1.5em;margin-top:10px}

/* The outer column bounds wide figures, even when a scrollbar is present. */
.shell{container-type:inline-size}
main{--measure:var(--reading-width);padding:clamp(28px,5vw,4.5rem) 0 calc(var(--dock,140px) + 48px)}
main>section{--wide:min(100cqi,clamp(820px,70vw,1040px))}
main>section+section{margin-top:2.4em}
section>:first-child{margin-top:0}
section>:last-child{margin-bottom:0}
@media screen{
  main>section{padding-inline:max(0px,(100% - var(--measure))/2)}
  main>section>:is(.plot,.diagram,.interactive:not([popover]),.grid-2,.patch,div:has(>.patch),.cmp,.gallery,video),
  [data-type="comparison"] section>.cards{
    width:var(--wide);margin-inline:calc((100% - var(--wide))/2);margin-block:1.6rem
  }
  /* Tables size to their content: never narrower than the text, never wider than --wide. */
  main>section>:is(.tablewrap,figure.table){width:max-content;min-width:100%;max-width:var(--wide);position:relative;left:50%;translate:-50%;margin-block:1.6rem}
}
.kicker{font:500 .9rem/1.4 var(--sans);color:var(--calm);margin-bottom:12px}
.lede{font-size:1.14em;line-height:1.55;color:var(--ink);margin:0 0 1em}
.verdict{display:flex;flex-wrap:wrap;gap:18px 36px;margin-top:1.6em;font:400 .92rem/1.45 var(--sans);color:var(--dim)}
.verdict b{display:block;font:400 1.9rem/1.25 var(--serif);color:var(--ink);letter-spacing:-.02em;font-variant-numeric:tabular-nums}
.verdict span{display:block}

/* Each format gives its main evidence a distinct place in the text. */
[data-type="findings"] .cards{counter-reset:finding;gap:1.4em}
[data-type="findings"] .card{counter-increment:finding;background:none;border:0;padding:0 0 0 2.1em;position:relative}
[data-type="findings"] .card::before{content:counter(finding,decimal-leading-zero);position:absolute;left:0;top:4px;color:var(--calm);font:500 .9rem var(--mono)}
[data-type="findings"] .card p{font:inherit}
[data-type="comparison"] .cards{grid-template-columns:repeat(auto-fit,minmax(min(100%,285px),1fr));gap:24px}
[data-type="comparison"] .card{border:0;border-top:1px solid var(--line-2);background:none;border-radius:0;padding:16px 0 0}
[data-type="comparison"] .card p{font:inherit}
[data-type="comparison"] td:first-child{width:36%}
[data-type="research"] main{--measure:clamp(600px,46vw,680px)}
[data-type="research"] main blockquote{font:400 1.22em/1.5 var(--serif);letter-spacing:-.01em;padding:0 0 0 1em;margin:1.4em 0;border-color:var(--calm)}
[data-type="plan"] main{counter-reset:step}
[data-type="plan"] section+section{counter-increment:step}
[data-type="plan"] section+section>h2:first-child::before{content:"Step " counter(step);display:block;font:500 .66em/1.6 var(--sans);color:var(--calm);letter-spacing:0;margin-bottom:.3em}
[data-type="status"] main>section+section{margin-top:1.9em}
[data-type="status"] h2{font-size:1.3em}
[data-type="status"] .verdict>div{display:flex;align-items:baseline;gap:8px}
[data-type="status"] .verdict b{font-size:1.45rem}
[data-type="benchmark"] .verdict{justify-content:space-between;border-block:1px solid var(--line);padding:1.2em 0}
[data-type="benchmark"] .verdict b{font-size:clamp(1.5rem,4vw,2.35rem);color:var(--calm)}
[data-type="benchmark"] section{--wide:min(100cqi,clamp(880px,80vw,1144px))}
[data-type="design"] section{--wide:100cqi}
[data-type="design"] .gallery{grid-template-columns:repeat(auto-fit,minmax(min(100%,320px),1fr));gap:20px}
[data-type="design"] .gallery figure,[data-type="design"] .diagram{padding:0;background:none;border:none}

/* Status pills */
.pill{display:inline-flex;align-items:center;gap:6px;font:600 .78rem/1 var(--sans);letter-spacing:0;padding:5px 8px;border-radius:99px;white-space:nowrap}
.pill::before{content:"";width:6px;height:6px;border-radius:50%;background:currentColor}
.ok{color:var(--ok);background:var(--ok-bg)}
.mid{color:var(--warn);background:var(--warn-bg)}
.no{color:var(--no);background:var(--no-bg)}
.legend{display:flex;flex-wrap:wrap;gap:8px 14px;margin:4px 0 20px;font-size:.88rem;color:var(--dim);align-items:center}

/* Cards */
.cards{display:grid;gap:10px;margin:1.4em 0}
.card{background:var(--panel);border:1px solid var(--line);border-radius:12px;padding:16px 18px;min-width:0}
.card .top{display:flex;justify-content:space-between;gap:12px;align-items:flex-start;margin-bottom:4px}
.card h3{margin:0 0 6px}
.card p{margin:0;font-size:.95em;line-height:1.6}
.card .how{margin-top:10px;padding-top:10px;border-top:1px solid var(--line);font-size:.86rem;color:var(--dim)}
.card .how b{color:var(--read);font-weight:600}
.group{margin:28px 0 10px;font:500 .78rem var(--mono);letter-spacing:.08em;text-transform:uppercase;color:var(--faint)}

/* Notes */
.note{background:var(--panel);border:1px solid var(--line);border-left:3px solid var(--calm);padding:14px 18px;border-radius:10px;margin:1.6em 0;font-size:.97em;line-height:1.6;color:var(--read)}
.note.warn{background:var(--warn-bg);border-color:var(--warn-bg);border-left-color:var(--warn)}
.note.no{background:var(--no-bg);border-color:var(--no-bg);border-left-color:var(--no)}

/* Tables: a lighter surface, muted header, thin dividers, roomy cells. */
.tablewrap{overflow-x:auto;scrollbar-width:thin;background:var(--panel);border:1px solid var(--line);border-radius:10px}
table{font-variant-numeric:tabular-nums;border-collapse:collapse;width:100%;font-size:.95em;line-height:1.45;overflow-wrap:normal}
th,td{text-align:left;padding:.62em 1em;border-bottom:1px solid var(--line);vertical-align:top}
th+th,td+td{border-left:1px solid var(--line)}
thead th{background:var(--panel-2);font-weight:400;color:var(--dim)}
tbody tr:last-child td{border-bottom:0}
th.num,td.num{text-align:right}

/* Figures: charts, Mermaid diagrams, hand-drawn SVG */
.diagram{background:var(--panel);border:1px solid var(--line);border-radius:14px;padding:1.4rem;margin:1.4em 0;min-width:0}
.diagram > svg{width:100%;height:auto;display:block}
.diagram figcaption{margin:0 0 14px}
.diagram figcaption strong{display:block;font-size:1rem;line-height:1.35}
.diagram figcaption span{display:block;font-size:.84rem;color:var(--dim);margin-top:2px}
.cap{font-size:.86rem;color:var(--dim);margin-top:10px}
figure{margin:0}
.chart{position:relative;height:clamp(300px,27vw,390px)}
.chart.short{height:clamp(220px,20vw,286px)}
.chart.tall{height:clamp(400px,36vw,520px)}
.chart.square{height:clamp(280px,25vw,364px)}
.grid-2{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;margin:1.4em 0}
.grid-2 > .diagram{margin:0}
pre.mermaid{margin:0;overflow-x:auto;text-align:center;font:400 .8rem var(--mono);color:var(--faint);background:none}
pre.mermaid svg{max-width:100%;height:auto}
pre.mermaid p{text-wrap:wrap}
pre.mermaid[role="button"]{cursor:zoom-in}
pre.mermaid.enlarged{cursor:zoom-out;max-height:75dvh;overflow:auto}
pre.mermaid.enlarged svg{max-width:none!important;width:150%;min-width:600px!important}
main video,.diagram img{display:block;width:100%;height:auto;border-radius:10px;background:var(--panel)}
main section > video{margin:1.4em 0}

/* Interactive pages: no panel of their own, so the page sits on the report. */
.interactive{margin:1.4em 0;min-width:0}
.interactive figcaption{display:flex;align-items:center;gap:12px;margin:0 0 10px;padding:0 4px;font-size:1rem;line-height:1.35}
.interactive figcaption strong{flex:1;min-width:0}
.interactive iframe{display:block;width:100%;border:0;color-scheme:dark}
.expand{flex:none;display:grid;place-items:center;width:32px;height:32px;padding:0;border:0;border-radius:8px;background:none;color:var(--dim);cursor:pointer}
.expand:hover{background:var(--panel-2);color:var(--ink)}
@media(pointer:coarse){.expand{width:40px;height:40px}}
.interactive[popover] .open,.interactive:not([popover]) .close{display:none}
.interactive:popover-open{position:fixed;inset:0;width:100%;height:100%;max-width:none;max-height:none;margin:0;border:0;padding:16px max(16px,(100% - 1176px)/2) 32px;overflow:auto;overscroll-behavior:contain;background:var(--bg);color:inherit}
html:has(.interactive:popover-open){overflow:hidden}

/* Phases and questions */
.phases{display:grid;gap:10px}
.phase{display:grid;grid-template-columns:44px minmax(0,1fr);gap:14px;background:var(--panel);border:1px solid var(--line);border-radius:12px;padding:18px;min-width:0}
.phase .num{font:500 .8rem var(--mono);color:var(--calm);padding-top:3px}
.phase ul{margin:8px 0 0;padding-left:18px}
.phase li{margin:3px 0;font-size:.95em;line-height:1.6}
.qs{counter-reset:q;list-style:none;padding:0;margin:0;display:grid;gap:10px}
.qs li{counter-increment:q;background:var(--panel);border:1px solid var(--line);border-radius:12px;padding:14px 18px 14px 52px;position:relative}
.qs li::before{content:counter(q);position:absolute;left:18px;top:14px;font:500 .85rem var(--mono);color:var(--calm)}

/* Current vs proposed slider */
.cmp{position:relative;--pos:50%;border:1px solid var(--line);border-radius:12px;overflow:hidden;background:var(--panel);cursor:ew-resize;touch-action:pan-y;user-select:none;margin:1.4em 0}
.cmp img{display:block;width:100%;height:auto;pointer-events:none}
.cmp img.after{position:absolute;inset:0;height:100%;object-fit:cover;clip-path:inset(0 0 0 var(--pos))}
.cmp .divider{position:absolute;top:0;bottom:0;left:var(--pos);width:2px;margin-left:-1px;background:var(--ink)}
.cmp .knob{position:absolute;top:50%;left:var(--pos);transform:translate(-50%,-50%);width:36px;height:36px;border-radius:50%;background:var(--panel-2);border:1px solid var(--line-2);color:var(--ink);display:grid;place-items:center;font:500 .9rem var(--mono)}
.cmp .lbl{position:absolute;top:10px;font:500 .72rem/1 var(--sans);padding:6px 9px;border-radius:7px;background:var(--bg)}
.cmp .lbl.b{left:10px;color:var(--no)}
.cmp .lbl.a{right:10px;color:var(--calm)}
.cmp input{position:absolute;inset:0;width:100%;height:100%;margin:0;opacity:0;pointer-events:none}
.cmp:focus-within{outline:2px solid var(--calm);outline-offset:2px}

/* Commands and patches */
.btn{font:500 .8rem/1 var(--sans);color:var(--read);background:var(--panel-2);border:1px solid var(--line-2);border-radius:8px;padding:8px 10px;min-height:32px;cursor:pointer}
.btn:hover{color:var(--ink);border-color:var(--faint)}
.btn:focus-visible{outline:2px solid var(--calm);outline-offset:2px}
.cmd{display:flex;align-items:center;gap:10px;background:var(--panel-2);border-radius:12px;padding:8px 8px 8px 16px;margin:1.2em 0}
.cmd code{flex:1;min-width:0;background:none;border:0;padding:0;overflow-x:auto;white-space:nowrap;scrollbar-width:thin}
details.patch{background:var(--panel);border:1px solid var(--line);border-radius:12px;margin:1.4em 0;overflow:hidden}
details.patch summary{display:flex;flex-wrap:wrap;align-items:center;gap:8px;padding:8px 8px 8px 14px;font:500 .88rem var(--mono);color:var(--read);cursor:pointer;list-style:none}
details.patch summary::-webkit-details-marker{display:none}
details.patch summary::before{content:"›";font:20px/1 var(--sans);color:var(--dim)}
details.patch[open] summary::before{transform:rotate(90deg)}
details.patch summary>span{margin-left:auto}
details.patch[open] summary{border-bottom:1px solid var(--line)}
pre.diff{margin:0;padding:10px 0;overflow-x:auto;font:400 .86em/1.6 var(--mono)}
pre.diff .l{display:block;padding:0 14px;white-space:pre}
.l.add{color:var(--ok);background:var(--ok-bg)}
.l.del{color:var(--no);background:var(--no-bg)}
.l.hunk{color:var(--faint)}
.l.meta{color:var(--dim)}
.l.ctx{color:var(--read)}
.hex{font:500 .8em var(--mono);padding:.1em .45em;border-radius:5px;border:1px solid var(--line-2);white-space:nowrap}

/* Code blocks: dark rounded panels with a small muted label on top. */
.code,.term{position:relative;background:var(--panel-2);border-radius:14px;margin:1.2em 0;overflow:hidden;min-width:0}
.code .head,.term .head{display:flex;justify-content:space-between;align-items:center;gap:12px;padding:10px 10px 0 18px;font:400 13px/1.4 var(--sans);color:var(--faint)}
.code .head span,.term .head span{min-width:0;overflow-wrap:anywhere}
.code .head .btn,.term .head .btn{background:none;border:0;color:var(--faint);padding:6px 8px;min-height:0}
.code .head .btn:hover,.term .head .btn:hover{color:var(--ink);background:var(--line)}
.code pre,.term pre{margin:0;max-height:520px;overflow:auto;font:400 .84em/1.7 var(--mono);color:var(--read)}
.code pre{padding:8px 0 16px}
main .code pre.source{padding:8px 18px 16px;white-space:pre-wrap;overflow-wrap:anywhere}
pre code,.source code{font:inherit;background:none;padding:0;border-radius:0;color:inherit}
.code .l{display:inline-block;min-width:100%;padding-right:18px;white-space:pre}
.code .l::before{content:attr(data-n);display:inline-block;width:3.6em;padding-right:1.2em;text-align:right;color:var(--faint);user-select:none}
.code .l.mark{background:var(--warn-bg)}
.term pre{padding:8px 18px 16px;white-space:pre}
.term .c-ok{color:var(--ok)}
.term .c-mid{color:var(--warn)}
.term .c-no{color:var(--no)}
.term .c-ink{color:var(--ink)}
.term .c-dim{color:var(--faint)}
.term b{font-weight:600}
figure.table figcaption{margin:0 0 10px}
figure.table figcaption strong{display:block;font-size:1rem;line-height:1.35}
figure.table figcaption span{display:block;font-size:.84rem;color:var(--dim);margin-top:2px}

/* Checklist */
.check{display:flex;align-items:flex-start;gap:12px;border-bottom:1px solid var(--line);padding:14px 0;min-width:0;font:500 1em/1.45 var(--sans)}
.check:not(:has(+ .check)){margin-bottom:18px;border-bottom:0}
.check::before{content:"";flex:none;display:grid;place-items:center;width:18px;height:18px;margin-top:3px;border-radius:50%;border:1.5px solid var(--faint);font:700 11px/1 var(--sans)}
.check[data-state="doing"]::before{border-color:var(--warn);background:radial-gradient(circle,var(--warn) 0 3.5px,transparent 4px)}
.check[data-state="done"]::before{content:"\2713";border-color:var(--ok);background:var(--ok);color:var(--bg)}
.check[data-state="blocked"]::before{content:"\2715";border-color:var(--no);color:var(--no)}
.check > div{flex:1;min-width:0}
.check strong{display:block;font-weight:500;color:var(--ink)}
.check[data-state="done"] strong{color:var(--read)}
.check div > span{display:block;font-size:.88rem;font-weight:400;color:var(--dim);margin-top:2px}

/* Activity log (one .log per entry) */
.log{display:grid;grid-template-columns:64px 14px minmax(0,1fr);gap:0 10px;align-items:baseline;padding:4px 0;font-size:.94rem;background:linear-gradient(var(--line-2),var(--line-2)) no-repeat 81px 0 / 1px 100%}
:not(.log) + .log{margin-top:8px}
.log:not(:has(+ .log)){margin-bottom:18px}
.log time{grid-column:1;white-space:nowrap;grid-row:1;font:500 .74rem var(--mono);font-variant-numeric:tabular-nums;color:var(--faint)}
.log::before{content:"";grid-column:2;grid-row:1;justify-self:center;align-self:center;width:7px;height:7px;border-radius:50%;background:var(--faint);box-shadow:0 0 0 3px var(--bg)}
.log[data-state="ok"]::before{background:var(--ok)}
.log[data-state="mid"]::before{background:var(--warn)}
.log[data-state="no"]::before{background:var(--no)}
.log > span{grid-column:3;grid-row:1;min-width:0}

/* Test results */
.tests .sum{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:14px}
.pill.skip{color:var(--dim);background:var(--panel-2)}
.tests .grid{display:flex;flex-wrap:wrap;gap:3px}
.tests .grid i{width:12px;height:12px;border-radius:3px;background:var(--ok)}
.tests .grid i.fail{background:var(--no)}
.tests .grid i.skip{background:var(--line-2)}
.tests details{margin-top:12px;padding-top:10px;border-top:1px solid var(--line)}
.tests summary{cursor:pointer;color:var(--ink);font-size:.92rem;overflow-wrap:anywhere}
.tests details pre{margin:8px 0 0;padding:10px 12px;max-height:280px;overflow:auto;font:400 .8rem/1.55 var(--mono);color:var(--no);white-space:pre-wrap;word-break:break-word;background:var(--bg);border:1px solid var(--line);border-radius:10px}

/* Gallery, lightbox, tabs */
.gallery{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,200px),1fr));gap:10px;margin:1.4em 0}
.gallery figure{background:var(--panel);border:1px solid var(--line);border-radius:12px;padding:8px;min-width:0}
.gallery img{display:block;width:100%;height:auto;border-radius:8px}
.gallery figcaption{font-size:.84rem;color:var(--dim);padding:8px 4px 2px}
img.zoomable{cursor:zoom-in}
dialog.lightbox{position:fixed;inset:0;width:100%;height:100%;max-width:none;max-height:none;margin:0;padding:0;border:0;background:rgba(5,5,5,.96);color:var(--ink)}
dialog.lightbox::backdrop{background:rgba(5,5,5,.96)}
.lightbox .stage{position:absolute;inset:56px 64px 64px;display:grid;place-items:center;overflow:auto}
.lightbox .stage img{max-width:100%;max-height:100%;object-fit:contain;border-radius:8px;cursor:zoom-in}
.lightbox.full .stage{display:block}
.lightbox.full .stage img{display:block;max-width:none;max-height:none;margin:0 auto;cursor:zoom-out}
.lightbox .lb-cap{position:absolute;left:16px;right:16px;bottom:18px;margin:0;text-align:center;font-size:.9rem;color:var(--ink);max-width:none}
.lightbox .lb-close{position:absolute;top:12px;right:16px}
.lightbox .lb-prev,.lightbox .lb-next{position:absolute;top:50%;width:40px;height:40px;margin-top:-20px;font-size:1.2rem}
.lightbox .lb-prev{left:12px}
.lightbox .lb-next{right:12px}
.lightbox.single .lb-prev,.lightbox.single .lb-next{display:none}
.tabs{margin:1.4em 0;min-width:0}
.tablist{display:flex;gap:4px;margin-bottom:14px;overflow-x:auto;scrollbar-width:thin;border-bottom:1px solid var(--line)}
.tablist button{margin-bottom:-1px;padding:8px 12px;font:500 .88rem var(--sans);white-space:nowrap;color:var(--dim);background:none;border:0;border-bottom:2px solid transparent;cursor:pointer}
.tablist button:hover{color:var(--ink)}
.tablist button[aria-selected="true"]{color:var(--ink);border-bottom-color:var(--ink)}
.tablist button:focus-visible{outline:2px solid var(--calm);outline-offset:-2px;border-radius:6px}
.tabs > [data-tab][hidden]{display:none}

footer{margin-top:72px;padding-top:20px;border-top:1px solid var(--line);font-size:.85rem;color:var(--faint)}

@media(max-width:720px){
  .bar{min-height:56px}
  nav ol a{padding-block:12px}
  main>section+section{margin-top:2em}
  .byline{font-size:14px}
  .grid-2{grid-template-columns:minmax(0,1fr)}
  .lightbox .stage{inset:56px 8px 94px}
  .lightbox .lb-cap{bottom:58px}
  .lightbox .lb-prev,.lightbox .lb-next{top:auto;bottom:10px;margin:0}
  .diagram{padding:14px}
  .chart{height:260px}
  .chart.tall{height:340px}
  .lede{font-size:1.08em}
  .card .top,details.patch summary,.tablist{flex-wrap:wrap;gap:8px}
  .phase{grid-template-columns:minmax(0,1fr);gap:4px}
  th,td{padding:10px 12px;font-size:.88rem}
  .verdict{gap:14px 28px}
  .verdict b{font-size:1.5rem}
  .verdict span{font-size:.85rem}
  .code .l,pre.diff .l,.term pre,.cmd code{white-space:pre-wrap;overflow-wrap:anywhere}
  .code .l{padding-left:3em;text-indent:-3em}
  .code .l::before{width:3em;padding-right:.8em;text-indent:0}
  .chat{max-height:min(420px,50dvh)}
}

@media print{
  @page{margin:0}
  *{-webkit-print-color-adjust:exact;print-color-adjust:exact}
  html{scroll-behavior:auto}
  .shell{container-type:normal;width:auto;max-width:none}
  .mast,.dock,.pick,dialog,.btn,.expand,.tablist,.cmp input,.cmp .knob{display:none !important}
  main{padding:14mm 16mm;-webkit-box-decoration-break:clone;box-decoration-break:clone}
  section{padding-top:32px}
  main > section[id]:empty{display:none}
  mark.hl{background:none;box-shadow:none}
  main>section>:is(.tablewrap,figure.table){left:0;translate:none;width:auto;max-width:none}
  .card,.diagram,figure,.phase,.qs li,.check,.log,.cmd,.verdict div,tr,img,video{break-inside:avoid}
  h2,h3,figcaption,.group{break-after:avoid}
  .chart-readout{display:none}
  .tabs > [data-tab][hidden]{display:block !important}
  .tabs > [data-tab]::before{content:attr(data-tab);display:block;margin:16px 0 8px;font:500 .78rem var(--mono);letter-spacing:.08em;text-transform:uppercase;color:var(--faint)}
  .code pre,.term pre,.tests details pre,.tablewrap{max-height:none;overflow:visible}
  .code .l,.term pre,pre.diff .l{white-space:pre-wrap;word-break:break-all}
}
`;
