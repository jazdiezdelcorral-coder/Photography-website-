const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const settings = p => [p.shutter, p.aperture, p.iso && "ISO " + p.iso, p.focal, p.camera].filter(Boolean).join(" · ");
const pad = n => String(n).padStart(2, "0");
// The small preview copy of a photo (images/t/…, made by tools/make-thumbs.py). Grids and strips use it;
// the full-size photo only loads when someone opens it full screen.
const sized = folder => src => (/^images\/[^/]+\.jpg$/.test(src || "") ? src.replace("images/", `images/${folder}/`) : src);
const thumb = sized("t");  // 720px: photo walls and main photos
const tiny = sized("s");   // 300px: small strips and pills
// Full screen: use the 1400px copy when that is already as sharp as the screen can show
// (phones and ordinary laptops), and the full photo only on big, sharp screens
const fullFor = src => {
  const need = Math.max(innerWidth * 0.88, innerHeight * 0.78) * Math.min(devicePixelRatio || 1, 2);
  return need <= 1500 ? sized("m")(src) : src;
};
// If a preview is ever missing, quietly show the full photo instead.
document.addEventListener("error", e => {
  const img = e.target;
  if (img.tagName === "IMG" && img.dataset.full && img.getAttribute("src") !== img.dataset.full) img.src = img.dataset.full;
}, true);
const page = document.body.dataset.page;

// Photos marked private: true in data.js stay in your files but never appear anywhere on the site
if (typeof ALBUMS !== "undefined") {
  ALBUMS.forEach(a => { a.photos = a.photos.filter(p => !p.private); });
  // Collections marked hidden: true (or with no photos left) are taken off every page
  for (let i = ALBUMS.length - 1; i >= 0; i--) if (ALBUMS[i].hidden || !ALBUMS[i].photos.length) ALBUMS.splice(i, 1);
}

// ---------- Header + footer (same on every page, built from SITE in data.js) ----------
const NAV = [["photos", "photos.html", "Collections"], ["portfolio", "portfolio.html", "Portfolio"], ["bank", "bank.html", "Image Bank"], ["shop", "shop.html", "Shop"], ["walks", "walks.html", "Photo Walks"]];
const header = $(".site-header");
header.innerHTML = `
  <a href="index.html" class="logo">${esc(SITE.name)}</a>
  <div class="header-tools">
    <nav class="nav">${NAV.map(([k, href, label]) => `<a href="${href}"${k === page ? ' class="current"' : ""}>${label}</a>`).join("")}</nav>
    <button class="theme-toggle" type="button"><svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><circle cx="8" cy="8" r="6.5" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M8 1.5a6.5 6.5 0 0 1 0 13z" fill="currentColor"/></svg></button>
    <button class="nav-toggle" aria-label="Open menu" aria-expanded="false"><span></span><span></span></button>
  </div>`;

// ---------- Dark / light switch ----------
// Dark is the default. The choice is remembered in this visitor's own browser only
// (a one-line script in each page's <head> applies it before the page draws).
const themeBtn = $(".theme-toggle");
const isLight = () => document.documentElement.dataset.theme === "light";
const labelTheme = () => {
  const text = isLight() ? "Switch to dark" : "Switch to light";
  themeBtn.setAttribute("aria-label", text);
  themeBtn.title = text;
};
themeBtn.addEventListener("click", () => {
  if (isLight()) delete document.documentElement.dataset.theme;
  else document.documentElement.dataset.theme = "light";
  try { localStorage.setItem("aupa-theme", isLight() ? "light" : "dark"); } catch (e) {}
  labelTheme();
});
labelTheme();

const waLink = "https://wa.me/" + SITE.whatsapp;
// Contact details still on the sample values in data.js are not shown (they would lead nowhere)
const real = {
  email: SITE.email && SITE.email !== "you@example.com",
  instagram: SITE.instagram && !/^https:\/\/(www\.)?instagram\.com\/?$/.test(SITE.instagram),
  whatsapp: SITE.whatsapp && !/^91?0+$/.test(SITE.whatsapp),
};
$(".site-footer").innerHTML = `
  <div class="footer-links">
    ${real.email ? `<a href="mailto:${esc(SITE.email)}">Email</a>` : ""}
    ${real.instagram ? `<a href="${esc(SITE.instagram)}" target="_blank" rel="noopener">Instagram</a>` : ""}
    ${real.whatsapp ? `<a href="${waLink}" target="_blank" rel="noopener">WhatsApp</a>` : ""}
    <a href="shop.html">Buy a print</a>
  </div>
  <p>&copy; ${new Date().getFullYear()} ${esc(SITE.name)}. All photos are my own. · <a href="privacy.html" class="footer-privacy">Privacy</a></p>`;

