// Reader comments as a chat. The composer pinned at the bottom of the page
// posts to the whole report, which is the first section's thread. A small
// button on each section heading and each element with data-item opens the
// same chat on that spot instead. Counts stay on the buttons.
// Reads report.state from the live client and hooks into report.enhance, so
// sections that arrive later get buttons too. No <form>: the page's CSP sandbox
// leaves out allow-forms, which blocks submission before the submit event fires.
export const commentsJs = String.raw`
  (function () {
    var state = report.state;
    var dock = document.querySelector(".dock");
    var ask = dock.querySelector(".ask");
    if (!state || !ask) return;
    var url = state.liveUrl + "/comments";
    var KEY = /^[a-z0-9][a-z0-9-]{0,63}$/;
    var comments = state.comments.slice();
    var known = comments.length;
    var ICON = '<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M3 2.75h10c.7 0 1.25.55 1.25 1.25v6c0 .7-.55 1.25-1.25 1.25H7.5L4.25 13.5v-2.25H3c-.7 0-1.25-.55-1.25-1.25V4c0-.7.55-1.25 1.25-1.25z" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/></svg>';

    var chat = ask.querySelector(".chat");
    var label = chat.querySelector(".chat-head b");
    var who = chat.querySelector(".chat-head input");
    var list = chat.querySelector(".chat-list");
    var err = chat.querySelector(".cmt-err");
    var text = ask.querySelector(".composer textarea");
    var send = ask.querySelector(".send");
    try { who.value = localStorage.getItem("reportly-name") || ""; } catch (e) {}

    // The thread the composer posts to. null means the whole report.
    var spot = null;
    var anchor = null;
    function firstSection() {
      var sec = document.querySelector("main > section[id]");
      return sec && KEY.test(sec.id) ? sec.id : null;
    }
    function target() {
      return spot || { section: firstSection(), item: null };
    }
    function thread(section, item) {
      return comments.filter(function (c) { return c.section === section && (c.item || null) === (item || null); });
    }

    function update(btn) {
      var n = thread(btn.dataset.section, btn.dataset.item).length;
      if (n) btn.dataset.count = n;
      else delete btn.dataset.count;
      btn.setAttribute("aria-label", n ? n + (n === 1 ? " comment" : " comments") : "Add a comment");
    }
    function attach(el, section, item) {
      if (el.querySelector(":scope > .cmt")) return;
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "cmt";
      btn.dataset.section = section;
      if (item) btn.dataset.item = item;
      btn.innerHTML = ICON;
      btn.addEventListener("click", function (e) {
        e.stopPropagation();
        if (anchor === btn && !chat.hidden) close();
        else open(btn);
      });
      el.append(btn);
      update(btn);
    }
    function scan(root) {
      var secs = root.matches && root.matches("main > section[id]") ? [root] : document.querySelectorAll("main > section[id]");
      Array.prototype.forEach.call(secs, function (sec) {
        if (!KEY.test(sec.id)) return;
        var heading = sec.querySelector(":scope > h1, :scope > h2");
        if (heading) attach(heading, sec.id, null);
        sec.querySelectorAll("[data-item]").forEach(function (el) {
          if (KEY.test(el.dataset.item)) attach(el, sec.id, el.dataset.item);
        });
      });
    }
    function refreshButtons() {
      document.querySelectorAll("main .cmt").forEach(update);
    }

    function ago(ms) {
      var s = Math.max(0, Math.round((Date.now() - ms) / 1000));
      if (s < 60) return "just now";
      if (s < 3600) return Math.floor(s / 60) + " min ago";
      if (s < 86400) return Math.floor(s / 3600) + " h ago";
      return new Date(ms).toLocaleDateString(undefined, { day: "numeric", month: "short" });
    }
    // What the reader is talking about: the item's title, the section's
    // contents label or heading, or the report itself for the first section.
    function spotName(t) {
      var sec = document.getElementById(t.section);
      if (!sec || (!t.item && t.section === firstSection())) return "This report";
      if (t.item) {
        var el = sec.querySelector('[data-item="' + t.item + '"]');
        var h = el && el.querySelector("h3, strong");
        if (h) return h.textContent.trim();
      }
      var h2 = sec.querySelector(":scope > h2");
      return sec.dataset.nav || (h2 ? h2.textContent.trim() : t.section);
    }

    function render() {
      var t = target();
      label.textContent = spotName(t);
      list.textContent = "";
      var items = t.section ? thread(t.section, t.item) : [];
      if (!items.length) {
        var empty = document.createElement("p");
        empty.className = "chat-empty";
        empty.textContent = "No comments yet";
        list.append(empty);
      }
      items.forEach(function (c) {
        var row = document.createElement("div");
        row.className = "msg " + (c.fromAgent ? "agent" : "me");
        var head = document.createElement("div");
        head.className = "who";
        var b = document.createElement("b");
        b.textContent = c.author;
        var time = document.createElement("time");
        time.textContent = ago(c.createdAt);
        head.append(b, time);
        var p = document.createElement("p");
        p.textContent = c.body;
        row.append(head, p);
        list.append(row);
      });
      list.scrollTop = list.scrollHeight;
    }
    function open(btn) {
      if (anchor) anchor.removeAttribute("aria-expanded");
      anchor = btn || null;
      spot = btn ? { section: btn.dataset.section, item: btn.dataset.item || null } : null;
      if (anchor) anchor.setAttribute("aria-expanded", "true");
      chat.hidden = false;
      err.hidden = true;
      render();
      if (btn) text.focus({ preventScroll: true });
    }
    function close() {
      chat.hidden = true;
      var back = anchor;
      if (anchor) anchor.removeAttribute("aria-expanded");
      // A draft keeps its thread, so sending it later still goes where it was written.
      if (!text.value.trim()) {
        anchor = null;
        spot = null;
      }
      if (back && back.isConnected) back.focus({ preventScroll: true });
    }

    // Grows with the text up to the CSS max-height, then scrolls.
    function fit() {
      text.style.height = "";
      text.style.height = Math.min(text.scrollHeight, 160) + "px";
      send.disabled = !text.value.trim() || posting;
      // main reserves this much room at the bottom so the grown composer never covers the end of the report.
      document.body.style.setProperty("--dock", dock.offsetHeight + "px");
    }
    text.addEventListener("input", fit);
    text.addEventListener("focus", function () { if (chat.hidden) open(anchor); });
    text.addEventListener("keydown", function (e) {
      if (e.key === "Enter" && !e.shiftKey && !e.isComposing) {
        e.preventDefault();
        post();
      }
    });
    send.addEventListener("click", post);
    chat.querySelector(".chat-x").addEventListener("click", close);
    ask.addEventListener("click", function (e) { e.stopPropagation(); });
    document.addEventListener("click", function () { if (!chat.hidden) close(); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !chat.hidden) close(); });

    var posting = false;
    async function post() {
      var t = target();
      var body = { section: t.section, item: t.item, author: who.value.trim(), body: text.value.trim() };
      if (posting || !body.body || !body.section) return;
      posting = true;
      fit();
      try { localStorage.setItem("reportly-name", body.author); } catch (e) {}
      err.hidden = true;
      if (chat.hidden) open(anchor);
      try {
        var res = await fetch(url, { method: "POST", credentials: "omit", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
        var data = await res.json();
        if (!res.ok) throw new Error(data.error || "Could not post the comment");
        comments.push(data.comment);
        known += 1;
        text.value = "";
        refreshButtons();
        render();
      } catch (e) {
        err.textContent = e.message || "Could not post the comment";
        err.hidden = false;
      } finally {
        posting = false;
        fit();
      }
    }

    var syncing = false;
    report.comments = {
      // Called by the live client with the server's count after each poll.
      sync: async function (count) {
        if (count === known || syncing) return;
        syncing = true;
        try {
          var res = await fetch(url, { cache: "no-store", credentials: "omit" });
          if (res.ok) {
            comments = (await res.json()).comments;
            known = comments.length;
            refreshButtons();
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
      scan(root);
    };
    scan(document);
  })();
`;
