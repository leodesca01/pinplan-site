(function () {
  "use strict";
  var DATA = window.PINPLAN_DEMO;
  var LANG = document.documentElement.lang;
  var ROOT = document.currentScript.src.replace(/assets\/demo\.js.*$/, "");
  var T = function (en, it, de, fr, es) { return { en: en, it: it, de: de, fr: fr, es: es }; };
  var tr = function (t) { return typeof t === "string" ? t : t[LANG] || t.en; };
  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var SVGNS = "http://www.w3.org/2000/svg";
  function el(name, attrs, parent) {
    var e = document.createElementNS(SVGNS, name);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; });
  }
  var G = {
    fontSize: 12, horizontalPadding: 16, verticalPadding: 10, minimumWidth: 60, cornerRadius: 4.5,
    badgeFontSize: 9,
    titleAscent: 0.905, titleDescent: 0.212, badgeAscent: 0.952, badgeDescent: 0.238
  };
  var COLORS = { yellow: "#ffcc00", purple: "#af52de", green: "#34c759", blue: "#007aff", red: "#ff3b30" };
  var measureCtx = document.createElement("canvas").getContext("2d");
  function textWidth(text, font) { measureCtx.font = font; return measureCtx.measureText(text).width; }
  function pinScale() {
    var k = stage.clientWidth / DATA.w;
    return k ? Math.max(1, Math.min(1.75, 10 / (G.fontSize * k))) : 1;
  }
  function drawPin(svg, pin, selected, grow) {
    var title = tr(pin.t), s = (pin.sl && pin.sl[LANG] || pin.s) * grow, fs = G.fontSize * s;
    var tw = textWidth(title, "bold " + fs + "px Arial, 'Arial Bold', Helvetica, sans-serif");
    var th = fs * (G.titleAscent + G.titleDescent);
    var w = Math.max(tw + G.horizontalPadding * s, G.minimumWidth * s);
    var h = th + G.verticalPadding * s;
    var x = pin.x - w / 2, y = pin.y - h / 2;
    var g = el("g", { "class": "pin", "data-t": pin.k, role: "button", tabindex: "0",
      "aria-pressed": String(selected) }, svg);
    var n = pin.p.length;
    g.setAttribute("aria-label", title + ", " + n + " " + tr(n === 1 ? T("item", "elemento", "Objekt", "élément", "elemento") : T("items", "elementi", "Objekte", "éléments", "elementos")));
    if (invite === pin.k && !selected && !reduceMotion) {
      el("rect", { "class": "ping", x: x, y: y, width: w, height: h, rx: G.cornerRadius * s }, g);
    }
    el("rect", { x: x - 8, y: y - 10, width: w + 16, height: h + 18, fill: "transparent" }, g);
    el("rect", { x: x, y: y, width: w, height: h, rx: G.cornerRadius * s, fill: COLORS[pin.c] || COLORS.green }, g);
    if (selected) {
      el("rect", { x: x + 1, y: y + 1, width: w - 2, height: h - 2, rx: Math.max(G.cornerRadius * s - 1, 0),
        fill: "none", stroke: "#007aff", "stroke-width": 2 }, g);
    }
    var t = el("text", { x: pin.x, y: pin.y + (G.titleAscent - G.titleDescent) / 2 * fs, "text-anchor": "middle",
      "font-family": "Arial, Helvetica, sans-serif", "font-weight": "700", "font-size": fs, fill: "#000" }, g);
    t.textContent = title;
    if (n > 0) {
      var bfs = G.badgeFontSize * s, label = n > 99 ? "99+" : String(n);
      var btw = textWidth(label, "bold " + bfs + "px -apple-system, system-ui, sans-serif");
      var bh = bfs * (G.badgeAscent + G.badgeDescent) + 4 * s;
      var bw = Math.max(btw + 6 * s, bh);
      var bx = x + w - bw / 2, by = y - bh / 2;
      el("rect", { x: bx, y: by, width: bw, height: bh, rx: bh / 2, fill: "rgba(0,122,255,0.9)" }, g);
      var bt = el("text", { x: bx + bw / 2, y: by + bh / 2 + (G.badgeAscent - G.badgeDescent) / 2 * bfs,
        "text-anchor": "middle", "font-family": "-apple-system, system-ui, sans-serif", "font-weight": "700",
        "font-size": bfs, fill: "#fff" }, g);
      bt.textContent = label;
    }
    g.addEventListener("click", function () { select(pin.k); });
    g.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); select(pin.k); }
    });
  }
  var stage = document.getElementById("plan");
  var panel = document.getElementById("pin-panel");
  var versionBar = document.getElementById("plan-versions");
  var version = 1;
  var selected = "kitchen";
  var invite = "bathroom";
  var NAMES = [T("Before", "Prima", "Vorher", "Avant", "Antes"), T("Works", "Opere", "Umbau", "Travaux", "Obra"),
    T("After", "Dopo", "Nachher", "Après", "Después")];
  function pins() { return DATA.versions[version].pins; }
  function pinBy(k) { return pins().filter(function (p) { return p.k === k; })[0]; }
  function day(d) { return new Date(d.length > 10 ? d + "Z" : d + "T12:00Z").toLocaleDateString(LANG, { day: "numeric", month: "short", year: "numeric" }); }
  function renderPlan() {
    if (!stage || !DATA) return;
    stage.style.setProperty("--ratio", DATA.w / DATA.h);
    if (!stage.querySelector("img")) DATA.versions.forEach(function (v) {
      var img = document.createElement("img");
      img.src = ROOT + v.src + "-" + LANG + ".webp";
      img.draggable = false;
      stage.appendChild(img);
    });
    stage.querySelectorAll("img").forEach(function (img, i) {
      img.classList.toggle("on", i === version);
      img.alt = i === version ? tr(T("Floor plan of the apartment", "Pianta dell'appartamento",
        "Grundriss der Wohnung", "Plan de l’appartement", "Plano del apartamento")) : "";
    });
    var svg = el("svg", { viewBox: "0 0 " + DATA.w + " " + DATA.h, "class": "pins" }), grow = pinScale();
    pins().forEach(function (p) { if (p.k !== selected) drawPin(svg, p, false, grow); });
    var sel = pinBy(selected);
    if (sel) drawPin(svg, sel, true, grow);
    var before = stage.querySelector("svg");
    if (before) stage.replaceChild(svg, before); else stage.appendChild(svg);
  }
  function renderVersion() {
    if (!versionBar) return;
    if (!versionBar.children.length) {
      versionBar.innerHTML = NAMES.map(function (n, i) {
        return '<button type="button" data-v="' + i + '"><b>V' + (i + 1) + "</b>" + esc(tr(n)) + "</button>";
      }).join("");
      versionBar.addEventListener("click", function (e) {
        var b = e.target.closest("[data-v]");
        if (b) showPlan(+b.dataset.v);
      });
    }
    versionBar.querySelectorAll("button").forEach(function (b, i) { b.setAttribute("aria-pressed", String(i === version)); });
  }
  function showPlan(v) {
    if (v === version) return;
    version = v;
    document.documentElement.classList.add("tried");
    invite = null;
    renderVersion(); renderPlan(); renderPanel();
    preloadAll();
  }
  var SYMBOLS = {
    sort: [90, 55], plus: [76, 72], check: [81, 74], chevron: [82, 50], calendar: [89, 78], pin: [83, 95], kind: [96, 91],
    down: [72, 80], up: [72, 80], photo: [101, 78], video: [103, 71], note: [89, 78], camera: [105, 81], library: [106, 85],
    folder: [98, 78], addNote: [99, 90], grid: [83, 78], markup: [89, 97], comment: [98, 89]
  };
  function sym(name, pt) {
    var k = (pt || 17) / 72, z = SYMBOLS[name], url = "url(" + ROOT + "assets/demo/icons/" + name + ".webp)";
    return '<i class="sym" aria-hidden="true" style="width:' + (z[0] * k).toFixed(1) + "px;height:" + (z[1] * k).toFixed(1) +
      "px;-webkit-mask-image:" + url + ";mask-image:" + url + '"></i>';
  }
  var sort = { order: "created", dir: "desc", show: { photo: true, video: true, note: true } };
  var filterActive = function () { return !(sort.show.photo && sort.show.video && sort.show.note); };
  function photoURL(x) { return ROOT + "assets/demo/photos/" + x.f + (x.m ? "_" + LANG : "") + ".jpg"; }
  var KIND = { p: "photo", v: "video", n: "note" }, RANK = { v: 0, p: 1, n: 2 };
  function sortedItems(pin) {
    var sign = sort.dir === "desc" ? -1 : 1;
    return pin.p.filter(function (x) { return sort.show[KIND[x.k]]; }).sort(function (a, b) {
      if (sort.order === "kind" && a.k !== b.k) return RANK[a.k] - RANK[b.k];
      return sign * (a.d < b.d ? -1 : a.d > b.d ? 1 : a.n - b.n);
    });
  }
  function noteHTML(x) {
    var inline = function (t) { return esc(t).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>").replace(/\*(.+?)\*/g, "<em>$1</em>"); };
    var lines = tr(x.t).split("\n").filter(function (l) { return l.trim(); }).map(function (l) { return l.replace(/^#+ */, "").replace(/^- /, "• "); });
    return '<div class="shot note"><strong>' + inline(lines[0]) + "</strong><p>" + lines.slice(1).map(inline).join("<br>") + "</p><small>" + esc(day(x.d)) + "</small></div>";
  }
  function tileHTML(pin, x) {
    if (x.k === "n") return noteHTML(x);
    var kind = x.k === "v" ? T("video", "video", "Video", "vidéo", "video") : T("photo", "foto", "Foto", "photo", "foto");
    return '<div class="shot" role="img" aria-label="' + esc(tr(pin.t) + " · " + tr(kind) + " " + x.n) + '">' +
      '<img src="' + photoURL(x) + '" alt="" decoding="async" width="300" height="300">' +
      (x.k === "v" ? '<svg class="play" viewBox="0 0 28 28"><circle cx="14" cy="14" r="14" fill="rgba(0,0,0,.45)"/><path d="M11 8.6v10.8L20 14z" fill="#fff" stroke="#fff" stroke-linejoin="round"/></svg>' : "") +
      (x.m || x.c ? '<span class="marks">' +
        (x.m ? sym("markup", 13) : "") + (x.c ? sym("comment", 11.5) + x.c : "") + "</span>" : "") + "</div>";
  }
  var menuEl = null;
  function closeMenu() {
    if (!menuEl) return;
    menuEl.remove(); menuEl = null;
    panel.querySelectorAll("[data-menu]").forEach(function (b) { b.setAttribute("aria-expanded", "false"); });
  }
  function row(action, label, ic, checked, disabled) {
    return '<button type="button" role="menuitem" data-a="' + action + '"' + (disabled ? " disabled" : "") + ">" +
      (checked === undefined ? "" : '<span class="ck">' + (checked ? sym("check", 14) : "") + "</span>") +
      '<span class="ic-box">' + sym(ic) + "</span><span>" + esc(tr(label)) + "</span></button>";
  }
  function sortMenuHTML() {
    var onlyOne = function (k) { var n = 0; for (var x in sort.show) if (sort.show[x]) n++; return sort.show[k] && n === 1; };
    return row("o:created", T("Date Created", "Data di creazione", "Erstellungsdatum", "Date de création", "Fecha de creación"), "calendar", sort.order === "created") +
      row("o:added", T("Date Added to Pin", "Data di aggiunta al pin",
        "Zum Pin hinzugefügt am", "Date d’ajout au repère", "Fecha en que se añadió al pin"), "pin", sort.order === "added") +
      row("o:kind", T("Kind", "Tipo", "Art", "Type", "Tipo"), "kind", sort.order === "kind") +
      '<div class="sep"></div>' +
      row("d:desc", T("Descending", "Decrescente", "Absteigend", "Décroissant", "Descendente"), "down", sort.dir === "desc") +
      row("d:asc", T("Ascending", "Crescente", "Aufsteigend", "Croissant", "Ascendente"), "up", sort.dir === "asc") +
      '<div class="sep"></div><div class="sec">' + esc(tr(T("Show", "Mostra", "Einblenden", "Afficher", "Mostrar"))) + "</div>" +
      row("s:photo", T("Photos", "Foto", "Fotos", "Photos", "Fotos"), "photo", sort.show.photo, onlyOne("photo")) +
      row("s:video", T("Videos", "Video", "Videos", "Vidéos", "Videos"), "video", sort.show.video, onlyOne("video")) +
      row("s:note", T("Notes", "Note", "Notizen", "Notes", "Notas"), "note", sort.show.note, onlyOne("note")) +
      (filterActive() ? row("all", T("Show All", "Mostra tutto", "Alle einblenden", "Tout afficher", "Mostrar todo"), "grid", false) : "");
  }
  function addMenuHTML() {
    return row("x", T("Add Note", "Aggiungi nota", "Notiz hinzufügen", "Ajouter une note", "Añadir nota"), "addNote") + '<div class="sep"></div>' +
      row("x", T("Choose from Files", "Scegli da File", "Aus „Dateien“ auswählen", "Choisir dans Fichiers", "Elegir de Archivos"), "folder") +
      row("x", T("Photo & Video Library", "Libreria Foto e Video", "Foto- und Videomediathek", "Photothèque", "Fotos y videos"), "library") +
      row("x", T("Camera", "Fotocamera", "Kamera", "Appareil photo", "Cámara"), "camera");
  }
  function openMenu(btn, kind) {
    var was = menuEl && menuEl.dataset.kind === kind;
    closeMenu();
    if (was) return;
    btn.setAttribute("aria-expanded", "true");
    menuEl = document.createElement("div");
    menuEl.className = "ios-menu";
    menuEl.dataset.kind = kind;
    menuEl.setAttribute("role", "menu");
    menuEl.innerHTML = kind === "sort" ? sortMenuHTML() : addMenuHTML();
    panel.appendChild(menuEl);
    var pr = panel.getBoundingClientRect(), br = btn.getBoundingClientRect();
    if (kind === "sort") {
      menuEl.style.left = (br.left - pr.left - 5) + "px";
      menuEl.style.top = (br.top - pr.top - 5) + "px";
      menuEl.style.setProperty("--origin", "top left");
    } else {
      menuEl.style.right = (pr.right - br.right - 3) + "px";
      menuEl.style.bottom = (pr.bottom - br.bottom - 3) + "px";
      menuEl.style.setProperty("--origin", "bottom right");
    }
    if (sheetOpen) menuEl.style.maxHeight = (pr.height - 16) + "px";
    menuEl.addEventListener("click", function (e) {
      var b = e.target.closest("button[data-a]");
      if (!b || b.disabled) return;
      e.stopPropagation();
      var a = b.dataset.a.split(":");
      if (a[0] === "o") sort.order = a[1];
      if (a[0] === "d") sort.dir = a[1];
      if (a[0] === "s") sort.show[a[1]] = !sort.show[a[1]];
      if (a[0] === "all") sort.show = { photo: true, video: true, note: true };
      closeMenu();
      if (a[0] !== "x") renderPanel();
    });
    var first = menuEl.querySelector("button:not([disabled])");
    if (first && btn.matches(":focus-visible")) first.focus();
  }
  document.addEventListener("click", function (e) { if (menuEl && !e.target.closest(".ios-menu, [data-menu]")) closeMenu(); });
  document.addEventListener("keydown", function (e) { if (e.key !== "Escape") return; if (menuEl) closeMenu(); else closeSheet(); });
  function renderPanel() {
    if (!panel) return;
    closeMenu();
    var pin = pinBy(selected);
    if (!pin) { panel.innerHTML = ""; return; }
    var items = sortedItems(pin);
    var html = '<span class="grab" aria-hidden="true"></span><div class="ios-head">' +
      '<button type="button" class="glass round' + (filterActive() ? " on" : "") + '" data-menu="sort" aria-haspopup="menu" aria-label="' + esc(tr(T("Sort and Filter", "Ordina e filtra", "Sortieren und filtern", "Trier et filtrer", "Ordenar y filtrar"))) + '">' + sym("sort") + "</button>" +
      '<h3 class="ios-title">' + esc(tr(pin.t)) + ' <span class="chev">' + sym("chevron", 10) + "</span></h3>" +
      '<span class="glass capsule" aria-hidden="true">' + esc(tr(T("Select", "Seleziona", "Auswählen", "Sélectionner", "Seleccionar"))) + "</span></div>";
    if (items.length) {
      html += '<div class="ios-grid">';
      items.forEach(function (x) { html += tileHTML(pin, x); });
      html += "</div>";
    } else {
      html += '<div class="ios-empty"><b>' + esc(tr(T("No Items", "Nessun elemento", "Keine Objekte", "Aucun élément", "No hay elementos"))) + "</b>" +
        esc(tr(T("The kind filter hides every item.", "Il filtro per tipo nasconde tutti gli elementi.",
          "Der Filter nach Art blendet alle Objekte aus.", "Le filtre par type masque tous les éléments.", "El filtro por tipo oculta todos los elementos."))) +
        '<button type="button" data-showall>' + esc(tr(T("Show All", "Mostra tutto", "Alle einblenden", "Tout afficher", "Mostrar todo"))) + "</button></div>";
    }
    html += '<button type="button" class="glass round plus" data-menu="add" aria-haspopup="menu" aria-label="' + esc(tr(T("Add", "Aggiungi", "Hinzufügen", "Ajouter", "Añadir"))) + '">' + sym("plus", 20) + "</button>";
    panel.innerHTML = html;
    panel.setAttribute("aria-label", tr(T("Pin", "Pin", "Pin", "Repère", "Pin")) + " " + tr(pin.t));
    panel.querySelectorAll("[data-menu]").forEach(function (b) {
      b.addEventListener("click", function (e) { e.stopPropagation(); openMenu(b, b.dataset.menu); });
    });
    var all = panel.querySelector("[data-showall]");
    if (all) all.addEventListener("click", function () { sort.show = { photo: true, video: true, note: true }; renderPanel(); });
  }
  var loaded = {};
  function preload(pin) {
    if (!pin) return Promise.resolve();
    var key = version + pin.k;
    if (!loaded[key]) {
      var shots = pin.p.filter(function (x) { return x.f; }).map(function (x) { var i = new Image(); i.src = photoURL(x); return i; });
      loaded[key] = { keep: shots, done: Promise.all(shots.map(function (i) {
        return i.decode ? i.decode().catch(function () {}) : null;
      })) };
    }
    return loaded[key].done;
  }
  var near = false;
  function preloadAll() { if (near) pins().forEach(preload); }
  if (stage && "IntersectionObserver" in window) {
    new IntersectionObserver(function (e, watch) {
      if (!e[0].isIntersecting) return;
      watch.disconnect();
      near = true;
      preloadAll();
      for (var name in SYMBOLS) new Image().src = ROOT + "assets/demo/icons/" + name + ".webp";
    }, { rootMargin: "300px 0px" }).observe(stage);
  }
  var narrow = window.matchMedia("(max-width: 939.98px)");
  var sheetOpen = false, backdrop = null;
  if (panel) {
    backdrop = document.createElement("div");
    backdrop.className = "sheet-backdrop";
    panel.parentNode.insertBefore(backdrop, panel);
    backdrop.addEventListener("click", closeSheet);
  }
  function openSheet() {
    if (sheetOpen || !panel) return;
    sheetOpen = true;
    panel.setAttribute("role", "dialog");
    panel.tabIndex = -1;
    backdrop.classList.add("open");
    panel.classList.add("primed");
    requestAnimationFrame(function () { requestAnimationFrame(function () {
      panel.classList.remove("primed");
      if (!sheetOpen) return;
      panel.classList.add("armed");
      panel.getBoundingClientRect();
      panel.classList.remove("armed");
      panel.classList.add("open");
      document.documentElement.classList.add("has-sheet");
      panel.focus({ preventScroll: true });
    }); });
  }
  function closeSheet() {
    if (!sheetOpen) return;
    sheetOpen = false;
    closeMenu();
    var was = selected;
    panel.style.transform = "";
    panel.classList.remove("open"); backdrop.classList.remove("open");
    panel.removeAttribute("role"); panel.removeAttribute("tabindex");
    document.documentElement.classList.remove("has-sheet");
    if (narrow.matches) {
      selected = null;
      renderPlan();
      var g = stage.querySelector('.pin[data-t="' + was + '"]');
      if (g) g.focus({ preventScroll: true });
    }
  }
  if (panel) {
    var pull = null;
    panel.addEventListener("pointerdown", function (e) {
      if (!sheetOpen || !e.target.closest(".grab, .ios-head") || e.target.closest("button")) return;
      pull = { y: e.clientY, t: e.timeStamp, d: 0 };
      panel.setPointerCapture(e.pointerId);
      panel.classList.add("pulling");
    });
    panel.addEventListener("pointermove", function (e) {
      if (!pull) return;
      pull.d = Math.max(0, e.clientY - pull.y);
      panel.style.transform = "translateY(" + pull.d + "px)";
    });
    var drop = function (e) {
      if (!pull) return;
      var fast = pull.d > 24 && pull.d / Math.max(1, e.timeStamp - pull.t) > 0.5;
      var close = e.type === "pointerup" && (pull.d > 110 || fast);
      pull = null;
      panel.classList.remove("pulling");
      panel.style.transform = "";
      if (close) closeSheet();
    };
    panel.addEventListener("pointerup", drop);
    panel.addEventListener("pointercancel", drop);
  }
  var onWidth = function () {
    closeSheet();
    selected = narrow.matches ? null : selected || "kitchen";
    renderPlan(); renderPanel();
  };
  if (narrow.addEventListener) narrow.addEventListener("change", onWidth);
  if (stage && "ResizeObserver" in window) {
    var drawn = 0;
    new ResizeObserver(function () { var g = pinScale(); if (Math.abs(g - drawn) > 0.01) { drawn = g; renderPlan(); } }).observe(stage);
  }
  function select(t) {
    invite = null;
    document.documentElement.classList.add("tried");
    if (t !== selected) { selected = t; renderPlan(); renderPanel(); }
    if (narrow.matches) {
      var open = function () { if (selected === t) openSheet(); };
      var late = setTimeout(open, 250);
      preload(pinBy(t)).then(function () { clearTimeout(late); open(); });
      return;
    }
    var g = stage.querySelector('.pin[data-t="' + t + '"]');
    if (g && document.activeElement && document.activeElement.closest && document.activeElement.closest(".pin")) g.focus();
  }
  var CALLS = [
    { ic: "scan", tool: "get_project_overview", label: T("Project data", "Dati del progetto", "Projektdaten", "Données du projet", "Datos del proyecto") },
    { ic: "photo", tool: "get_photos", label: T("112 photos and videos", "112 foto e video", "112 Fotos und Videos", "112 photos et vidéos", "112 fotos y videos") },
    { ic: "ruler", tool: "render_plan", label: T("Measurements, 1:50", "Misure in scala 1:50", "Aufmaß 1:50", "Métré au 1:50", "Mediciones 1:50") },
    { ic: "web", tool: "Web", label: T("UK rates 2026", "Prezzario Toscana 2026", "Einheitspreise 2026", "Base de prix CYPE", "Base de Precios 2026") }
  ];
  var PRINT = { ic: "doc", tool: "render_pdf", label: T("PDF · 5 pages", "PDF · 5 pagine", "PDF · 5 Seiten", "PDF · 5 pages", "PDF · 5 páginas") };
  var INTRO = T("Quantities measured on the 1:50 drawings, rates from published UK price guides:",
    "Quantità misurate sulle tavole in scala 1:50, prezzi unitari dal Prezzario Regione Toscana 2026:",
    "Mengen aus den Plänen im Maßstab 1:50, Einheitspreise aus veröffentlichten Preislisten:",
    "Quantités relevées sur les plans au 1:50, prix unitaires du Générateur de prix CYPE\u00a0:",
    "Mediciones sobre los planos a escala 1:50, precios unitarios de la Base de Precios de Extremadura 2026:");
  var WORKS = [
    { v: 0, pins: ["bedroom-1", "living-room"], sum: T("£712 – £1,335", "1.472\u00a0€", "712 – 890\u00a0€", "513\u00a0€", "812\u00a0€"),
      what: T("Strip wallpaper", "Rimozione di carta da parati", "Tapeten entfernen", "Dépose de papier peint", "Retirada de papel pintado"), qty: "89 m²" },
    { v: 0, pins: ["bathroom", "kitchen"], sum: T("£480 – £1,280", "344\u00a0€", "640\u00a0€", "574\u00a0€", "283\u00a0€"),
      what: T("Remove wall tiling", "Rimozione di rivestimenti", "Wandfliesen entfernen", "Dépose de faïence murale", "Picado de alicatado"), qty: "32 m²" },
    { v: 1, pins: ["bedroom-2", "kitchen"], sum: T("£1,399 – £3,095", "1.899\u00a0€", "740 – 1.192\u00a0€", "913\u00a0€", "376\u00a0€"),
      what: T("Openings and new partitions", "Demolizioni e nuovi tramezzi", "Öffnungen und neue Trennwände", "Ouvertures et nouvelles cloisons", "Derribos y nuevos tabiques"), qty: T("5.5 + 14.6 m²", "5,5 + 14,6 m²", "5,5 + 14,6 m²", "5,5 + 14,6 m²", "5,5 + 14,6 m²") },
    { v: 1, pins: ["hall", "corridor"], sum: T("£388 – £666", "516\u00a0€", "555\u00a0€", "408\u00a0€", "275\u00a0€"),
      what: T("Suspended plasterboard ceiling", "Controsoffitto in cartongesso", "Abgehängte Decke, Gipskarton", "Faux plafond en plaques de plâtre", "Falso techo de yeso laminado"), qty: T("11.1 m²", "11,1 m²", "11,1 m²", "11,1 m²", "11,1 m²") },
    { v: 2, pins: ["bathroom"], sum: T("£1,351 – £2,468", "452\u00a0€", "979 – 1.914\u00a0€", "1\u202f616\u00a0€", "711\u00a0€"),
      what: T("Porcelain floor and wall tiling", "Pavimento e rivestimento in gres", "Boden- und Wandfliesen, Feinsteinzeug", "Carrelage sol et murs, grès cérame", "Solado y alicatado de gres"), qty: T("23.4 m²", "23,4 m²", "23,4 m²", "23,4 m²", "23,4 m²") },
    { v: 2, pins: ["living-room", "bedroom-1"], more: true, sum: T("£3,440 – £6,880", "2.775\u00a0€", "1.445 – 3.440\u00a0€", "3\u202f794\u00a0€", "1999\u00a0€"),
      what: T("Paint walls and ceilings", "Tinteggiatura di pareti e soffitti", "Wände und Decken streichen", "Peinture des murs et plafonds", "Pintura de paredes y techos"), qty: "344 m²" },
    { total: true, pins: [], what: T("Total", "Totale opere", "Summe", "Total HT", "Total"), sum: T("£7,800 – £15,700", "7.458\u00a0€", "5.1 – 8.6\u00a0€", "7\u202f818\u00a0€", "4455\u00a0€") }
  ];
  var OUTRO = T("The PDF contains the measurements, the sources and a reference photo for every item. Electrical and plumbing works are excluded and should be priced separately.",
    "Nel PDF trovi misure, codici del prezzario e foto di riferimento per ogni voce. Gli impianti elettrico e idraulico sono esclusi e vanno computati a parte.",
    "Das PDF enthält Maße, Quellen und ein Referenzfoto zu jeder Position. Elektro- und Sanitärarbeiten sind nicht enthalten und gesondert zu ermitteln.",
    "Le PDF contient le métré, les codes de prix et une photo de référence pour chaque poste. L’électricité et la plomberie sont exclues et à chiffrer séparément.",
    "El PDF incluye mediciones, códigos de precios y una foto de referencia por partida. La electricidad y la fontanería no están incluidas y se presupuestan aparte.");
  var PDF = {
    href: T("assets/report/cost-estimate-bill-of-quantities.pdf", "assets/report/computo-metrico-estimativo.pdf", "assets/report/kostenschaetzung-mengenermittlung.pdf",
      "assets/report/detail-quantitatif-estimatif.pdf", "assets/report/mediciones-y-presupuesto.pdf"),
    name: T("Cost estimate.pdf", "Computo metrico estimativo.pdf", "Kostenschätzung.pdf", "Détail quantitatif estimatif.pdf", "Mediciones y presupuesto.pdf"),
    cover: T("assets/report/estimate-1-en.webp", "assets/report/estimate-1-it.webp", "assets/report/estimate-1-de.webp", "assets/report/estimate-1-fr.webp", "assets/report/estimate-1-es.webp"),
    meta: T("PDF · 5 pages · 0.5 MB", "PDF · 5 pagine · 0,5 MB", "PDF · 5 Seiten · 0,5 MB", "PDF · 5 pages · 0,5\u00a0Mo", "PDF · 5 páginas · 0,5 MB")
  };
  var calls = document.getElementById("agent-calls");
  var out = document.getElementById("agent-a");
  var shown = 0;
  var STEPS = CALLS.length + 1 + WORKS.length + 2;
  function chip(c, done) {
    return '<li class="' + (done ? "done" : "") + '" title="' + c.tool + '"><i class="ic ic-' + c.ic + '"></i>' + esc(tr(c.label)) + "</li>";
  }
  function pinChip(t, v) {
    var p = DATA.versions[v].pins.filter(function (x) { return x.k === t; })[0];
    return '<button type="button" class="pinchip" data-pin="' + t + '" data-v="' + v + '" style="background:' + COLORS[p.c] + '">' + esc(tr(p.t)) + "</button>";
  }
  function workHTML(w) {
    var chips = w.pins.map(function (t) { return pinChip(t, w.v); }).join("") + (w.more ? '<span class="more">…</span>' : "");
    return '<div class="work' + (w.total ? " total" : "") + '"><div><span class="work-what">' + esc(tr(w.what)) + "</span>" +
      (w.qty ? '<span class="work-qty">' + esc(tr(w.qty)) + "</span>" : "") + (chips ? '<div class="work-pins">' + chips + "</div>" : "") + "</div>" +
      '<span class="work-sum">' + esc(tr(w.sum)) + "</span></div>";
  }
  var OPEN = '<svg class="open" viewBox="0 0 24 24" aria-hidden="true"><path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  function renderAgent(n, running) {
    if (!calls || !out) return;
    var add = function (parent, html) { parent.insertAdjacentHTML("beforeend", html); };
    var printAt = CALLS.length + 1 + WORKS.length + 1;
    var steps = CALLS.slice(0, n).map(function (c, i) { return { call: c, done: !(running && i === n - 1) }; });
    if (n >= printAt) steps.push({ call: PRINT, done: !(running && n === printAt) });
    steps.forEach(function (x, i) {
      if (calls.children[i]) calls.children[i].classList.toggle("done", x.done);
      else add(calls, chip(x.call, x.done));
    });
    if (n > CALLS.length && !out.children.length) add(out, "<p>" + esc(tr(INTRO)) + "</p>");
    var w = Math.max(0, Math.min(WORKS.length, n - CALLS.length - 1));
    if (w) {
      if (!out.querySelector(".works")) add(out, '<div class="works"></div>');
      var list = out.querySelector(".works");
      for (var i = list.children.length; i < w; i++) add(list, workHTML(WORKS[i]));
    }
    if (n >= STEPS && !out.querySelector(".attach")) {
      add(out, "<p>" + esc(tr(OUTRO)) + "</p>");
      add(out, '<a class="attach" href="' + ROOT + tr(PDF.href) + '" target="_blank" rel="noopener"><img src="' + ROOT + tr(PDF.cover) + '" alt="">' +
        "<span><b>" + esc(tr(PDF.name)) + "</b><small>" + esc(tr(PDF.meta)) + "</small></span>" + OPEN + "</a>");
    }
  }
  var box = out && out.closest(".agent");
  var growth = null;
  function stopGrowth() {
    if (!growth) return;
    cancelAnimationFrame(growth.frame);
    growth = null;
    box.style.height = box.style.overflow = "";
    document.documentElement.style.overflowAnchor = "";
  }
  function growWith(change) {
    if (!box || reduceMotion) { change(); return; }
    var from = growth ? growth.h : box.getBoundingClientRect().height;
    change();
    box.style.height = "auto";
    var to = box.getBoundingClientRect().height;
    box.style.height = from + "px";
    box.style.overflow = "hidden";
    document.documentElement.style.overflowAnchor = box.getBoundingClientRect().bottom > 80 ? "none" : "";
    if (growth) { growth.to = to; return; }
    growth = { h: from, v: 0, to: to, t: performance.now() };
    var step = function (now) {
      var left = Math.min(0.05, Math.max(0, (now - growth.t) / 1000)), w = 14;
      growth.t = now;
      while (left > 0) {
        var dt = Math.min(left, 0.004);
        growth.v += (w * w * (growth.to - growth.h) - 2 * w * growth.v) * dt;
        growth.h += growth.v * dt;
        left -= dt;
      }
      if (Math.abs(growth.to - growth.h) < 0.3 && Math.abs(growth.v) < 4) { stopGrowth(); return; }
      box.style.height = growth.h.toFixed(2) + "px";
      growth.frame = requestAnimationFrame(step);
    };
    growth.frame = requestAnimationFrame(step);
  }
  window.addEventListener("resize", stopGrowth);
  if (out) out.addEventListener("click", function (e) {
    var b = e.target.closest("[data-pin]");
    if (!b) return;
    if (+b.dataset.v !== version) showPlan(+b.dataset.v);
    select(b.dataset.pin);
    var card = stage && stage.closest(".plan-card");
    if (card && !narrow.matches) {
      var r = card.getBoundingClientRect();
      if (r.bottom < 80 || r.top > window.innerHeight - 80) card.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "nearest" });
    }
  });
  if (out) {
    var answer = function () {
      if (shown) return;
      if (reduceMotion) { shown = STEPS; renderAgent(shown, false); return; }
      new Image().src = ROOT + tr(PDF.cover);
      var waits = [440, 560, 480, 620, 340, 180, 180, 180, 180, 180, 240, 360];
      var next = function () {
        shown++;
        var isCall = shown <= CALLS.length || shown === STEPS - 1;
        growWith(function () {
          renderAgent(shown, isCall);
        });
        if (shown < STEPS) setTimeout(next, waits[shown - 1] || 300);
      };
      next();
    };
    var question = document.querySelector(".agent-q");
    if (question && "IntersectionObserver" in window) {
      new IntersectionObserver(function (e, watch) {
        if (!e[e.length - 1].isIntersecting) return;
        watch.disconnect();
        setTimeout(answer, 350);
      }, { rootMargin: "0px 0px -15% 0px", threshold: 1 }).observe(question);
    } else answer();
  }
  var pages = document.querySelector(".pages");
  if (pages && !reduceMotion) {
    var queued = false;
    var fan = function () {
      queued = false;
      var r = pages.getBoundingClientRect(), h = window.innerHeight;
      var p = (h * 0.95 - (r.top + r.height / 2)) / (h * 0.5);
      p = Math.max(0, Math.min(1, p));
      pages.style.setProperty("--fan", (p * p * (3 - 2 * p)).toFixed(3));
    };
    var queueFan = function () { if (!queued) { queued = true; requestAnimationFrame(fan); } };
    window.addEventListener("scroll", queueFan, { passive: true });
    window.addEventListener("resize", queueFan);
    fan();
  }
  var versions = document.getElementById("versions");
  if (versions) {
    var sheets = versions.querySelectorAll(".vsheet"), bars = versions.querySelectorAll(".tl-bar");
    var played = null;
    var showVersion = function (n) {
      sheets.forEach(function (x, i) { if (i > n) x.removeAttribute("data-depth"); else x.setAttribute("data-depth", n - i); });
      bars.forEach(function (x, i) {
        x.classList.toggle("past", i <= n);
        x.setAttribute("aria-pressed", String(i === n));
      });
    };
    bars.forEach(function (x, i) { x.addEventListener("click", function () { clearTimeout(played); showVersion(i); }); });
    if (!reduceMotion && "IntersectionObserver" in window) {
      showVersion(0);
      versions.addEventListener("inview", function () {
        var n = 0;
        var step = function () { showVersion(++n); if (n < sheets.length - 1) played = setTimeout(step, 1300); };
        played = setTimeout(step, 1300);
      });
    }
  }
  var how = document.getElementById("how");
  if (how) {
    var film = how.querySelector("video"), pause = how.querySelector(".how-pause"), list = how.querySelector(".how-steps");
    var steps = Array.prototype.slice.call(how.querySelectorAll(".how-step"));
    var starts = film.dataset.steps.split(" ").map(Number), paused = reduceMotion, onScreen = false, frame = null;
    var showStep = function () {
      var now = film.currentTime, end = film.duration || Infinity;
      steps.forEach(function (x, i) {
        var from = starts[i], to = i + 1 < starts.length ? starts[i + 1] : end;
        x.style.setProperty("--at", Math.max(0, Math.min(1, (now - from) / (to - from))).toFixed(3));
        if (now >= from && (now < to || i === starts.length - 1)) x.setAttribute("aria-current", "step"); else x.removeAttribute("aria-current");
      });
      frame = film.paused ? null : requestAnimationFrame(showStep);
    };
    var playFilm = function () {
      if (onScreen && !paused) { var p = film.play(); if (p) p.catch(function () { film.controls = true; }); } else film.pause();
      pause.setAttribute("aria-pressed", String(paused));
    };
    film.addEventListener("play", function () { list.classList.add("playing"); if (!frame) showStep(); });
    film.addEventListener("seeked", function () { if (!frame) showStep(); });
    film.addEventListener("ended", function () { paused = true; playFilm(); if (!frame) showStep(); });
    steps.forEach(function (x, i) {
      x.addEventListener("click", function () {
        var go = function () { film.currentTime = starts[i] + 0.01; };
        if (film.readyState) go(); else film.addEventListener("loadedmetadata", go, { once: true });
        paused = false; onScreen = true; playFilm();
        film.parentNode.scrollIntoView({ block: "nearest", behavior: reduceMotion ? "auto" : "smooth" });
      });
    });
    pause.addEventListener("click", function () { paused = !paused; playFilm(); });
    if (!reduceMotion && "IntersectionObserver" in window) {
      film.controls = false; pause.hidden = false;
      new IntersectionObserver(function (e) { onScreen = e[e.length - 1].isIntersecting; playFilm(); }, { threshold: 0.35 }).observe(film);
    }
  }
  var sync = document.getElementById("sync");
  if (sync && !reduceMotion) {
    var way = document.getElementById("sync-path"), length = way.getTotalLength();
    var LOOP = 6000, TRIP = 0.45;
    var ramp = function (x, from, to) { return Math.max(0, Math.min(1, (x - from) / (to - from))); };
    var trip = function (traveller, arrived, time, back) {
      var p = time < 0 ? -1 : (time % LOOP) / LOOP;
      var k = ramp(p, 0, TRIP), at = way.getPointAtLength(length * (back ? 1 - k : k));
      traveller.setAttribute("transform", "translate(" + at.x.toFixed(2) + " " + at.y.toFixed(2) + ")");
      traveller.setAttribute("opacity", p < 0 ? 0 : Math.min(ramp(p, 0, 0.04), 1 - ramp(p, TRIP - 0.04, TRIP)).toFixed(2));
      arrived.setAttribute("opacity", p < 0 ? 0 : Math.min(ramp(p, TRIP, TRIP + 0.03), 1 - ramp(p, 0.96, 1)).toFixed(2));
    };
    var up = document.getElementById("sync-up"), onMac = document.getElementById("sync-mac");
    var down = document.getElementById("sync-down"), onPhone = document.getElementById("sync-phone");
    var clock = 0, last = 0, ticking = null;
    var tick = function (now) {
      clock += Math.min(100, now - (last || now)); last = now;
      trip(up, onMac, clock, false);
      trip(down, onPhone, clock - LOOP / 2, true);
      ticking = requestAnimationFrame(tick);
    };
    var play = function (on) {
      if (on && !ticking) { last = 0; ticking = requestAnimationFrame(tick); }
      if (!on && ticking) { cancelAnimationFrame(ticking); ticking = null; }
    };
    trip(up, onMac, 0, false); trip(down, onPhone, -1, true);
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (e) { play(e[e.length - 1].isIntersecting); }).observe(sync);
    } else play(true);
  }
  if (narrow.matches) selected = null;
  renderVersion(); renderPlan(); renderPanel();
})();