$$("[data-site]").forEach(el => {
  const k = el.dataset.site;
  if (k === "whatsapp") el.href = waLink;
  else if (k === "email") { el.textContent = SITE.email; if (el.tagName === "A") el.href = "mailto:" + SITE.email; }
  else el.textContent = SITE[k];
});
// Photo Walks not ready yet: the page says "Coming soon", and so does the button on the home page
if (SITE.walksReady === false) $$(".home-btn[href='walks.html']").forEach(a => (a.textContent = "Coming soon"));
// Home: "20. Kolkata." on one line, "Always carrying a camera." under it
const heroSub = $(".hero-top .hero-sub");
if (heroSub) heroSub.innerHTML = esc(SITE.tagline).replace(/^(.*?\.\s.*?\.)\s+/, "$1<br>");
$$("form[action^='mailto:']").forEach(f => (f.action = "mailto:" + SITE.email));

// remember the header's height so sticky bars can sit right under it
const setHeaderHeight = () => document.documentElement.style.setProperty("--hh", header.offsetHeight + "px");
setHeaderHeight();
window.addEventListener("resize", setHeaderHeight);

const solid = document.body.classList.contains("solid-header");
const onScroll = () => header.classList.toggle("scrolled", solid || window.scrollY > 50);
window.addEventListener("scroll", onScroll);
onScroll();

const toggle = $(".nav-toggle"), nav = $(".nav");
toggle.addEventListener("click", () => toggle.setAttribute("aria-expanded", nav.classList.toggle("open")));

// ---------- "Aúpa's letter" sign-up (home page) ----------
// The email goes to the site's own small server (worker.js). It sends a "confirm" email;
// only people who press Confirm get letters.
const letterForm = $("#letter-form");
if (letterForm) {
  const nl = SITE.newsletter || {};
  $("#letter-name").textContent = nl.name || "Newsletter";
  $("#letter-pitch").textContent = nl.pitch || "";
  const email = $("#letter-email"), btn = $("#letter-submit"), small = $("#letter-small");
  const closed = () => { email.disabled = true; btn.disabled = true; small.textContent = "Sign-ups open soon."; };
  fetch("/api/letter/status").then(r => r.json()).then(d => { if (!d.open) closed(); }).catch(closed);
  letterForm.addEventListener("submit", async e => {
    e.preventDefault();
    btn.disabled = true;
    small.classList.remove("ok");
    small.textContent = "Sending…";
    try {
      const r = await fetch("/api/letter/subscribe", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.value, website: letterForm.website.value }),
      });
      if (r.ok) {
        small.classList.add("ok");
        small.textContent = "Almost done: check your inbox and press Confirm in the email.";
        email.value = "";
      } else {
        const d = await r.json().catch(() => ({}));
        small.textContent = d.error === "email" ? "That email doesn't look right. Check it and try again."
          : d.error === "slow" ? "Too many tries. Please wait a little and try again."
          : d.error === "not_open" ? "Sign-ups open soon." : "Something went wrong. Please try again.";
      }
    } catch { small.textContent = "No connection. Please try again."; }
    btn.disabled = false;
  });
}

// ---------- "Who's this?" pop-up (tap the name on the home page) ----------
const aboutPop = $("#about-pop");
if (aboutPop) {
  $("#about-text").innerHTML = (SITE.about || []).map(p => `<p>${esc(p)}</p>`).join("");
  const openBtn = $("#about-open");
  openBtn.addEventListener("click", () => aboutPop.showModal());
  $("#about-close").addEventListener("click", () => aboutPop.close());
  aboutPop.addEventListener("click", e => { if (e.target === aboutPop) aboutPop.close(); }); // tap outside to close
}

