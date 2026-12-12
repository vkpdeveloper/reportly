export const templateCss = String.raw`
*{box-sizing:border-box}
html{-webkit-text-size-adjust:100%;scroll-padding-top:32px}
body{margin:0;background:var(--bg);color:var(--read);font:clamp(19px,1.65vw,23px)/1.7 var(--serif);overflow-wrap:anywhere}
a{color:var(--calm);text-decoration-color:var(--line-2);text-underline-offset:.2em}
a:hover{text-decoration-color:currentColor}
:focus-visible{outline:2px solid var(--calm);outline-offset:3px}
h1,h2,h3,h4{color:var(--ink);margin:0;text-wrap:balance;position:relative}
h1{font:720 clamp(2.25rem,5vw,3.35rem)/1.07 var(--sans);letter-spacing:-.045em}
h2{font:700 clamp(1.6rem,3.3vw,2rem)/1.18 var(--sans);letter-spacing:-.035em;margin:1.5em 0 .55em}
h3,h4{font:660 1.35rem/1.3 var(--sans);letter-spacing:-.02em;margin:1.45em 0 .4em}
p{margin:0 0 1.1em;text-wrap:pretty}
strong{color:var(--ink);font-weight:650}
code,pre{font:450 .83em/1.6 var(--mono);font-variant-ligatures:none}
code{background:var(--panel-2);padding:.1em .3em;border-radius:4px;color:var(--ink)}
pre{overflow:auto}
img,svg,canvas,video,audio{max-width:100%}
img{height:auto}

/* The controls scroll away with the start of the article. */
.mast{font:500 15px/1.4 var(--sans)}
.bar,.shell{width:calc(100% - 44px);max-width:var(--page-width);margin:auto}
.bar,.wordmark,.status,.state,.bar button{display:flex;align-items:center;gap:18px}
.bar{min-height:84px;position:relative;border-bottom:1px solid var(--line)}
.wordmark{text-decoration:none;font:700 21px/1 var(--sans);letter-spacing:-.04em;gap:6px;color:var(--ink)}
.project{color:var(--dim);line-height:1.3;min-width:0}
.project::before{content:"/";margin-right:18px;color:var(--line-2)}
.status{margin-left:auto;white-space:nowrap}
.when{color:var(--faint);font-size:14px}
@media(max-width:900px){.when{display:none}}
.state{color:var(--calm);gap:7px}
.state::before{content:"";width:6px;height:6px;border-radius:50%;background:currentColor}
.status[data-status="done"]>*{display:none}
.bar button{flex:none;background:none;border:none;padding:10px 0;cursor:pointer;gap:6px;font:inherit;color:var(--dim)}
.bar button:hover,.bar button[aria-expanded=true]{color:var(--ink)}
.contents[aria-expanded=true] svg{transform:rotate(180deg)}
nav.side{display:none;position:absolute;z-index:5;right:0;top:calc(100% - 8px);background:var(--panel);width:min(100%,340px);padding:12px;border:1px solid var(--line-2);border-radius:12px;max-height:70dvh;overflow:auto;box-shadow:0 14px 40px #0006}
nav.side.open{display:block}
.brand{display:block;padding:8px 10px 14px;font:650 17px/1.3 var(--sans);text-decoration:none;color:var(--ink)}
nav ol{list-style:none;margin:0;padding:0}
nav ol a{display:grid;grid-template-columns:21px minmax(0,1fr) 14px;gap:9px;align-items:baseline;padding:10px;border-radius:6px;color:var(--dim);text-decoration:none;font-size:14px;line-height:1.35}
nav .n{font:500 14px var(--mono);color:var(--faint)}
nav ol a:hover{background:var(--panel-2)}
nav ol a[aria-current]{background:var(--calm-bg);color:var(--calm);font-weight:600}
nav a:focus-visible{outline-offset:-2px}
.progress{align-self:center;border-radius:50%;border:1px solid currentColor;width:12px;height:12px}
[data-state="Done"] .progress{border:0;color:var(--ok)}
[data-state="Done"] .progress::before{content:"";display:block;transform:rotate(45deg);height:10px;width:5px;margin-left:4px;border:solid currentColor;border-width:0 1.7px 1.7px 0}
[data-state="Writing"] .progress{color:var(--calm);background:linear-gradient(90deg,currentColor 50%,transparent 50%)}
nav ol a.fresh .n::after{content:"";display:inline-block;width:6px;height:6px;margin-left:2px;border-radius:50%;background:var(--calm);vertical-align:.15em}
section[id]:empty::before{content:attr(id);font:600 1.3rem/1.3 var(--sans);color:var(--dim)}
section[id][data-nav]:empty::before{content:attr(data-nav)}
section[id]:empty::after{content:"Pending";margin-left:14px;font:500 14px var(--mono);color:var(--dim)}

/* Use sans for controls, captions and structured data. */
figcaption,table,.note,.log,.gallery,.tests,.cmt-pop,.legend,.cap,.tabs .tablist,footer{font-family:var(--sans)}
/* Markdown and syntax highlights */
blockquote{margin:24px 0;border-left:3px solid var(--line-2);padding:4px 0 4px 20px;color:var(--ink)}
:is(li,blockquote,.note,[data-tab])>p:last-child{margin-bottom:0}
main li+li{margin-top:6px}
hr{border:none;border-top:1px solid var(--line)}
main .code pre.source{padding:.875rem 1rem;white-space:pre-wrap;overflow-wrap:anywhere}
.source code{font:inherit;background:none;padding:0}
.hljs-keyword,.hljs-literal,.hljs-type{color:#c3acfa}
.hljs-string,.hljs-regexp,.hljs-addition{color:var(--ok)}
.hljs-title,.hljs-attr,.hljs-built_in{color:#96c8ff}
.hljs-number,.hljs-variable{color:var(--calm)}
.hljs-comment{color:var(--dim)}
.diagram img+figcaption{margin:10px 0 0;font-size:.9rem;color:var(--dim)}
.plot{min-width:0}
.chart canvas{touch-action:pan-y}
.chart-readout{display:block;color:var(--read);font:500 .9rem/1.5 var(--mono);min-height:1.5em;margin-top:10px}
section>.tablewrap{margin-bottom:18px}

/* The outer column bounds wide figures, even when a scrollbar is present. */
.shell{container-type:inline-size}
main{--measure:var(--reading-width);padding:clamp(42px,6vw,5.25rem) 0 110px}
main>section{--wide:min(100cqi,clamp(820px,78vw,1066px))}
main>section+section{margin-top:2.55em}
section>:first-child{margin-top:0}
section>:last-child{margin-bottom:0}
@media screen{
  main>section{padding-inline:max(0px,(100% - var(--measure))/2)}
  main>section>:is(.plot,.diagram,.grid-2,.table,.tablewrap,.code,.term,.patch,div:has(>.patch,>.term),.cmp,.gallery,video),
  [data-type="comparison"] section>.cards{
    width:var(--wide);margin-inline:calc((100% - var(--wide))/2);margin-block:1.6rem
  }
}
.kicker{font:550 .95rem/1.4 var(--sans);color:var(--calm);margin-bottom:15px}
.lede{font-size:1.18em;line-height:1.56;margin:1em 0}
h1+p:not(.lede){margin-top:1.2em}
.verdict{display:flex;flex-wrap:wrap;gap:18px 36px;margin-top:1.6em;font:500 .95rem/1.45 var(--sans);color:var(--dim)}
.verdict b{display:block;font:620 1.9rem/1.25 var(--sans);color:var(--ink);letter-spacing:-.04em;font-variant-numeric:tabular-nums}
.verdict span{display:block}

/* Each format gives its main evidence a distinct place in the text. */
[data-type="findings"] .cards{counter-reset:finding;gap:1.4em}
[data-type="findings"] .card{counter-increment:finding;background:none;border:0;padding:0 0 0 2.1em;position:relative}
[data-type="findings"] .card::before{content:counter(finding,decimal-leading-zero);position:absolute;left:0;top:3px;color:var(--calm);font:500 .95rem var(--mono)}
[data-type="findings"] .card p{font:inherit}
[data-type="comparison"] .cards{grid-template-columns:repeat(auto-fit,minmax(min(100%,285px),1fr));gap:24px}
[data-type="comparison"] .card{border:0;border-top:2px solid var(--line-2);background:none;border-radius:0;padding:16px 0 0}
[data-type="comparison"] .card p{font:400 1.1rem/1.65 var(--serif)}
[data-type="comparison"] td:first-child{width:36%}
[data-type="research"] main{--measure:clamp(640px,61vw,832px)}
[data-type="research"] blockquote{font:450 1.25em/1.5 var(--serif);letter-spacing:-.015em;padding:0 0 0 1em;margin:1.4em 0;border-color:var(--calm)}
[data-type="plan"] main{counter-reset:step}
[data-type="plan"] section+section{counter-increment:step}
[data-type="plan"] section+section>h2:first-child::before{content:"Step " counter(step);display:block;font:550 .95rem/1.6 var(--sans);color:var(--calm);letter-spacing:0;margin-bottom:.35em}
[data-type="status"] main>section+section{margin-top:1.9em}
[data-type="status"] h2{font-size:1.55rem}
[data-type="status"] .verdict>div{display:flex;align-items:baseline;gap:8px}
[data-type="status"] .verdict b{font-size:1.45rem}
[data-type="benchmark"] .verdict{justify-content:space-between;border-block:1px solid var(--line);padding:1.2em 0}
[data-type="benchmark"] .verdict b{font-size:clamp(1.5rem,4vw,2.35rem);color:var(--calm)}
[data-type="benchmark"] section{--wide:min(100cqi,clamp(880px,84vw,1144px))}
[data-type="design"] section{--wide:100cqi}
[data-type="design"] .gallery{grid-template-columns:repeat(auto-fit,minmax(min(100%,320px),1fr));gap:20px}
[data-type="design"] .gallery figure,[data-type="design"] .diagram{padding:0;background:none;border:none}

/* Status pills */
.pill{display:inline-flex;align-items:center;gap:6px;font:600 .8rem/1 var(--sans);letter-spacing:0;padding:5px 8px;border-radius:99px;white-space:nowrap}
.pill::before{content:"";width:6px;height:6px;border-radius:50%;background:currentColor}
.ok{color:var(--ok);background:var(--ok-bg)}
.mid{color:var(--warn);background:var(--warn-bg)}
.no{color:var(--no);background:var(--no-bg)}
.legend{display:flex;flex-wrap:wrap;gap:8px 14px;margin:4px 0 20px;font-size:.88rem;color:var(--dim);align-items:center}

/* Cards */
.cards{display:grid;gap:10px}
.card{background:var(--panel);border:1px solid var(--line);border-radius:9px;padding:16px 18px;min-width:0}
.card .top{display:flex;justify-content:space-between;gap:12px;align-items:flex-start;margin-bottom:4px}
.card h3{margin:0 0 8px}
.card[data-item]>h3{padding-right:44px}
.card p{margin:0;font:400 1rem/1.6 var(--sans)}
.card .how{margin-top:10px;padding-top:10px;border-top:1px solid var(--line);font-size:.86rem;color:var(--dim)}
.card .how b{color:var(--read);font-weight:600}
.group{margin:28px 0 10px;font:500 .78rem var(--mono);letter-spacing:.08em;text-transform:uppercase;color:var(--faint)}

/* Notes */
.note{background:var(--calm-bg);border-left:3px solid var(--calm);padding:16px 20px;border-radius:0 6px 6px 0;margin:1.6em 0;font-size:1.05rem;line-height:1.55;color:var(--read)}
.note.warn{background:var(--warn-bg);border-color:var(--warn)}
.note.no{background:var(--no-bg);border-color:var(--no)}

/* Tables */
.tablewrap{overflow-x:auto;scrollbar-width:thin;border-bottom:1px solid var(--line-2)}
table{font-variant-numeric:tabular-nums;border-collapse:collapse;width:100%;font-size:1rem;overflow-wrap:normal}
th,td{text-align:left;padding:.6875rem .875rem;border-bottom:1px solid var(--line);vertical-align:top}
th{font:600 .92rem var(--sans);color:var(--dim);border-bottom-color:var(--line-2)}
tr:last-child td{border-bottom:0}
td:first-child{color:var(--ink);font-weight:500}
th.num,td.num{text-align:right;font-family:var(--mono);font-variant-numeric:tabular-nums}

/* Figures: charts, Mermaid diagrams, hand-drawn SVG */
.diagram{background:var(--panel);border-radius:12px;padding:1.5rem;margin:8px 0 18px;min-width:0}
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
.grid-2{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;margin:8px 0 18px}
.grid-2 > .diagram{margin:0}
pre.mermaid{margin:0;overflow-x:auto;text-align:center;font:400 .8rem var(--mono);color:var(--faint);background:none}
pre.mermaid svg{max-width:100%;height:auto}
pre.mermaid p{text-wrap:wrap}
pre.mermaid[role="button"]{cursor:zoom-in}
pre.mermaid.enlarged{cursor:zoom-out;max-height:75dvh;overflow:auto}
pre.mermaid.enlarged svg{max-width:none!important;width:150%;min-width:600px!important}
nav a[data-state="Writing"] span:nth-child(2)::after,nav a[data-state="Pending"] span:nth-child(2)::after{display:block;margin-top:3px;font:500 13px var(--mono);color:var(--faint)}
nav a[data-state="Writing"] span:nth-child(2)::after{content:"Writing";color:var(--calm)}
nav a[data-state="Pending"] span:nth-child(2)::after{content:"Pending"}
/* Reportly addition: recordings and screenshots size themselves without inline styles */
main video,.diagram img{display:block;width:100%;height:auto;border-radius:10px;background:var(--panel)}
main section > video{margin:8px 0 18px}

/* Phases and questions */
.phases{display:grid;gap:10px}
.phase{display:grid;grid-template-columns:44px minmax(0,1fr);gap:14px;background:var(--panel);border:1px solid var(--line);border-radius:9px;padding:18px;min-width:0}
.phase .num{font:500 .8rem var(--mono);color:var(--calm);padding-top:3px}
.phase ul{margin:8px 0 0;padding-left:18px}
.phase li{margin:3px 0;font:400 1rem/1.6 var(--sans)}
.qs{counter-reset:q;list-style:none;padding:0;margin:0;display:grid;gap:10px}
.qs li{counter-increment:q;background:var(--panel);border:1px solid var(--line);border-radius:9px;padding:14px 18px 14px 52px;position:relative}
.qs li::before{content:counter(q);position:absolute;left:18px;top:14px;font:500 .85rem var(--mono);color:var(--calm)}

/* Current vs proposed slider */
.cmp{position:relative;--pos:50%;border:1px solid var(--line);border-radius:9px;overflow:hidden;background:var(--panel);cursor:ew-resize;touch-action:pan-y;user-select:none;margin:8px 0 18px}
.cmp img{display:block;width:100%;height:auto;pointer-events:none}
.cmp img.after{position:absolute;inset:0;height:100%;object-fit:cover;clip-path:inset(0 0 0 var(--pos))}
.cmp .divider{position:absolute;top:0;bottom:0;left:var(--pos);width:2px;margin-left:-1px;background:var(--ink)}
.cmp .knob{position:absolute;top:50%;left:var(--pos);transform:translate(-50%,-50%);width:36px;height:36px;border-radius:50%;background:var(--panel-2);border:1px solid var(--line-2);color:var(--ink);display:grid;place-items:center;font:500 .9rem var(--mono)}
.cmp .lbl{position:absolute;top:10px;font:500 .72rem/1 var(--mono);letter-spacing:.03em;padding:6px 9px;border-radius:99px;background:var(--bg)}
.cmp .lbl.b{left:10px;color:var(--no)}
.cmp .lbl.a{right:10px;color:var(--calm)}
.cmp input{position:absolute;inset:0;width:100%;height:100%;margin:0;opacity:0;pointer-events:none}
.cmp:focus-within{outline:2px solid var(--calm);outline-offset:2px}

/* Commands and patches */
.btn{font:600 .82rem/1 var(--sans);color:var(--read);background:var(--panel-2);border:1px solid var(--line-2);border-radius:8px;padding:8px 10px;min-height:32px;cursor:pointer}
.btn:hover{color:var(--ink);border-color:var(--faint)}
.btn:focus-visible{outline:2px solid var(--calm);outline-offset:2px}
.cmd{display:flex;align-items:center;gap:10px;background:var(--panel);border:1px solid var(--line);border-radius:9px;padding:8px 8px 8px 14px;margin:8px 0 18px}
.cmd code{flex:1;min-width:0;background:none;border:0;padding:0;overflow-x:auto;white-space:nowrap;scrollbar-width:thin}
details.patch{background:var(--panel);border:1px solid var(--line);border-radius:9px;margin:8px 0 18px;overflow:hidden}
details.patch summary{display:flex;flex-wrap:wrap;align-items:center;gap:8px;padding:8px 8px 8px 14px;font:550 .92rem var(--mono);color:var(--read);cursor:pointer;list-style:none}
details.patch summary::-webkit-details-marker{display:none}
details.patch summary::before{content:"›";font:20px/1 var(--sans);color:var(--dim)}
details.patch[open] summary::before{transform:rotate(90deg)}
details.patch summary>span{margin-left:auto}
details.patch[open] summary{border-bottom:1px solid var(--line)}
pre.diff{margin:0;padding:10px 0;overflow-x:auto;font:450 .95rem/1.55 var(--mono)}
pre.diff .l{display:block;padding:0 14px;white-space:pre}
.l.add{color:var(--ok);background:var(--ok-bg)}
.l.del{color:var(--no);background:var(--no-bg)}
.l.hunk{color:var(--faint)}
.l.meta{color:var(--dim)}
.l.ctx{color:var(--read)}
.hex{font:500 .8em var(--mono);padding:.1em .45em;border-radius:5px;border:1px solid var(--line-2);white-space:nowrap}

/* Checklist */
.check{display:flex;align-items:flex-start;gap:12px;border-bottom:1px solid var(--line);padding:14px 0;min-width:0;font:500 1.05rem/1.4 var(--sans)}
.check:not(:has(+ .check)){margin-bottom:18px;border-bottom:0}
.check::before{content:"";flex:none;display:grid;place-items:center;width:18px;height:18px;margin-top:2px;border-radius:50%;border:1.5px solid var(--faint);font:700 11px/1 var(--sans)}
.check[data-state="doing"]::before{border-color:var(--warn);background:radial-gradient(circle,var(--warn) 0 3.5px,transparent 4px)}
.check[data-state="done"]::before{content:"\2713";border-color:var(--ok);background:var(--ok);color:var(--bg)}
.check[data-state="blocked"]::before{content:"\2715";border-color:var(--no);color:var(--no)}
.check > div{flex:1;min-width:0}
.check strong{display:block;font-weight:500;color:var(--ink)}
.check[data-state="done"] strong{color:var(--read)}
.check div > span{display:block;font-size:.88rem;color:var(--dim);margin-top:2px}

/* Reportly addition: activity log (one .log per entry) */
.log{display:grid;grid-template-columns:64px 14px minmax(0,1fr);gap:0 10px;align-items:baseline;padding:4px 0;font-size:.94rem;background:linear-gradient(var(--line-2),var(--line-2)) no-repeat 81px 0 / 1px 100%}
:not(.log) + .log{margin-top:8px}
.log:not(:has(+ .log)){margin-bottom:18px}
.log time{grid-column:1;white-space:nowrap;grid-row:1;font:500 .74rem var(--mono);font-variant-numeric:tabular-nums;color:var(--faint)}
.log::before{content:"";grid-column:2;grid-row:1;justify-self:center;align-self:center;width:7px;height:7px;border-radius:50%;background:var(--faint);box-shadow:0 0 0 3px var(--bg)}
.log[data-state="ok"]::before{background:var(--ok)}
.log[data-state="mid"]::before{background:var(--warn)}
.log[data-state="no"]::before{background:var(--no)}
.log > span{grid-column:3;grid-row:1;min-width:0}

/* Reportly addition: test results */
.tests .sum{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:14px}
.pill.skip{color:var(--dim);background:var(--panel-2)}
.tests .grid{display:flex;flex-wrap:wrap;gap:3px}
.tests .grid i{width:12px;height:12px;border-radius:3px;background:var(--ok)}
.tests .grid i.fail{background:var(--no)}
.tests .grid i.skip{background:var(--line-2)}
.tests details{margin-top:12px;padding-top:10px;border-top:1px solid var(--line)}
.tests summary{cursor:pointer;color:var(--ink);font-size:.92rem;overflow-wrap:anywhere}
.tests details pre{margin:8px 0 0;padding:10px 12px;max-height:280px;overflow:auto;font:400 .8rem/1.55 var(--mono);color:var(--no);white-space:pre-wrap;word-break:break-word;background:var(--bg);border:1px solid var(--line);border-radius:10px}

/* Reportly addition: gallery, lightbox, tabs */
.gallery{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,200px),1fr));gap:10px;margin:8px 0 18px}
.gallery figure{background:var(--panel);border:1px solid var(--line);border-radius:9px;padding:8px;min-width:0}
.gallery img{display:block;width:100%;height:auto;border-radius:8px}
.gallery figcaption{font-size:.84rem;color:var(--dim);padding:8px 4px 2px}
img.zoomable{cursor:zoom-in}
dialog.lightbox{position:fixed;inset:0;width:100%;height:100%;max-width:none;max-height:none;margin:0;padding:0;border:0;background:rgba(5,5,6,.95);color:var(--ink)}
dialog.lightbox::backdrop{background:rgba(5,5,6,.95)}
.lightbox .stage{position:absolute;inset:56px 64px 64px;display:grid;place-items:center;overflow:auto}
.lightbox .stage img{max-width:100%;max-height:100%;object-fit:contain;border-radius:8px;cursor:zoom-in}
.lightbox.full .stage{display:block}
.lightbox.full .stage img{display:block;max-width:none;max-height:none;margin:0 auto;cursor:zoom-out}
.lightbox .lb-cap{position:absolute;left:16px;right:16px;bottom:18px;margin:0;text-align:center;font-size:.9rem;color:#f5f5f5;max-width:none}
.lightbox .lb-close{position:absolute;top:12px;right:16px}
.lightbox .lb-prev,.lightbox .lb-next{position:absolute;top:50%;width:40px;height:40px;margin-top:-20px;font-size:1.2rem}
.lightbox .lb-prev{left:12px}
.lightbox .lb-next{right:12px}
.lightbox.single .lb-prev,.lightbox.single .lb-next{display:none}
.tabs{margin:8px 0 18px;min-width:0}
.tablist{display:flex;gap:4px;margin-bottom:14px;overflow-x:auto;scrollbar-width:thin;border-bottom:1px solid var(--line)}
.tablist button{margin-bottom:-1px;padding:8px 12px;font:500 .88rem var(--sans);white-space:nowrap;color:var(--dim);background:none;border:0;border-bottom:2px solid transparent;cursor:pointer}
.tablist button:hover{color:var(--ink)}
.tablist button[aria-selected="true"]{color:var(--ink);border-bottom-color:var(--calm)}
.tablist button:focus-visible{outline:2px solid var(--calm);outline-offset:-2px;border-radius:6px}
.tabs > [data-tab][hidden]{display:none}

/* Reportly addition: code excerpts, terminal output, captioned tables */
.code,.term{background:var(--panel);border:1px solid var(--line);border-radius:9px;margin:8px 0 18px;overflow:hidden;min-width:0}
.code .head,.term .head{display:flex;justify-content:space-between;align-items:center;gap:12px;padding:8px 8px 8px 14px;border-bottom:1px solid var(--line);font:550 .92rem var(--mono);color:var(--read)}
.code .head span,.term .head span{min-width:0;overflow-wrap:anywhere}
.code pre,.term pre{margin:0;max-height:520px;overflow:auto;font:450 .95rem/1.55 var(--mono);color:var(--read)}
.code pre{padding:10px 0}
.code .l{display:inline-block;min-width:100%;padding-right:14px;white-space:pre}
.code .l::before{content:attr(data-n);display:inline-block;width:4.2em;padding-right:1.2em;text-align:right;color:var(--faint);user-select:none}
.code .l.mark{background:var(--warn-bg)}
.term pre{padding:12px 14px;white-space:pre;background:var(--bg)}
.term .c-ok{color:var(--ok)}
.term .c-mid{color:var(--warn)}
.term .c-no{color:var(--no)}
.term .c-ink{color:var(--ink)}
.term .c-dim{color:var(--faint)}
.term b{font-weight:600}
figure.table{margin:8px 0 18px}
figure.table figcaption{margin:0 0 10px}
figure.table figcaption strong{display:block;font-size:1rem;line-height:1.35}
figure.table figcaption span{display:block;font-size:.84rem;color:var(--dim);margin-top:2px}

/* Reportly addition: comments */
h1>.cmt,h2>.cmt{position:absolute;right:0;top:.15em}
h1:has(>.cmt),h2:has(>.cmt){padding-right:36px}
@media(min-width:830px){h1:has(>.cmt),h2:has(>.cmt){padding-right:0}h1>.cmt,h2>.cmt{right:100%;margin-right:12px}}
.cmt{display:inline-flex;align-items:center;gap:4px;vertical-align:middle;margin-left:8px;padding:3px 6px;font:500 .72rem/1 var(--mono);letter-spacing:0;color:var(--faint);background:none;border:1px solid transparent;border-radius:7px;cursor:pointer;opacity:0;transition:opacity .12s}
.cmt[data-count]{opacity:1;color:var(--dim)}
@media(max-width:829px){:is(h1,h2):has(>.cmt[data-count]){padding-right:62px}}
.cmt[data-count]::after{content:attr(data-count)}
:is(h1,h2,[data-item],.top):hover > .cmt,.cmt:focus-visible{opacity:1}
.cmt:hover{color:var(--ink);background:var(--panel-2);border-color:var(--line-2)}
.cmt:focus-visible{outline:2px solid var(--calm);outline-offset:1px}
@media (hover:none){.cmt{opacity:.75}}
[data-item]{position:relative}
[data-item] > .cmt{position:absolute;top:8px;right:8px;margin:0}
.check > .cmt{position:static;align-self:center;margin:0 0 0 auto}
.card .top:has(> .cmt){justify-content:flex-start}
.card .top:has(> .cmt) > h3{margin-right:auto}
.card .top > .cmt{margin:0}
.cmt-pop{position:absolute;z-index:20;width:min(360px,calc(100vw - 32px));padding:12px;background:var(--panel-2);border:1px solid var(--line-2);border-radius:9px;box-shadow:0 18px 48px rgba(0,0,0,.5)}
.cmt-pop[hidden],.cmt-list[hidden]{display:none}
.cmt-list{display:grid;gap:12px;max-height:280px;overflow-y:auto;margin-bottom:12px;padding-bottom:12px;border-bottom:1px solid var(--line)}
.cmt-list .c.agent{border-left:2px solid var(--calm);padding-left:10px}
.cmt-list .who{display:flex;gap:8px;align-items:baseline}
.cmt-list .who b{font-size:.86rem;font-weight:600;color:var(--ink)}
.cmt-list time{font:500 .7rem var(--mono);color:var(--faint)}
.cmt-list p{margin:2px 0 0;font-size:.9rem;color:var(--read);white-space:pre-wrap;overflow-wrap:anywhere}
.cmt-form textarea,.cmt-form input{width:100%;padding:8px 10px;font:inherit;font-size:.92rem;color:var(--ink);background:var(--panel);border:1px solid var(--line-2);border-radius:9px}
.cmt-form textarea{display:block;min-height:72px;resize:vertical}
.cmt-form textarea:focus-visible,.cmt-form input:focus-visible{outline:2px solid var(--calm);outline-offset:1px}
.cmt-form .row{display:flex;gap:8px;margin-top:8px}
.cmt-form .row input{flex:1;min-width:0}
.cmt-err{margin:8px 0 0;font-size:.84rem;color:var(--no)}

footer{margin-top:72px;padding-top:20px;border-top:1px solid var(--line);font-size:.85rem;color:var(--faint)}

@media(max-width:720px){
  .bar{gap:14px;min-height:66px;font-size:14px}
  .wordmark{font-size:19px}
  .project{display:none}
  .state{font-size:13px}
  .bar:has([data-status="live"]) .wordmark{font-size:0;gap:0}
  nav ol a{padding-block:13px}
  .cmt{padding:6px}
  main{padding-bottom:70px}
  main>section+section{margin-top:2.1em}
  .grid-2{grid-template-columns:minmax(0,1fr)}
  .lightbox .stage{inset:56px 8px 94px}
  .lightbox .lb-cap{bottom:58px}
  .lightbox .lb-prev,.lightbox .lb-next{top:auto;bottom:10px;margin:0}
  .diagram{padding:14px}
  .chart{height:260px}
  .chart.tall{height:340px}
  body{font-size:18px}
  .lede{font-size:1.1em}
  .card .top,details.patch summary,.tablist{flex-wrap:wrap;gap:8px}
  .phase{grid-template-columns:minmax(0,1fr);gap:4px}
  th,td{padding:10px 8px;font-size:.84rem}
  .verdict{gap:14px}
  .verdict b{font-size:1.4rem}
  .verdict span{font-size:.85rem}
  .code .l,pre.diff .l,.term pre,.cmd code{white-space:pre-wrap;overflow-wrap:anywhere}
  .code .l{padding-left:3em;text-indent:-3em}
  .code .l::before{width:3em;padding-right:.8em;text-indent:0}
}
@media(max-width:365px){
  .bar:has([data-status="live"]) .wordmark{display:none}
  .bar{gap:10px}
}

@media print{
  @page{margin:0}
  *{-webkit-print-color-adjust:exact;print-color-adjust:exact}
  html{scroll-behavior:auto}
  .shell{container-type:normal;width:auto;max-width:none}
  .mast,nav.side,.cmt,.cmt-pop,dialog,.btn,.tablist,.cmp input,.cmp .knob{display:none !important}
  main{padding:14mm 16mm;-webkit-box-decoration-break:clone;box-decoration-break:clone}
  section{padding-top:32px}
  main > section[id]:empty{display:none}
  .card,.diagram,figure,.phase,.qs li,.check,.log,.cmd,.verdict div,tr,img,video{break-inside:avoid}
  h2,h3,figcaption,.group{break-after:avoid}
  .chart-readout{display:none}
  .tabs > [data-tab][hidden]{display:block !important}
  .tabs > [data-tab]::before{content:attr(data-tab);display:block;margin:16px 0 8px;font:500 .78rem var(--mono);letter-spacing:.08em;text-transform:uppercase;color:var(--faint)}
  .code pre,.term pre,.tests details pre,.tablewrap{max-height:none;overflow:visible}
  .code .l,.term pre,pre.diff .l{white-space:pre-wrap;word-break:break-all}
}
`;
