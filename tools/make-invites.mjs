// Makes invites for the GitHub Pages site.
// Usage: node tools/make-invites.mjs <days until expiry> <how many | "Name 1" "Name 2" ...>
// Adds encrypted entries to docs/invites.json (safe to publish) and writes the links and prizes
// to private-invites.txt (never commit that file).
import { webcrypto as c } from "node:crypto";
import { readFileSync, writeFileSync, existsSync, appendFileSync } from "node:fs";
const PRIZES = [300, 300, 300, 500, 1000], SITE = "https://chimerakraken.github.io/pick-a-present/";
const file = new URL("../docs/invites.json", import.meta.url), secret = new URL("../private-invites.txt", import.meta.url);
const [days, ...rest] = process.argv.slice(2);
if (!(+days > 0) || !rest.length) { console.error("Usage: node tools/make-invites.mjs <days> <count | names...>"); process.exit(1); }
const names = rest.length === 1 && /^\d+$/.test(rest[0]) ? Array(+rest[0]).fill("") : rest;
const rand = n => { const max = Math.floor(2 ** 32 / n) * n; let x; do x = c.getRandomValues(new Uint32Array(1))[0]; while (x >= max); return x % n; };
const sha = t => c.subtle.digest("SHA-256", new TextEncoder().encode(t));
const all = existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : {};
const expires = Date.now() + days * 864e5, lines = [];
for (const name of names) {
  const code = Array.from({ length: 16 }, () => "abcdefghjkmnpqrstuvwxyz23456789"[rand(31)]).join(""), prize = PRIZES[rand(PRIZES.length)];
  const iv = c.getRandomValues(new Uint8Array(12)), key = await c.subtle.importKey("raw", await sha("key:" + code), "AES-GCM", false, ["encrypt"]);
  // Padded so the length gives nothing away.
  const body = new TextEncoder().encode(JSON.stringify({ name, prize }).padEnd(160));
  const ct = Buffer.from(await c.subtle.encrypt({ name: "AES-GCM", iv }, key, body));
  all[Buffer.from(await sha("id:" + code)).toString("hex")] = { expires, data: Buffer.concat([iv, ct]).toString("base64") };
  lines.push(`${name || "Invite " + (lines.length + 1)}\nPrize: ${prize} pesos\n${SITE}#gift-${code}\n`);
}
writeFileSync(file, JSON.stringify(all, null, 1) + "\n");
appendFileSync(secret, `Expires ${new Date(expires).toLocaleString("en-PH", { timeZone: "Asia/Manila", dateStyle: "medium", timeStyle: "short" })} (Manila time)\n\n${lines.join("\n")}\n`);
console.log(`Made ${names.length} invites. Links and prizes are in private-invites.txt.`);