// ---------- Lightbox (full screen) ----------
// Items: { src, alt, caption, story }. "story" is the HTML for the Story panel; photos without one
// show no Story button. Story mode stays on while moving between photos.
const lb = $(".lightbox");
let lbItems = [], lbIndex = 0, lbStoryMode = false;
// lbEdge(dir): called when you go past the last photo (dir 1) or before the first (dir -1).
// The album page uses it to carry on into the next or previous album. Return true if handled.
let lbEdge = null;
if (lb) {
  lb.insertAdjacentHTML("beforeend", `<div class="lb-text" aria-live="polite"></div><button class="lb-story" type="button" hidden>Story</button><a class="lb-buy" href="shop.html" hidden>Buy a print</a><p class="lb-album" aria-live="polite"></p>` +
    // small arrows under the photo, with "3 / 12" between them
    `<nav class="lb-nav" aria-label="Photos"><button type="button" class="lb-arrow" data-d="-1" aria-label="Previous photo"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M10 3.5 5.5 8l4.5 4.5" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg></button><span class="lb-count"></span><button type="button" class="lb-arrow" data-d="1" aria-label="Next photo"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M6 3.5 10.5 8 6 12.5" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg></button></nav>`);
  lb.querySelectorAll(".lb-arrow").forEach(a => a.addEventListener("click", e => { e.stopPropagation(); lbStep(+a.dataset.d); }));
}
function lbStep(d) {
  const j = lbIndex + d;
  if ((j < 0 || j >= lbItems.length) && lbEdge && lbEdge(d)) return;
  lbShow(j);
}
// Photos already fetched for full screen, so moving between them is instant
const lbReady = new Set();
function lbFetch(src) {
  if (!src || lbReady.has(src)) return Promise.resolve();
  const im = new Image();
  im.src = src;
  return (im.decode ? im.decode() : new Promise(r => (im.onload = r))).catch(() => {}).then(() => lbReady.add(src));
}
let lbToken = 0;
function lbShow(i) {
  lbIndex = (i + lbItems.length) % lbItems.length;
  const it = lbItems[lbIndex];
  const full = fullFor(it.src), img = $("img", lb), t = ++lbToken;
  if (lbReady.has(full)) img.src = full;
  else {
    img.src = thumb(it.src);                       // the preview is already loaded: show it at once
    lbFetch(full).then(() => { if (t === lbToken) img.src = full; }); // then swap in the sharp one
  }
  // get the photos either side ready too
  [1, -1, 2].forEach(d => lbFetch(fullFor(lbItems[(lbIndex + d + lbItems.length) % lbItems.length].src)));
  $("img", lb).alt = it.alt || "";
  $("figcaption", lb).innerHTML = it.caption || "";
  $(".lb-text", lb).innerHTML = it.story || "";
  $(".lb-text", lb).scrollTop = 0;
  lb.scrollTop = 0;
  lb.classList.toggle("has-story", !!it.story);
  lb.classList.toggle("story-on", lbStoryMode);
  const btn = $(".lb-story", lb);
  btn.hidden = !it.story;
  btn.textContent = lbStoryMode ? "Photo" : "Story";
  btn.setAttribute("aria-pressed", String(lbStoryMode));
  $(".lb-count", lb).textContent = `${lbIndex + 1} / ${lbItems.length}`;
  // "Buy a print": opens the Shop with this photo already chosen
  const buy = $(".lb-buy", lb), file = (it.src.match(/^images\/([a-z0-9-]+\.jpg)$/) || [])[1];
  buy.hidden = !file;
  if (file) buy.href = "shop.html#buy=" + file;
  if (it.label) $(".lb-album", lb).textContent = it.label; // Image Bank: each photo's own collection
}
function lbOpen(items, i) { lbItems = items; lbStoryMode = false; lbShow(i); lb.hidden = false; document.body.style.overflow = "hidden"; }
function lbClose() { lb.hidden = true; document.body.style.overflow = ""; }
if (lb) {
  $(".lb-close", lb).onclick = lbClose;
  // The left and right sides of the screen are invisible buttons: tap the side to move
  $(".lb-prev", lb).onclick = () => lbStep(-1);
  $(".lb-next", lb).onclick = () => lbStep(1);
  $(".lb-story", lb).onclick = () => { lbStoryMode = !lbStoryMode; lbShow(lbIndex); };
  lb.addEventListener("click", e => { if (e.target === lb) lbClose(); });
  document.addEventListener("keydown", e => {
    if (lb.hidden) return;
    if (e.key === "Escape") lbClose();
    if (e.key === "ArrowLeft") lbStep(-1);
    if (e.key === "ArrowRight") lbStep(1);
    if ((e.key === "s" || e.key === "S") && lbItems[lbIndex]?.story) { lbStoryMode = !lbStoryMode; lbShow(lbIndex); }
  });
}

// The Story panel for one photo: title, place and year, the story itself, the camera settings
function storyHtml(p, fallbackTitle) {
  if (!p.story) return "";
  const paras = Array.isArray(p.story) ? p.story : [p.story];
  const where = [p.place, p.year].filter(Boolean).join(", ");
  return `<h3>${esc(p.title || fallbackTitle || "")}</h3>
    ${where ? `<p class="where">${esc(where)}</p>` : ""}
    ${paras.map(t => `<p>${esc(t)}</p>`).join("")}
    ${settings(p) ? `<span class="exif">${esc(settings(p))}</span>` : ""}`;
}

// ---------- Photo wall (album page) ----------
// Rows of photos that each keep their own shape. With a mouse: hovering zooms a photo,
// sized and anchored so it always stays fully on screen. On touch: tap opens full screen.
const canHover = matchMedia("(hover: hover) and (pointer: fine)");

