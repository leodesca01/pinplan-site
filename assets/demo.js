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
  function drawPin(svg, pin, selected) {
    var s = pin.s, fs = G.fontSize * s;
    var tw = textWidth(pin.t, "bold " + fs + "px Arial, 'Arial Bold', Helvetica, sans-serif");
    var th = fs * (G.titleAscent + G.titleDescent);
    var w = Math.max(tw + G.horizontalPadding * s, G.minimumWidth * s);
    var h = th + G.verticalPadding * s;
    var x = pin.x - w / 2, y = pin.y - h / 2;
    var g = el("g", { "class": "pin", "data-t": pin.t, role: "button", tabindex: "0",
      "aria-pressed": String(selected) }, svg);
    var n = pin.p.length;
    g.setAttribute("aria-label", pin.t + ", " + n + " " + tr(n === 1 ? T("photo", "foto", "Foto", "photo", "foto") : T("photos", "foto", "Fotos", "photos", "fotos")));
    if (invite === pin.t && !selected && !reduceMotion) {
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
    t.textContent = pin.t;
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
    g.addEventListener("click", function () { select(pin.t); });
    g.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); select(pin.t); }
    });
  }
  var stage = document.getElementById("plan");
  var scroller = document.getElementById("plan-scroll");
  var panel = document.getElementById("pin-panel");
  var selected = "1_03";
  var invite = window.matchMedia("(max-width: 939.98px)").matches ? "1_03" : "1_09";
  function pinByTitle(t) { return DATA.pins.filter(function (p) { return p.t === t; })[0]; }
  function renderPlan() {
    if (!stage || !DATA) return;
    stage.style.setProperty("--ratio", DATA.plan.w / DATA.plan.h);
    var img = stage.querySelector("img");
    if (!img) {
      img = document.createElement("img");
      img.src = ROOT + DATA.plan.src;
      img.draggable = false;
      stage.appendChild(img);
    }
    img.alt = tr(T("Floor plan of the first floor", "Pianta del primo piano",
      "Grundriss vom ersten Stock", "Plan du premier étage", "Plano del primer piso"));
    var svg = el("svg", { viewBox: "0 0 " + DATA.plan.w + " " + DATA.plan.h, "class": "pins" });
    DATA.pins.forEach(function (p) { if (p.t !== selected) drawPin(svg, p, false); });
    var sel = pinByTitle(selected);
    if (sel) drawPin(svg, sel, true);
    var before = stage.querySelector("svg");
    if (before) stage.replaceChild(svg, before); else stage.appendChild(svg);
  }
  function centerOn(pin, smooth) {
    if (!scroller || !pin) return;
    var k = stage.clientWidth / DATA.plan.w;
    var left = pin.x * k - scroller.clientWidth / 2;
    scroller.scrollTo({ left: Math.max(0, left), behavior: smooth && !reduceMotion ? "smooth" : "auto" });
  }
  if (scroller) {
    var drag = null;
    scroller.addEventListener("pointerdown", function (e) {
      if (e.pointerType !== "mouse" || e.button !== 0) return;
      drag = { x: e.clientX, left: scroller.scrollLeft, moved: false };
    });
    window.addEventListener("pointermove", function (e) {
      if (!drag) return;
      var dx = e.clientX - drag.x;
      if (Math.abs(dx) > 3) { drag.moved = true; scroller.classList.add("dragging"); }
      scroller.scrollLeft = drag.left - dx;
    });
    window.addEventListener("pointerup", function () {
      if (drag && drag.moved) {
        var stop = function (ev) { ev.stopPropagation(); ev.preventDefault(); };
        scroller.addEventListener("click", stop, { capture: true, once: true });
        setTimeout(function () { scroller.removeEventListener("click", stop, { capture: true }); }, 0);
      }
      drag = null;
      scroller.classList.remove("dragging");
    });
  }
  var SYMBOLS = {
    sort: [90, 55], plus: [76, 72], check: [81, 74], chevron: [82, 50], calendar: [89, 78], pin: [83, 95], kind: [96, 91],
    down: [72, 80], up: [72, 80], photo: [101, 78], video: [103, 71], note: [89, 78], camera: [105, 81], library: [106, 85],
    folder: [98, 78], addNote: [99, 90], grid: [83, 78]
  };
  function sym(name, pt) {
    var k = (pt || 17) / 72, z = SYMBOLS[name], url = "url(" + ROOT + "assets/demo/icons/" + name + ".webp)";
    return '<i class="sym" aria-hidden="true" style="width:' + (z[0] * k).toFixed(1) + "px;height:" + (z[1] * k).toFixed(1) +
      "px;-webkit-mask-image:" + url + ";mask-image:" + url + '"></i>';
  }
  var sort = { order: "created", dir: "desc", show: { photo: true, video: true, note: true } };
  var filterActive = function () { return !(sort.show.photo && sort.show.video && sort.show.note); };
  function photoURL(f) { return ROOT + "assets/demo/photos/" + f + "-t.jpg"; }
  function sortedPhotos(pin) {
    if (!sort.show.photo) return [];
    var list = pin.p.slice().sort(function (a, b) { return a.d < b.d ? -1 : a.d > b.d ? 1 : a.n - b.n; });
    return sort.dir === "desc" ? list.reverse() : list;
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
    var pin = pinByTitle(selected);
    if (!pin) { panel.innerHTML = ""; return; }
    var photos = sortedPhotos(pin);
    var html = '<span class="grab" aria-hidden="true"></span><div class="ios-head">' +
      '<button type="button" class="glass round' + (filterActive() ? " on" : "") + '" data-menu="sort" aria-haspopup="menu" aria-label="' + esc(tr(T("Sort and Filter", "Ordina e filtra", "Sortieren und filtern", "Trier et filtrer", "Ordenar y filtrar"))) + '">' + sym("sort") + "</button>" +
      '<h3 class="ios-title">' + esc(pin.t) + ' <span class="chev">' + sym("chevron", 10) + "</span></h3>" +
      '<span class="glass capsule" aria-hidden="true">' + esc(tr(T("Select", "Seleziona", "Auswählen", "Sélectionner", "Seleccionar"))) + "</span></div>";
    if (photos.length) {
      html += '<div class="ios-grid">';
      photos.forEach(function (ph) {
        html += '<div class="shot" role="img" aria-label="' + esc(pin.t + " · " + tr(T("photo", "foto", "Foto", "photo", "foto")) + " " + ph.n) + '">' +
          '<img src="' + photoURL(ph.f) + '" alt="" decoding="async" width="300" height="300"></div>';
      });
      html += "</div>";
    } else {
      html += '<div class="ios-empty"><b>' + esc(tr(T("No Items", "Nessun elemento", "Keine Objekte", "Aucun élément", "No hay elementos"))) + "</b>" +
        esc(tr(T("The kind filter hides every item.", "Il filtro per tipo nasconde tutti gli elementi.",
          "Der Filter nach Art blendet alle Objekte aus.", "Le filtre par type masque tous les éléments.", "El filtro por tipo oculta todos los elementos."))) +
        '<button type="button" data-showall>' + esc(tr(T("Show All", "Mostra tutto", "Alle einblenden", "Tout afficher", "Mostrar todo"))) + "</button></div>";
    }
    html += '<button type="button" class="glass round plus" data-menu="add" aria-haspopup="menu" aria-label="' + esc(tr(T("Add", "Aggiungi", "Hinzufügen", "Ajouter", "Añadir"))) + '">' + sym("plus", 20) + "</button>";
    panel.innerHTML = html;
    panel.setAttribute("aria-label", tr(T("Pin", "Pin", "Pin", "Repère", "Pin")) + " " + pin.t);
    panel.querySelectorAll("[data-menu]").forEach(function (b) {
      b.addEventListener("click", function (e) { e.stopPropagation(); openMenu(b, b.dataset.menu); });
    });
    var all = panel.querySelector("[data-showall]");
    if (all) all.addEventListener("click", function () { sort.show = { photo: true, video: true, note: true }; renderPanel(); });
  }
  var loaded = {};
  function preload(pin) {
    if (!pin) return Promise.resolve();
    if (!loaded[pin.t]) {
      var shots = pin.p.map(function (ph) { var i = new Image(); i.src = photoURL(ph.f); return i; });
      loaded[pin.t] = { keep: shots, done: Promise.all(shots.map(function (i) {
        return i.decode ? i.decode().catch(function () {}) : null;
      })) };
    }
    return loaded[pin.t].done;
  }
  function preloadVisible() {
    var k = stage.clientWidth / DATA.plan.w, from = scroller.scrollLeft, to = from + scroller.clientWidth;
    DATA.pins.forEach(function (p) { if (p.x * k > from - 60 && p.x * k < to + 60) preload(p); });
  }
  if (scroller && stage && "IntersectionObserver" in window) {
    var settle = null;
    new IntersectionObserver(function (e, watch) {
      if (!e[0].isIntersecting) return;
      watch.disconnect();
      preloadVisible();
      for (var name in SYMBOLS) new Image().src = ROOT + "assets/demo/icons/" + name + ".webp";
      scroller.addEventListener("scroll", function () { clearTimeout(settle); settle = setTimeout(preloadVisible, 150); }, { passive: true });
    }, { rootMargin: "300px 0px" }).observe(scroller);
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
    selected = narrow.matches ? null : selected || "1_03";
    renderPlan(); renderPanel();
  };
  if (narrow.addEventListener) narrow.addEventListener("change", onWidth);
  function select(t, fromChip) {
    invite = null;
    document.documentElement.classList.add("tried");
    if (t !== selected) { selected = t; renderPlan(); renderPanel(); }
    if (fromChip) centerOn(pinByTitle(t), true);
    if (narrow.matches) {
      var open = function () { if (selected === t) openSheet(); };
      var late = setTimeout(open, 250);
      preload(pinByTitle(t)).then(function () { clearTimeout(late); open(); });
      return;
    }
    var g = stage.querySelector('.pin[data-t="' + t + '"]');
    if (g && document.activeElement && document.activeElement.closest && document.activeElement.closest(".pin")) g.focus();
  }
  var CALLS = [
    { ic: "scan", tool: "get_project_overview", label: T("Project read", "Progetto letto", "Projekt gelesen", "Projet lu", "Proyecto leído") },
    { ic: "pin", tool: "list_pins", label: T("24 pins", "24 pin", "24 Pins", "24 repères", "24 pines") },
    { ic: "photo", tool: "get_photos", label: T("104 photos", "104 foto", "104 Fotos", "104 photos", "104 fotos") }
  ];
  var PRINT = { ic: "doc", tool: "render_photo_report", label: T("PDF · 28 pages", "PDF · 28 pagine", "PDF · 28 Seiten", "PDF · 28 pages", "PDF · 28 páginas") };
  var INTRO = T("I went through 104 photos of the 23 rooms. Here is what needs doing:",
    "Ho guardato le 104 foto dei 23 locali. Ecco cosa c'è da fare:",
    "Ich habe mir die 104 Fotos der 23 Räume angesehen. Das ist zu tun:", "J’ai regardé les 104 photos des 23 pièces. Voici ce qu’il y a à faire\u00a0:", "He revisado las 104 fotos de las 23 estancias. Esto es lo que hay que hacer:");
  var WORKS = [
    { pins: ["1_02"], urgent: true,
      what: T("Exposed wiring in a wall box", "Fili scoperti in una scatola a muro",
        "Offen liegende Kabel in einer Wanddose", "Fils à nu dans un boîtier mural", "Cables al descubierto en una caja de la pared"),
      work: T("Make it safe first", "Da mettere in sicurezza subito",
        "Sofort absichern", "À sécuriser tout de suite", "Hay que asegurarla cuanto antes") },
    { pins: ["1_03"],
      what: T("Paint and plaster coming off, rubble on the floor", "Intonaco e pittura che si staccano, calcinacci a terra",
        "Farbe und Putz lösen sich, Schutt auf dem Boden", "Peinture et enduit qui se décollent, gravats au sol", "Pintura y enlucido que se desprenden, escombros en el suelo"),
      work: T("Strip, replaster, repaint", "Raschiare, rifare l'intonaco, tinteggiare",
        "Abkratzen, neu verputzen, neu streichen", "Gratter, refaire l’enduit, repeindre", "Raspar, rehacer el enlucido, pintar") },
    { pins: ["1_09"],
      what: T("A hole in the floor tiles", "Un buco nel pavimento",
        "Ein Loch im Fliesenboden", "Un trou dans le carrelage au sol", "Un agujero en las baldosas del suelo"),
      work: T("Repair the floor", "Ripristinare la pavimentazione", "Boden ausbessern", "Réparer le sol", "Reparar el suelo") },
    { pins: ["1_08", "1_17"],
      what: T("Paint flaking around the windows", "Pittura che si sfoglia intorno alle finestre",
        "Farbe blättert rund um die Fenster ab", "Peinture qui s’écaille autour des fenêtres", "Pintura que se descascara alrededor de las ventanas"),
      work: T("Strip and repaint", "Raschiare e tinteggiare",
        "Abkratzen und neu streichen", "Gratter et repeindre", "Raspar y pintar") },
    { pins: ["1_10", "1_15"], range: true,
      what: T("Bathrooms: old tiles, squat toilets, worn floors", "Bagni: piastrelle vecchie, turche, pavimenti consumati",
        "Bäder: alte Fliesen, Hocktoiletten, abgenutzte Böden", "Sanitaires\u00a0: vieux carrelage, toilettes à la turque, sols usés", "Baños: azulejos viejos, inodoros turcos, suelos desgastados"),
      work: T("Strip out and refit", "Demolire e rifare",
        "Herausreißen und erneuern", "Démolir et refaire", "Demoler y rehacer") },
    { pins: ["1_04", "1_07", "1_18", "1_23"], range: true,
      what: T("Walls mostly sound, old fluorescent lights", "Pareti per lo più sane, vecchie plafoniere al neon",
        "Wände größtenteils in Ordnung, alte Neonleuchten", "Murs sains pour la plupart, vieux néons au plafond", "Paredes en buen estado en general, fluorescentes viejos"),
      work: T("Repaint, new lighting", "Tinteggiare, nuova illuminazione",
        "Neu streichen, neue Beleuchtung", "Repeindre, nouvel éclairage", "Pintar, iluminación nueva") }
  ];
  var OUTRO = T("Here is the list of works, two photos per room, ready for your prices.",
    "Ecco l'elenco delle lavorazioni, con due foto per locale, pronto per i tuoi prezzi.",
    "Hier ist die Liste der Arbeiten, mit zwei Fotos pro Raum. Es fehlen nur noch deine Preise.", "Voici la liste des travaux, avec deux photos par pièce. Il ne manque que vos prix.", "Aquí tienes la lista de trabajos, con dos fotos por estancia. Solo faltan tus precios.");
  var PDF = {
    href: T("assets/report/list-of-works-first-floor.pdf", "assets/report/elenco-lavorazioni-primo-piano.pdf"),
    name: T("List of works - First floor.pdf", "Elenco lavorazioni - Primo piano.pdf"),
    cover: T("assets/report/page1-en.webp", "assets/report/page1-it.webp"),
    meta: T("PDF · 28 pages · 1.9 MB", "PDF · 28 pagine · 1,9 MB",
      "PDF · 28 Seiten · 1,9 MB", "PDF · 28 pages · 1,9\u00a0Mo", "PDF · 28 páginas · 1,9 MB")
  };
  var calls = document.getElementById("agent-calls");
  var out = document.getElementById("agent-a");
  var shown = 0;
  var STEPS = CALLS.length + 1 + WORKS.length + 2;
  function chip(c, done) {
    return '<li class="' + (done ? "done" : "") + '" title="' + c.tool + '"><i class="ic ic-' + c.ic + '"></i>' + esc(tr(c.label)) + "</li>";
  }
  function pinColor(t) { var p = pinByTitle(t); return COLORS[p && p.c] || COLORS.green; }
  function pinChip(t, label) {
    return '<button type="button" class="pinchip" data-pin="' + t + '" style="background:' + pinColor(t) + '">' + esc(label || t) + "</button>";
  }
  function workHTML(w) {
    var chips = "";
    if (w.range) for (var i = 0; i < w.pins.length; i += 2) chips += pinChip(w.pins[i], w.pins[i] + "–" + w.pins[i + 1].slice(2));
    else chips = w.pins.map(function (t) { return pinChip(t); }).join("");
    return '<div class="work' + (w.urgent ? " urgent" : "") + '"><div class="work-pins">' + chips + "</div>" +
      '<div><span class="work-what">' + esc(tr(w.what)) + '</span><span class="work-do">' + esc(tr(w.work)) + "</span></div></div>";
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
    select(b.dataset.pin, true);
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
      var waits = [480, 440, 620, 340, 180, 180, 180, 180, 180, 180, 360];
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
  var first = pinByTitle(selected);
  if (narrow.matches) selected = null;
  renderPlan(); renderPanel();
  if (scroller) requestAnimationFrame(function () { centerOn(first, false); });
})();
