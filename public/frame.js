// Runs inside every <Interactive> frame, before the page's own markup. The page
// is sandboxed in an opaque origin, so it reaches the report only through these
// messages. The other side is lib/template/frames.ts.
(function () {
  function post(message) {
    parent.postMessage({ reportly: message }, "*");
  }

  window.reportly = {
    // Puts text in the report's comment box for the reader to check and send.
    comment: function (text) {
      post({ type: "comment", text: String(text) });
    },
  };

  // Keep the frame as tall as the page.
  var lastHeight = 0;
  function measure() {
    var root = document.documentElement;
    if (!window.innerWidth) return; // inside a hidden tab
    var box = root.getBoundingClientRect().height;
    // scrollHeight is never below the frame's own height, so use it only when content overflows.
    var height = Math.ceil(root.scrollHeight > root.clientHeight ? Math.max(root.scrollHeight, box) : box);
    if (height === lastHeight) return;
    lastHeight = height;
    post({ type: "size", height: height });
  }
  var observer = new ResizeObserver(measure);
  observer.observe(document.documentElement);
  document.addEventListener("DOMContentLoaded", function () {
    observer.observe(document.body);
    measure();
  });
  window.addEventListener("load", measure);
  window.addEventListener("resize", measure);

  // On window, so the page's own handlers run first and can prevent these.
  window.addEventListener("click", function (event) {
    if (event.defaultPrevented) return;
    var link = event.target.closest && event.target.closest("a[href]");
    if (link) {
      var href = link.getAttribute("href");
      if (href[0] !== "#") {
        // Following a link inside the frame would replace the page.
        link.target = "_blank";
        link.rel = "noopener";
        return;
      }
      // "#id" resolves against the report's address here, so scroll by hand.
      event.preventDefault();
      var target = document.getElementById(decodeURIComponent(href.slice(1)));
      if (target) target.scrollIntoView({ block: "nearest" });
      return;
    }
    // The sandbox blocks form submission before "submit" fires. Pressing Enter in
    // a field also clicks the submit button, so this covers both.
    var button = event.target.closest && event.target.closest("button, input[type=submit]");
    if (button && button.type === "submit" && button.form) {
      event.preventDefault();
      if (button.formNoValidate || button.form.noValidate || button.form.reportValidity()) {
        button.form.dispatchEvent(new SubmitEvent("submit", { submitter: button, bubbles: true, cancelable: true }));
      }
    }
  });
  window.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && !event.defaultPrevented) post({ type: "escape" });
  });
})();