// ---------- Peek (computers with a mouse only) ----------
// Two steps, so nothing jumps in your face:
//   1. Point at a small photo: after a moment it pops up a bit bigger just above it, at its own shape.
//      Slide along the row and each one pops up straight away, so you can skim.
//   2. Keep the mouse on one photo for a few seconds: only then does it fill the screen (photo only).
//      While it fills the screen, it follows the mouse across the whole grid (left, right, up, down);
//      crossing the thin gaps between photos doesn't close it, only leaving the photos altogether does.
// Clicking opens the full-screen view with the camera settings. Nothing here happens on phones and tablets.
const POP_DELAY = 300;    // ms before the small photo pops up bigger
const PEEK_DELAY = 2500;  // ms the mouse has to stay on a photo before it fills the screen
const peek = (() => {
  if (!canHover.matches) return null;
  const el = document.createElement("div");
  el.className = "peek";
  el.setAttribute("aria-hidden", "true");
  el.innerHTML = `<img class="peek-img" alt=""><div class="peek-film"></div>`;
  const pop = document.createElement("div");
  pop.className = "pop";
  pop.setAttribute("aria-hidden", "true");
  pop.innerHTML = `<img alt="">`;
  document.body.append(el, pop);
  const img = $(".peek-img", el), film = $(".peek-film", el), popImg = $("img", pop);
  let popTimer = 0, fullTimer = 0, closer = 0, list = null, token = 0, lifted = null;
  let mx = -1, my = -1; // where the mouse is
  document.addEventListener("mousemove", e => { mx = e.clientX; my = e.clientY; }, { passive: true });
  // is the mouse still over this group of photos (gaps included)?
  const inside = box => { const r = box.getBoundingClientRect(); return mx >= r.left - 6 && mx <= r.right + 6 && my >= r.top - 6 && my <= r.bottom + 6; };
  const isFull = () => el.classList.contains("on");
  const isPop = () => pop.classList.contains("on");

  // step 1a: the floating, slightly bigger copy above a small photo
  function showPop(item, src) {
    const r = item.getBoundingClientRect(), small = $("img", item);
    const ratio = small && small.naturalWidth ? small.naturalWidth / small.naturalHeight : 1;
    const long = Math.min(320, innerWidth * .3);
    const w = ratio >= 1 ? long : long * ratio, h = ratio >= 1 ? long / ratio : long;
    const gap = 12, above = r.top - gap - h > (header ? header.getBoundingClientRect().bottom : 0) + 8;
    const left = Math.max(12, Math.min(innerWidth - w - 12, r.left + r.width / 2 - w / 2));
    pop.style.cssText = `width:${w}px;height:${h}px;left:${left}px;top:${above ? r.top - gap - h : r.bottom + gap}px;transform-origin:${r.left + r.width / 2 - left}px ${above ? "100%" : "0%"}`;
    popImg.dataset.full = src;
    popImg.src = thumb(src);
    pop.classList.add("on");
  }
  function hidePop() { pop.classList.remove("on"); }
  // step 1b: photos that are already big just lift a little
  function lift(item) { unlift(); lifted = item; item.classList.add("lift"); }
  function unlift() { if (lifted) lifted.classList.remove("lift"); lifted = null; }

  // step 2: the whole screen
  function showFull(srcs, i) {
    const t = ++token;
    if (list !== srcs) { list = srcs; film.innerHTML = srcs.map(src => `<img src="${esc(tiny(src))}" data-full="${esc(src)}" alt="">`).join(""); }
    [...film.children].forEach((f, j) => f.classList.toggle("on", j === i));
    const next = new Image();
    next.src = srcs[i];
    // decode before showing, so the switch never stutters
    (next.decode ? next.decode() : Promise.resolve()).catch(() => {}).then(() => {
      if (t !== token) return;
      img.src = srcs[i];
      hidePop(); unlift();
      el.classList.add("on");
    });
  }
  function hideAll() { clearTimeout(popTimer); clearTimeout(fullTimer); token++; el.classList.remove("on"); hidePop(); unlift(); }

  // items: the photos to watch; srcs: the photo for each (same order); small: true to pop up a bigger copy
  // (false: just lift); box: the element around all of them (its gaps don't count as leaving)
  function attach(items, srcs, small, box) {
    items.forEach((item, i) => {
      const step1 = () => (small ? showPop(item, srcs[i]) : lift(item));
      item.addEventListener("mouseenter", () => {
        clearTimeout(closer); clearTimeout(popTimer); clearTimeout(fullTimer);
        if (isFull()) { showFull(srcs, i); return; }                 // already full screen: just switch
        if (isPop() || lifted) step1();                              // skimming: switch straight away
        else popTimer = setTimeout(step1, POP_DELAY);
        fullTimer = setTimeout(() => showFull(srcs, i), PEEK_DELAY); // stayed still long enough
      });
      item.addEventListener("mouseleave", () => {
        clearTimeout(popTimer); clearTimeout(fullTimer);
        // close only when the mouse has left the whole group, not when it crosses a gap
        const check = () => { if (box && inside(box)) closer = setTimeout(check, 150); else hideAll(); };
        closer = setTimeout(check, 120);
      });
      item.addEventListener("click", hideAll);
    });
  }
  window.addEventListener("scroll", () => (isFull() || isPop() || lifted) && hideAll(), { passive: true });
  document.addEventListener("keydown", e => { if (e.key === "Escape") hideAll(); });
  return { attach, hide: hideAll };
})();

