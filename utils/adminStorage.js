const fs = require('fs');
const path = require('path');

const DATA_DIR = path.join(__dirname, '..', 'data');
const ADMIN_JSON_PATH = path.join(DATA_DIR, 'admin.json');
const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;

function ensureDataFile() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(ADMIN_JSON_PATH)) {
    fs.writeFileSync(ADMIN_JSON_PATH, '[]', 'utf8');
  }
}

function loadAll() {
  ensureDataFile();
  try {
    const raw = fs.readFileSync(ADMIN_JSON_PATH, 'utf8');
    const arr = JSON.parse(raw);
    return Array.isArray(arr) ? arr : [];
  } catch (_) {
    return [];
  }
}

function saveAll(records) {
  ensureDataFile();
  fs.writeFileSync(ADMIN_JSON_PATH, JSON.stringify(records, null, 2), 'utf8');
}

function nowIso() { return new Date().toISOString(); }

function generateId() {
  const ts = Date.now().toString(36);
  const rnd = Math.random().toString(36).slice(2, 8);
  return `${ts}-${rnd}`;
}

// Save JSON data for a given type; returns record meta
function saveAdminData(type, payload, meta = {}) {
  const records = loadAll();
  const id = generateId();
  const createdAt = Date.now();
  const record = {
    id,
    type: type || 'general',
    createdAt,
    createdAtIso: nowIso(),
    meta: meta || {},
    data: payload
  };
  records.push(record);
  saveAll(records);
  return { id, filePath: ADMIN_JSON_PATH, createdAt };
}

// List records for a type (or all types)
function listAdminData(type) {
  const records = loadAll();
  const filtered = type ? records.filter(r => r.type === type) : records;
  return filtered
    .map(r => ({ id: r.id, type: r.type, createdAt: r.createdAt, createdAtIso: r.createdAtIso, meta: r.meta }))
    .sort((a, b) => b.createdAt - a.createdAt);
}

// Get a specific record by id
function getAdminData(id) {
  const records = loadAll();
  return records.find(r => r.id === id) || null;
}

// Delete a specific record by id
function deleteAdminData(id) {
  const records = loadAll();
  const next = records.filter(r => r.id !== id);
  const removed = next.length !== records.length;
  if (removed) saveAll(next);
  return removed;
}

// Cleanup records older than retentionMs
function cleanupOldData(retentionMs = SEVEN_DAYS_MS) {
  const cutoff = Date.now() - retentionMs;
  const records = loadAll();
  const next = records.filter(r => (r.createdAt || 0) >= cutoff);
  const removed = records.length - next.length;
  if (removed > 0) saveAll(next);
  return removed;
}

module.exports = {
  saveAdminData,
  listAdminData,
  getAdminData,
  deleteAdminData,
  cleanupOldData,
  ADMIN_JSON_PATH,
  SEVEN_DAYS_MS
};


