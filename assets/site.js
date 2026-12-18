(function () {
  "use strict";
  var root = document.documentElement;
  if (location.protocol === "https:" && (/\.html$/.test(location.pathname) || /[?&]lang=/.test(location.search)))
    history.replaceState(history.state, "", location.pathname.replace(/(index)?\.html$/, "") + location.hash);
  var langBtn = document.querySelector(".lang-btn"), langMenu = document.querySelector(".lang-menu");
  var langLinks = Array.prototype.slice.call(document.querySelectorAll(".lang-menu a"));
  function savedLang() { try { return localStorage.getItem("pinplan-lang"); } catch (e) { return null; } }
  function saveLang(lang) { try { localStorage.setItem("pinplan-lang", lang); } catch (e) {  } }
  function toggleLangMenu(open) {
    langMenu.hidden = !open;
    langBtn.setAttribute("aria-expanded", String(open));
  }
  if (langBtn && langMenu) {
    langBtn.addEventListener("click", function () {
      var open = langMenu.hidden;
      toggleLangMenu(open);
      if (open && langBtn.matches(":focus-visible")) langMenu.querySelector("[aria-current]").focus();
    });
    langLinks.forEach(function (a) {
      a.addEventListener("click", function () { saveLang(a.hreflang); a.hash = location.hash; toggleLangMenu(false); });
    });
    langMenu.addEventListener("keydown", function (e) {
      var d = e.key === "ArrowDown" ? 1 : e.key === "ArrowUp" ? -1 : 0;
      if (!d) return;
      e.preventDefault();
      var i = langLinks.indexOf(document.activeElement);
      langLinks[(i + d + langLinks.length) % langLinks.length].focus();
    });
    document.addEventListener("click", function (e) { if (!e.target.closest(".lang-pick")) toggleLangMenu(false); }, true);
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !langMenu.hidden) { toggleLangMenu(false); langBtn.focus(); } });
  }
  var HINTS = {
    en: "This page is also in English", it: "Questa pagina c'è anche in italiano", de: "Diese Seite gibt es auch auf Deutsch",
    fr: "Cette page existe aussi en français", es: "Esta página también está en español"
  };
  var STAY = { en: "Stay in English", it: "Resta in italiano", de: "Auf Deutsch bleiben", fr: "Rester en français", es: "Seguir en español" };
  var pageLang = root.lang;
  var wanted = savedLang() || (navigator.languages || [navigator.language || ""]).map(function (l) {
    return l.slice(0, 2).toLowerCase();
  }).filter(function (l) { return HINTS[l]; })[0];
  var other = wanted !== pageLang && langLinks.filter(function (a) { return a.hreflang === wanted; })[0];
  if (other) {
    var hint = document.createElement("div"), link = document.createElement("a"), close = document.createElement("button");
    hint.className = "lang-hint";
    hint.setAttribute("data-nosnippet", "");
    link.href = other.href; link.lang = link.hreflang = wanted; link.textContent = HINTS[wanted];
    link.addEventListener("click", function () { saveLang(wanted); link.hash = location.hash; });
    close.type = "button"; close.textContent = "×"; close.title = STAY[pageLang];
    close.setAttribute("aria-label", STAY[pageLang]);
    close.addEventListener("click", function () { saveLang(pageLang); hint.remove(); });
    hint.appendChild(link); hint.appendChild(close);
    document.body.appendChild(hint);
  }
  var header = document.querySelector(".site-header");
  if (header) {
    var onScroll = function () { header.classList.toggle("scrolled", window.scrollY > 8); };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }
  var targets = document.querySelectorAll(".reveal, .fig");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        e.target.classList.add("in");
        e.target.dispatchEvent(new CustomEvent("inview"));
        io.unobserve(e.target);
      });
    }, { rootMargin: "0px 0px -12% 0px", threshold: 0.15 });
    targets.forEach(function (t) { io.observe(t); });
  } else {
    targets.forEach(function (t) { t.classList.add("in"); });
  }
  document.querySelectorAll(".download").forEach(function (box) {
    var btn = box.querySelector("button");
    var note = box.querySelector(".download-note");
    if (!btn || !note) return;
    btn.addEventListener("click", function (ev) {
      ev.stopPropagation();
      var open = note.hasAttribute("hidden");
      document.querySelectorAll(".download-note").forEach(function (n) { n.setAttribute("hidden", ""); });
      document.querySelectorAll(".download button").forEach(function (b) { b.setAttribute("aria-expanded", "false"); });
      if (open) { note.removeAttribute("hidden"); btn.setAttribute("aria-expanded", "true"); }
    });
  });
  document.addEventListener("click", function (ev) {
    if (ev.target.closest(".download-note")) return;
    document.querySelectorAll(".download-note").forEach(function (n) { n.setAttribute("hidden", ""); });
    document.querySelectorAll(".download button").forEach(function (b) { b.setAttribute("aria-expanded", "false"); });
  });
  document.addEventListener("keydown", function (ev) {
    if (ev.key === "Escape") document.querySelectorAll(".download-note").forEach(function (n) { n.setAttribute("hidden", ""); });
  });
  function openAsked() {
    var name = location.hash.slice(1);
    if (!/^[a-z-]+$/.test(name)) return;
    var all = document.querySelectorAll('details[data-faq="' + name + '"]');
    Array.prototype.forEach.call(all, function (d) {
      d.open = true;
      if (d.offsetParent) d.scrollIntoView({ block: "start" });
    });
  }
  window.addEventListener("hashchange", openAsked);
  openAsked();
  var hero = document.querySelector(".hero-brand"), homeHeader = document.querySelector(".home .site-header");
  if (hero && homeHeader) {
    var dock = function () {
      document.body.classList.toggle("docked", hero.getBoundingClientRect().top < homeHeader.getBoundingClientRect().bottom);
    };
    dock();
    window.addEventListener("scroll", dock, { passive: true });
    window.addEventListener("resize", dock);
  }
  var still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!still && Element.prototype.animate) document.querySelectorAll(".faq details").forEach(function (d) {
    var answer = d.querySelector(".answer"), running = null;
    d.querySelector("summary").addEventListener("click", function (ev) {
      ev.preventDefault();
      var opening = !d.open || d.classList.contains("is-closing");
      var from = d.open ? answer.getBoundingClientRect().height : 0;
      if (running) running.cancel();
      d.open = true;
      d.classList.toggle("is-closing", !opening);
      var full = answer.getBoundingClientRect().height;
      running = answer.animate([
        { height: from + "px", opacity: full ? from / full : 0 },
        { height: (opening ? full : 0) + "px", opacity: opening ? 1 : 0 }
      ], { duration: 280, easing: "cubic-bezier(.3, .7, .2, 1)" });
      running.onfinish = function () {
        running = null;
        if (!opening) { d.open = false; d.classList.remove("is-closing"); }
      };
    });
  });
  var year = document.querySelectorAll("[data-year]");
  year.forEach(function (y) { y.textContent = String(new Date().getFullYear()); });
})();