// A photo's shape (width ÷ height) before it loads, so the wall doesn't jump while photos arrive:
// from w/h in data.js, or from the size in a placeholder's address; otherwise a guess, fixed on load.
function photoRatio(p) {
  if (p.w && p.h) return p.w / p.h;
  const m = String(p.src).match(/\/(\d+)\/(\d+)(?:\?|$)/);
  return m ? m[1] / m[2] : 1.5;
}

function buildWall(wall, photos, items) {
  // Under a big opening photo (home), the wall waits until that photo has arrived (or 4 s at most),
  // so on phone data the opening photo isn't sharing the connection with a dozen others.
  const hero = document.querySelector(".hero-img");
  const wait = hero && !(hero.complete && hero.naturalWidth);
  const eager = hero ? 0 : 12;
  wall.innerHTML = photos.map((p, j) => `
    <figure data-i="${j}" tabindex="0" role="button" aria-label="Open ${esc(p.title || p.alt || "photo")}" style="--r:${photoRatio(p).toFixed(4)}">
      <i></i><img ${wait ? "data-src" : "src"}="${esc(thumb(p.src))}" data-full="${esc(p.src)}" alt="${esc(p.alt || p.title || "")}" decoding="async" ${j >= eager ? 'loading="lazy"' : ""}>
    </figure>`).join("");

  $$("figure", wall).forEach(fig => {
    const img = $("img", fig);
    const ready = () => {
      fig.style.setProperty("--r", (img.naturalWidth / img.naturalHeight).toFixed(4));
      fig.classList.add("ready");
    };
    if (img.complete && img.naturalWidth) ready();
    else {
      img.addEventListener("load", ready, { once: true });
      img.addEventListener("error", () => (fig.hidden = true), { once: true }); // broken link: hide it
    }
    const open = () => lbOpen(items, +fig.dataset.i);
    fig.addEventListener("click", open);
    fig.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(); } });
  });
  if (peek) peek.attach($$("figure", wall), photos.map(p => p.src), true, wall);
  if (wait) {
    let done = false;
    const go = () => { if (done) return; done = true; $$("img[data-src]", wall).forEach(im => { im.src = im.dataset.src; im.removeAttribute("data-src"); }); };
    hero.addEventListener("load", go, { once: true });
    hero.addEventListener("error", go, { once: true });
    setTimeout(go, 4000);
  }
}

// Swipe left/right in the full-screen view on phones
if (lb) {
  let sx = null;
  lb.addEventListener("touchstart", e => (sx = e.touches[0].clientX), { passive: true });
  lb.addEventListener("touchend", e => {
    if (sx === null) return;
    const dx = e.changedTouches[0].clientX - sx; sx = null;
    if (Math.abs(dx) > 50) lbStep(dx < 0 ? 1 : -1);
  });
}

// The full-screen items for one collection (used on the home page, Collections page and its own page)
function exhibitionItems(a) {
  return a.photos.map(p => ({
    src: p.src, alt: p.alt || p.title,
    caption: `${p.title ? `<strong>${esc(p.title)}</strong>` : ""}
      ${p.place || p.year ? `<span>${esc([p.place, p.year].filter(Boolean).join(", "))}</span>` : ""}
      ${settings(p) ? `<span class="exif">${esc(settings(p))}</span>` : ""}
      ${p.note ? `<span class="note">${esc(p.note)}</span>` : ""}`,
    story: storyHtml(p, a.title),
  }));
}
// Show the collection's name in the corner of full screen; flash it gold when it changes
function lbLabel(title, flash) {
  const label = lb && $(".lb-album", lb);
  if (!label) return;
  label.textContent = title;
  if (flash) { label.classList.remove("flash"); void label.offsetWidth; label.classList.add("flash"); }
}

