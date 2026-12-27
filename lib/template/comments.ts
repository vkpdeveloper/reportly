// Reader comments. Selecting text inside a section opens a small box next to
// it; the comment keeps the selected text as its quote, and the passage stays
// highlighted in a colour picked from the author's name. The box pinned at the
// bottom of the page posts to the whole report, which is the first section.
// Every comment shows in one chat panel, and clicking a highlight opens it at
// that comment. Readers can delete their own comments: posting returns a key,
// kept in this browser, that the server asks for on delete.
// Reads report.state from the live client and hooks into report.enhance, so
// sections that arrive or change later are highlighted again. No <form>: the
// page's CSP sandbox leaves out allow-forms, which blocks submission before the
// submit event fires.
export const commentsJs = String.raw`
  (function () {
    var state = report.state;
    var main = document.getElementById("top");
    var dock = document.querySelector(".dock");
    var ask = dock && dock.querySelector(".ask");
    var pick = document.querySelector(".pick");
    if (!state || !main || !ask || !pick) return;
    var url = state.liveUrl + "/comments";
    var KEY = /^[a-z0-9][a-z0-9-]{0,63}$/;
    var MAX_QUOTE = 500;
    var COLORS = ["#5aa7f5", "#efc76f", "#8fcf9a", "#f59ac8", "#b49cf5", "#6fd3d0", "#f0b37e"];
    var comments = state.comments.slice();
    var known = comments.length;

    var chat = ask.querySelector(".chat");
    var who = chat.querySelector(".chat-head input");
    var list = chat.querySelector(".chat-list");
    var err = chat.querySelector(".cmt-err");
    var text = ask.querySelector(".composer textarea");
    var send = ask.querySelector(".send");
    var pickText = pick.querySelector("textarea");
    var pickSend = pick.querySelector(".send");
    var pickName = pick.querySelector("input");
    var pickErr = pick.querySelector(".cmt-err");

    var name = "";
    try { name = localStorage.getItem("reportly-name") || ""; } catch (e) {}
    who.value = pickName.value = name;
    // Delete keys for this browser's own comments, by comment id.
    var keys = {};
    try { keys = JSON.parse(localStorage.getItem("reportly-keys") || "{}") || {}; } catch (e) {}
    function saveKeys() {
      try { localStorage.setItem("reportly-keys", JSON.stringify(keys)); } catch (e) {}
    }
    function setName(value) {
      name = value.trim();
      who.value = pickName.value = value;
      try { localStorage.setItem("reportly-name", name); } catch (e) {}
    }
    who.addEventListener("input", function () { setName(who.value); });
    pickName.addEventListener("input", function () { setName(pickName.value); });

    function colorOf(author) {
      var h = 0;
      for (var i = 0; i < author.length; i++) h = (h * 31 + author.charCodeAt(i)) | 0;
      return COLORS[Math.abs(h) % COLORS.length];
    }
    function firstSection() {
      var sec = main.querySelector(":scope > section[id]");
      return sec && KEY.test(sec.id) ? sec.id : null;
    }

    // Highlights. A selection's text and the page's text nodes disagree on
    // whitespace, so the quote is matched with all whitespace left out, then
    // each text node it covers gets its own mark.
    function textNodes(sec) {
      var walker = document.createTreeWalker(sec, NodeFilter.SHOW_TEXT, {
        acceptNode: function (n) {
          return n.parentElement.closest("svg, script, style, .byline") ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT;
        }
      });
      var nodes = [];
      while (walker.nextNode()) nodes.push(walker.currentNode);
      return nodes;
    }
    function highlight(sec, c) {
      var nodes = textNodes(sec);
      var hay = "";
      var spots = [];
      nodes.forEach(function (n, i) {
        for (var k = 0; k < n.data.length; k++) {
          if (/\s/.test(n.data[k])) continue;
          hay += n.data[k];
          spots.push([i, k]);
        }
      });
      var needle = c.quote.replace(/\s+/g, "");
      var at = needle ? hay.indexOf(needle) : -1;
      if (at < 0) return;
      var first = spots[at];
      var last = spots[at + needle.length - 1];
      for (var i = first[0]; i <= last[0]; i++) {
        var n = nodes[i];
        var from = i === first[0] ? first[1] : 0;
        var to = i === last[0] ? last[1] + 1 : n.data.length;
        if (!n.data.slice(from, to).trim()) continue;
        if (to < n.data.length) n.splitText(to);
        if (from > 0) n = n.splitText(from);
        var mark = document.createElement("mark");
        mark.className = "hl";
        mark.dataset.c = c.id;
        mark.style.setProperty("--hl", colorOf(c.author));
        n.replaceWith(mark);
        mark.append(n);
      }
    }
    function paint(root) {
      var secs = root.matches && root.matches("main > section[id]") ? [root] : main.querySelectorAll(":scope > section[id]");
      Array.prototype.forEach.call(secs, function (sec) {
        comments.forEach(function (c) {
          if (c.quote && c.section === sec.id && !sec.querySelector('mark.hl[data-c="' + CSS.escape(c.id) + '"]')) highlight(sec, c);
        });
      });
    }
    // Drops highlights whose comment was deleted.
    function prune() {
      var ids = new Set(comments.map(function (c) { return c.id; }));
      main.querySelectorAll("mark.hl").forEach(function (m) {
        if (!ids.has(m.dataset.c)) m.replaceWith.apply(m, Array.prototype.slice.call(m.childNodes));
      });
    }

    function ago(ms) {
      var s = Math.max(0, Math.round((Date.now() - ms) / 1000));
      if (s < 60) return "just now";
      if (s < 3600) return Math.floor(s / 60) + " min ago";
      if (s < 86400) return Math.floor(s / 3600) + " h ago";
      return new Date(ms).toLocaleDateString(undefined, { day: "numeric", month: "short" });
    }
    function render(focusId) {
      list.textContent = "";
      if (!comments.length) {
        var empty = document.createElement("p");
        empty.className = "chat-empty";
        empty.textContent = "No comments yet";
        list.append(empty);
      }
      var focus = null;
      comments.forEach(function (c) {
        var row = document.createElement("div");
        row.className = "msg " + (c.fromAgent ? "agent" : "me");
        if (!c.fromAgent) row.style.setProperty("--hl", colorOf(c.author));
        var head = document.createElement("div");
        head.className = "who";
        var b = document.createElement("b");
        b.textContent = c.author;
        var time = document.createElement("time");
        time.textContent = ago(c.createdAt);
        head.append(b, time);
        if (keys[c.id]) {
          var del = document.createElement("button");
          del.type = "button";
          del.className = "del";
          del.textContent = "Delete";
          del.addEventListener("click", function () { remove(c, del); });
          head.append(del);
        }
        row.append(head);
        if (c.quote) {
          var q = document.createElement("blockquote");
          q.textContent = c.quote;
          row.append(q);
        }
        var p = document.createElement("p");
        p.textContent = c.body;
        row.append(p);
        list.append(row);
        if (c.id === focusId) focus = row;
      });
      if (focus) {
        focus.classList.add("focus");
        focus.scrollIntoView({ block: "nearest" });
      } else {
        list.scrollTop = list.scrollHeight;
      }
    }
    function open(focusId) {
      chat.hidden = false;
      err.hidden = true;
      render(focusId);
    }
    function close() {
      chat.hidden = true;
    }

    // Grows with the text up to the CSS max-height, then scrolls.
    function fit(area, button) {
      area.style.height = "";
      area.style.height = Math.min(area.scrollHeight, 160) + "px";
      button.disabled = !area.value.trim() || posting;
    }
    function fitDock() {
      fit(text, send);
      // main reserves this much room at the bottom so the grown composer never covers the end of the report.
      document.body.style.setProperty("--dock", dock.offsetHeight + "px");
    }
    function onEnter(area, fn) {
      area.addEventListener("keydown", function (e) {
        if (e.key === "Enter" && !e.shiftKey && !e.isComposing) {
          e.preventDefault();
          fn();
        }
      });
    }

    var posting = false;
    async function submit(body) {
      var res = await fetch(url, { method: "POST", credentials: "omit", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      var data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not post the comment");
      comments.push(data.comment);
      known += 1;
      if (data.deleteKey) {
        keys[data.comment.id] = data.deleteKey;
        saveKeys();
      }
      return data.comment;
    }
    async function remove(c, button) {
      button.disabled = true;
      err.hidden = true;
      try {
        var res = await fetch(url + "/" + encodeURIComponent(c.id), { method: "DELETE", credentials: "omit", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ key: keys[c.id] }) });
        // 404: already gone, or not this browser's key any more. Either way it is not ours to show a button for.
        if (!res.ok && res.status !== 404) throw new Error((await res.json()).error || "Could not delete the comment");
        if (res.ok) {
          comments = comments.filter(function (x) { return x.id !== c.id; });
          known -= 1;
        }
        delete keys[c.id];
        saveKeys();
        prune();
        render();
      } catch (e) {
        button.disabled = false;
        err.textContent = e.message || "Could not delete the comment";
        err.hidden = false;
      }
    }

    // The pinned composer: comments about the whole report, or about the section
    // of the interactive page that wrote the draft in it.
    var draft = null;
    async function post() {
      var body = { section: draft ? draft.section : firstSection(), author: name, body: text.value.trim() };
      if (posting || !body.body || !body.section) return;
      posting = true;
      fitDock();
      err.hidden = true;
      if (chat.hidden) open();
      try {
        await submit(body);
        text.value = "";
        draft = null;
        render();
      } catch (e) {
        err.textContent = e.message || "Could not post the comment";
        err.hidden = false;
      } finally {
        posting = false;
        fitDock();
      }
    }
    text.addEventListener("input", function () {
      if (!text.value.trim()) draft = null;
      fitDock();
    });
    text.addEventListener("focus", function () { if (chat.hidden) open(); });
    onEnter(text, post);
    send.addEventListener("click", post);
    chat.querySelector(".chat-x").addEventListener("click", close);
    ask.addEventListener("click", function (e) { e.stopPropagation(); });
    document.addEventListener("click", function () { if (!chat.hidden) close(); });

    // The selection box. picked holds the passage while the reader writes,
    // because focusing the box clears the page's selection.
    var picked = null;
    var canMark = !!(window.CSS && CSS.highlights && window.Highlight);
    function selected() {
      var sel = window.getSelection();
      if (!sel || sel.isCollapsed || !sel.rangeCount) return null;
      var range = sel.getRangeAt(0);
      var node = range.commonAncestorContainer;
      var el = node.nodeType === 1 ? node : node.parentElement;
      var sec = el && el.closest("main > section[id]");
      var quote = sel.toString().replace(/\s+/g, " ").trim();
      if (!sec || !KEY.test(sec.id) || !quote) return null;
      return { section: sec.id, quote: quote.slice(0, MAX_QUOTE), range: range.cloneRange() };
    }
    // Below the selection, or above it when the dock would cover the box.
    function place(range) {
      var r = range.getBoundingClientRect();
      var w = pick.offsetWidth;
      var h = pick.offsetHeight;
      var left = Math.min(Math.max(16, r.left + r.width / 2 - w / 2), document.documentElement.clientWidth - 16 - w);
      var top = r.bottom + 10;
      if (top + h > window.innerHeight - dock.offsetHeight && r.top - 10 - h > 0) top = r.top - 10 - h;
      pick.style.left = left + window.scrollX + "px";
      pick.style.top = top + window.scrollY + "px";
    }
    function showPick(p) {
      picked = p;
      pickName.hidden = !!name && document.activeElement !== pickName;
      pickErr.hidden = true;
      pick.hidden = false;
      fit(pickText, pickSend);
      place(p.range);
      if (canMark) CSS.highlights.set("reportly-pick", new Highlight(p.range));
    }
    function hidePick() {
      if (pick.hidden) return;
      pick.hidden = true;
      picked = null;
      pickText.value = "";
      if (canMark) CSS.highlights.delete("reportly-pick");
    }
    function writing() {
      return !!pickText.value.trim() || pick.contains(document.activeElement);
    }
    function check() {
      if (writing()) return;
      var p = selected();
      if (p) showPick(p);
      else hidePick();
    }
    var mouseDown = false;
    var timer = 0;
    document.addEventListener("mousedown", function (e) { if (!pick.contains(e.target)) mouseDown = true; });
    document.addEventListener("mouseup", function () {
      if (!mouseDown) return;
      mouseDown = false;
      setTimeout(check);
    });
    // Touch selection handles only report through selectionchange.
    document.addEventListener("selectionchange", function () {
      clearTimeout(timer);
      if (!mouseDown) timer = setTimeout(check, 250);
    });
    // Typing while the box is up goes straight into it, so copying still works.
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") {
        if (!pick.hidden) hidePick();
        else if (!chat.hidden) close();
        return;
      }
      if (pick.hidden || e.ctrlKey || e.metaKey || e.altKey || e.key.length !== 1) return;
      var t = e.target;
      if (t.closest && t.closest("input, textarea, select, [contenteditable]")) return;
      pickText.focus({ preventScroll: true });
    });
    pickText.addEventListener("input", function () { fit(pickText, pickSend); });
    pickText.addEventListener("blur", function () { if (!pickText.value.trim()) setTimeout(check); });

    async function postPick() {
      if (!picked || posting) return;
      var body = { section: picked.section, quote: picked.quote, author: name, body: pickText.value.trim() };
      if (!body.body) return;
      posting = true;
      fit(pickText, pickSend);
      pickErr.hidden = true;
      try {
        var c = await submit(body);
        var sec = document.getElementById(c.section);
        if (sec) highlight(sec, c);
        pickText.value = "";
        hidePick();
        window.getSelection().removeAllRanges();
        if (!chat.hidden) render();
      } catch (e) {
        pickErr.textContent = e.message || "Could not post the comment";
        pickErr.hidden = false;
      } finally {
        posting = false;
        fit(pickText, pickSend);
      }
    }
    onEnter(pickText, postPick);
    pickSend.addEventListener("click", postPick);

    main.addEventListener("click", function (e) {
      var mark = e.target.closest("mark.hl");
      var sel = window.getSelection();
      if (!mark || (sel && !sel.isCollapsed)) return;
      e.stopPropagation();
      open(mark.dataset.c);
    });

    var syncing = false;
    report.comments = {
      // Fills the composer for an interactive page. The reader still has to send it.
      draft: function (section, body) {
        var mine = text.value.trim();
        // A new choice replaces the last draft, but never words the reader typed.
        if (draft && mine === draft.text) mine = "";
        draft = { section: section, text: (mine ? mine + "\n" : "") + body.trim().slice(0, 2000) };
        text.value = draft.text;
        text.focus({ preventScroll: true });
        fitDock();
      },
      // Called by the live client with the server's count after each poll.
      sync: async function (count) {
        if (count === known || syncing) return;
        syncing = true;
        try {
          var res = await fetch(url, { cache: "no-store", credentials: "omit" });
          if (res.ok) {
            comments = (await res.json()).comments;
            known = comments.length;
            prune();
            paint(document);
            if (!chat.hidden) render();
          }
        } catch (e) {
        } finally {
          syncing = false;
        }
      }
    };

    var enhance = report.enhance;
    report.enhance = function (root) {
      if (enhance) enhance(root);
      paint(root);
    };
    paint(document);
  })();
`;
