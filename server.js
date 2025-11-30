const express = require('express');
const cors = require('cors');
const fs = require('fs').promises;
const path = require('path');

const app = express();
app.use(cors());
app.use(express.json());

// Serve static files (HTML/CSS/JS) from project folder
app.use(express.static(__dirname));

// POST endpoint untuk menerima pesan kontak
app.post('/api/contact', async (req, res) => {
  try {
    const { name, email, topic, message } = req.body || {};
    if (!name || !email || !message) {
      return res.status(400).json({ ok: false, error: 'Nama, email, dan pesan diperlukan.' });
    }

    const file = path.join(__dirname, 'messages.json');
    let messages = [];
    try {
      const raw = await fs.readFile(file, 'utf8');
      messages = JSON.parse(raw);
      if (!Array.isArray(messages)) messages = [];
    } catch (err) {
      messages = [];
    }

    const entry = { name, email, topic: topic || 'lainnya', message, timestamp: new Date().toISOString() };
    messages.push(entry);
    await fs.writeFile(file, JSON.stringify(messages, null, 2), 'utf8');

    // Jika ingin mengirim email, tambahkan nodemailer di sini (tidak disertakan).
    return res.json({ ok: true, message: 'Pesan diterima.' });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ ok: false, error: 'Terjadi kesalahan server.' });
  }
});

const port = process.env.PORT || 3000;
app.listen(port, () => console.log(`Server running at http://localhost:${port}`));