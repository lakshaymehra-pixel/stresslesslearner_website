const express = require('express');
const fs = require('fs');
const path = require('path');
const bodyParser = require('body-parser');

const app = express();
const PORT = process.env.PORT || 3000;

const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'admin@stressless2024';

// On Vercel, __dirname is read-only. Use /tmp for mutable files.
const IS_VERCEL = !!process.env.VERCEL;
const TMP_CONTENT   = '/tmp/content.json';
const TMP_INQUIRIES = '/tmp/inquiries.json';
const TMP_ANALYTICS = '/tmp/analytics.json';
const SRC_CONTENT   = path.join(__dirname, 'content.json');
const SRC_INQUIRIES = path.join(__dirname, 'inquiries.json');
const SRC_ANALYTICS = path.join(__dirname, 'analytics.json');

function getContentPath() {
  if (!IS_VERCEL) return SRC_CONTENT;
  if (!fs.existsSync(TMP_CONTENT)) {
    fs.copyFileSync(SRC_CONTENT, TMP_CONTENT);
  }
  return TMP_CONTENT;
}

function getInquiriesPath() {
  if (!IS_VERCEL) return SRC_INQUIRIES;
  if (!fs.existsSync(TMP_INQUIRIES)) {
    const src = fs.existsSync(SRC_INQUIRIES) ? fs.readFileSync(SRC_INQUIRIES, 'utf-8') : '[]';
    fs.writeFileSync(TMP_INQUIRIES, src, 'utf-8');
  }
  return TMP_INQUIRIES;
}

function getAnalyticsPath() {
  if (!IS_VERCEL) return SRC_ANALYTICS;
  if (!fs.existsSync(TMP_ANALYTICS)) {
    const src = fs.existsSync(SRC_ANALYTICS) ? fs.readFileSync(SRC_ANALYTICS, 'utf-8') : '{"visits":0,"lastVisit":""}';
    fs.writeFileSync(TMP_ANALYTICS, src, 'utf-8');
  }
  return TMP_ANALYTICS;
}

app.use(bodyParser.json({ limit: '2mb' }));
app.use(bodyParser.urlencoded({ extended: true }));

app.use(express.static(path.join(__dirname, 'public')));

app.use('/admin', (req, res, next) => {
  const token = req.headers['x-admin-token'] || req.query.token;
  if (req.method === 'GET' && req.path === '/login') return next();
  if (token && token === ADMIN_PASSWORD) return next();
  if (req.path.endsWith('.html') || req.path === '/') {
    return res.sendFile(path.join(__dirname, 'public', 'admin', 'index.html'));
  }
  next();
});

// ── API: Get content (public) ──
app.get('/api/content', (req, res) => {
  try {
    const content = JSON.parse(fs.readFileSync(getContentPath(), 'utf-8'));
    res.json({ success: true, data: content });
  } catch (e) {
    res.status(500).json({ success: false, error: 'Failed to read content' });
  }
});

// ── API: Update content (admin only) ──
app.post('/api/content', (req, res) => {
  const token = req.headers['x-admin-token'];
  if (!token || token !== ADMIN_PASSWORD) {
    return res.status(401).json({ success: false, error: 'Unauthorized' });
  }
  try {
    fs.writeFileSync(getContentPath(), JSON.stringify(req.body, null, 2), 'utf-8');
    res.json({ success: true, message: 'Content updated successfully' });
  } catch (e) {
    res.status(500).json({ success: false, error: 'Failed to save content' });
  }
});

// ── API: Submit inquiry (contact form) ──
app.post('/api/inquiry', (req, res) => {
  try {
    const { name, phone, email, message, plan } = req.body;
    if (!name || !phone) {
      return res.status(400).json({ success: false, error: 'Name and phone are required' });
    }
    const inqPath = getInquiriesPath();
    const inquiries = JSON.parse(fs.readFileSync(inqPath, 'utf-8') || '[]');
    inquiries.unshift({
      id: Date.now(),
      name: name.trim(),
      phone: phone.trim(),
      email: (email || '').trim(),
      message: (message || '').trim(),
      plan: plan || '',
      date: new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' }),
      read: false
    });
    fs.writeFileSync(inqPath, JSON.stringify(inquiries, null, 2), 'utf-8');
    res.json({ success: true, message: 'Inquiry submitted successfully' });
  } catch (e) {
    res.status(500).json({ success: false, error: 'Failed to save inquiry' });
  }
});

