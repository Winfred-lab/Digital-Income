/* The Viral Claude System landing page. Plain JS, no dependencies. */
(function () {
  "use strict";
  var C = window.CONFIG || {};
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var sleep = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };

  /* ---------- Meta Pixel (only if an ID is set) ---------- */
  if (C.PIXEL_ID) {
    !function (f, b, e, v, n, t, s) {
      if (f.fbq) return; n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); };
      if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = "2.0"; n.queue = [];
      t = b.createElement(e); t.async = !0; t.src = v; s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s);
    }(window, document, "script", "https://connect.facebook.net/en_US/fbevents.js");
    fbq("init", C.PIXEL_ID);
    fbq("track", "PageView");
  }
  function track(kind, name, data) { try { if (window.fbq) fbq(kind, name, data || {}); } catch (e) {} }

  /* ---------- price + CTA wiring ---------- */
  $$(".js-price").forEach(function (el) { el.textContent = C.PRICE || ""; if (!C.PRICE) el.style.display = "none"; });
  $$(".js-price-big").forEach(function (el) { el.textContent = C.PRICE || ""; });

  /* shrink the big price until it fits inside its box (any currency or length) */
  function fitPrice() {
    $$(".price b").forEach(function (b) {
      b.style.fontSize = "";
      var box = b.parentNode, fs = parseFloat(getComputedStyle(b).fontSize);
      while (b.scrollWidth > box.clientWidth - 8 && fs > 22) { fs -= 2; b.style.fontSize = fs + "px"; }
    });
  }
  fitPrice();
  window.addEventListener("resize", fitPrice);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitPrice);
  var url = C.AFFILIATE_URL || "#";
  $$(".js-cta").forEach(function (a) {
    a.setAttribute("href", url);
    a.addEventListener("click", function (e) {
      if (!window.fbq) return;
      e.preventDefault();
      track("trackCustom", "CheckoutClick", { placement: a.getAttribute("data-where") });
      setTimeout(function () { window.location.href = url; }, 250);
    });
  });

  /* ---------- WhatsApp button ---------- */
  var wa = $("#waBtn");
  if (wa && C.WHATSAPP) {
    wa.href = "https://wa.me/" + C.WHATSAPP + "?text=" + encodeURIComponent("Hi, I have a question about the Viral Claude System.");
    wa.hidden = false;
    wa.addEventListener("click", function () { track("track", "Contact"); });
  }

  /* ---------- proof section toggle ---------- */
  var proof = $("#proof");
  if (proof && C.SHOW_PROOF) {
    proof.hidden = false;
  }

  /* ---------- nav shadow + sticky bar ---------- */
  var nav = $("#nav"), sticky = $("#sticky"), hero = $(".hero"), offer = $("#offer");
  function onScroll() {
    var y = window.scrollY;
    if (nav) nav.classList.toggle("stuck", y > 20);
    var pastHero = hero && y > hero.offsetHeight * 0.7;
    var atOffer = offer && offer.getBoundingClientRect().top < window.innerHeight && offer.getBoundingClientRect().bottom > 0;
    sticky.classList.toggle("show", !!pastHero && !atOffer);
    updateRail();
  }

  /* ---------- reveal on scroll (with stagger inside grids) ---------- */
  var revealEls = $$(".reveal");
  $$(".cards, .stats, .clips, .faq, .need-list, .gallery").forEach(function (g) {
    $$(".reveal", g).forEach(function (el, i) { el.style.setProperty("--d", (i * 0.07) + "s"); });
  });
  if ("IntersectionObserver" in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); if (en.target.classList.contains("stat")) countUp($(".count", en.target)); }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add("in"); });
    $$(".count").forEach(countUp);
  }

  /* ---------- count-up numbers ---------- */
  function countUp(el) {
    if (!el || el.dataset.done) return; el.dataset.done = "1";
    var to = parseFloat(el.dataset.to), dec = parseInt(el.dataset.dec || "0", 10);
    var pre = el.dataset.prefix || "", suf = el.dataset.suffix || "";
    if (reduce) { el.textContent = pre + to.toFixed(dec) + suf; return; }
    var t0 = performance.now(), dur = 1600;
    (function frame(t) {
      var p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - p, 3);
      el.textContent = pre + (to * e).toFixed(dec) + suf;
      if (p < 1) requestAnimationFrame(frame);
    })(t0);
  }

  /* ---------- rotating word in hero ---------- */
  var words = ["story", "dialogue", "character prompts", "shot-by-shot video prompts"];
  var rot = $("#rotWord"), wi = 0;
  if (rot && !reduce) {
    setInterval(function () {
      rot.classList.add("out");
      setTimeout(function () { wi = (wi + 1) % words.length; rot.textContent = words[wi]; rot.classList.remove("out"); }, 320);
    }, 2400);
  }

  /* ---------- hero demo: idea -> score -> line -> character -> shot ---------- */
  var ideas = [
    { idea: "On her wedding morning, a bride finds a second ring box in her fiancé's jacket.",
      scores: [["Hook", 5], ["Tension", 5], ["Series potential", 4]],
      line: "\u201CWhose ring is this\u2026 and why does it fit me?\u201D",
      char: "Zainab, 27. Ivory gown, soft curls, gold hoops, steady voice. Same face and outfit in every shot.",
      shot: "SHOT 1 \u00B7 0\u20133s \u00B7 close-up, slow push-in \u00B7 warm window light \u00B7 muffled wedding music." },
    { idea: "A nurse discovers the patient in room 4 is her father's secret second son.",
      scores: [["Hook", 5], ["Tension", 4], ["Series potential", 5]],
      line: "\u201CNobody told me I had a brother\u2026 until now.\u201D",
      char: "Nurse Ifeoma, 29. Navy scrubs, braided bun, tired eyes. Location: hospital ward, cold light.",
      shot: "SHOT 1 \u00B7 0\u20133s \u00B7 handheld close-up \u00B7 beeping monitor \u00B7 one sharp breath." },
    { idea: "The new intern is the CEO's daughter, and only the receptionist knows.",
      scores: [["Hook", 4], ["Tension", 4], ["Series potential", 5]],
      line: "\u201CPlease don't tell him who I am.\u201D",
      char: "Ada, 24. Plain blazer, glasses, notebook in hand. Location: glass-walled office, city skyline.",
      shot: "SHOT 1 \u00B7 0\u20133s \u00B7 over-the-shoulder \u00B7 soft daylight \u00B7 low whispered dialogue." }
  ];
  var chat = $("#chat"), demoRun = 0;

  function addMsg(cls, html) {
    var d = document.createElement("div"); d.className = "msg " + cls; d.innerHTML = html;
    chat.appendChild(d); chat.scrollTop = chat.scrollHeight; return d;
  }
  async function typeInto(el, text, speed) {
    el.classList.add("typing-caret");
    for (var i = 1; i <= text.length; i++) { el.textContent = text.slice(0, i); chat.scrollTop = chat.scrollHeight; await sleep(speed); }
    el.classList.remove("typing-caret");
  }
  function escapeHtml(s) { return s.replace(/[&<>]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]; }); }

  async function playDemo(item, run) {
    chat.innerHTML = "";
    var u = addMsg("user", "<span></span>");
    await typeInto(u.firstChild, item.idea, reduce ? 0 : 22); if (run !== demoRun) return;
    await sleep(500);
    var barsHtml = item.scores.map(function (s) {
      return '<div class="bar-row"><span>' + s[0] + '</span><span class="bar-track"><span class="bar-fill" data-w="' + (s[1] * 20) + '"></span></span><b>' + s[1] + '/5</b></div>';
    }).join("");
    var m1 = addMsg("sys", '<span class="lab">Idea score</span><div class="bars">' + barsHtml + "</div>");
    await sleep(80);
    $$(".bar-fill", m1).forEach(function (b) { b.style.width = b.dataset.w + "%"; });
    await sleep(1300); if (run !== demoRun) return;
    addMsg("sys", '<span class="lab">Opening line \u00B7 0:00</span><p>' + escapeHtml(item.line) + "</p>");
    await sleep(1300); if (run !== demoRun) return;
    addMsg("sys", '<span class="lab">Character sheet</span><p class="mono">' + escapeHtml(item.char) + "</p>");
    await sleep(1300); if (run !== demoRun) return;
    addMsg("sys", '<span class="lab">Video prompt</span><p class="mono">' + escapeHtml(item.shot) + "</p>");
    await sleep(4200);
  }
  if (chat) {
    if (reduce) {
      playDemo(ideas[0], 0);
    } else {
      (async function loop() {
        var i = 0;
        while (true) { var run = ++demoRun; await playDemo(ideas[i % ideas.length], run); i++; }
      })();
    }
  }

  /* ---------- pipeline progress rail ---------- */
  var pipe = $("#pipeline"), fill = $("#railFill"), steps = $$(".step");
  function updateRail() {
    if (!pipe || !fill) return;
    var r = pipe.getBoundingClientRect(), vh = window.innerHeight;
    var p = Math.max(0, Math.min(1, (vh * 0.6 - r.top) / r.height));
    fill.style.height = (p * 100) + "%";
    steps.forEach(function (s) {
      var sr = s.getBoundingClientRect();
      s.classList.toggle("active", sr.top < vh * 0.6);
    });
  }

  /* ---------- sample videos: play when visible, tap for sound ---------- */
  var vids = $$(".clip-frame video");
  var vio = "IntersectionObserver" in window ? new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      var v = en.target;
      if (en.isIntersecting && en.intersectionRatio > 0.6) { var p = v.play(); if (p && p.catch) p.catch(function () {}); }
      else v.pause();
    });
  }, { threshold: [0, 0.6, 1] }) : null;
  vids.forEach(function (v) {
    if (vio && !reduce) vio.observe(v);
    var btn = v.parentNode.querySelector(".sound");
    btn.classList.add("muted");
    function toggle() {
      var turnOn = v.muted;
      vids.forEach(function (o) { o.muted = true; o.parentNode.querySelector(".sound").classList.add("muted"); });
      if (turnOn) { v.muted = false; btn.classList.remove("muted"); track("trackCustom", "VideoSound", { clip: v.getAttribute("aria-label") }); }
      if (v.paused) { var p = v.play(); if (p && p.catch) p.catch(function () {}); }
    }
    v.addEventListener("click", toggle);
    btn.addEventListener("click", function (e) { e.stopPropagation(); toggle(); });
  });

  /* ---------- sample clips: swipe dots (phones) ---------- */
  var clipsEl = $(".clips"), dotsEl = $("#clipDots");
  if (clipsEl && dotsEl) {
    var clipEls = $$(".clip", clipsEl);
    clipEls.forEach(function (c, i) {
      var d = document.createElement("button"); d.type = "button"; d.setAttribute("aria-label", "Show clip " + (i + 1));
      d.addEventListener("click", function () {
        clipsEl.scrollTo({ left: c.offsetLeft - (clipsEl.clientWidth - c.offsetWidth) / 2, behavior: reduce ? "auto" : "smooth" });
      });
      dotsEl.appendChild(d);
    });
    var dotBtns = $$("button", dotsEl);
    var syncDots = function () {
      var mid = clipsEl.scrollLeft + clipsEl.clientWidth / 2, best = 0, bd = 1e9;
      clipEls.forEach(function (c, i) { var dd = Math.abs(c.offsetLeft + c.offsetWidth / 2 - mid); if (dd < bd) { bd = dd; best = i; } });
      dotBtns.forEach(function (b, i) { b.classList.toggle("on", i === best); });
    };
    clipsEl.addEventListener("scroll", syncDots, { passive: true });
    window.addEventListener("resize", syncDots);
    syncDots();
  }

  /* ---------- compare toggle ---------- */
  var cmp = {
    alone: ["You stare at a blank page and don't know if the idea is any good", "Dialogue comes out stiff and robotic", "Characters change faces from one clip to the next", "Vague prompts give random, unusable shots", "Credits get burned re-rendering whole clips", "You're unsure what to post or how to end each episode"],
    system: ["Your idea gets scored before you spend credits", "Dialogue with a hook in the first second and a cliffhanger at the end", "Character and location sheets keep your cast consistent", "Shot-by-shot prompts with camera, lighting and sound", "Re-generate only the seconds that failed", "A clear call to action to go with every episode"]
  };
  var sw = $(".switch"), list = $("#compareList");
  function renderCmp(mode) {
    sw.setAttribute("data-mode", mode);
    $$("[role=tab]", sw).forEach(function (t) { t.setAttribute("aria-selected", String(t.dataset.mode === mode)); });
    list.className = "compare reveal in " + mode;
    list.innerHTML = cmp[mode].map(function (t, i) {
      return '<li style="animation-delay:' + (i * 0.06) + 's"><i>' + (mode === "alone" ? "\u2715" : "\u2713") + "</i><span>" + t + "</span></li>";
    }).join("");
  }
  if (sw && list) {
    $$("[role=tab]", sw).forEach(function (t) { t.addEventListener("click", function () { renderCmp(t.dataset.mode); }); });
    renderCmp("system");
  }

  /* ---------- FAQ accordion ---------- */
  $$(".qa").forEach(function (qa) {
    var q = $(".q", qa), a = $(".a", qa);
    q.addEventListener("click", function () {
      var open = qa.classList.toggle("open");
      q.setAttribute("aria-expanded", String(open));
      a.style.height = open ? a.scrollHeight + "px" : "0px";
    });
  });

  /* ---------- screenshot lightbox ---------- */
  var lb = $("#lightbox"), lbImg = $("#lbImg"), lbCap = $("#lbCap"), lastFocus = null;
  function openLb(btn) {
    var img = $("img", btn);
    lastFocus = btn;
    lbImg.src = img.currentSrc || img.src; lbImg.alt = img.alt;
    lbCap.textContent = btn.getAttribute("data-cap") || "";
    lb.hidden = false; document.body.style.overflow = "hidden";
    $("#lbClose").focus();
    track("trackCustom", "ProofView", { item: img.alt });
  }
  function closeLb() {
    lb.hidden = true; document.body.style.overflow = "";
    if (lastFocus) lastFocus.focus();
  }
  $$(".shot button").forEach(function (b) { b.addEventListener("click", function () { openLb(b); }); });
  if (lb) {
    $("#lbClose").addEventListener("click", closeLb);
    lb.addEventListener("click", function (e) { if (e.target === lb) closeLb(); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !lb.hidden) closeLb(); });
  }

  /* ---------- Meta Pixel ViewContent after a little scroll ---------- */
  var vc = false;
  window.addEventListener("scroll", function () {
    if (!vc && window.scrollY > 300) { vc = true; track("track", "ViewContent", { content_name: "Viral Claude System landing page" }); }
  }, { passive: true });

  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);
  onScroll();
})();
