/*
  ============================================================
  AÚPA'S LETTER — the small server behind the sign-up box.
  ============================================================
  Ideas taken from Pepe's "Rondo" (and simplified for one person):
    - Double opt-in: an email only joins after its owner presses "Confirm" (link valid 48 hours).
    - Links in emails never act on a simple visit: they open a page with a button (mail scanners click links).
    - The same answer whether or not an email is already on the list (never reveal who subscribes).
    - Confirm links are stored only as fingerprints (SHA-256), so a database leak can't confirm anyone.
    - A hidden "honeypot" field and speed limits stop bots.
    - Every letter has a one-click unsubscribe link (also the standard one mail apps show).
    - Collect only the email. No IP address, no browser, no name, no tracking of opens or clicks.
    - Readers can leave, or leave and have their email deleted, on the same page.
    - Nothing can be sent until the mail key exists; every letter is sent by Aúpa pressing a button.

  Everything else (pages, photos) is served as plain files, exactly as before.

  Settings (Cloudflare → Workers → aupazalba → Settings → Variables and Secrets), set as SECRETS:
    RESEND_API_KEY  the key from resend.com (sending emails)
    DESK_PASSWORD   the password for the letter desk (aupazalba.com/desk)
    DESK_EMAIL      Aúpa's own email: test letters go here, and readers' replies go here
*/

const CONFIRM_HOURS = 48;          // a confirm link works this long
const PENDING_DAYS = 7;            // never-confirmed sign-ups are deleted after this
const KEEP_LEFT_DAYS = 3 * 365;    // a former reader's sign-up record is kept as proof of consent, then deleted
const SESSION_HOURS = 12;          // desk login lasts this long

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const p = url.pathname;
    try {
      if (p.startsWith("/api/letter/") || p.startsWith("/letter/") || p.startsWith("/api/desk/")) {
        await ensureSchema(env);
        if (p === "/api/letter/status") return json({ open: isOpen(env) });
        if (p === "/api/letter/subscribe" && request.method === "POST") return subscribe(request, env, url);
        if (p === "/letter/confirm") return confirmPage(request, env, url);
        if (p === "/letter/leave") return leavePage(request, env, url);
        if (p.startsWith("/api/desk/")) return desk(request, env, url);
        return page("Not found", "<p>This link doesn't exist.</p>", 404);
      }
      if (p.startsWith("/api/shop/")) {
        if (p === "/api/shop/status") return json({ open: isOpen(env), google: env.GOOGLE_CLIENT_ID || null });
        await ensureSchema(env);
        if (p === "/api/shop/request" && request.method === "POST") return printRequest(request, env, url);
        return json({ error: "not_found" }, 404);
      }
    } catch (e) {
      console.error(e && e.stack || e);
      if (p.startsWith("/api/")) return json({ error: "server" }, 500);
      return page("Something went wrong", "<p>Sorry, something went wrong. Please try again in a minute.</p>", 500);
    }
    return env.ASSETS.fetch(request);
  },

  // Once a day: delete what is no longer needed.
  async scheduled(event, env, ctx) {
    await ensureSchema(env);
    const now = Date.now();
    await env.DB.batch([
      env.DB.prepare("DELETE FROM tokens WHERE expires_at < ?").bind(now),
      env.DB.prepare("DELETE FROM throttle WHERE window_start < ?").bind(now - 2 * DAY),
      env.DB.prepare("DELETE FROM events WHERE reader_id IN (SELECT id FROM readers WHERE status='pending' AND created_at < ?)").bind(now - PENDING_DAYS * DAY),
      env.DB.prepare("DELETE FROM readers WHERE status='pending' AND created_at < ?").bind(now - PENDING_DAYS * DAY),
      env.DB.prepare("DELETE FROM deliveries WHERE reader_id IN (SELECT id FROM readers WHERE status='left' AND left_at < ?)").bind(now - KEEP_LEFT_DAYS * DAY),
      env.DB.prepare("DELETE FROM events WHERE reader_id IN (SELECT id FROM readers WHERE status='left' AND left_at < ?)").bind(now - KEEP_LEFT_DAYS * DAY),
      env.DB.prepare("DELETE FROM readers WHERE status='left' AND left_at < ?").bind(now - KEEP_LEFT_DAYS * DAY),
    ]);
  },
};

const DAY = 86400000;

