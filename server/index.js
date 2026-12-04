const express = require('express');
const cors = require('cors');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const pool = require('./db');
require('dotenv').config();

const app = express();
app.set('trust proxy', 1);
app.use(cors());
app.use(express.json({ limit: '10mb' }));

// Rasmlar saqlanadigan papkani avtomatik yaratish
const uploadDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir);
app.use('/uploads', express.static(uploadDir));

// Rasm yuklash sozlamasi (10 tagacha)
const storage = multer.diskStorage({
  destination: (_, __, cb) => cb(null, uploadDir),
  filename: (_, file, cb) => {
    const unique = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, unique + path.extname(file.originalname));
  },
});
const upload = multer({ storage });

// Baza qatorini React formatiga moslash
const formatRow = (r) => ({
  id: r.id,
  category: r.category,
  status: r.status,
  title: r.title,
  price: Number(r.price),
  currency: r.currency,
  district: r.district,
  description: r.description,
  sellerName: r.seller_name,
  phone: r.phone,
  ownerPhone: r.owner_phone,
  telegram: r.telegram,
  image: r.image,
  images: r.images || [],
  specs: r.specs,
  details: r.details || {},
  isVip: r.is_vip,
  isTop: r.is_top,
  verified: r.verified,
  date: new Date(r.created_at).toLocaleDateString('uz-UZ'),
});

// Server holatini tekshirish
app.get('/', (req, res) => {
  res.send('AVTOMAX Backend ishlamoqda!');
});

// 1. Barcha e'lonlarni olish
app.get('/api/listings', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM listings ORDER BY created_at DESC');
    res.json(result.rows.map(formatRow));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 2. Yangi e'lon qo'shish (rasmlar bilan)
app.post('/api/listings', upload.array('photos', 10), async (req, res) => {
  try {
    const b = req.body;
    const baseUrl = `${req.protocol}://${req.get('host')}`;
    const photoUrls = (req.files || []).map((f) => `${baseUrl}/uploads/${f.filename}`);
    const mainImage =
      photoUrls[0] ||
      'https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?w=800&q=80';

    const result = await pool.query(
      `INSERT INTO listings
        (category, title, price, currency, district, description, seller_name, phone, owner_phone, image, images, specs, details)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13)
       RETURNING *`,
      [
        b.category,
        b.title,
        Number(b.price),
        b.currency || 'USD',
        b.district,
        b.description,
        b.sellerName,
        b.phone,
        b.ownerPhone || b.phone,
        mainImage,
        JSON.stringify(photoUrls.length ? photoUrls : [mainImage]),
        b.specs || '',
        b.details || '{}',
      ]
    );
    res.status(201).json(formatRow(result.rows[0]));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 3. Admin: E'lonni tasdiqlash
app.patch('/api/listings/:id/approve', async (req, res) => {
  try {
    const result = await pool.query(
      `UPDATE listings SET status = 'approved', verified = true WHERE id = $1 RETURNING *`,
      [req.params.id]
    );
    res.json(formatRow(result.rows[0]));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 4. Admin / Kabinet: TOP yoki VIP yoqish-o'chirish
app.patch('/api/listings/:id/upgrade', async (req, res) => {
  try {
    const { type } = req.body;
    const col = type === 'vip' ? 'is_vip' : 'is_top';
    const result = await pool.query(
      `UPDATE listings SET ${col} = NOT ${col} WHERE id = $1 RETURNING *`,
      [req.params.id]
    );
    res.json(formatRow(result.rows[0]));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 5. E'lonni o'chirish (server/uploads/ ichidagi rasmlari bilan)
app.delete('/api/listings/:id', async (req, res) => {
  try {
    const existing = await pool.query(
      'SELECT image, images FROM listings WHERE id = $1',
      [req.params.id]
    );

    if (existing.rowCount === 0) {
      return res.status(404).json({ error: "E'lon topilmadi" });
    }

    const row = existing.rows[0];
    const candidateUrls = new Set();

    if (typeof row.image === 'string') {
      candidateUrls.add(row.image);
    }

    if (Array.isArray(row.images)) {
      row.images.forEach((img) => {
        if (typeof img === 'string') candidateUrls.add(img);
      });
    } else if (typeof row.images === 'string') {
      try {
        const parsed = JSON.parse(row.images);
        if (Array.isArray(parsed)) {
          parsed.forEach((img) => {
            if (typeof img === 'string') candidateUrls.add(img);
          });
        }
      } catch {
        candidateUrls.add(row.images);
      }
    }

    for (const rawUrl of candidateUrls) {
      const match = rawUrl.match(/\/uploads\/([^?#]+)/);
      if (!match) continue;

      const safeFileName = path.basename(decodeURIComponent(match[1]));
      const fullFilePath = path.join(uploadDir, safeFileName);

      if (fullFilePath.startsWith(uploadDir + path.sep) && fs.existsSync(fullFilePath)) {
        try {
          await fs.promises.unlink(fullFilePath);
        } catch {
          // Rasmni o'chirishda xato bo'lsa ham e'lon o'chishini to'xtatmaymiz
        }
      }
    }

    await pool.query('DELETE FROM listings WHERE id = $1', [req.params.id]);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 6. Admin panel kirish tekshiruvi
app.post('/api/admin/login', (req, res) => {
  const inputPass = String(req.body?.password || '').trim();
  const realPass = String(process.env.ADMIN_PASSWORD || '1234').trim();
  if (inputPass && inputPass === realPass) {
    return res.json({ ok: true });
  }
  return res.status(401).json({ ok: false, error: "Parol noto'g'ri" });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`AVTOMAX Backend ishga tushdi: http://localhost:${PORT}`));