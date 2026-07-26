require('dotenv').config();
const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;
const DATA_FILE = path.join(__dirname, 'data', 'affiliates.json');
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'SBC2026';
const MONGO_URI = process.env.MONGODB_URI;

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// ── MongoDB setup (used in production) ──────────────────────────
let Affiliate = null;

if (MONGO_URI) {
  const mongoose = require('mongoose');
  mongoose.connect(MONGO_URI).then(() => console.log('[DB] MongoDB connected')).catch(e => console.error('[DB] Error:', e));

  const schema = new mongoose.Schema({
    id:           Number,
    referralCode: String,
    name:         String,
    whatsapp:     String,
    city:         String,
    experience:   String,
    network:      String,
    goal:         String,
    forex:        String,
    comment:      String,
    submittedAt:  String
  });
  Affiliate = mongoose.model('Affiliate', schema);
  console.log('[DB] Using MongoDB');
} else {
  console.log('[DB] Using local JSON file');
}

// ── Data helpers ────────────────────────────────────────────────
async function loadData() {
  if (Affiliate) return await Affiliate.find({}).sort({ id: 1 }).lean();
  if (!fs.existsSync(DATA_FILE)) return [];
  try { return JSON.parse(fs.readFileSync(DATA_FILE, 'utf8')); } catch { return []; }
}

async function saveAffiliate(obj) {
  if (Affiliate) {
    await new Affiliate(obj).save();
  } else {
    const data = await loadData();
    data.push(obj);
    fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2), 'utf8');
  }
}

async function findByWhatsapp(wa) {
  const clean = wa.replace(/\D/g, '');
  if (Affiliate) {
    const all = await Affiliate.find({}).lean();
    return all.find(a => a.whatsapp.replace(/\D/g, '') === clean) || null;
  }
  const data = await loadData();
  return data.find(a => a.whatsapp.replace(/\D/g, '') === clean) || null;
}

async function getCount() {
  if (Affiliate) return await Affiliate.countDocuments();
  return (await loadData()).length;
}

function generateCode(firstName, count) {
  const clean = firstName.toUpperCase().replace(/[^A-Z]/g, '').slice(0, 10);
  return `${clean}BFA-${String(count).padStart(3, '0')}`;
}

// ── Routes ──────────────────────────────────────────────────────

// Submit application
app.post('/api/apply', async (req, res) => {
  try {
    const { name, whatsapp, city, experience, network, goal, forex, comment } = req.body;
    if (!name || !whatsapp || !city) return res.status(400).json({ error: 'Required fields missing' });

    const existing = await findByWhatsapp(whatsapp);
    if (existing) return res.json({ referralCode: existing.referralCode, name: existing.name, duplicate: true });

    const firstName = name.trim().split(/\s+/)[0];
    const count = (await getCount()) + 1;
    const referralCode = generateCode(firstName, count);

    const affiliate = {
      id: count, referralCode,
      name: name.trim(), whatsapp, city,
      experience: experience || '', network: network || '',
      goal: goal || '', forex: forex || '', comment: comment || '',
      submittedAt: new Date().toISOString()
    };

    await saveAffiliate(affiliate);
    console.log(`[NEW] ${referralCode} — ${affiliate.name} (${whatsapp})`);
    res.json({ referralCode, name: affiliate.name });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Server error' });
  }
});

// Admin — get all affiliates
app.post('/api/admin', async (req, res) => {
  try {
    if (req.body.password !== ADMIN_PASSWORD) return res.status(401).json({ error: 'Galat password' });
    res.json(await loadData());
  } catch (e) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Admin stats
app.post('/api/stats', async (req, res) => {
  try {
    if (req.body.password !== ADMIN_PASSWORD) return res.status(401).json({ error: 'Unauthorized' });
    const data = await loadData();
    const today = new Date().toISOString().slice(0, 10);
    res.json({
      total: data.length,
      today: data.filter(a => a.submittedAt.startsWith(today)).length,
      cities: data.reduce((acc, a) => { acc[a.city] = (acc[a.city] || 0) + 1; return acc; }, {})
    });
  } catch (e) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Health check for Render
app.get('/health', (req, res) => res.json({ status: 'ok', time: new Date().toISOString() }));

app.listen(PORT, () => {
  console.log('');
  console.log('  SBC Affiliate Server STARTED');
  console.log(`  Port: ${PORT}`);
  console.log(`  DB:   ${MONGO_URI ? 'MongoDB' : 'Local JSON'}`);
  console.log('');
});