// ---------- Collections (home page + Collections page) ----------
// Each one: the big main photo, the title, time period and words beside it, and a row of small photos.
// A small photo opens full screen at that photo; the main photo or title opens the collection's page.
const expoList = $("#collections");
if (expoList) {
  const all = ALBUMS.map(exhibitionItems);
  expoList.innerHTML = ALBUMS.map((a, i) => {
    const cover = a.photos[a.cover || 0] || a.photos[0];
    const href = `album.html#${encodeURIComponent(a.id)}`;
    return `
    <article class="expo" aria-labelledby="expo-${esc(a.id)}">
      <a class="expo-main" href="${href}" tabindex="-1" aria-hidden="true">
        <img loading="${i ? "lazy" : "eager"}" decoding="async" src="${esc(thumb(cover.src))}" data-full="${esc(cover.src)}" alt=""${cover.w && cover.h ? ` width="${cover.w}" height="${cover.h}"` : ""}>
      </a>
      <div class="expo-text">
        <p class="eyebrow">${i + 1} of ${ALBUMS.length}</p>
        <h2 id="expo-${esc(a.id)}"><a href="${href}">${esc(a.title)}</a></h2>
        <p class="expo-when">${esc([a.when, a.photos.length + " photos"].filter(Boolean).join(" · "))}</p>
        ${a.description ? `<p class="expo-desc">${esc(a.description)}</p>` : ""}
        <div class="expo-strip" role="list" aria-label="${esc(a.title)}: all photos">
          ${a.photos.map((p, j) => `<button type="button" role="listitem" class="expo-thumb" data-e="${i}" data-i="${j}" aria-label="Open photo ${j + 1} of ${a.photos.length} full screen"><img loading="lazy" decoding="async" src="${esc(tiny(p.src))}" data-full="${esc(p.src)}" alt=""></button>`).join("")}
        </div>
        <a class="expo-more" href="${href}">See them all <span aria-hidden="true">→</span></a>
      </div>
    </article>`;
  }).join("");

  if (peek) $$(".expo-strip", expoList).forEach((strip, i) => peek.attach($$(".expo-thumb", strip), ALBUMS[i].photos.map(p => p.src), true, strip));
  let expoIndex = 0;
  expoList.addEventListener("click", e => {
    const t = e.target.closest(".expo-thumb");
    if (!t) return;
    expoIndex = +t.dataset.e;
    lbLabel(ALBUMS[expoIndex].title);
    lbOpen(all[expoIndex], +t.dataset.i);
  });
  // Full screen carries on into the next collection (and back), without leaving the page
  lbEdge = d => {
    if (ALBUMS.length < 2 || !all.includes(lbItems)) return false; // only when a collection is open
    expoIndex = (expoIndex + d + ALBUMS.length) % ALBUMS.length;
    lbItems = all[expoIndex];
    lbShow(d > 0 ? 0 : lbItems.length - 1);
    lbLabel(ALBUMS[expoIndex].title, true);
    return true;
  };
}

// ---------- Image Bank: every photo in one place, with a Filter on the side ----------
// First the extra picks (IMAGE_BANK), then every collection photo. The Filter (BANK_FILTERS in data.js)
// shows only photos whose tags include that option. The choice is kept in the address (bank.html#bw).
// Computers: the Filter sits in a column on the left. Phones: a "Filter" button opens the same list.
const bankWall = $("#bank-photos");
if (bankWall) {
  const picks = (typeof IMAGE_BANK !== "undefined" ? IMAGE_BANK : []).filter(p => !p.private);
  const groups = (picks.length ? [{ title: "Picks", photos: picks }] : []).concat(ALBUMS);
  const all = groups.flatMap(g => g.photos.map(p => ({ p, g })));
  const filters = typeof BANK_FILTERS !== "undefined" ? BANK_FILTERS : [];
  const count = id => (id ? all.filter(x => (x.p.tags || []).includes(id)).length : all.length);
  const list = $("#bank-filter-list"), toggle = $("#bank-filter-toggle");
  list.innerHTML = [{ id: "", label: "All" }, ...filters].map(f =>
    `<li><button type="button" data-id="${esc(f.id)}">${esc(f.label)} <span class="n">${count(f.id)}</span></button></li>`).join("");

  function show() {
    const id = decodeURIComponent(location.hash.slice(1));
    const f = filters.find(x => x.id === id);
    const shown = f ? all.filter(x => (x.p.tags || []).includes(f.id)) : all;
    $$("button", list).forEach(b => {
      const on = b.dataset.id === (f ? f.id : "");
      b.classList.toggle("current", on);
      b.setAttribute("aria-pressed", String(on));
    });
    toggle.innerHTML = `Filter${f ? `: <b>${esc(f.label)}</b>` : ""} <span aria-hidden="true">▾</span>`;
    $("#bank-count").textContent = `${shown.length} photo${shown.length === 1 ? "" : "s"}${f ? " · " + f.label : ""}`;
    const items = shown.map(({ p, g }) => ({ ...exhibitionItems({ title: g.title, photos: [p] })[0], label: g.title }));
    buildWall(bankWall, shown.map(x => x.p), items);
  }
  list.addEventListener("click", e => {
    const b = e.target.closest("button");
    if (!b) return;
    document.body.classList.remove("filter-open");
    toggle.setAttribute("aria-expanded", "false");
    if (b.dataset.id) location.hash = encodeURIComponent(b.dataset.id);
    else { history.replaceState(null, "", location.pathname + location.search); show(); }
  });
  toggle.addEventListener("click", () => {
    const open = document.body.classList.toggle("filter-open");
    toggle.setAttribute("aria-expanded", String(open));
  });
  window.addEventListener("hashchange", show);
  show();
}

// ---------- Portfolio: my chosen photos (PORTFOLIO in data.js) ----------
const portfolioWall = $("#portfolio-photos");
if (portfolioWall && typeof PORTFOLIO !== "undefined") {
  const photos = PORTFOLIO.filter(p => !p.private);
  lbLabel("Portfolio");
  buildWall(portfolioWall, photos, exhibitionItems({ title: "Portfolio", photos }).map(it => ({ ...it, label: "Portfolio" })));
}

