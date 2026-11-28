// Progressive enhancement only: every page reads fine without this file.
// 1. Theme toggle (light / dark), remembered per browser when storage is available.
// 2. "Download SVG" on each map: the inline SVG plus map.css, as a standalone file.
(function () {
  "use strict";

  var root = document.documentElement;

  function storedTheme() {
    try { return localStorage.getItem("theme"); } catch (e) { return null; }
  }
  function storeTheme(value) {
    try { localStorage.setItem("theme", value); } catch (e) { /* private mode: not remembered */ }
  }
  function currentTheme() {
    var set = root.getAttribute("data-theme");
    if (set) return set;
    return window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  }

  var toggle = document.querySelector("[data-theme-toggle]");
  if (toggle) {
    toggle.hidden = false;
    toggle.addEventListener("click", function () {
      var next = currentTheme() === "dark" ? "light" : "dark";
      root.setAttribute("data-theme", next);
      storeTheme(next);
    });
  }

  var cssCache = {};
  function loadCss(url) {
    if (!cssCache[url]) {
      cssCache[url] = fetch(url).then(function (r) {
        if (!r.ok) throw new Error("Could not load " + url);
        return r.text();
      });
    }
    return cssCache[url];
  }

  function download(button) {
    var name = button.getAttribute("data-map");
    var svg = document.querySelector('svg[data-map="' + name + '"]');
    if (!svg) return;
    loadCss(button.getAttribute("data-css")).then(function (css) {
      var copy = svg.cloneNode(true);
      var style = document.createElementNS("http://www.w3.org/2000/svg", "style");
      style.textContent = css;
      copy.insertBefore(style, copy.firstChild);
      var text = '<?xml version="1.0" encoding="UTF-8"?>\n' + new XMLSerializer().serializeToString(copy);
      var url = URL.createObjectURL(new Blob([text], { type: "image/svg+xml" }));
      var a = document.createElement("a");
      a.href = url;
      a.download = "synapse-" + name + ".svg";
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
    }).catch(function () {
      button.disabled = true;
    });
  }

  if (window.fetch && window.Blob && window.XMLSerializer) {
    document.querySelectorAll(".map-download").forEach(function (button) {
      button.hidden = false;
      button.addEventListener("click", function () { download(button); });
    });
  }
})();
