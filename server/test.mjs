// Self-check for the local backend: `node server/test.mjs`
// Spawns the server on a test port with a temp data file, asserts the API, kills it.
import { spawn } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const PORT = 8799;
const BASE = `http://127.0.0.1:${PORT}`;
const dataDir = mkdtempSync(join(tmpdir(), "snackhub-test-"));

const server = spawn(process.execPath, [join(import.meta.dirname, "index.mjs")], {
  env: { ...process.env, PORT: String(PORT), SNACKHUB_DATA: join(dataDir, "data.json") },
  stdio: "ignore",
});

const wait = (ms) => new Promise((r) => setTimeout(r, ms));
let failures = 0;
const check = (name, ok, extra = "") => {
  if (!ok) failures++;
  console.log(`${ok ? "PASS" : "FAIL"} ${name}${ok || !extra ? "" : ` — ${extra}`}`);
};

const call = async (path, options = {}) => {
  const res = await fetch(BASE + path, {
    ...options,
    headers: { "Content-Type": "application/json", ...options.headers },
  });
  return { status: res.status, body: await res.json().catch(() => ({})) };
};

try {
  for (let i = 0; i < 50; i++) {
    try {
      const { status } = await call("/api/auth/session");
      if (status === 200) break;
    } catch {}
    await wait(100);
  }

  // auth: seeded admin, bad password, signup, session
  const login = await call("/api/auth/login", {
    method: "POST",
    body: JSON.stringify({ email: "admin@example.com", password: "admin123" }),
  });
  check("admin login", login.status === 200 && login.body.session?.user?.email === "admin@example.com");

  const bad = await call("/api/auth/login", {
    method: "POST",
    body: JSON.stringify({ email: "admin@example.com", password: "wrong" }),
  });
  check("wrong password rejected", bad.status === 401);

  const signup = await call("/api/auth/signup", {
    method: "POST",
    body: JSON.stringify({ email: "new@example.com", password: "secret123" }),
  });
  check("signup returns session", signup.status === 201 && !!signup.body.session?.access_token);

  const token = signup.body.session.access_token;
  const session = await call("/api/auth/session", {
    headers: { Authorization: `Bearer ${token}` },
  });
  check("session round-trip", session.body.session?.user?.email === "new@example.com");

  const roles = await call(`/api/user_roles?user_id=${login.body.session.user.id}&role=admin`);
  check("admin role lookup", Array.isArray(roles.body) && roles.body.length === 1);

  // orders: create, list, filter by transaction, invalid rejected
  const order = {
    transaction_id: "TXNTEST1",
    payment_method: "UPI",
    total: 110,
    items: [{ name: "Popcorn", quantity: 1, price: 60, subtotal: 60 }],
  };
  const created = await call("/api/orders", { method: "POST", body: JSON.stringify(order) });
  check("create order", created.status === 201 && !!created.body.id && !!created.body.created_at);

  const invalid = await call("/api/orders", {
    method: "POST",
    body: JSON.stringify({ transaction_id: "", total: -1 }),
  });
  check("invalid order rejected", invalid.status === 400);

  const list = await call("/api/orders?order=created_at&ascending=false");
  check("list orders", Array.isArray(list.body) && list.body.length === 1);

  const filtered = await call("/api/orders?transaction_id=TXNTEST1");
  check("filter by transaction_id", filtered.body.length === 1 && filtered.body[0].total === 110);

  const missing = await call("/api/orders?transaction_id=NOPE");
  check("missing transaction returns empty", Array.isArray(missing.body) && missing.body.length === 0);

  const notFound = await call("/api/nope");
  check("unknown route 404", notFound.status === 404);
} catch (err) {
  failures++;
  console.log(`FAIL unexpected error — ${err.message}`);
} finally {
  server.kill();
  rmSync(dataDir, { recursive: true, force: true });
}

console.log(failures === 0 ? "ALL PASS" : `${failures} FAILED`);
process.exit(failures === 0 ? 0 : 1);
