// ---------- Shop: ask to buy a print ----------
// 1. "Buy my photos" opens the Image Bank right here, with the same Filter.
// 2. Tap up to 3 photos; a small bar in the bottom-right corner shows them, with "Select more" and "Confirm".
// 3. Their email, then choose Print (Small, A4, A3, Customisable) or Digital for each photo, name, age,
//    what they like about it. worker.js emails it all to Aúpa. No payment on the site.
// Uses $, $$, esc, thumb, tiny, photoRatio and ALBUMS from script.js.
(() => {
  const wall = $("#shop-photos");
  if (!wall) return;
  const MAX = 3;
  const name = src => src.split("/").pop();

  // The same photos as the Image Bank: the picks first, then every collection (each photo once)
  const seen = new Set();
  const all = (typeof IMAGE_BANK !== "undefined" ? IMAGE_BANK : []).filter(p => !p.private).concat(ALBUMS.flatMap(a => a.photos))
    .filter(p => /^images\/[a-z0-9-]+\.jpg$/.test(p.src) && !seen.has(p.src) && seen.add(p.src));
  const filters = typeof BANK_FILTERS !== "undefined" ? BANK_FILTERS : [];
  const has = (p, id) => !id || (p.tags || []).includes(id);

  const pick = $("#shop-pick"), details = $("#shop-details"), done = $("#shop-done"), bar = $("#shop-bar");
  const start = $("#shop-start"), list = $("#shop-filter-list"), toggle = $("#shop-filter-toggle");
  let chosen = [];   // photo srcs, in the order they were picked
  let current = "";  // filter id

  // Closed until the email side is set up
  const shopStatus = fetch("/api/shop/status").then(r => r.json()).catch(() => null);
  shopStatus.then(d => { if (!d || !d.open) closed(); });
  function closed() { start.disabled = true; $("#shop-closed").hidden = false; }

  function openPicker() {
    pick.hidden = false;
    start.closest("p").hidden = true;
    pick.scrollIntoView({ behavior: "smooth", block: "start" });
  }
  start.addEventListener("click", openPicker);
  // "Buy a print" in full screen elsewhere on the site links to shop.html#buy=photo.jpg: start with it chosen
  function fromLink() {
    const m = location.hash.match(/^#buy=([a-z0-9-]+\.jpg)$/);
    const p = m && all.find(x => x.src === "images/" + m[1]);
    if (!p || start.disabled) return;
    if (!chosen.includes(p.src) && chosen.length < MAX) chosen.push(p.src);
    openPicker();
    paint();
  }

  // ----- the Filter -----
  list.innerHTML = [{ id: "", label: "All" }, ...filters].map(f =>
    `<li><button type="button" data-id="${esc(f.id)}">${esc(f.label)} <span class="n">${all.filter(p => has(p, f.id)).length}</span></button></li>`).join("");
  list.addEventListener("click", e => {
    const b = e.target.closest("button");
    if (!b) return;
    current = b.dataset.id;
    document.body.classList.remove("filter-open");
    toggle.setAttribute("aria-expanded", "false");
    show();
  });
  toggle.addEventListener("click", () => toggle.setAttribute("aria-expanded", String(document.body.classList.toggle("filter-open"))));

  // ----- the photos -----
  function show() {
    const f = filters.find(x => x.id === current);
    const shown = all.filter(p => has(p, current));
    $$("button", list).forEach(b => {
      const on = b.dataset.id === current;
      b.classList.toggle("current", on);
      b.setAttribute("aria-pressed", String(on));
    });
    toggle.innerHTML = `Filter${f ? `: <b>${esc(f.label)}</b>` : ""} <span aria-hidden="true">▾</span>`;
    $("#shop-count").textContent = `${shown.length} photo${shown.length === 1 ? "" : "s"}${f ? " · " + f.label : ""} · tap to choose, up to ${MAX}`;
    wall.innerHTML = shown.map((p, j) => `
      <figure data-src="${esc(p.src)}" tabindex="0" role="button" aria-pressed="false" aria-label="Choose ${esc(p.alt || "this photo")}" style="--r:${photoRatio(p).toFixed(4)}">
        <i></i><img src="${esc(thumb(p.src))}" data-full="${esc(p.src)}" alt="" decoding="async" ${j > 11 ? 'loading="lazy"' : ""}>
        <span class="pick-mark" aria-hidden="true"></span>
      </figure>`).join("");
    $$("figure", wall).forEach(fig => {
      const img = $("img", fig);
      const ready = () => fig.classList.add("ready");
      if (img.complete && img.naturalWidth) ready();
      else { img.addEventListener("load", ready, { once: true }); img.addEventListener("error", () => (fig.hidden = true), { once: true }); }
    });
    paint();
  }
  function choose(src) {
    const i = chosen.indexOf(src);
    if (i >= 0) chosen.splice(i, 1);
    else if (chosen.length >= MAX) { nudge(); return; }
    else chosen.push(src);
    paint();
  }
  wall.addEventListener("click", e => { const f = e.target.closest("figure"); if (f) choose(f.dataset.src); });
  wall.addEventListener("keydown", e => {
    const f = e.target.closest("figure");
    if (f && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); choose(f.dataset.src); }
  });

  // Highlight the chosen photos (a thin gold frame and their number), and fill the bar
  function paint() {
    $$("figure", wall).forEach(fig => {
      const n = chosen.indexOf(fig.dataset.src) + 1;
      fig.classList.toggle("picked", n > 0);
      fig.setAttribute("aria-pressed", String(n > 0));
      $(".pick-mark", fig).textContent = n || "";
    });
    wall.classList.toggle("full", chosen.length >= MAX);
    bar.hidden = !chosen.length || pick.hidden;
    $("#shop-bar-count").textContent = `${chosen.length} of ${MAX} selected`;
    $("#shop-bar-thumbs").innerHTML = chosen.map(src =>
      `<button type="button" data-src="${esc(src)}" aria-label="Remove this photo"><img src="${esc(tiny(src))}" alt=""></button>`).join("");
    $("#shop-more").hidden = chosen.length >= MAX;
  }
  $("#shop-bar-thumbs").addEventListener("click", e => { const b = e.target.closest("button"); if (b) choose(b.dataset.src); });
  function nudge() {
    const c = $("#shop-bar-count");
    c.textContent = `Up to ${MAX} for now`;
    bar.classList.remove("nudge"); void bar.offsetWidth; bar.classList.add("nudge");
    setTimeout(paint, 1600);
  }
  // "Select more": tuck the bar out of the way and go back to the photos
  $("#shop-more").addEventListener("click", () => pick.scrollIntoView({ behavior: "smooth", block: "start" }));

  // ----- step 2: sign in, print or digital, details -----
  // Prices live here and in worker.js (SHOP_SIZES, SHOP_FRAMES): change both together.
  const SIZES = [
    { id: "small", label: "Small", note: "A5, 15 × 21 cm", price: 1000 },
    { id: "a4", label: "A4", note: "21 × 30 cm", price: 2000 },
    { id: "a3", label: "A3", note: "30 × 42 cm", price: 3500 },
    { id: "custom", label: "Customisable", note: "your way" },
  ];
  // Framed (under Customisable): the print plus a frame. "add" is what the frame adds on top of the print.
  const FRAMES = [
    { id: "small", label: "Small", price: 1900, add: 900 },
    { id: "a4", label: "A4", price: 3500, add: 1500 },
    { id: "a3", label: "A3", price: 6000, add: 2500 },
    { id: "other", label: "Something else" },
  ];
  const rupees = n => "₹" + n.toLocaleString("en-IN");
  const choice = {};  // photo src -> { kind: "print" | "digital", size }
  const items = $("#shop-items"), customBox = $("#shop-custom");

  function drawItems() {
    items.innerHTML = chosen.map((src, i) => {
      const c = choice[src] || (choice[src] = { kind: "print", size: "" });
      const radio = (group, value, label, on, extra = "") =>
        `<label class="chip${on ? " on" : ""}"><input type="radio" name="${group}-${i}" value="${value}"${on ? " checked" : ""}>${label}${extra}</label>`;
      return `<div class="shop-item" data-src="${esc(src)}">
        <img src="${esc(tiny(src))}" alt="">
        <div class="shop-item-opts">
          <div class="chips">${radio("kind", "print", "Print", c.kind === "print")}${radio("kind", "digital", "Digital", c.kind === "digital", " <span>₹1,000</span>")}</div>
          ${c.kind === "print" ? `<div class="chips sizes">${SIZES.map(z => radio("size", z.id, z.label, c.size === z.id,
            ` <span>${z.price ? rupees(z.price) : esc(z.note)}</span>`)).join("")}</div>
            ${c.size && c.size !== "custom" ? `<p class="shop-item-note">${esc(SIZES.find(z => z.id === c.size).note)}, printed by me</p>` : ""}
            ${c.size === "custom" ? `<div class="shop-custom-tip">
              <p class="shop-frame-h">Framed</p>
              <div class="chips sizes">${FRAMES.map(f => radio("frame", f.id, f.label, c.frame === f.id, f.price ? ` <span>${rupees(f.price)}</span>` : "")).join("")}</div>
              <p class="shop-item-note">Wooden frame, glass and a white border. The frame adds ${FRAMES.filter(f => f.add).map(f => `${f.label} +${rupees(f.add)}`).join(" · ")} to the print.</p>
              ${c.frame === "other" || !c.frame ? `<p>If there's a size, frame or paper you'd like that isn't here, or a different way you'd like it printed, tell me in the box below.</p>
              <button type="button" class="shop-link" data-below>Write it below <span aria-hidden="true">↓</span></button>` : ""}</div>` : ""}`
          : `<p class="shop-item-note">A high-quality file by email, for your home or phone (personal use). For business use, ask me.</p>`}
        </div>
      </div>`;
    }).join("");
    total();
  }
  function total() {
    let sum = 0, open = false;
    chosen.forEach(src => {
      const c = choice[src], z = SIZES.find(x => x.id === c.size), f = FRAMES.find(x => x.id === c.frame);
      if (c.kind === "digital") sum += 1000;
      else if (c.kind === "print" && z && z.price) sum += z.price;
      else if (c.kind === "print" && c.size === "custom" && f && f.price) sum += f.price;
      else if (c.size === "custom") open = true;
    });
    const prints = chosen.some(src => choice[src].kind === "print" && choice[src].size);
    $("#shop-total").textContent = sum ? `Total: ${rupees(sum)}${open ? " + the rest to talk about" : ""}${prints ? " + delivery (₹300 in Kolkata; outside Kolkata, the courier's charge, which I'll confirm by email)" : ""}`
      : open ? "Price: we'll talk about it." : "";
    const custom = chosen.some(src => choice[src].kind === "print" && choice[src].size === "custom" && choice[src].frame !== "small" && choice[src].frame !== "a4" && choice[src].frame !== "a3");
    $("#shop-custom-label").classList.toggle("wanted", custom);
  }
  items.addEventListener("change", e => {
    const r = e.target, src = r.closest(".shop-item").dataset.src;
    if (r.name.startsWith("kind-")) choice[src] = { kind: r.value, size: "" };
    else if (r.name.startsWith("frame-")) choice[src].frame = r.value;
    else { choice[src].size = r.value; choice[src].frame = ""; }
    drawItems();
  });
  items.addEventListener("click", e => {
    if (!e.target.closest("[data-below]")) return;
    $("#shop-custom-label").scrollIntoView({ behavior: "smooth", block: "center" });
    setTimeout(() => customBox.focus({ preventScroll: true }), 450);
  });

  $("#shop-confirm").addEventListener("click", () => {
    pick.hidden = true; bar.hidden = true; details.hidden = false;
    drawItems();
    details.scrollIntoView({ behavior: "smooth", block: "start" });
  });
  $("#shop-back").addEventListener("click", () => {
    details.hidden = true; pick.hidden = false; paint();
    pick.scrollIntoView({ behavior: "smooth", block: "start" });
  });

  const form = $("#shop-form"), msg = $("#shop-msg"), send = $("#shop-send");
  form.addEventListener("submit", async e => {
    e.preventDefault();
    const data = {
      name: form.name.value.trim(), email: form.email.value.trim(), age: form.age.value.trim(), why: form.why.value.trim(), custom: customBox.value.trim(),
      website: form.website.value, items: chosen.map(src => ({ photo: name(src), kind: choice[src].kind, size: choice[src].size, frame: choice[src].frame || "" })),
    };
    const needsCustom = data.items.some(x => x.kind === "print" && x.size === "custom" && x.frame === "other");
    const problem = !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(data.email) ? "Please write your email, so I can reply."
      : data.items.some(x => x.kind === "print" && !x.size) ? "Choose a print size for each photo."
      : data.items.some(x => x.kind === "print" && x.size === "custom" && !x.frame) ? "You chose Customisable: pick a framed size, or Something else."
      : !data.name ? "Please write your name."
      : !/^\d{1,3}$/.test(data.age) || +data.age < 1 || +data.age > 120 ? "Please write your age as a number."
      : !data.why ? "Tell me a little about what you like in the photo."
      : needsCustom && !data.custom ? "You chose Customisable: tell me what you'd like in the last box." : "";
    if (problem) { msg.textContent = problem; return; }
    send.disabled = true;
    msg.textContent = "Sending…";
    try {
      const r = await fetch("/api/shop/request", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) });
      if (r.ok) {
        details.hidden = true; done.hidden = false;
        $("#shop-thanks").textContent = `Thank you, ${data.name.split(/\s+/)[0]}.`;
        done.scrollIntoView({ behavior: "smooth", block: "start" });
        return;
      }
      const d = await r.json().catch(() => ({}));
      msg.textContent = d.error === "slow" ? "Too many requests. Please wait a little and try again."
        : d.error === "not_open" ? "Requests open soon."
        : d.error && d.error !== "server" ? "Something in the form doesn't look right. Check it and try again."
        : "Something went wrong. Please try again.";
    } catch { msg.textContent = "No connection. Please try again."; }
    send.disabled = false;
  });

  show();
  shopStatus.then(fromLink);
  window.addEventListener("hashchange", fromLink);
})();