// ---------- Home page: a taste of the Image Bank (its first 12 photos) ----------
const homeBank = $("#home-bank");
if (homeBank && typeof IMAGE_BANK !== "undefined") {
  const photos = IMAGE_BANK.filter(p => !p.private).slice(0, 12);
  buildWall(homeBank, photos, exhibitionItems({ title: "Image Bank", photos }).map(it => ({ ...it, label: "Image Bank" })));
}

// ---------- Album page ----------
const albumPhotos = $("#album-photos");
if (albumPhotos) {
  // The album is chosen by the part after # (album.html#trains). Old ?id= links still work.
  const currentId = () => decodeURIComponent(location.hash.slice(1)) || new URLSearchParams(location.search).get("id");

  // Album switcher strip: every album, always one tap away.
  const track = $("#album-bar");
  track.innerHTML = `<a class="bar-pill all" href="photos.html"><span class="grid-icon" aria-hidden="true"></span>All collections</a>` +
    ALBUMS.map((a, i) => {
      const cover = a.photos[a.cover || 0] || a.photos[0];
      return `<a class="bar-pill" href="#${encodeURIComponent(a.id)}" data-id="${esc(a.id)}">
        ${cover ? `<img src="${esc(tiny(cover.src))}" data-full="${esc(cover.src)}" alt="">` : ""}<span class="n">${pad(i + 1)}</span>${esc(a.title)}</a>`;
    }).join("");

  // Arrows appear only when the albums don't all fit
  const prevBtn = $(".bar-arrow.prev"), nextBtn = $(".bar-arrow.next");
  const updateArrows = () => {
    const max = track.scrollWidth - track.clientWidth;
    prevBtn.hidden = !canHover.matches || track.scrollLeft <= 2;
    nextBtn.hidden = !canHover.matches || track.scrollLeft >= max - 2;
  };
  prevBtn.onclick = () => track.scrollBy({ left: -track.clientWidth * 0.7, behavior: "smooth" });
  nextBtn.onclick = () => track.scrollBy({ left: track.clientWidth * 0.7, behavior: "smooth" });
  track.addEventListener("scroll", updateArrows, { passive: true });
  window.addEventListener("resize", updateArrows);

  // Drag the strip sideways with a mouse (touch screens already swipe natively)
  let drag = null;
  track.addEventListener("pointerdown", e => {
    if (e.pointerType !== "mouse" || e.button !== 0) return;
    drag = { x: e.clientX, left: track.scrollLeft, moved: false };
  });
  window.addEventListener("pointermove", e => {
    if (!drag) return;
    const dx = e.clientX - drag.x;
    if (Math.abs(dx) > 5) { drag.moved = true; track.classList.add("dragging"); }
    if (drag.moved) track.scrollLeft = drag.left - dx;
  });
  window.addEventListener("pointerup", () => { setTimeout(() => { drag = null; track.classList.remove("dragging"); }, 0); });
  track.addEventListener("click", e => { if (drag && drag.moved) { e.preventDefault(); e.stopPropagation(); } }, true);
  track.addEventListener("dragstart", e => e.preventDefault());

  function renderAlbum() {
    const id = currentId();
    // A link to a hidden or renamed collection goes to the list, instead of quietly showing another one.
    if (id && !ALBUMS.some(a => a.id === id)) { location.replace("photos.html"); return; }
    const i = Math.max(0, ALBUMS.findIndex(a => a.id === id));
    const a = ALBUMS[i];
    if (a.theme) document.body.dataset.album = a.theme; else delete document.body.dataset.album;
    const board = $("#album-board");
    board.textContent = a.board || "";
    board.hidden = !a.board;
    document.title = a.title + " — " + SITE.name;
    $("#album-num").textContent = "Collection " + pad(i + 1);
    $("#album-title").textContent = a.title;
    const cover = a.photos[a.cover || 0] || a.photos[0];
    $("#album-cover").dataset.full = cover.src;
    $("#album-cover").src = thumb(cover.src);
    $("#album-cover").alt = cover.alt || "";
    $("#album-blurb").textContent = a.description || "";
    $("#album-blurb").hidden = !a.description;
    $("#album-count").textContent = [a.when, a.photos.length + " photos"].filter(Boolean).join(" · ");

    albumIndex = i;
    if (a.id !== filterAlbum) { filterAlbum = a.id; albumFilter = ""; }
    showAlbumPhotos();
    lbLabel(a.title);

    // highlight the current album in the strip and bring it into view
    $$(".bar-pill[data-id]", track).forEach(p => {
      const on = p.dataset.id === a.id;
      p.classList.toggle("current", on);
      if (on) { p.setAttribute("aria-current", "page"); track.scrollTo({ left: p.offsetLeft - (track.clientWidth - p.offsetWidth) / 2 }); }
      else p.removeAttribute("aria-current");
    });
    updateArrows();

    const prev = ALBUMS[i - 1], next = ALBUMS[i + 1];
    $("#album-nav").innerHTML = `
      ${prev ? `<a href="#${encodeURIComponent(prev.id)}">← ${esc(prev.title)}</a>` : "<span></span>"}
      <a href="photos.html">All collections</a>
      ${next ? `<a href="#${encodeURIComponent(next.id)}">${esc(next.title)} →</a>` : "<span></span>"}`;
  }

  // Colour / Black & white buttons (albums with filters: true). The choice resets when the album changes.
  const ALBUM_FILTERS = [["", "All"], ["colour", "Colour"], ["bw", "Black & white"]];
  let albumFilter = "", filterAlbum = "";
  const filterBox = $("#album-filters");
  function showAlbumPhotos() {
    const a = ALBUMS[albumIndex];
    const has = t => a.photos.filter(p => (p.tags || []).includes(t));
    const on = !!a.filters && has("colour").length && has("bw").length;
    filterBox.hidden = !on;
    const photos = on && albumFilter ? has(albumFilter) : a.photos;
    if (on) filterBox.innerHTML = ALBUM_FILTERS.map(([id, label]) =>
      `<button type="button" data-f="${id}" aria-pressed="${id === albumFilter}"${id === albumFilter ? ' class="current"' : ""}>${label} <span class="n">${id ? has(id).length : a.photos.length}</span></button>`).join("");
    const items = exhibitionItems({ ...a, photos });
    buildWall(albumPhotos, photos, items);
    albumItems = items;
  }
  filterBox.addEventListener("click", e => {
    const b = e.target.closest("button[data-f]");
    if (!b || b.dataset.f === albumFilter) return;
    albumFilter = b.dataset.f;
    showAlbumPhotos();
  });

  // Full screen carries on across albums: after the last Trains photo comes the first Slow Shutter
  // photo, and so on; after the last album it goes back to the first. Going back works the same way.
  let albumIndex = 0, albumItems = [], lbCarry = 0;
  lbEdge = d => {
    for (let k = 1; k < ALBUMS.length; k++) {
      const n = (albumIndex + d * k + ALBUMS.length * k) % ALBUMS.length;
      if (!ALBUMS[n].photos.length) continue; // skip empty albums
      lbCarry = d;
      location.hash = encodeURIComponent(ALBUMS[n].id);
      return true;
    }
    return false; // only one album: wrap around inside it
  };

  window.addEventListener("hashchange", () => {
    renderAlbum();
    window.scrollTo(0, 0);
    if (lbCarry && !lb.hidden) {
      lbItems = albumItems; // keep full screen open (and Story on, if it was)
      lbShow(lbCarry > 0 ? 0 : albumItems.length - 1);
      lbLabel(ALBUMS[albumIndex].title, true);
    }
    lbCarry = 0;
  });
  renderAlbum();
}