// ---------- database (created automatically the first time) ----------
let schemaReady = false;
async function ensureSchema(env) {
  if (schemaReady) return;
  await env.DB.batch([
    env.DB.prepare(`CREATE TABLE IF NOT EXISTS readers (
      id INTEGER PRIMARY KEY, email TEXT UNIQUE NOT NULL, status TEXT NOT NULL,
      created_at INTEGER NOT NULL, confirmed_at INTEGER, left_at INTEGER, unsub_token TEXT UNIQUE)`),
    env.DB.prepare(`CREATE TABLE IF NOT EXISTS events (
      id INTEGER PRIMARY KEY, reader_id INTEGER NOT NULL, kind TEXT NOT NULL, at INTEGER NOT NULL)`),
    env.DB.prepare(`CREATE TABLE IF NOT EXISTS tokens (
      hash TEXT PRIMARY KEY, reader_id INTEGER NOT NULL, expires_at INTEGER NOT NULL, used_at INTEGER)`),
    env.DB.prepare(`CREATE TABLE IF NOT EXISTS throttle (
      key TEXT PRIMARY KEY, count INTEGER NOT NULL, window_start INTEGER NOT NULL)`),
    env.DB.prepare(`CREATE TABLE IF NOT EXISTS letters (
      id INTEGER PRIMARY KEY, fingerprint TEXT UNIQUE NOT NULL, subject TEXT NOT NULL, photo TEXT NOT NULL,
      body TEXT NOT NULL, created_at INTEGER NOT NULL, finished_at INTEGER)`),
    env.DB.prepare(`CREATE TABLE IF NOT EXISTS deliveries (
      letter_id INTEGER NOT NULL, reader_id INTEGER NOT NULL, sent_at INTEGER NOT NULL,
      PRIMARY KEY (letter_id, reader_id))`),
  ]);
  schemaReady = true;
}

const isOpen = env => Boolean(env.RESEND_API_KEY && env.DESK_EMAIL);

// ---------- sign-up ----------
async function subscribe(request, env, url) {
  if (!sameOrigin(request, url)) return json({ error: "origin" }, 403);
  if (!isOpen(env)) return json({ error: "not_open" }, 503);
  let data;
  try { data = await request.json(); } catch { return json({ error: "bad" }, 400); }
  // Honeypot: people never see this field; bots fill it. Answer "OK" so the bot learns nothing.
  if (data.website) return json({ ok: true });
  const email = String(data.email || "").trim().toLowerCase();
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return json({ error: "email" }, 400);

  const ip = request.headers.get("CF-Connecting-IP") || "?";
  if (!(await allow(env, "ip:" + await fingerprint(env, ip), 20, 3600000))) return json({ error: "slow" }, 429);
  if (!(await allow(env, "em:" + await fingerprint(env, email), 3, DAY))) return json({ ok: true });
  if (!(await allow(env, "confirm-mails", 50, DAY))) return json({ error: "slow" }, 429);

  const now = Date.now();
  const r = await env.DB.prepare("SELECT id, status FROM readers WHERE email = ?").bind(email).first();
  if (r && r.status === "active") return json({ ok: true }); // already a reader: same answer, nothing sent
  let id;
  if (r) {
    id = r.id;
    await env.DB.prepare("UPDATE readers SET status='pending', created_at=? WHERE id=?").bind(now, id).run();
    await log(env, id, r.status === "left" ? "returned" : "requested");
  } else {
    id = (await env.DB.prepare("INSERT INTO readers (email, status, created_at) VALUES (?, 'pending', ?) RETURNING id").bind(email, now).first()).id;
    await log(env, id, "requested");
  }
  const token = randomToken();
  await env.DB.prepare("INSERT INTO tokens (hash, reader_id, expires_at) VALUES (?, ?, ?)").bind(await sha256(token), id, now + CONFIRM_HOURS * 3600000).run();
  const link = `${siteUrl(env, url)}/letter/confirm?t=${token}`;
  const name = letterName(env);
  await sendEmails(env, [{
    to: email,
    subject: `Confirm: ${name}`,
    html: mailShell(env, url, `<p>Hi,</p><p>Someone (hopefully you) asked to get <strong>${esc(name)}</strong> at this address.</p>
      <p style="margin:28px 0"><a href="${link}" style="background:#d8b46a;color:#111;padding:12px 22px;border-radius:4px;text-decoration:none;font-weight:600">Yes, sign me up</a></p>
      <p>The link works for ${CONFIRM_HOURS} hours. If it wasn't you, just ignore this email and nothing happens.</p>`),
    text: `Hi,\n\nSomeone (hopefully you) asked to get ${name} at this address.\n\nTo confirm, open: ${link}\n\nThe link works for ${CONFIRM_HOURS} hours. If it wasn't you, ignore this email and nothing happens.\n\n— Aúpa`,
  }], `confirm-${id}-${now}`);
  return json({ ok: true });
}