// ── API: Get inquiries (admin only) ──
app.get('/api/inquiries', (req, res) => {
  const token = req.headers['x-admin-token'];
  if (!token || token !== ADMIN_PASSWORD) {
    return res.status(401).json({ success: false, error: 'Unauthorized' });
  }
  try {
    const inquiries = JSON.parse(fs.readFileSync(getInquiriesPath(), 'utf-8') || '[]');
    res.json({ success: true, data: inquiries });
  } catch (e) {
    res.status(500).json({ success: false, error: 'Failed to read inquiries' });
  }
});

// ── API: Mark inquiry as read (admin only) ──
app.patch('/api/inquiries/:id', (req, res) => {
  const token = req.headers['x-admin-token'];
  if (!token || token !== ADMIN_PASSWORD) {
    return res.status(401).json({ success: false, error: 'Unauthorized' });
  }
  try {
    const inqPath = getInquiriesPath();
    const inquiries = JSON.parse(fs.readFileSync(inqPath, 'utf-8') || '[]');
    const idx = inquiries.findIndex(i => i.id === parseInt(req.params.id));
    if (idx > -1) {
      inquiries[idx].read = true;
      fs.writeFileSync(inqPath, JSON.stringify(inquiries, null, 2), 'utf-8');
    }
    res.json({ success: true });
  } catch (e) {
    res.status(500).json({ success: false, error: 'Failed to update inquiry' });
  }
});

// ── API: Track visit (public) ──
app.post('/api/analytics/visit', (req, res) => {
  try {
    const p = getAnalyticsPath();
    const data = JSON.parse(fs.readFileSync(p, 'utf-8') || '{"visits":0}');
    data.visits = (data.visits || 0) + 1;
    data.lastVisit = new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' });
    fs.writeFileSync(p, JSON.stringify(data, null, 2), 'utf-8');
    res.json({ success: true });
  } catch (e) {
    res.status(500).json({ success: false });
  }
});

// ── API: Get analytics (admin only) ──
app.get('/api/analytics', (req, res) => {
  const token = req.headers['x-admin-token'];
  if (!token || token !== ADMIN_PASSWORD) {
    return res.status(401).json({ success: false, error: 'Unauthorized' });
  }
  try {
    const p = getAnalyticsPath();
    const data = JSON.parse(fs.readFileSync(p, 'utf-8') || '{"visits":0}');
    const inqPath = getInquiriesPath();
    const inquiries = JSON.parse(fs.readFileSync(inqPath, 'utf-8') || '[]');
    res.json({
      success: true,
      data: {
        ...data,
        totalInquiries: inquiries.length,
        unreadInquiries: inquiries.filter(i => !i.read).length
      }
    });
  } catch (e) {
    res.status(500).json({ success: false, error: 'Failed to read analytics' });
  }
});

// ── API: Admin login ──
app.post('/api/admin/login', (req, res) => {
  const { password } = req.body;
  if (password === ADMIN_PASSWORD) {
    res.json({ success: true, token: ADMIN_PASSWORD });
  } else {
    res.status(401).json({ success: false, error: 'Invalid password' });
  }
});

// Catch-all: serve index.html
app.get('*', (req, res) => {
  if (req.path.startsWith('/admin')) {
    return res.sendFile(path.join(__dirname, 'public', 'admin', 'index.html'));
  }
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Local dev only — Vercel runs the exported app directly
if (!IS_VERCEL) {
  app.listen(PORT, () => {
    console.log(`\n✅ Stressless Learner running at http://localhost:${PORT}`);
    console.log(`   Admin panel: http://localhost:${PORT}/admin`);
    console.log(`   Password: ${ADMIN_PASSWORD}\n`);
  });
}

module.exports = app;
