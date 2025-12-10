const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// In-memory demo data to keep things simple.
const funnelSnapshots = [
  {
    id: 1,
    name: 'Current Baseline',
    stages: [
      { stage: 'Select Document Type', failure: 0.11, time: 30.4 },
      { stage: 'Document Scan', failure: 0.22, time: 31.6 },
      { stage: 'Upload Document', failure: 0.24, time: 27.6 },
      { stage: 'KYC Check', failure: 0.47, time: 33.2 },
      { stage: 'KYC Approved', failure: 0.06, time: 27.6 }
    ]
  }
];

const feedback = [];

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Health endpoint for quick checks.
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', environment: process.env.NODE_ENV || 'production' });
});

// Provide funnel snapshot data for charts.
app.get('/api/funnel', (_req, res) => {
  res.json({ snapshots: funnelSnapshots });
});

// Accept lightweight feedback or hypotheses.
app.post('/api/feedback', (req, res) => {
  const { name, email, message, area } = req.body || {};
  if (!message || message.trim().length === 0) {
    return res.status(400).json({ error: 'Message is required' });
  }
  const entry = {
    id: feedback.length + 1,
    name: name || 'Anonymous',
    email: email || '',
    area: area || 'general',
    message: message.trim(),
    createdAt: new Date().toISOString()
  };
  feedback.push(entry);
  res.status(201).json({ ok: true, entry });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});