async function confirmPage(request, env, url) {
  const token = url.searchParams.get("t") || "";
  const row = token && await env.DB.prepare(
    "SELECT t.hash, t.reader_id, t.expires_at, t.used_at, r.status FROM tokens t JOIN readers r ON r.id = t.reader_id WHERE t.hash = ?"
  ).bind(await sha256(token)).first();
  const bad = !row || row.used_at || row.expires_at < Date.now();
  if (request.method !== "POST") {
    if (bad) return page("Link expired", `<p>This link has expired or was already used.</p><p><a href="/#letter">Sign up again</a></p>`);
    return page("One last step", `<p>Press the button to start getting <strong>${esc(letterName(env))}</strong>.</p>
      <form method="post"><button>Confirm</button></form>`);
  }
  if (!sameOrigin(request, url)) return page("Not allowed", "<p>Please use the button on the page.</p>", 403);
  if (bad) return page("Link expired", `<p>This link has expired or was already used.</p><p><a href="/#letter">Sign up again</a></p>`);
  const now = Date.now();
  await env.DB.batch([
    env.DB.prepare("UPDATE readers SET status='active', confirmed_at=?, left_at=NULL, unsub_token=? WHERE id=?").bind(now, randomToken(), row.reader_id),
    env.DB.prepare("UPDATE tokens SET used_at=? WHERE reader_id=?").bind(now, row.reader_id), // kills older links too
    env.DB.prepare("INSERT INTO events (reader_id, kind, at) VALUES (?, 'confirmed', ?)").bind(row.reader_id, now),
  ]);
  return page("You're in", `<p>Thank you. The next letter will reach your inbox.</p><p><a href="/">Back to the site</a></p>`);
}

// ---------- leaving ----------
async function leavePage(request, env, url) {
  const u = url.searchParams.get("u") || "";
  const r = u && await env.DB.prepare("SELECT id, status FROM readers WHERE unsub_token = ?").bind(u).first();
  if (request.method !== "POST") {
    if (!r) return page("Already done", "<p>This address is no longer on the list.</p>");
    return page("Leave the letter?", `<p>You won't get any more letters.</p>
      <form method="post"><button name="do" value="leave">Unsubscribe</button></form>
      <form method="post"><button name="do" value="delete" class="quiet">Unsubscribe and delete my email</button></form>`);
  }
  // A POST may come from the button above, or from a mail app's own "Unsubscribe" (RFC 8058).
  const form = await request.formData().catch(() => new FormData());
  const oneClick = form.get("List-Unsubscribe") === "One-Click";
  if (!oneClick && !sameOrigin(request, url)) return page("Not allowed", "<p>Please use the button on the page.</p>", 403);
  if (r) {
    const now = Date.now();
    if (form.get("do") === "delete") {
      await env.DB.batch([
        env.DB.prepare("DELETE FROM deliveries WHERE reader_id=?").bind(r.id),
        env.DB.prepare("DELETE FROM events WHERE reader_id=?").bind(r.id),
        env.DB.prepare("DELETE FROM tokens WHERE reader_id=?").bind(r.id),
        env.DB.prepare("DELETE FROM readers WHERE id=?").bind(r.id),
      ]);
      return page("Deleted", "<p>You're off the list and your email has been deleted.</p>");
    }
    await env.DB.batch([
      env.DB.prepare("UPDATE readers SET status='left', left_at=?, unsub_token=NULL WHERE id=?").bind(now, r.id),
      env.DB.prepare("INSERT INTO events (reader_id, kind, at) VALUES (?, ?, ?)").bind(r.id, oneClick ? "left_one_click" : "left", now),
    ]);
  }
  if (oneClick) return new Response("OK");
  return page("You're off the list", "<p>You won't get any more letters. Thank you for reading.</p>");
}

