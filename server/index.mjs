// SnackHub local backend: orders API + admin auth, JSON storage, no dependencies.
// Run with `npm run server` (node server/index.mjs).
import { createServer } from "node:http";
import { randomBytes, randomUUID, scryptSync, timingSafeEqual } from "node:crypto";
import { existsSync, readFileSync, renameSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";

const PORT = Number(process.env.PORT) || 8787;
const ROOT = dirname(fileURLToPath(import.meta.url));
const DATA_FILE = process.env.SNACKHUB_DATA || join(ROOT, "data.json");
const DIST = join(ROOT, "..", "dist");
const READ_TABLES = new Set(["orders", "user_roles"]);

// --- storage ---------------------------------------------------------------

const load = () => {
  if (!existsSync(DATA_FILE)) return { users: [], roles: [], orders: [], sessions: {} };
  return JSON.parse(readFileSync(DATA_FILE, "utf8"));
};

let db = load();

const save = () => {
  mkdirSync(dirname(DATA_FILE), { recursive: true });
  const tmp = `${DATA_FILE}.tmp`;
  writeFileSync(tmp, JSON.stringify(db, null, 2));
  renameSync(tmp, DATA_FILE);
};

const hashPassword = (password, salt) =>
  scryptSync(password, salt, 32).toString("hex");

const verifyPassword = (password, stored) => {
  const [salt, hash] = stored.split(":");
  const candidate = Buffer.from(hashPassword(password, salt), "hex");
  const expected = Buffer.from(hash, "hex");
  return candidate.length === expected.length && timingSafeEqual(candidate, expected);
};

const createUser = (email, password) => {
  const salt = randomBytes(16).toString("hex");
  const user = { id: randomUUID(), email, pass: `${salt}:${hashPassword(password, salt)}` };
  db.users.push(user);
  return user;
};

// Seed: first admin account (override via env before first run).
const ADMIN_EMAIL = process.env.ADMIN_EMAIL || "admin@example.com";
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "admin123";
if (!db.users.some((u) => u.email === ADMIN_EMAIL)) {
  const admin = createUser(ADMIN_EMAIL, ADMIN_PASSWORD);
  db.roles.push({ user_id: admin.id, role: "admin" });
  save();
}

// --- helpers ---------------------------------------------------------------

const json = (res, code, body) => {
  res.writeHead(code, {
    "Content-Type": "application/json",
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers": "Content-Type, Authorization",
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  });
  res.end(JSON.stringify(body));
};

const readBody = (req) =>
  new Promise((resolve, reject) => {
    let data = "";
    req.on("data", (chunk) => {
      data += chunk;
      if (data.length > 1e6) reject(new Error("Body too large"));
    });
    req.on("end", () => {
      try {
        resolve(data ? JSON.parse(data) : {});
      } catch {
        reject(new Error("Invalid JSON"));
      }
    });
    req.on("error", reject);
  });

const userFromRequest = (req) => {
  const token = (req.headers.authorization || "").replace(/^Bearer /, "");
  const session = token && db.sessions[token];
  if (!session) return null;
  return db.users.find((u) => u.id === session.user_id) || null;
};

const publicUser = (user) => ({ id: user.id, email: user.email });
const openSession = (user) => {
  const token = randomBytes(24).toString("hex");
  db.sessions[token] = { user_id: user.id, created_at: new Date().toISOString() };
  save();
  return { access_token: token, user: publicUser(user) };
};

// --- routes ----------------------------------------------------------------

const handleAuth = async (req, res, path) => {
  if (req.method === "POST" && path === "/api/auth/signup") {
    const { email, password } = await readBody(req);
    if (!email?.includes("@") || (password || "").length < 6) {
      return json(res, 400, { error: "Enter a valid email and a password of 6+ characters" });
    }
    if (db.users.some((u) => u.email === email)) {
      return json(res, 400, { error: "An account with this email already exists" });
    }
    return json(res, 201, { session: openSession(createUser(email, password)) });
  }

  if (req.method === "POST" && path === "/api/auth/login") {
    const { email, password } = await readBody(req);
    const user = db.users.find((u) => u.email === email);
    if (!user || !verifyPassword(password || "", user.pass)) {
      return json(res, 401, { error: "Invalid email or password" });
    }
    return json(res, 200, { session: openSession(user) });
  }

  if (req.method === "POST" && path === "/api/auth/logout") {
    const token = (req.headers.authorization || "").replace(/^Bearer /, "");
    delete db.sessions[token];
    save();
    return json(res, 200, {});
  }

  if (req.method === "GET" && path === "/api/auth/session") {
    const user = userFromRequest(req);
    return json(res, 200, {
      session: user ? { access_token: "", user: publicUser(user) } : null,
    });
  }

  return false;
};

const handleTable = (req, res, table, url) => {
  if (!READ_TABLES.has(table)) return json(res, 404, { error: "Unknown table" });

  if (req.method === "GET") {
    let rows = [...(table === "user_roles" ? db.roles : db.orders)];
    for (const [key, value] of url.searchParams) {
      if (["order", "ascending", "limit"].includes(key)) continue;
      rows = rows.filter((row) => String(row[key]) === value);
    }
    const order = url.searchParams.get("order");
    if (order) {
      const ascending = url.searchParams.get("ascending") !== "false";
      rows.sort((a, b) => {
        const [x, y] = [a[order], b[order]];
        return (x < y ? -1 : x > y ? 1 : 0) * (ascending ? 1 : -1);
      });
    }
    const limit = url.searchParams.get("limit");
    if (limit) rows = rows.slice(0, Number(limit));
    return json(res, 200, rows);
  }

  if (req.method === "POST" && table === "orders") {
    return readBody(req).then((body) => {
      const { transaction_id, payment_method, total, items } = body;
      if (
        typeof transaction_id !== "string" || !transaction_id ||
        typeof payment_method !== "string" ||
        typeof total !== "number" || total < 0 ||
        !Array.isArray(items) || !items.length
      ) {
        return json(res, 400, { error: "Invalid order" });
      }
      const row = { id: randomUUID(), created_at: new Date().toISOString(), ...body };
      db.orders.push(row);
      save();
      return json(res, 201, row);
    });
  }

  return json(res, 405, { error: "Method not allowed" });
};

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".ico": "image/x-icon",
  ".json": "application/json",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
};

