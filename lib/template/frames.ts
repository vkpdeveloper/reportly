/**
 * Report side of <Interactive> frames; public/frame.js is the page side. Loaded
 * in <head> because a frame can finish loading before the bottom scripts run.
 */
export const framesJs = String.raw`
  (function () {
    // Stops a page whose height depends on its frame from growing forever.
    var MAX_HEIGHT = 8000;

    function setFull(figure, full) {
      var button = figure.querySelector(".expand");
      // A popover sits above the whole report without moving the frame in the
      // DOM, which would reload the page and lose what the reader did in it.
      if (full) {
        figure.popover = "manual";
        figure.showPopover();
      } else {
        figure.hidePopover();
        figure.removeAttribute("popover");
      }
      var label = full ? "Close full screen" : "Open full screen";
      button.setAttribute("aria-label", label);
      button.title = label;
      button.focus({ preventScroll: true });
    }
    function closeFull() {
      var open = document.querySelector(".interactive[popover]");
      if (open) setFull(open, false);
      return !!open;
    }

    function receive(event) {
      var message = event.data && event.data.reportly;
      if (!message) return;
      var frame = Array.prototype.find.call(document.querySelectorAll(".interactive iframe"), function (f) {
        return f.contentWindow === event.source;
      });
      if (!frame) return;
      if (message.type === "size" && message.height > 0) {
        frame.style.height = Math.min(MAX_HEIGHT, message.height) + "px";
      } else if (message.type === "escape") {
        closeFull();
      } else if (message.type === "comment" && typeof message.text === "string") {
        closeFull();
        report.comments.draft(frame.closest("section").id, message.text);
      }
    }
    window.addEventListener("message", function (event) {
      // The live client records each section's original markup while the page
      // parses, so nothing may change a frame before that.
      if (document.readyState !== "loading") receive(event);
      else document.addEventListener("DOMContentLoaded", function () { receive(event); });
    });
    document.addEventListener("click", function (event) {
      var button = event.target.closest(".interactive .expand");
      if (!button) return;
      var figure = button.closest(".interactive");
      setFull(figure, !figure.hasAttribute("popover"));
    });
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") closeFull();
    });

    // A page cannot report a new height while printing, so keep its screen layout
    // and scale the whole frame down to the text width of an A4 sheet.
    var PAPER_WIDTH = 670;
    function eachFrame(fn) { document.querySelectorAll(".interactive iframe").forEach(fn); }
    window.addEventListener("beforeprint", function () {
      closeFull();
      eachFrame(function (frame) {
        var width = frame.offsetWidth;
        if (!width) return;
        var scale = Math.min(1, PAPER_WIDTH / width);
        frame.style.width = width + "px";
        frame.style.transform = "scale(" + scale + ")";
        frame.style.transformOrigin = "0 0";
        // A transform leaves the original box behind; take back what it freed.
        frame.style.margin = "0 " + (scale - 1) * width + "px " + (scale - 1) * frame.offsetHeight + "px 0";
      });
    });
    window.addEventListener("afterprint", function () {
      eachFrame(function (frame) { frame.style.width = frame.style.transform = frame.style.margin = ""; });
    });
  })();
`;