// ---------- the letter desk (only Aúpa) ----------
async function desk(request, env, url) {
  const p = url.pathname;
  if (request.method === "POST" && !sameOrigin(request, url)) return json({ error: "origin" }, 403);

  if (p === "/api/desk/login" && request.method === "POST") {
    if (!env.DESK_PASSWORD) return json({ error: "no_password_set" }, 503);
    const ip = request.headers.get("CF-Connecting-IP") || "?";
    if (!(await allow(env, "login:" + await fingerprint(env, ip), 10, 3600000))) return json({ error: "slow" }, 429);
    const { password } = await request.json().catch(() => ({}));
    if (!(await sameSecret(String(password || ""), env.DESK_PASSWORD))) return json({ error: "wrong" }, 401);
    const exp = Date.now() + SESSION_HOURS * 3600000;
    const cookie = `desk=${exp}.${await hmac(env.DESK_PASSWORD, "desk:" + exp)}; Path=/api/desk; HttpOnly; Secure; SameSite=Strict; Max-Age=${SESSION_HOURS * 3600}`;
    return json({ ok: true }, 200, { "Set-Cookie": cookie });
  }
  if (!(await loggedIn(request, env))) return json({ error: "login" }, 401);

  if (p === "/api/desk/logout") return json({ ok: true }, 200, { "Set-Cookie": "desk=; Path=/api/desk; Max-Age=0" });

  if (p === "/api/desk/status") {
    const counts = await env.DB.prepare("SELECT status, COUNT(*) n FROM readers GROUP BY status").all();
    const letters = await env.DB.prepare(
      "SELECT l.id, l.subject, l.photo, l.created_at, l.finished_at, (SELECT COUNT(*) FROM deliveries d WHERE d.letter_id = l.id) sent FROM letters l ORDER BY l.id DESC LIMIT 20"
    ).all();
    const c = Object.fromEntries(counts.results.map(r => [r.status, r.n]));
    return json({ open: isOpen(env), readers: c.active || 0, waiting: c.pending || 0, left: c.left || 0,
      todayLeft: await sendsLeftToday(env), letters: letters.results });
  }

  if (request.method !== "POST") return json({ error: "method" }, 405);
  const body = await request.json().catch(() => ({}));

  if (p === "/api/desk/test" || p === "/api/desk/send") {
    if (!isOpen(env)) return json({ error: "not_open" }, 503);
    const letter = cleanLetter(body);
    if (letter.error) return json(letter, 400);
    if (p === "/api/desk/test") {
      await sendEmails(env, [letterEmail(env, url, letter, env.DESK_EMAIL, null)], null, "[TEST] ");
      return json({ ok: true, to: env.DESK_EMAIL });
    }
    if (body.confirm !== "SEND") return json({ error: "type SEND" }, 400);
    const fingerprint = await sha256(JSON.stringify([letter.subject, letter.photo, letter.body]));
    const ins = await env.DB.prepare("INSERT OR IGNORE INTO letters (fingerprint, subject, photo, body, created_at) VALUES (?, ?, ?, ?, ?) RETURNING id")
      .bind(fingerprint, letter.subject, letter.photo, letter.body, Date.now()).first();
    if (!ins) return json({ error: "already_sent" }, 409); // the exact same letter can never go out twice
    return json(await sendRound(env, url, ins.id));
  }

  if (p === "/api/desk/continue") {
    const id = Number(body.id);
    const l = await env.DB.prepare("SELECT id FROM letters WHERE id=? AND finished_at IS NULL").bind(id).first();
    if (!l) return json({ error: "nothing_to_continue" }, 404);
    return json(await sendRound(env, url, id));
  }
  return json({ error: "unknown" }, 404);
}