const serveStatic = (req, res, pathname) => {
  if (req.method !== "GET" && req.method !== "HEAD") return false;
  const clean = decodeURIComponent(pathname.split("?")[0]);
  const file = normalize(join(DIST, clean === "/" ? "index.html" : clean));
  // prevent path traversal outside dist
  if (!file.startsWith(normalize(DIST))) return false;
  const target = existsSync(file) && !file.endsWith("/") ? file : null;
  const index = join(DIST, "index.html");
  const resolved = target || (existsSync(index) ? index : null); // SPA fallback
  if (!resolved) return false;
  const body = readFileSync(resolved);
  const ext = extname(resolved).toLowerCase();
  const cache = ext && ext !== ".html" ? "public, max-age=31536000, immutable" : "no-cache";
  res.writeHead(200, {
    "Content-Type": MIME[ext] || "application/octet-stream",
    "Cache-Control": cache,
  });
  res.end(req.method === "HEAD" ? undefined : body);
  return true;
};

createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host || "localhost"}`);

  if (req.method === "OPTIONS") {
    return json(res, 204, {});
  }

  try {
    const authResponse = await handleAuth(req, res, url.pathname);
    if (authResponse !== false) return;

    const match = url.pathname.match(/^\/api\/([a-z_]+)$/);
    if (match) return handleTable(req, res, match[1], url);

    if (serveStatic(req, res, url.pathname)) return;
    return json(res, 404, { error: "Not found" });
  } catch (err) {
    return json(res, 400, { error: err.message || "Bad request" });
  }
}).listen(PORT, "0.0.0.0", () => {
  console.log(`SnackHub running on port ${PORT}`);
  console.log(`Admin login: ${ADMIN_EMAIL} / ${ADMIN_PASSWORD}`);
});
