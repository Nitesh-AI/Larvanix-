const express = require("express");
const Database = require("better-sqlite3");
const path = require("path");
const fs = require("fs");

const app = express();
app.use(express.json({ limit: "1mb" }));

const PORT = process.env.PORT || 3000;
const ADMIN_KEY = process.env.ADMIN_KEY;
const BOT_API_KEY = process.env.BOT_API_KEY;
const DATA_DIR = process.env.DATA_DIR || path.join(__dirname, "data");
fs.mkdirSync(DATA_DIR, { recursive: true });

if (!ADMIN_KEY) {
  console.error("Missing ADMIN_KEY environment variable.");
  process.exit(1);
}

const db = new Database(path.join(DATA_DIR, "reports.db"));
db.pragma("journal_mode = WAL");
db.exec(`
  CREATE TABLE IF NOT EXISTS reports (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    lat REAL NOT NULL,
    lon REAL NOT NULL,
    photo TEXT NOT NULL,
    note TEXT DEFAULT '',
    reporter TEXT DEFAULT '',
    created INTEGER NOT NULL,
    status TEXT NOT NULL DEFAULT 'reported'
  )
`);

function requireAdmin(req, res, next) {
  if (req.get("X-Admin-Key") !== ADMIN_KEY) {
    return res.status(401).json({ error: "Unauthorized" });
  }
  next();
}

function requireBot(req, res, next) {
  if (!BOT_API_KEY || req.get("X-Bot-Key") !== BOT_API_KEY) {
    return res.status(401).json({ error: "Unauthorized" });
  }
  next();
}

app.use(express.static(path.join(__dirname, "public")));

app.get("/api/reports", requireAdmin, (req, res) => {
  const rows = db.prepare(`
    SELECT id, lat, lon, photo, note, reporter, created, status
    FROM reports ORDER BY created ASC
  `).all();
  res.json(rows);
});

app.patch("/api/reports/:id", requireAdmin, (req, res) => {
  const id = Number(req.params.id);
  const { status } = req.body || {};
  if (!Number.isInteger(id) || id < 1) return res.status(400).json({ error: "Invalid report ID" });
  if (!["reported", "inspected", "cleared"].includes(status)) {
    return res.status(400).json({ error: "Status must be reported, inspected, or cleared" });
  }
  const result = db.prepare("UPDATE reports SET status = ? WHERE id = ?").run(status, id);
  if (!result.changes) return res.status(404).json({ error: "Report not found" });
  res.json({ ok: true, id, status });
});

// WhatsApp bot or another trusted service can create a report using this endpoint.
// Required: lat, lon, photo (a publicly accessible image URL).
app.post("/api/reports", requireBot, (req, res) => {
  const body = req.body || {};
  const lat = Number(body.lat);
  const lon = Number(body.lon);
  const photo = typeof body.photo === "string" ? body.photo.trim() : "";
  if (!Number.isFinite(lat) || lat < -90 || lat > 90 ||
      !Number.isFinite(lon) || lon < -180 || lon > 180 ||
      !/^https?:\/\//i.test(photo)) {
    return res.status(400).json({ error: "Valid lat, lon, and an http(s) photo URL are required" });
  }
  const note = typeof body.note === "string" ? body.note.slice(0, 2000) : "";
  const reporter = typeof body.reporter === "string" ? body.reporter.slice(-4) : "";
  const created = Number.isInteger(Number(body.created)) ? Number(body.created) : Math.floor(Date.now() / 1000);
  const result = db.prepare(`
    INSERT INTO reports (lat, lon, photo, note, reporter, created, status)
    VALUES (?, ?, ?, ?, ?, ?, 'reported')
  `).run(lat, lon, photo, note, reporter, created);
  res.status(201).json({ ok: true, id: Number(result.lastInsertRowid) });
});

app.get("/health", (req, res) => res.json({ ok: true }));

app.listen(PORT, "0.0.0.0", () => {
  console.log(`Standing Water Reports listening on ${PORT}`);
});