// Sends one letter to every active reader who hasn't had it yet, within today's allowance.
// Resend's free plan allows 100 emails a day; DAILY_LIMIT keeps a few spare for confirmation emails.
async function sendRound(env, url, letterId) {
  const l = await env.DB.prepare("SELECT * FROM letters WHERE id=?").bind(letterId).first();
  let allowance = await sendsLeftToday(env);
  let sent = 0;
  while (allowance > 0) {
    const batch = (await env.DB.prepare(
      "SELECT id, email, unsub_token FROM readers WHERE status='active' AND id NOT IN (SELECT reader_id FROM deliveries WHERE letter_id=?) ORDER BY id LIMIT ?"
    ).bind(letterId, Math.min(100, allowance)).all()).results;
    if (!batch.length) break;
    // Same key if this exact group is retried, so Resend never delivers it twice.
    await sendEmails(env, batch.map(r => letterEmail(env, url, l, r.email, r.unsub_token)), `letter-${letterId}-${batch[0].id}-${batch.length}`);
    const now = Date.now();
    await env.DB.batch(batch.map(r => env.DB.prepare("INSERT OR IGNORE INTO deliveries (letter_id, reader_id, sent_at) VALUES (?, ?, ?)").bind(letterId, r.id, now)));
    await countSends(env, batch.length);
    allowance -= batch.length;
    sent += batch.length;
  }
  const remaining = (await env.DB.prepare(
    "SELECT COUNT(*) n FROM readers WHERE status='active' AND id NOT IN (SELECT reader_id FROM deliveries WHERE letter_id=?)"
  ).bind(letterId).first()).n;
  if (!remaining) await env.DB.prepare("UPDATE letters SET finished_at=? WHERE id=?").bind(Date.now(), letterId).run();
  return { ok: true, sent, remaining };
}

function cleanLetter(b) {
  const subject = String(b.subject || "").trim();
  const photo = String(b.photo || "").trim();
  const body = String(b.body || "").replace(/\r/g, "").trim();
  if (!subject || subject.length > 120) return { error: "subject" };
  if (!/^[a-z0-9-]+\.jpg$/.test(photo)) return { error: "photo" };
  if (!body || body.length > 5000) return { error: "body" };
  return { subject, photo, body };
}

function letterEmail(env, url, l, to, unsubToken) {
  const site = siteUrl(env, url);
  const leave = unsubToken ? `${site}/letter/leave?u=${unsubToken}` : `${site}/letter/leave`;
  const paras = l.body.split(/\n{2,}/).map(p => `<p style="margin:0 0 16px">${esc(p).replace(/\n/g, "<br>")}</p>`).join("");
  return {
    to,
    subject: l.subject,
    headers: { "List-Unsubscribe": `<${leave}>`, "List-Unsubscribe-Post": "List-Unsubscribe=One-Click" },
    html: mailShell(env, url, `<img src="${site}/images/m/${l.photo}" alt="" width="560" style="display:block;width:100%;max-width:560px;height:auto;border-radius:4px;margin:0 0 24px">
      ${paras}<p style="margin:24px 0 0">— Aúpa</p>`,
      `You get this because you signed up at ${esc(site.replace(/^https?:\/\//, ""))}. Just hit reply to write back.<br><a href="${leave}" style="color:#7d5a17">Unsubscribe</a>`),
    text: `${l.body}\n\n— Aúpa\n\n${site}/images/m/${l.photo}\n\nUnsubscribe: ${leave}`,
  };
}

function mailShell(env, url, inner, footer = "", label = letterName(env)) {
  const site = siteUrl(env, url);
  return `<!DOCTYPE html><html><body style="margin:0;background:#f3efe7;padding:24px 12px">
  <div style="max-width:560px;margin:0 auto;background:#fff;padding:28px 24px;border-radius:6px;font-family:Georgia,'Times New Roman',serif;font-size:17px;line-height:1.6;color:#1a1a1a">
  <p style="margin:0 0 20px;font-size:13px;letter-spacing:.2em;text-transform:uppercase;color:#7d5a17"><a href="${site}" style="color:#7d5a17;text-decoration:none">${esc(label)}</a></p>
  ${inner}
  ${footer ? `<p style="margin:32px 0 0;padding-top:16px;border-top:1px solid #eee;font-family:Arial,sans-serif;font-size:12px;color:#888">${footer}</p>` : ""}
  </div></body></html>`;
}

