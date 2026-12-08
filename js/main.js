/* Jesus Youth Campus Ministry Chhattisgarh — site behaviour.
   Content lives in the content/*.json files (edited from /admin);
   this file loads it, renders it and adds motion + sound. */
(function () {
  "use strict";
  var S = null;
  var root = document.documentElement;
  root.classList.add("js");
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var MON = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
  var DOW = ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];
  var AUDIO_SRC = "assets/audio/abhi-nahi-toh-kab.mp3";

  /* ---------- tiny helpers ---------- */
  function h(tag, a) {
    var e = document.createElement(tag); a = a || {};
    for (var k in a) {
      var v = a[k]; if (v == null || v === false) continue;
      if (k === "text") e.textContent = v;
      else if (k === "cls") e.className = v;
      else if (k === "style") e.setAttribute("style", v);
      else if (k.slice(0, 2) === "on") e.addEventListener(k.slice(2), v);
      else e.setAttribute(k, v === true ? "" : v);
    }
    for (var i = 2; i < arguments.length; i++) add(e, arguments[i]);
    return e;
  }
  function add(e, c) {
    if (c == null || c === false) return;
    if (Array.isArray(c)) { c.forEach(function (x) { add(e, x); }); return; }
    e.appendChild(typeof c === "string" ? document.createTextNode(c) : c);
  }
  function img(src, alt, cls) { return h("img", { src: src, alt: alt || "", cls: cls, loading: "lazy", decoding: "async" }); }
  function pad(n) { return String(n).padStart(2, "0"); }
  function todayIso() { var d = new Date(); return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); }
  function pd(s) { var p = String(s).split("-").map(Number); return new Date(p[0], p[1] - 1, p[2]); }
  function longDate(s) { var d = pd(s); return d.getDate() + " " + MON[d.getMonth()] + " " + d.getFullYear(); }
  function safeUrl(u) { u = String(u || "").trim(); return /^https:\/\//i.test(u) ? u : ""; }
  function initials(n) { return n ? n.split(/\s+/).filter(Boolean).map(function (w) { return w[0]; }).slice(0, 2).join("").toUpperCase() : "?"; }
  var ICON = {
    play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>',
    pause: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 5h4v14H6zm8 0h4v14h-4z"/></svg>',
    vol: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4zm12.5 3a4.5 4.5 0 0 0-2.5-4v8a4.5 4.5 0 0 0 2.5-4zM14 3.2v2.1a7 7 0 0 1 0 13.4v2.1a9 9 0 0 0 0-17.6z"/></svg>',
    mute: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4zm16.6 3 2.2-2.2-1.4-1.4-2.2 2.2-2.2-2.2-1.4 1.4 2.2 2.2-2.2 2.2 1.4 1.4 2.2-2.2 2.2 2.2 1.4-1.4z"/></svg>',
    off: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18.3 5.7 12 12l6.3 6.3-1.4 1.4L10.6 13.4 4.3 19.7l-1.4-1.4L9.2 12 2.9 5.7l1.4-1.4 6.3 6.3 6.3-6.3z"/></svg>'
  };
  function svgEl(markup) { var s = document.createElement("span"); s.innerHTML = markup; return s.firstChild; }

  /* ---------- people ---------- */
  function allCampusLeaders(c) { return c.members.filter(function (m) { return m.role; }); }
  function photoOf(m, cls) {
    return m.photo ? img(m.photo, m.name || "Team member (name to be added)", cls) :
      h("div", { cls: "placeholder-ph", "aria-label": "Photo to be added", text: initials(m.name) });
  }
  function personCard(m, c, leader) {
    var card = h("article", { cls: "card" + (leader ? " leader" : ""), "data-tilt": "" },
      h("div", { cls: "ph" }, photoOf(m)),
      h("div", null,
        m.name ? h("span", { cls: "nm", text: m.name }) : h("span", { cls: "nm todo", text: "Name to be added" }),
        m.role ? h("span", { cls: "rl", text: m.role }) : null));
    return card;
  }

  /* ---------- sections ---------- */
  function nav() {
    var links = [["#structure", "Structure"], ["#teams", "Teams"], ["#programmes", "Programmes"], ["#updates", "Updates"], ["#connect", "Connect"]];
    var navEl = h("header", { cls: "nav", id: "nav" },
      h("div", { cls: "wrap" },
        h("a", { cls: "brand", href: "#top", "aria-label": "Jesus Youth Campus Ministry Chhattisgarh, home" },
          img("assets/img/jy-logo-white.png", ""),
          h("span", null, h("b", { text: "JY Campus" }), h("small", { text: S.region }))),
        h("button", { cls: "burger", type: "button", "aria-label": "Open menu", "aria-expanded": "false", "aria-controls": "menu",
          onclick: function () { var o = navEl.classList.toggle("open"); this.setAttribute("aria-expanded", String(o)); this.setAttribute("aria-label", o ? "Close menu" : "Open menu"); } },
          h("span")),
        h("nav", { cls: "menu", id: "menu", "aria-label": "Main" },
          links.map(function (l) { return h("a", { href: l[0], text: l[1] }); }),
          h("a", { cls: "cta", href: "#programmes", text: "Join a programme" }))));
    navEl.addEventListener("click", function (e) { if (e.target.closest(".menu a")) { navEl.classList.remove("open"); navEl.querySelector(".burger").setAttribute("aria-expanded", "false"); } });
    return navEl;
  }

  function hero() {
    var R = S.regional.members;
    var words = ["in class", "in the hostel", "with your squad", "between exams", "at 2 AM", "right now"];
    var swap = h("span", { cls: "word-swap", "aria-live": "off" }, words.map(function (w, i) { return h("span", { cls: i === 0 ? "on" : null, text: w, "aria-hidden": i === 0 ? null : "true" }); }));
    var faces = R.slice(0, 8);
    var accents = S.campuses.map(function (c) { return c.accent; });
    return h("section", { cls: "hero", id: "top", "aria-labelledby": "hero-title" },
      h("div", { cls: "layer aurora", "data-depth": "0.25" }),
      h("div", { cls: "layer stars", "data-depth": "0.1", "data-mouse": "6" }),
      h("div", { cls: "layer light", "data-depth": "0.35", "data-mouse": "14", "aria-hidden": "true" },
        h("div", { cls: "halo" }), h("div", { cls: "beam-v" }), h("div", { cls: "beam-h" }), h("div", { cls: "core" })),
      h("div", { cls: "layer grain" }),
      h("div", { cls: "wrap hero-grid" },
        h("div", { cls: "intro" },
          h("span", { cls: "eyebrow", style: "--d:0" }, h("i"), S.name),
          h("div", { cls: "slogan-wrap", style: "--d:1" },
            img("assets/img/abhi-nahi-toh-kab-white.png", S.slogan), h("div", { cls: "shine", "aria-hidden": "true" })),
          h("span", { cls: "english", style: "--d:2", text: S.sloganEnglish }),
          h("h1", { id: "hero-title", style: "--d:3" }, "Find Jesus ", h("span", { cls: "grad", text: "on campus" }), h("br"), swap),
          h("p", { cls: "lead", style: "--d:4", text: "One regional team and five campus teams across Chhattisgarh, praying, worshipping and building friendships that last beyond college." }),
          h("div", { cls: "ctas", style: "--d:5" },
            h("a", { cls: "btn primary", href: "#structure" }, "Meet the teams", h("span", { cls: "arrow", text: "→" })),
            h("a", { cls: "btn", href: "#programmes", text: "Upcoming programmes" }))),
        h("div", { cls: "orbit", "data-mouse": "-10", "aria-hidden": "true" },
          h("div", { cls: "ring" }), h("div", { cls: "ring r2" }),
          h("div", { cls: "center" }, img("assets/img/jy-logo-white.png", "")),
          h("div", { cls: "spin" }, faces.map(function (m, i) {
            var a = (i / faces.length) * Math.PI * 2 - Math.PI / 2;
            return h("div", { cls: "face", style: "--x:" + Math.cos(a).toFixed(3) + ";--y:" + Math.sin(a).toFixed(3) + ";--c:" + accents[i % accents.length] }, img(m.photo, ""));
          })),
          h("div", { cls: "tagline" }, "Regional Campus Team", h("br"), S.regional.term))),
      h("a", { cls: "scroll-cue", href: "#structure", "aria-label": "Scroll to the team structure" }, h("i"), "scroll"));
  }

  function ticker() {
    var t1 = "PRAY ✦ WORSHIP ✦ FRIENDSHIP ✦ MISSION ✦ ABHI NAHI TOH KAB? ✦ ";
    var t2 = "AMBIKAPUR ✦ HOLY CROSS ✦ AIIMS RAIPUR ✦ RAIPUR – BHILAI ✦ BILASPUR ✦ ";
    function band(t, cls) { return h("div", { cls: "band " + cls }, h("div", { cls: "track" }, h("span", { text: t + t + t }), h("span", { text: t + t + t }))); }
    return h("div", { cls: "ticker", "aria-hidden": "true" }, band(t1, "b1"), band(t2, "b2"));
  }

  function structure() {
    var R = S.regional;
    var P = {"ambikapur":[83.2,23.12,"r",0,0],"holy-cross":[83.2,23.12,"l",-4,26],"bilaspur":[82.15,22.08,"r",0,0],"raipur-bhilai":[81.5,21.23,"l",-4,10],"aiims-raipur":[81.578,21.257,"r",14,-12]};
    function X(lo) { return (lo - 80.2) * 0.934 / 4 * 100; } function Y(la) { return (24.3 - la) / 6.6 * 100; }
    var svg = img("assets/img/chhattisgarh-map.svg", "Map silhouette of Chhattisgarh", "state-map");
    var pins = S.campuses.map(function (c) {
      var p = P[c.id] || [82, 21, "r", 0, 0];
      return h("button", { cls: "pin " + p[2], type: "button", "data-open": c.id, style: "left:" + X(p[0]).toFixed(2) + "%;top:" + Y(p[1]).toFixed(2) + "%;--c:" + c.accent + ";--ox:" + p[3] + "px;--oy:" + p[4] + "px", "aria-label": "Open " + c.name + " core team" },
        h("i"), h("span", { text: c.name }));
    });
    return h("section", { cls: "section", id: "structure", "aria-labelledby": "structure-title" },
      h("div", { cls: "ghost-word", "data-depth": "-0.08", "aria-hidden": "true", text: "ONE FAMILY" }),
      h("div", { cls: "wrap" },
        h("div", { cls: "sec-head", "data-reveal": "" },
          h("div", null, h("span", { cls: "kicker", text: "how we're organised" }),
            h("h2", { id: "structure-title", text: "One region. Five core teams." }),
            h("p", { cls: "sub", text: "The Regional Campus Team serves all of Chhattisgarh and walks alongside five Core Campus Teams. Tap a pin on the map to meet the team." }))),
        h("div", { cls: "geo" },
          h("div", { cls: "geo-left", "data-reveal": "" },
            h("button", { cls: "node-top", type: "button", "data-open": "regional", "aria-label": "Open " + R.title },
              h("div", { cls: "faces" }, R.members.slice(0, 4).map(function (m) { return img(m.photo, ""); })),
              h("div", null, h("span", { cls: "badge", text: "Regional · " + R.term }), h("b", { text: R.title }), h("small", { text: R.members.length + " members · serves all five campuses" }))),
            h("div", { cls: "map" }, svg, pins)),
          carlo())));
  }
  function carlo() {
    var stage = h("div", { cls: "carlo-art", role: "img",
      "aria-label": "Portrait of St. Carlo Acutis in a softly illuminated frame. Move your pointer nearby to create a gentle portrait-follow effect." },
      h("div", { cls: "carlo-art-glow", "aria-hidden": "true" }),
      h("div", { cls: "carlo-art-frame" },
        h("div", { cls: "carlo-art-topline" }, h("span", null, "✦"), h("span", null, "✦"), h("span", null, "✦")),
        h("div", { cls: "carlo-portrait-motion" },
          img("assets/img/st-carlo-acutis-realistic.webp", "St. Carlo Acutis", "carlo-model")),
        h("div", { cls: "carlo-art-caption" }, h("span", null, "ST. CARLO ACUTIS"), h("i", { "aria-hidden": "true" }, "✦"))),
      h("div", { cls: "carlo-art-orbit orbit-a", "aria-hidden": "true" }),
      h("div", { cls: "carlo-art-orbit orbit-b", "aria-hidden": "true" }),
      h("span", { cls: "carlo-art-spark spark-a", "aria-hidden": "true" }, "✦"),
      h("span", { cls: "carlo-art-spark spark-b", "aria-hidden": "true" }, "✧"),
      h("span", { cls: "carlo-follow-hint", "aria-hidden": "true", text: "MOVE YOUR POINTER" }));
    var portrait = stage.querySelector(".carlo-portrait-motion");
    if (!reduce && window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
      var bounds = null;
      stage.addEventListener("pointermove", function (e) {
        if (e.pointerType === "touch") return;
        bounds = bounds || stage.getBoundingClientRect();
        var x = (e.clientX - bounds.left) / bounds.width - .5;
        var y = (e.clientY - bounds.top) / bounds.height - .5;
        portrait.style.setProperty("--portrait-x", (x * 8).toFixed(2) + "px");
        portrait.style.setProperty("--portrait-y", (y * 5).toFixed(2) + "px");
        portrait.style.setProperty("--portrait-rotate", (x * 1.25).toFixed(2) + "deg");
        stage.classList.add("is-following");
      });
      stage.addEventListener("pointerleave", function () {
        bounds = null;
        portrait.style.setProperty("--portrait-x", "0px");
        portrait.style.setProperty("--portrait-y", "0px");
        portrait.style.setProperty("--portrait-rotate", "0deg");
        stage.classList.remove("is-following");
      });
    }
    return h("div", { cls: "carlo", "data-reveal": "" }, stage,
      h("div", { cls: "carlo-quote" },
        h("span", { cls: "carlo-quote-mark", "aria-hidden": "true" }, "“"),
        h("p", null, "Not I, but God."),
        h("small", null, "A life centred on the Eucharist.")),
      h("div", { cls: "carlo-tags" },
        h("span", null, "✦ Eucharist"),
        h("span", null, "⌘ Digital missionary"),
        h("span", null, "♡ Holiness in everyday life")));
  }

  var currentTeam = "regional";
  function teams() {
    var list = [{ id: "regional", name: "Regional", accent: "#ffd84d" }].concat(S.campuses);
    var tabs = h("div", { cls: "tabs", role: "tablist", "aria-label": "Choose a team" }, list.map(function (t) {
      return h("button", { cls: "tab", type: "button", role: "tab", id: "tab-" + t.id, "aria-controls": "team-panel", "aria-selected": t.id === currentTeam ? "true" : "false",
        tabindex: t.id === currentTeam ? "0" : "-1", style: "--c:" + t.accent, "data-team": t.id }, h("i"), t.name);
    }));
    tabs.addEventListener("click", function (e) { var b = e.target.closest(".tab"); if (b) selectTeam(b.dataset.team, true); });
    tabs.addEventListener("keydown", function (e) {
      if (["ArrowRight", "ArrowLeft", "Home", "End"].indexOf(e.key) < 0) return;
      e.preventDefault();
      var bs = [].slice.call(tabs.querySelectorAll(".tab")), i = bs.indexOf(document.activeElement);
      i = e.key === "Home" ? 0 : e.key === "End" ? bs.length - 1 : (i + (e.key === "ArrowRight" ? 1 : -1) + bs.length) % bs.length;
      bs[i].focus(); selectTeam(bs[i].dataset.team, false);
    });
    return h("section", { cls: "section", id: "teams", "aria-labelledby": "teams-title" },
      h("div", { cls: "wrap" },
        h("div", { cls: "sec-head", "data-reveal": "" },
          h("div", null, h("span", { cls: "kicker", text: "the faces behind it" }), h("h2", { id: "teams-title", text: "Meet the teams" }))),
        h("div", { "data-reveal": "" }, tabs),
        h("div", { id: "team-panel", role: "tabpanel", "data-reveal": "" })));
  }
  function renderPanel() {
    var panel = document.getElementById("team-panel"); if (!panel) return;
    var t, title, term, members;
    if (currentTeam === "regional") { t = { accent: "#ffd84d" }; title = S.regional.title; term = S.regional.term; members = S.regional.members; }
    else { t = S.campuses.filter(function (c) { return c.id === currentTeam; })[0]; title = t.name + " Core Campus Team"; term = t.term; members = t.members; }
    panel.setAttribute("aria-labelledby", "tab-" + currentTeam);
    var leaders = members.filter(function (m) { return m.role; }), rest = members.filter(function (m) { return !m.role; });
    var missing = members.filter(function (m) { return !m.name; }).length;
    var body = h("div", { cls: "panel", style: "--c:" + t.accent },
      h("div", { cls: "panel-head" },
        h("h3", { text: title }),
        h("div", { cls: "meta" },
          term ? h("span", { cls: "chip", text: term }) : h("span", { cls: "chip todo", text: "Term to be added" }),
          h("span", { cls: "chip", text: members.length + " members" }),
          missing ? h("span", { cls: "chip todo", text: missing + (missing > 1 ? " names" : " name") + " to be added" }) : null)),
      leaders.length ? h("div", { cls: "leaders" }, leaders.map(function (m) { return personCard(m, t, true); })) : null,
      h("div", { cls: "members" }, rest.map(function (m) { return personCard(m, t, false); })));
    panel.textContent = ""; panel.appendChild(body);
    var cards = panel.querySelectorAll(".card");
    cards.forEach(function (c, i) {
      if (reduce) return;
      c.animate([{ opacity: 0, transform: "translateY(18px) scale(.97)" }, { opacity: 1, transform: "none" }], { duration: 520, delay: i * 35, easing: "cubic-bezier(.2,.75,.2,1)", fill: "backwards" });
    });
    bindTilt(panel);
  }
  function selectTeam(id, focusTab) {
    currentTeam = id;
    document.querySelectorAll(".tab").forEach(function (b) {
      var on = b.dataset.team === id; b.setAttribute("aria-selected", on ? "true" : "false"); b.tabIndex = on ? 0 : -1;
      if (on && focusTab !== null) b.scrollIntoView({ block: "nearest", inline: "center", behavior: reduce ? "auto" : "smooth" });
    });
    renderPanel();
  }

  function tidyTitle(t) { return String(t || "").replace(/\s*\(\s*([^)]*?)\s*\)?\s*$/, " · $1").replace(/(module)\s*[-–]\s*(\d)/i, "$1 $2").replace(/\s{2,}/g, " ").trim(); }
  function descBlock(text) {
    var intro = [], pts = [];
    String(text || "").split(/\r?\n/).map(function (s) { return s.trim(); }).filter(Boolean).forEach(function (l) { var m = l.match(/^[-•*]\s+(.*)$/); if (m) pts.push(m[1]); else intro.push(l); });
    if (!pts.length) return null;
    return h("div", { cls: "desc rich" }, intro.length ? h("p", { cls: "lead", text: intro.join(" ") }) : null, h("ul", { cls: "pts" }, pts.map(function (x) { return h("li", { text: x }); })));
  }
  function progCard(p, past) {
    var rich = descBlock(p.description);
    var long = !rich && !!(p.description && p.description.length > 150);
    var d = pd(p.date), reg = safeUrl(p.registerUrl), t = todayIso();
    var open = !past && reg && (!p.registerBy || p.registerBy >= t);
    var camp = S.campuses.filter(function (c) { return c.id === p.campus; })[0];
    return h("article", { cls: "prog", "data-reveal": "", style: camp ? "--c:" + camp.accent : null },
      h("div", { cls: "top" },
        h("div", { cls: "cal", "aria-hidden": "true" }, h("div", { cls: "m", text: MON[d.getMonth()] }), h("div", { cls: "d", text: String(d.getDate()) }), h("div", { cls: "w", text: DOW[d.getDay()] })),
        h("div", { style: "min-width:0" }, h("h3", { text: tidyTitle(p.title) }),
          h("div", { cls: "info" },
            h("span", { text: longDate(p.date) + (p.endDate && p.endDate !== p.date ? " – " + longDate(p.endDate) : "") + (p.time ? " · " + p.time : "") }),
            p.venue ? h("span", { text: p.venue }) : null,
            camp ? h("span", { text: camp.name + " campus" }) : null))),
      rich || (p.description ? h("p", { cls: "desc" + (long ? " clamp" : ""), text: p.description }) : null),
      long ? h("button", { cls: "more", type: "button", "aria-expanded": "false", text: "Read more ↓", onclick: function (e) { var b = e.currentTarget, d = b.closest(".prog").querySelector(".desc"), c = d.classList.toggle("clamp"); b.textContent = c ? "Read more ↓" : "Show less ↑"; b.setAttribute("aria-expanded", String(!c)); } }) : null,
      past ? null : h("div", { cls: "foot" },
        open ? h("a", { cls: "btn primary small", href: reg, target: "_blank", rel: "noopener" }, "Register", h("span", { cls: "arrow", text: "→" })) :
          h("span", { cls: "chip todo", text: reg ? "Registration closed" : "Registration link to be added" }),
        open && p.registerBy ? h("span", { cls: "chip", text: "Register by " + longDate(p.registerBy) }) : null));
  }
  function programmes() {
    var t = todayIso(), P = S.programmes || [];
    var up = P.filter(function (p) { return (p.endDate || p.date) >= t; }).sort(function (a, b) { return a.date < b.date ? -1 : 1; });
    var past = P.filter(function (p) { return (p.endDate || p.date) < t; }).sort(function (a, b) { return a.date > b.date ? -1 : 1; });
    return h("section", { cls: "section", id: "programmes", "aria-labelledby": "prog-title" },
      h("div", { cls: "ghost-word", "data-depth": "-0.06", "aria-hidden": "true", text: "COME & SEE" }),
      h("div", { cls: "wrap" },
        h("div", { cls: "sec-head", "data-reveal": "" },
          h("div", null, h("span", { cls: "kicker", text: "don't miss it" }), h("h2", { id: "prog-title", text: "Upcoming programmes" }),
            h("p", { cls: "sub", text: "Retreats, campus meets and worship nights. Tap Register to sign up through the programme's form." }))),
        up.length ? h("div", { cls: "prog-grid" }, up.map(function (p) { return progCard(p, false); })) :
          h("div", { cls: "empty", "data-reveal": "" }, h("b", { text: "New programmes coming soon" }), "Dates and registration links will appear here as soon as they're announced."),
        past.length ? h("details", { cls: "past" }, h("summary", { text: "Past programmes (" + past.length + ")" }), h("div", { cls: "prog-grid" }, past.map(function (p) { return progCard(p, true); }))) : null));
  }

  function verse() {
    var pool = S.regional.members.concat.apply(S.regional.members, S.campuses.map(function (c) { return c.members; })).filter(function (m) { return m.photo; });
    var text = "“Let no man despise your youth; but be an example to those who believe, in word, in your way of life, in love, in spirit, in faith, and in purity.”";
    var KEY = /^(youth|example|love|spirit|faith|purity)\W*$/i;
    var words = text.split(" ").map(function (w, i) { return h("span", { cls: "w" + (KEY.test(w.replace(/[“”]/g, "")) ? " k" : ""), style: "--i:" + i, text: w + " " }); });
    var sparks = []; for (var s = 0; s < 18; s++) sparks.push(h("i", { style: "left:" + ((s * 37 + 7) % 100) + "%;--d:" + (6 + (s * 5) % 7) + "s;--dl:-" + ((s * 3) % 9) + "s;--sz:" + (3 + (s % 4)) + "px" }));
    var box = h("div", { cls: "verse", "data-reveal": "" },
      h("div", { cls: "mosaic", "data-depth": "0.12", "aria-hidden": "true" }, pool.slice(0, 48).map(function (m) { return img(m.photo, ""); })),
      h("div", { cls: "rays", "aria-hidden": "true" }), h("div", { cls: "aura", "aria-hidden": "true" }, h("b"), h("b"), h("b")),
      h("div", { cls: "sparks", "aria-hidden": "true" }, sparks),
      h("blockquote", null, words),
      h("cite", { text: "1 TIMOTHY 4:12 · WORLD ENGLISH BIBLE" }));
    box.classList.add("fx");
    if ("IntersectionObserver" in window && !reduce) new IntersectionObserver(function (en) { box.classList.toggle("on", en[0].intersectionRatio > 0.35); }, { threshold: [0, 0.35, 0.6] }).observe(box); else box.classList.add("on");
    var raf = 0, px = 0, py = 0; function lit(x, y) { px = x; py = y; if (raf) return; raf = requestAnimationFrame(function () { raf = 0; var r = box.getBoundingClientRect(); x = px; y = py; box.style.setProperty("--mx", ((x - r.left) / r.width * 100).toFixed(1) + "%"); box.style.setProperty("--my", ((y - r.top) / r.height * 100).toFixed(1) + "%"); }); }
    box.addEventListener("pointermove", function (e) { lit(e.clientX, e.clientY); }, { passive: true });
    box.addEventListener("touchmove", function (e) { var t = e.touches[0]; if (t) lit(t.clientX, t.clientY); }, { passive: true });
    return h("section", { cls: "section", "aria-label": "Scripture" }, h("div", { cls: "wrap" }, box));
  }

  function updates() {
    var U = (S.updates || []).slice().sort(function (a, b) { return a.date < b.date ? 1 : -1; });
    return h("section", { cls: "section", id: "updates", "aria-labelledby": "upd-title" },
      h("div", { cls: "wrap" },
        h("div", { cls: "sec-head", "data-reveal": "" },
          h("div", null, h("span", { cls: "kicker", text: "what's new" }), h("h2", { id: "upd-title", text: "Campus updates" }))),
        U.length ? h("div", { cls: "updates" }, U.map(function (u, i) {
          var body = String(u.body || "").trim();
          var legacyImage = /\.(?:png|jpe?g|webp|gif|avif)(?:[?#].*)?$/i.test(body);
          var poster = String(u.image || (legacyImage ? body : "")).trim();
          var caption = legacyImage && !u.image ? "" : body;
          var card = h("article", { cls: "upd" + (poster ? " has-poster" : ""), "data-reveal": "", style: "--i:" + i },
            poster ? h("div", { cls: "upd-media" }, img(poster, u.title || "Campus update poster", "upd-poster")) : null,
            h("div", { cls: "upd-copy" }, h("time", { datetime: u.date, text: longDate(u.date) }), h("h3", { text: u.title }), caption ? h("p", { text: caption }) : null));
          return card;
        })) : h("div", { cls: "empty", "data-reveal": "" }, h("b", { text: "No updates yet" }), "News from all five campuses will be posted here.")));
  }

  function connect() {
    var C = S.contact || {};
    var official = (S.links || []).filter(function (l) { return /jesusyouth\.org/i.test(l.url || ""); })[0];
    var officialUrl = safeUrl(official && official.url) || "https://jesusyouth.org";
    var teamUrl = safeUrl(C.instagram) || (C.email ? "mailto:" + C.email : (C.phone ? "tel:" + String(C.phone).replace(/[^+0-9]/g, "") : ""));
    var icons = {
      instagram: '<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1"/>',
      email: '<rect x="2.5" y="4.5" width="19" height="15" rx="2"/><path d="m3 6 9 7 9-7"/>',
      whatsapp: '<path d="M20 11.5a8 8 0 0 1-11.8 7L4 20l1.5-4.1A8 8 0 1 1 20 11.5Z"/><path d="M9 8.5c.5 2.5 2 4 4.5 5"/>',
      youtube: '<path d="M22 12s0-3.5-.9-4.5S17.5 6.5 12 6.5 2.8 6.5 1.9 7.5 1 12 1 12s0 3.5.9 4.5 4.6 1 10.1 1 8.2-1 9.1-1 .9-4.5.9-4.5Z"/><path d="m10 9 5 3-5 3z"/>',
      phone: '<path d="M7 3H4a1 1 0 0 0-1 1c0 9.4 7.6 17 17 17a1 1 0 0 0 1-1v-3l-5-2-2 2a14 14 0 0 1-6-6l2-2-2-5z"/>'
    };
    function icon(kind) {
      return svgEl('<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">' + icons[kind] + '</svg>');
    }
    var socials = [
      { key: "instagram", value: C.instagram, label: "Instagram", kind: "instagram" },
      { key: "email", value: C.email, label: "Email", kind: "mail" },
      { key: "whatsapp", value: C.whatsapp, label: "WhatsApp", kind: "whatsapp" },
      { key: "youtube", value: C.youtube, label: "YouTube", kind: "youtube" }
    ].filter(function (m) { return !!m.value; });
    return h("section", { cls: "section contact-hub", id: "connect", "aria-labelledby": "con-title" },
      h("div", { cls: "wrap" },
        h("div", { cls: "sec-head contact-hub-head", "data-reveal": "" },
          h("div", null,
            h("span", { cls: "kicker", text: "your next chapter starts here" }),
            h("h2", { id: "con-title", text: "Take the next step." }),
            h("p", { cls: "sub", text: "Find the wider Jesus Youth family or reach the Chhattisgarh Regional Campus Team. We'd love to hear from you." }))),
        h("div", { cls: "contact-destinations", "data-reveal": "" },
          h("a", { cls: "contact-destination", href: officialUrl, target: "_blank", rel: "noopener noreferrer", "aria-label": "Visit official JY Website (opens in a new tab)" },
            h("span", { cls: "destination-icon", "aria-hidden": "true" }, img("assets/img/jy-logo-white.png", "", "destination-logo")),
            h("span", { cls: "destination-copy" }, h("small", null, "THE WIDER MOVEMENT"), h("strong", null, "Visit official JY Website")),
            h("span", { cls: "destination-arrow", "aria-hidden": "true" }, "↗")),
          h(teamUrl ? "a" : "div", { cls: "contact-destination team-destination", href: teamUrl || null, target: /^https:\/\//i.test(teamUrl) ? "_blank" : null, rel: teamUrl && /^https:\/\//i.test(teamUrl) ? "noopener noreferrer" : null, "aria-label": teamUrl ? "Contact regional team" : "Regional team contact details coming soon" },
            h("span", { cls: "destination-icon", "aria-hidden": "true" }, icon(C.instagram ? "instagram" : (C.email ? "email" : (C.whatsapp ? "whatsapp" : "phone")))),
            h("span", { cls: "destination-copy" }, h("small", null, "CHHATTISGARH CAMPUS MINISTRY"), h("strong", null, "Contact regional team"), h("span", { cls: "destination-note", text: teamUrl ? (C.instagram ? "Send us a message on Instagram" : (C.email || "Get in touch with the team")) : "Contact details will be added soon" })),
            h("span", { cls: "destination-arrow", "aria-hidden": "true" }, teamUrl ? "↗" : "✦"))),
        socials.length ? h("div", { cls: "contact-social-row", "data-reveal": "" },
          h("span", { cls: "contact-social-label", text: "STAY IN THE LOOP" }),
          h("div", { cls: "contact-social-icons" }, socials.map(function (m) {
            var url = m.key === "email" ? "mailto:" + m.value : m.key === "whatsapp" && /^\+?[0-9 ()-]+$/.test(m.value) ? "https://wa.me/" + String(m.value).replace(/[^0-9]/g, "") : safeUrl(m.value);
            if (!url) return null;
            return h("a", { cls: "contact-social-icon " + m.kind, href: url, target: /^https:\/\//i.test(url) ? "_blank" : null, rel: /^https:\/\//i.test(url) ? "noopener noreferrer" : null, "aria-label": m.label }, icon(m.key));
          }))) : null));
  }

  var lastBtn = null;
  function openTeam(id) {
    var reg = id === "regional", c = reg ? { name: S.regional.title, term: S.regional.term, accent: "#ffd84d", members: S.regional.members, tag: "Chhattisgarh" } : S.campuses.filter(function (x) { return x.id === id; })[0];
    if (!c) return; closeTeam(); lastBtn = document.activeElement;
    var title = reg ? c.name : c.name + " Core Campus Team", tag = reg ? c.tag : (c.place && c.place !== c.name ? c.place : "");
    var leaders = c.members.filter(function (m) { return m.role; }), rest = c.members.filter(function (m) { return !m.role; });
    var m = h("div", { cls: "modal", id: "tm", role: "dialog", "aria-modal": "true", "aria-labelledby": "tm-t", style: "--c:" + c.accent },
      h("div", { cls: "mback", onclick: closeTeam }),
      h("div", { cls: "mcard" },
        h("div", { cls: "mhead" },
          h("button", { cls: "mx", type: "button", "aria-label": "Close", text: "✕", onclick: closeTeam }),
          tag ? h("span", { cls: "mk", text: tag }) : null, h("h3", { id: "tm-t", text: title }),
          h("div", { cls: "meta" }, h("span", { cls: "chip", text: c.term }), h("span", { cls: "chip", text: c.members.length + " members" }))),
        h("div", { cls: "mbody" },
          leaders.length ? h("div", { cls: "leaders" }, leaders.map(function (p) { return personCard(p, c, true); })) : null,
          h("div", { cls: "members" }, rest.map(function (p) { return personCard(p, c, false); }))),
        h("div", { cls: "mfoot" },
          h("button", { cls: "mg", type: "button", "data-goto": id, text: "View in Teams ↓" }),
          h("button", { cls: "md", type: "button", text: "Done", onclick: closeTeam }))));
    document.body.appendChild(m); bindTilt(m); m.querySelector(".md").focus();
  }
  function closeTeam() { var m = document.getElementById("tm"); if (m) { m.remove(); if (lastBtn) lastBtn.focus(); } }
  addEventListener("keydown", function (e) { if (e.key === "Escape") closeTeam(); });
  function footer() {
    return h("footer", null,
      h("div", { cls: "big", "aria-hidden": "true", text: "ABHI NAHI TOH KAB?" }),
      h("div", { cls: "wrap" },
        h("div", { cls: "left" }, img("assets/img/jy-logo-white.png", "Jesus Youth logo"),
          h("p", null, S.name, h("br"), S.region + " · Regional Campus Team " + S.regional.term)),
        img("assets/img/abhi-nahi-toh-kab-white.png", S.slogan, "sl")));
  }

  /* ---------- audio ---------- */
  var audio = null, actx = null, sfxOn = false;
  function click() {
    if (!sfxOn) return;
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      var o = actx.createOscillator(), g = actx.createGain(), t = actx.currentTime;
      o.type = "triangle"; o.frequency.setValueAtTime(880, t); o.frequency.exponentialRampToValueAtTime(420, t + 0.07);
      var vol = audio ? (audio.muted ? 0 : audio.volume) : 0.6;
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.06 * vol + 0.0001, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.09);
      o.connect(g).connect(actx.destination); o.start(t); o.stop(t + 0.1);
    } catch (e) {}
  }
  function dock() {
    var playBtn = h("button", { cls: "play", type: "button", "aria-label": "Play the anthem “Abhi Nahi Toh Kab”" });
    var label = h("span", { cls: "label", text: "Play anthem" });
    var eq = h("span", { cls: "eq", "aria-hidden": "true" }, h("i"), h("i"), h("i"));
    var muteBtn = h("button", { type: "button", "aria-label": "Mute", "aria-pressed": "false" });
    var vol = h("input", { type: "range", min: "0", max: "1", step: "0.05", value: "0.6", "aria-label": "Volume" });
    var offBtn = h("button", { type: "button", "aria-label": "Turn sound off" });
    playBtn.appendChild(svgEl(ICON.play)); muteBtn.appendChild(svgEl(ICON.vol)); offBtn.appendChild(svgEl(ICON.off));
    var el = h("div", { cls: "dock", role: "region", "aria-label": "Music player", "data-state": "off" },
      playBtn, eq, label, h("div", { cls: "extra" }, muteBtn, vol, offBtn));
    try { var sv = parseFloat(localStorage.getItem("jy-vol")); if (sv >= 0 && sv <= 1) vol.value = String(sv); } catch (e) {}
    function ensure() {
      if (audio) return audio;
      audio = new Audio(new URL(AUDIO_SRC, document.baseURI).href);
      audio.loop = true; audio.preload = "metadata"; audio.volume = parseFloat(vol.value);
      audio.setAttribute("playsinline", "");
      audio.addEventListener("play", sync); audio.addEventListener("pause", sync);
      audio.addEventListener("error", function () { label.textContent = "Audio unavailable"; el.dataset.state = "off"; });
      return audio;
    }
    function sync() {
      var playing = audio && !audio.paused;
      el.dataset.state = playing ? "playing" : (audio ? "paused" : "off");
      playBtn.replaceChildren(svgEl(playing ? ICON.pause : ICON.play));
      playBtn.setAttribute("aria-label", playing ? "Pause music" : "Play the anthem “Abhi Nahi Toh Kab”");
      label.textContent = playing ? "Abhi Nahi Toh Kab" : (audio ? "Paused" : "Play anthem");
    }
    playBtn.addEventListener("click", function () {
      var a = ensure(); sfxOn = true;
      if (a.paused) {
        label.textContent = "Loading anthem…";
        var p = a.play();
        if (p && p.then) p.then(sync).catch(function () {
          label.textContent = "Tap to retry";
          el.dataset.state = "paused";
        });
      } else a.pause();
    });
    muteBtn.addEventListener("click", function () {
      if (!audio) return; audio.muted = !audio.muted;
      muteBtn.replaceChildren(svgEl(audio.muted ? ICON.mute : ICON.vol));
      muteBtn.setAttribute("aria-pressed", String(audio.muted)); muteBtn.setAttribute("aria-label", audio.muted ? "Unmute" : "Mute");
    });
    vol.addEventListener("input", function () {
      var v = parseFloat(vol.value); if (audio) { audio.volume = v; if (v > 0 && audio.muted) muteBtn.click(); }
      try { localStorage.setItem("jy-vol", String(v)); } catch (e) {}
    });
    offBtn.addEventListener("click", function () {
      if (audio) { audio.pause(); audio.currentTime = 0; audio.removeAttribute("src"); audio.load(); }
      audio = null; sfxOn = false; sync(); playBtn.focus();
    });
    window.__jyMusic = function () {
      var a = ensure(); label.textContent = "Loading anthem…";
      var p = a.play(); if (p && p.then) p.then(sync).catch(function () { sync(); }); else sync();
    };
    if (window.__jyWant) window.__jyMusic();
    return el;
  }

  /* ---------- motion ---------- */
  function bindReveal() {
    var els = document.querySelectorAll("[data-reveal]");
    if (reduce || !("IntersectionObserver" in window)) { els.forEach(function (e) { e.classList.add("shown"); }); return; }
    var vh = window.innerHeight;
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("shown"); io.unobserve(en.target); } });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    els.forEach(function (e) { if (e.getBoundingClientRect().top < vh) e.classList.add("shown"); else io.observe(e); });
  }
  function bindTilt(scope) {
    // Deliberately keep cards static: avoids continuous pointer work and motion jitter.
    return;
  }
  function bindScroll() {
    var navEl = document.getElementById("nav"), bar = document.querySelector(".progress");
    var secs = ["structure", "teams", "programmes", "updates", "connect"].map(function (id) { return document.getElementById(id); }).filter(Boolean);
    var links = document.querySelectorAll(".menu a:not(.cta)"), queued = false;
    function frame() {
      queued = false;
      var y = window.scrollY, vh = window.innerHeight, H = document.documentElement.scrollHeight - vh;
      navEl.classList.toggle("solid", y > 20);
      if (bar) bar.style.transform = "scaleX(" + (H > 0 ? y / H : 0).toFixed(4) + ")";
      var current = null;
      secs.forEach(function (section) { if (section.getBoundingClientRect().top < vh * 0.4) current = section.id; });
      links.forEach(function (link) { link.classList.toggle("active", link.getAttribute("href") === "#" + current); });
    }
    function requestFrame() { if (!queued) { queued = true; requestAnimationFrame(frame); } }
    window.addEventListener("scroll", requestFrame, { passive: true });
    window.addEventListener("resize", requestFrame, { passive: true });
    frame();
  }
  function pauseOffscreen() {
    if (!("IntersectionObserver" in window)) return;
    var io = new IntersectionObserver(function (en) { en.forEach(function (e) { e.target.classList.toggle("off", !e.isIntersecting); }); }, { rootMargin: "120px 0px" });
    [].forEach.call(document.querySelectorAll("main > section, main > .ticker"), function (s) { io.observe(s); });
  }
  function fx() {
    // Restore the original lightweight scroll and IntersectionObserver effects:
    // Chhattisgarh map wipe, staggered campus pins, and section/card reveals.
    if (reduce) return;
    var cross = h("div", { cls: "xprog", "aria-hidden": "true" }); document.body.appendChild(cross);
    var hero = document.querySelector(".hero"), verseEl = document.querySelector(".verse"), tick = false;
    function frame() {
      tick = false; var y = window.scrollY, vh = window.innerHeight, H = document.documentElement.scrollHeight - vh;
      cross.style.setProperty("--sp", (H > 0 ? Math.min(1, y / H) : 0).toFixed(3)); cross.classList.toggle("full", y >= H - 4);
      if (hero && y < vh * 1.4) hero.style.setProperty("--hp", Math.min(1, y / (hero.offsetHeight * 0.9)).toFixed(3));
      if (verseEl) { var r = verseEl.getBoundingClientRect(); if (r.bottom > -200 && r.top < vh + 200) verseEl.style.setProperty("--vp", Math.max(0, 1 - Math.abs((r.top + r.height / 2 - vh / 2) / (vh / 2 + r.height / 2))).toFixed(3)); }
    }
    window.addEventListener("scroll", function () { if (!tick) { tick = true; requestAnimationFrame(frame); } }, { passive: true }); frame();
    if (!("IntersectionObserver" in window)) return;
    var go = new IntersectionObserver(function (en) { en.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("go"); go.unobserve(e.target); } }); }, { threshold: 0.3 });
    var map = document.querySelector("#structure .map");
    if (map) { map.classList.add("fxm"); [].forEach.call(map.querySelectorAll(".pin"), function (p, i) { p.style.setProperty("--n", i); }); go.observe(map); }
    var cs = document.querySelector("#structure .carlo, #structure [class*=carlo]"); if (cs) { cs.classList.add("fxc"); go.observe(cs); }
    var pio = new IntersectionObserver(function (en) { var k = 0; en.forEach(function (e) { if (e.isIntersecting) { e.target.style.setProperty("--k", k++); e.target.classList.add("in"); pio.unobserve(e.target); } }); }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
    function scan() {
      [["#teams .card", "zoom"], ["#programmes .prog", "zoomx"], ["#updates .updates > *", "up"]].forEach(function (g) {
        [].forEach.call(document.querySelectorAll(g[0]), function (el, i) {
          if (el.dataset.pop) return; el.dataset.pop = g[1] === "slide" ? (i % 2 ? "r" : "l") : g[1]; el.classList.add("pop"); pio.observe(el);
        });
      });
    }
    scan();
    var pg = document.getElementById("programmes"), pr = 0, pe = null;
    if (pg && window.matchMedia("(pointer:fine)").matches) pg.addEventListener("pointermove", function (e) { pe = e; if (pr) return; pr = requestAnimationFrame(function () { pr = 0; var c = pe.target.closest && pe.target.closest(".prog"); if (!c) return; var r = c.getBoundingClientRect(); c.style.setProperty("--px", (pe.clientX - r.left) + "px"); c.style.setProperty("--py", (pe.clientY - r.top) + "px"); }); }, { passive: true });
    var tm = document.getElementById("teams"); if (tm) tm.addEventListener("click", function () { setTimeout(scan, 60); });
  }
  function bindCursor() {
    if (reduce || !window.matchMedia("(pointer:fine)").matches) return;
    var glow = document.querySelector(".cursor-glow"), dot = document.querySelector(".cursor-dot"); if (!glow || !dot) return;
    var x = 0, y = 0, t = null, tick = false;
    window.addEventListener("pointermove", function (e) {
      document.body.classList.add("has-cursor"); x = e.clientX; y = e.clientY; t = e.target;
      if (tick) return; tick = true;
      requestAnimationFrame(function () { tick = false; var tr = "translate3d(" + x + "px," + y + "px,0)"; glow.style.transform = tr; dot.style.transform = tr; dot.classList.toggle("big", !!(t && t.closest && t.closest("a,button,input,[data-tilt],.prog,.card"))); });
    }, { passive: true });
    document.documentElement.addEventListener("pointerleave", function () { document.body.classList.remove("has-cursor"); });
  }
  function bindWords() {
    var box = document.querySelector(".word-swap"); if (!box || reduce) return;
    var spans = box.querySelectorAll("span"), i = 0;
    setInterval(function () {
      var cur = spans[i]; i = (i + 1) % spans.length; var nxt = spans[i];
      cur.classList.remove("on"); cur.classList.add("out"); cur.setAttribute("aria-hidden", "true");
      nxt.classList.remove("out"); nxt.classList.add("on"); nxt.removeAttribute("aria-hidden");
      setTimeout(function () { cur.classList.remove("out"); }, 650);
    }, 2300);
  }

  /* ---------- boot ---------- */
  function boot() {
    var app = document.getElementById("app");
    app.appendChild(h("a", { cls: "skip", href: "#main", text: "Skip to content" }));
    app.appendChild(h("div", { cls: "progress", "aria-hidden": "true" }));
    app.appendChild(h("div", { cls: "cursor-glow", "aria-hidden": "true" }));
    app.appendChild(h("div", { cls: "cursor-dot", "aria-hidden": "true" }));
    app.appendChild(nav());
    app.appendChild(h("main", { id: "main" }, hero(), ticker(), structure(), teams(), programmes(), verse(), updates(), connect()));
    app.appendChild(footer());
    app.appendChild(dock());
    renderPanel();

    document.addEventListener("click", function (e) {
      var op = e.target.closest("[data-open]"); if (op) openTeam(op.dataset.open);
      var go = e.target.closest("[data-goto]"); if (go) closeTeam();
      if (go) { selectTeam(go.dataset.goto, null); document.getElementById("teams").scrollIntoView({ behavior: reduce ? "auto" : "smooth" }); }
      if (e.target.closest("a,button") && !e.target.closest(".dock .play")) click();
    });
    bindReveal(); bindTilt(document); bindScroll(); bindCursor(); pauseOffscreen(); fx(); bindWords();
  }
  function getJSON(u) { return fetch(u, { cache: "no-cache" }).then(function (r) { if (!r.ok) throw new Error(u + " " + r.status); return r.json(); }); }
  Promise.all(["site", "teams", "programmes", "updates", "links"].map(function (n) { return getJSON("content/" + n + ".json"); })).then(function (d) {
    S = Object.assign.apply(null, [{}].concat(d));
    S.programmes = S.programmes || []; S.updates = S.updates || []; S.links = S.links || []; S.contact = S.contact || {};
    S.campuses.forEach(function (c) { c.members = c.members || []; });
    boot();
  }).catch(function (e) {
    var app = document.getElementById("app");
    app.textContent = "";
    app.appendChild(h("p", { style: "padding:40px 20px;max-width:560px;margin:0 auto;color:#f5f4ff", text: "The site content couldn't load. If you opened index.html by double-clicking, run a local server instead (see README). Details: " + e.message }));
  });
})();
