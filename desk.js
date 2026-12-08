// Letter desk: write a letter, send yourself a test, then send it to everyone.
// The password is checked by the server (worker.js); this page holds no secrets.
const $ = s => document.querySelector(s);
const api = async (path, body) => {
  const r = await fetch("/api/desk/" + path, body ? { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) } : {});
  const d = await r.json().catch(() => ({}));
  return { ok: r.ok, status: r.status, ...d };
};
const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const ERR = {
  wrong: "Wrong password.", slow: "Too many tries. Wait an hour.", no_password_set: "No DESK_PASSWORD secret in Cloudflare yet.",
  subject: "Write a subject.", photo: "Choose a photo.", body: "Write the letter.", not_open: "Sending isn't switched on yet (Resend key missing).",
  already_sent: "This exact letter was already sent.", "type SEND": "Cancelled.", server: "Something went wrong. Try again in a minute.",
};
const say = (el, text, ok) => { el.textContent = text; el.className = "desk-msg" + (ok ? " ok" : ""); };

let photo = "";
function photos() {
  const all = [...(typeof IMAGE_BANK !== "undefined" ? IMAGE_BANK : []), ...(typeof ALBUMS !== "undefined" ? ALBUMS.flatMap(a => a.photos || []) : [])];
  const seen = new Set();
  // Only his own photos (images/...): sample photos from other sites cannot go in a letter.
  return all.map(p => p.src).filter(s => s && s.startsWith("images/") && !seen.has(s) && seen.add(s));
}
$("#pick").onclick = () => {
  const g = $("#grid");
  if (!g.children.length) g.innerHTML = photos().map(s => `<img loading="lazy" src="${esc(s.replace("images/", "images/s/"))}" data-src="${esc(s)}" alt="">`).join("");
  g.hidden = !g.hidden;
};
$("#grid").onclick = e => {
  const src = e.target.dataset && e.target.dataset.src;
  if (!src) return;
  photo = src.replace("images/", "");
  $("#chosen").src = src.replace("images/", "images/m/");
  $("#chosen").hidden = false;
  $("#grid").hidden = true;
  $("#pick").textContent = "Change photo";
};
const letter = () => ({ subject: $("#subject").value, photo, body: $("#body").value });

async function load() {
  const d = await api("status");
  if (d.status === 401) { $("#login").hidden = false; $("#app").hidden = true; return; }
  $("#login").hidden = true; $("#app").hidden = false;
  $("#not-open").hidden = d.open;
  $("#stats").innerHTML = `<div><b>${d.readers}</b><span>readers</span></div><div><b>${d.waiting}</b><span>not confirmed yet</span></div><div><b>${d.todayLeft}</b><span>emails left today</span></div>`;
  $("#letters").innerHTML = (d.letters || []).map(l => `<li><img src="images/s/${esc(l.photo)}" alt=""><div>${esc(l.subject)}
    <small>${new Date(l.created_at).toLocaleDateString()} · sent to ${l.sent}${l.finished_at ? "" : ` · <button class="btn quiet" data-continue="${l.id}">Send to the rest</button>`}</small></div></li>`).join("") || "<li>None yet.</li>";
}
$("#login").onsubmit = async e => {
  e.preventDefault();
  const d = await api("login", { password: $("#pw").value });
  if (d.ok) { $("#pw").value = ""; load(); } else say($("#login-msg"), ERR[d.error] || "Couldn't log in.");
};
$("#logout").onclick = async () => { await api("logout", {}); load(); };
$("#test").onclick = async () => {
  say($("#msg"), "Sending a test…");
  const d = await api("test", letter());
  say($("#msg"), d.ok ? `Test sent to ${d.to}. Check how it looks on your phone.` : ERR[d.error] || "Couldn't send.", d.ok);
};
$("#send").onclick = async () => {
  const typed = prompt("This sends the letter to all your readers. It can't be undone.\n\nType SEND to go ahead:");
  // Phone keyboards turn SEND into "Send" or add a space, so accept those too.
  if ((typed || "").trim().toUpperCase() !== "SEND") return say($("#msg"), typed === null ? "Cancelled. Nothing was sent." : "Cancelled: you need to type the word SEND. Nothing was sent.");
  say($("#msg"), "Sending…");
  const d = await api("send", { ...letter(), confirm: "SEND" });
  if (d.ok) {
    say($("#msg"), d.remaining ? `Sent to ${d.sent}. ${d.remaining} more tomorrow (daily limit): press "Send to the rest" then.` : `Sent to ${d.sent} readers. Done!`, true);
    if (!d.remaining) { $("#subject").value = ""; $("#body").value = ""; photo = ""; $("#chosen").hidden = true; $("#pick").textContent = "Choose a photo"; }
  } else say($("#msg"), ERR[d.error] || "Couldn't send.");
  load();
};
$("#letters").onclick = async e => {
  const id = e.target.dataset && e.target.dataset.continue;
  if (!id) return;
  const d = await api("continue", { id: Number(id) });
  say($("#msg"), d.ok ? `Sent to ${d.sent} more. ${d.remaining ? d.remaining + " still waiting." : "Done!"}` : ERR[d.error] || "Couldn't send.", d.ok);
  load();
};
load();