// ---------- Shop: someone asks to buy a print ----------
// The Shop page sends up to 3 photos, each "print" (a size) or "digital", plus name, age, what they like
// about it and an optional note. With GOOGLE_CLIENT_ID set, they must sign in with Google and the email
// address comes from Google (so it is really theirs). Nothing is stored: it becomes one email to Aúpa
// (DESK_EMAIL), and "Reply" goes straight to the buyer.
const SHOP_MAX = 3;
// Same prices as shop.js (SIZES): change both together.
const SHOP_SIZES = { small: "Small print (13 × 18 cm), ₹1,000", a4: "A4 print (21 × 30 cm), ₹2,000", a3: "A3 print (30 × 42 cm), ₹3,500", custom: "Print, customisable (see the note)" };
async function printRequest(request, env, url) {
  if (!sameOrigin(request, url)) return json({ error: "origin" }, 403);
  if (!isOpen(env)) return json({ error: "not_open" }, 503);
  let d;
  try { d = await request.json(); } catch { return json({ error: "bad" }, 400); }
  if (!d || typeof d !== "object") return json({ error: "bad" }, 400);
  if (d.website) return json({ ok: true }); // honeypot
  const clean = (v, max) => String(v ?? "").replace(/[\u0000-\u0008\u000b-\u001f\u007f]/g, "").trim().slice(0, max);
  const name = clean(d.name, 80).replace(/\s+/g, " ");
  const age = Number(clean(d.age, 3));
  const why = clean(d.why, 2000);
  const custom = clean(d.custom, 2000);
  const items = Array.isArray(d.items) ? d.items.slice(0, SHOP_MAX + 1).map(x => ({
    photo: String(x && x.photo || ""), kind: x && x.kind === "digital" ? "digital" : "print", size: String(x && x.size || ""),
  })) : [];
  if (!name) return json({ error: "name" }, 400);
  if (!Number.isInteger(age) || age < 1 || age > 120) return json({ error: "age" }, 400);
  if (!why) return json({ error: "why" }, 400);
  if (!items.length || items.length > SHOP_MAX || new Set(items.map(x => x.photo)).size !== items.length
    || !items.every(x => /^[a-z0-9-]{1,80}\.jpg$/.test(x.photo) && (x.kind === "digital" || SHOP_SIZES[x.size]))) return json({ error: "photos" }, 400);
  const isCustom = items.some(x => x.kind === "print" && x.size === "custom");
  if (isCustom && !custom) return json({ error: "custom" }, 400);
  // Only real photos on the site (their small copy must exist)
  for (const x of items) {
    const r = await env.ASSETS.fetch(new Request(`${url.origin}/images/s/${x.photo}`, { method: "HEAD" }));
    if (!r.ok) return json({ error: "photos" }, 400);
  }
  const ip = request.headers.get("CF-Connecting-IP") || "?";
  if (!(await allow(env, "shop-ip:" + await fingerprint(env, ip), 5, 3600000))) return json({ error: "slow" }, 429);

  // Their email: from Google when sign-in is on, otherwise what they typed
  let email, google = false;
  if (env.GOOGLE_CLIENT_ID) {
    email = await googleEmail(env, String(d.credential || ""));
    if (!email) return json({ error: "signin" }, 401);
    google = true;
  } else {
    email = clean(d.email, 254).toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return json({ error: "email" }, 400);
  }
  if (!(await allow(env, "shop-em:" + await fingerprint(env, email), 5, DAY))) return json({ error: "slow" }, 429);
  if (!(await allow(env, "shop-mails", 40, DAY))) return json({ error: "slow" }, 429);

  const site = siteUrl(env, url);
  const one = items.length === 1;
  const who = `${name}, ${age}`;
  const what = x => x.kind === "digital" ? "Digital file (price to agree)" : SHOP_SIZES[x.size];
  const rows = items.map(x => `<tr><td style="padding:0 14px 12px 0;vertical-align:top;width:96px">
      <a href="${site}/images/${x.photo}"><img src="${site}/images/s/${x.photo}" width="96" height="96" alt="${esc(x.photo)}" style="display:block;width:96px;height:96px;object-fit:cover;border:0"></a></td>
      <td style="padding:0 0 12px;vertical-align:top;font-family:Arial,sans-serif;font-size:14px;color:#333"><strong>${esc(what(x))}</strong><br><span style="font-size:12px;color:#888">${esc(x.photo)}</span></td></tr>`).join("");
  const label = (t) => `<p style="margin:0 0 6px;font-size:13px;letter-spacing:.12em;text-transform:uppercase;color:#7d5a17">${t}</p>`;
  const first = esc(name.split(" ")[0]);
  const html = mailShell(env, url, `
    <p style="margin:0 0 18px"><strong>${esc(who)}</strong>, wants ${one ? "this photo" : `these ${items.length} photos`} from your image bank${isCustom ? ", <strong>customisable</strong>" : ""}.</p>
    <table role="presentation" cellpadding="0" cellspacing="0" style="margin:0 0 14px">${rows}</table>
    ${label("Wants it because")}
    <p style="margin:0 0 22px;white-space:pre-wrap">${esc(why)}</p>
    ${custom ? `${label(isCustom ? "Customisable: what they'd like" : "Also says")}<p style="margin:0 0 22px;white-space:pre-wrap">${esc(custom)}</p>` : ""}
    <p style="margin:0;font-family:Arial,sans-serif;font-size:14px;color:#444">Email: <a href="mailto:${esc(email)}" style="color:#7d5a17">${esc(email)}</a>${google ? " (signed in with Google)" : ""}<br>Press Reply to write to ${first}.</p>`,
    "Sent from the Shop page on your website. No payment was taken.", "Aúpa · Shop");
  const text = `${who}, wants ${one ? "this photo" : `these ${items.length} photos`} from your image bank${isCustom ? ", customisable" : ""}:\n\n` +
    items.map(x => `${x.photo}: ${what(x)}\n${site}/images/${x.photo}`).join("\n\n") +
    `\n\nWants it because:\n${why}\n` + (custom ? `\n${isCustom ? "Customisable: what they'd like" : "Also says"}:\n${custom}\n` : "") +
    `\nEmail: ${email}${google ? " (signed in with Google)" : ""}. Press Reply to write to them.`;
  const subject = `${who}, wants ${one ? "a photo" : `${items.length} photos`}${isCustom ? " (customisable)" : ""}`.replace(/[\r\n]/g, " ");
  await sendEmails(env, [{ to: env.DESK_EMAIL, reply_to: email, subject, html, text }]);
  return json({ ok: true });
}