// ---------- Photo walks page ----------
const walkList = $("#walk-list");
if (walkList) {
  walkList.innerHTML = WALKS.map(w => `
    <article class="walk">
      <img loading="lazy" src="${esc(w.img)}" alt="${esc(w.name)}">
      <div class="walk-body">
        <p class="eyebrow">${esc(w.city)}</p>
        <h3>${esc(w.name)}</h3>
        <p class="route">${esc(w.route)}</p>
        <p>${esc(w.blurb)}</p>
        <dl><dt>Time</dt><dd>${esc(w.duration)}</dd><dt>Price</dt><dd>${esc(w.price)}</dd></dl>
        <a href="#book" class="btn small" data-walk="${esc(w.name)}">Book this walk</a>
      </div>
    </article>`).join("");
  const sel = $("#walk-select");
  sel.innerHTML = WALKS.map(w => `<option>${esc(w.name)}</option>`).join("") + "<option>Private / custom walk</option>";
  $$("[data-walk]", walkList).forEach(a => a.addEventListener("click", () => (sel.value = a.dataset.walk)));
}

const storyList = $("#story-list");
if (storyList) {
  storyList.innerHTML = WALK_STORIES.map((s, i) => `
    <article class="story">
      <figure data-i="${i}"><img loading="lazy" src="${esc(s.src)}" alt="${esc(s.title)}"></figure>
      <div>
        <p class="eyebrow">${esc(s.walk)}${s.date ? " · " + esc(s.date) : ""}</p>
        <h3>${esc(s.title)}</h3>
        ${s.person ? `<p class="with">Walked with <strong>${esc(s.person)}</strong></p>` : ""}
        ${s.why ? `<p><span class="label">Why they came</span>${esc(s.why)}</p>` : ""}
        ${s.thought ? `<p><span class="label">What I thought</span>${esc(s.thought)}</p>` : ""}
      </div>
    </article>`).join("");
  const items = WALK_STORIES.map(s => ({ src: s.src, alt: s.title, caption: `<strong>${esc(s.title)}</strong>` }));
  $$("figure", storyList).forEach(f => f.addEventListener("click", () => lbOpen(items, +f.dataset.i)));
}