// Checks a "Sign in with Google" token with Google and gives back the person's email, or null.
async function googleEmail(env, token) {
  if (!/^[\w-]+\.[\w-]+\.[\w-]+$/.test(token) || token.length > 4096) return null;
  const base = env.GOOGLE_TOKENINFO_URL || "https://oauth2.googleapis.com/tokeninfo";
  const r = await fetch(`${base}?id_token=${encodeURIComponent(token)}`);
  if (!r.ok) return null;
  const t = await r.json().catch(() => ({}));
  const ok = t.aud === env.GOOGLE_CLIENT_ID && ["accounts.google.com", "https://accounts.google.com"].includes(t.iss)
    && (t.email_verified === true || t.email_verified === "true") && Number(t.exp) * 1000 > Date.now() && typeof t.email === "string";
  return ok ? t.email.toLowerCase() : null;
}

// ---------- sending (Resend) ----------
async function sendEmails(env, emails, idempotencyKey, prefix = "") {
  const from = env.LETTER_FROM || "Aúpa <letter@aupazalba.com>";
  const payload = emails.map(e => ({ from, to: [e.to], reply_to: e.reply_to || env.DESK_EMAIL, subject: prefix + e.subject, html: e.html, text: e.text, headers: e.headers }));
  const headers = { "Authorization": `Bearer ${env.RESEND_API_KEY}`, "Content-Type": "application/json" };
  if (idempotencyKey) headers["Idempotency-Key"] = idempotencyKey;
  const res = await fetch(env.RESEND_API_URL || "https://api.resend.com/emails/batch", { method: "POST", headers, body: JSON.stringify(payload) });
  if (!res.ok) throw new Error(`Resend ${res.status}: ${(await res.text()).slice(0, 300)}`);
}

async function sendsLeftToday(env) {
  const limit = Number(env.DAILY_LIMIT || 90);
  const row = await env.DB.prepare("SELECT count, window_start FROM throttle WHERE key='letter-sends'").first();
  const today = Math.floor(Date.now() / DAY) * DAY;
  return row && row.window_start === today ? Math.max(0, limit - row.count) : limit;
}
async function countSends(env, n) {
  const today = Math.floor(Date.now() / DAY) * DAY;
  await env.DB.prepare(`INSERT INTO throttle (key, count, window_start) VALUES ('letter-sends', ?, ?)
    ON CONFLICT(key) DO UPDATE SET count = CASE WHEN window_start = excluded.window_start THEN count + excluded.count ELSE excluded.count END,
    window_start = excluded.window_start`).bind(n, today).run();
}

// ---------- small helpers ----------
async function allow(env, key, max, windowMs) {
  const now = Date.now();
  const row = await env.DB.prepare(`INSERT INTO throttle (key, count, window_start) VALUES (?, 1, ?)
    ON CONFLICT(key) DO UPDATE SET count = CASE WHEN window_start < ? THEN 1 ELSE count + 1 END,
    window_start = CASE WHEN window_start < ? THEN ? ELSE window_start END RETURNING count`)
    .bind(key, now, now - windowMs, now - windowMs, now).first();
  return row.count <= max;
}
// Speed-limit keys: IP addresses and emails scrambled with a server-only secret, so the
// short-lived throttle rows can't be turned back into an address (a plain SHA-256 of an IP can).
const fingerprint = async (env, s) => (await hmac(env.RESEND_API_KEY || env.DESK_PASSWORD || "unset", "throttle:" + s)).slice(0, 32);
const log = (env, id, kind) => env.DB.prepare("INSERT INTO events (reader_id, kind, at) VALUES (?, ?, ?)").bind(id, kind, Date.now()).run();
const letterName = env => env.LETTER_NAME || "Aúpa's letter";
const siteUrl = (env, url) => env.SITE_URL || url.origin;

function sameOrigin(request, url) {
  // Some browsers and in-app email browsers send "Origin: null" for a form on the page itself,
  // so fall back to Sec-Fetch-Site; a forged form on another site is still refused.
  const o = request.headers.get("Origin");
  if (o && o !== "null") return o === url.origin;
  return (request.headers.get("Sec-Fetch-Site") || "same-origin") === "same-origin";
}
async function loggedIn(request, env) {
  if (!env.DESK_PASSWORD) return false;
  const m = /(?:^|;\s*)desk=(\d+)\.([a-f0-9]+)/.exec(request.headers.get("Cookie") || "");
  if (!m || Number(m[1]) < Date.now()) return false;
  return sameSecret(m[2], await hmac(env.DESK_PASSWORD, "desk:" + m[1]));
}
async function sameSecret(a, b) { // compares without leaking timing
  const [x, y] = await Promise.all([sha256(a), sha256(b)]);
  let d = 0;
  for (let i = 0; i < x.length; i++) d |= x.charCodeAt(i) ^ y.charCodeAt(i);
  return d === 0;
}
function randomToken() {
  const b = crypto.getRandomValues(new Uint8Array(24));
  return btoa(String.fromCharCode(...b)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
const hex = buf => [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, "0")).join("");
async function sha256(s) { return hex(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s))); }
async function hmac(key, msg) {
  const k = await crypto.subtle.importKey("raw", new TextEncoder().encode(key), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return hex(await crypto.subtle.sign("HMAC", k, new TextEncoder().encode(msg)));
}
function esc(s) { return String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]); }

const SECURITY = {
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "same-origin", // "no-referrer" made browsers send Origin: null and the Confirm button failed
  "X-Robots-Tag": "noindex, nofollow",
  "Strict-Transport-Security": "max-age=31536000",
  "Cache-Control": "no-store",
};
function json(obj, status = 200, extra = {}) {
  return new Response(JSON.stringify(obj), { status, headers: { "Content-Type": "application/json", ...SECURITY, ...extra } });
}
function page(title, inner, status = 200) {
  const html = `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)} — Aúpa</title><link rel="icon" href="/favicon.svg" type="image/svg+xml">
<style>
@font-face{font-family:"Cormorant Garamond";font-weight:600;src:url(/fonts/cormorant-garamond-latin-600-normal.woff2) format("woff2")}
@font-face{font-family:Inter;font-weight:300;src:url(/fonts/inter-latin-300-normal.woff2) format("woff2")}
body{margin:0;min-height:100vh;display:grid;place-items:center;background:#111;color:#eee;font:300 17px/1.7 Inter,system-ui,sans-serif;padding:24px;box-sizing:border-box}
main{max-width:440px;text-align:center}h1{font:600 2.4rem/1.1 "Cormorant Garamond",Georgia,serif;color:#d8b46a;margin:0 0 1rem}
a{color:#d8b46a}form{margin:1.2rem 0 0}button{font:inherit;cursor:pointer;background:#d8b46a;color:#111;border:0;padding:.8rem 1.6rem;border-radius:3px;letter-spacing:.1em;text-transform:uppercase;font-size:.8rem}
button.quiet{background:none;color:#aaa;text-decoration:underline;text-transform:none;letter-spacing:0;padding:.4rem}
</style></head><body><main><h1>${esc(title)}</h1>${inner}</main></body></html>`;
  return new Response(html, { status, headers: { "Content-Type": "text/html; charset=utf-8", ...SECURITY,
    "Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'; font-src 'self'; img-src 'self'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'" } });
}
