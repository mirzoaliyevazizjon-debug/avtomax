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

// Foydalanuvchilar va Telegram OTP jadvallarini avtomatik yaratish
async function initAuthTables() {
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        phone VARCHAR(30) UNIQUE NOT NULL,
        full_name VARCHAR(150),
        district VARCHAR(100),
        role VARCHAR(100),
        created_at TIMESTAMP DEFAULT NOW()
      );
      CREATE TABLE IF NOT EXISTS telegram_users (
        phone VARCHAR(30) PRIMARY KEY,
        chat_id BIGINT NOT NULL,
        updated_at TIMESTAMP DEFAULT NOW()
      );
      CREATE TABLE IF NOT EXISTS otp_codes (
        phone VARCHAR(30) PRIMARY KEY,
        code VARCHAR(10) NOT NULL,
        expires_at TIMESTAMP NOT NULL
      );
    `);
  } catch (err) {
    console.error('Auth jadvallarini yaratishda xato:', err.message);
  }
}
initAuthTables();

// Telefon raqamni yagona formatga keltirish (masalan: 998901234567)
function normalizePhone(raw) {
  const digits = String(raw || '').replace(/\D/g, '');
  if (digits.length === 9) return '998' + digits;
  return digits;
}

function generateOtp() {
  return String(Math.floor(1000 + Math.random() * 9000));
}

// Telegram Bot API yordamchi funksiyasi
const BOT_TOKEN = (process.env.TELEGRAM_BOT_TOKEN || '').trim();
const BOT_USERNAME = 'avtomax_kod_bot';
const BACKEND_URL = (process.env.BACKEND_URL || 'https://avtomax-backend.onrender.com').replace(/\/$/, '');
const FRONTEND_URL = (process.env.FRONTEND_URL || 'https://avtomax.onrender.com').replace(/\/$/, '');

async function tgApi(method, body) {
  if (!BOT_TOKEN) return null;
  const res = await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/${method}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  return res.json();
}

// Telegram Bot xabarlarini kuzatish (Long Polling)
let lastUpdateId = 0;
async function pollTelegramBot() {
  if (!BOT_TOKEN) return;
  try {
    const data = await tgApi('getUpdates', {
      offset: lastUpdateId + 1,
      timeout: 25,
      allowed_updates: ['message'],
    });

    if (data && data.ok && Array.isArray(data.result)) {
      for (const upd of data.result) {
        lastUpdateId = upd.update_id;
        const msg = upd.message;
        if (!msg || !msg.chat) continue;
        const chatId = msg.chat.id;

        if (msg.text && msg.text.startsWith('/start')) {
          await tgApi('sendMessage', {
            chat_id: chatId,
            text:
              "Assalomu alaykum! AVTOMAX tasdiqlash kodini olish uchun pastdagi *«📱 Telefon raqamni yuborish»* tugmasini bosing:",
            parse_mode: 'Markdown',
            reply_markup: {
              keyboard: [[{ text: '📱 Telefon raqamni yuborish', request_contact: true }]],
              resize_keyboard: true,
              one_time_keyboard: true,
            },
          });
        } else if (msg.contact && msg.contact.phone_number) {
          const phone = normalizePhone(msg.contact.phone_number);
          await pool.query(
            `INSERT INTO telegram_users (phone, chat_id, updated_at)
             VALUES ($1, $2, NOW())
             ON CONFLICT (phone) DO UPDATE SET chat_id = $2, updated_at = NOW()`,
            [phone, chatId]
          );

          const existingOtp = await pool.query(
            `SELECT code FROM otp_codes WHERE phone = $1 AND expires_at > NOW()`,
            [phone]
          );

          let code = existingOtp.rows[0]?.code;
          if (!code) {
            code = generateOtp();
            await pool.query(
              `INSERT INTO otp_codes (phone, code, expires_at)
               VALUES ($1, $2, NOW() + INTERVAL '10 minutes')
               ON CONFLICT (phone) DO UPDATE SET code = $2, expires_at = NOW() + INTERVAL '10 minutes'`,
              [phone, code]
            );
          }

          await tgApi('sendMessage', {
            chat_id: chatId,
            text: `✅ Raqamingiz tasdiqlandi!\n\n🔐 AVTOMAX kirish kodingiz: *${code}*\n\nSaytga qaytib shu kodni kiriting.`,
            parse_mode: 'Markdown',
            reply_markup: { remove_keyboard: true },
          });
        }
      }
    }
  } catch {
    // Tarmoqda vaqtinchalik uzilish bo'lsa 1.5 soniyadan keyin davom etadi
  }
  setTimeout(pollTelegramBot, 1500);
}
if (BOT_TOKEN) pollTelegramBot();

/* ============================================================================
   TELEGRAM KANAL VA INSTAGRAMGA PARALEL POST CHIQARISH MODULI
   ============================================================================ */
const escapeHtml = (str = '') =>
  String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');

const normalizeImageUrl = (url) => {
  if (!url || typeof url !== 'string') return null;
  if (url.startsWith('http://') || url.startsWith('https://')) return url;
  if (url.startsWith('/')) return `${BACKEND_URL}${url}`;
  return null;
};

const getAdImages = (ad) => {
  const raw = Array.isArray(ad.images) && ad.images.length > 0 ? ad.images : [ad.image];
  return raw.map(normalizeImageUrl).filter(Boolean).slice(0, 10);
};

const formatAdPrice = (price, currency) => {
  const num = Number(price || 0).toLocaleString('ru-RU');
  return currency === 'USD' ? `$${num}` : `${num} so'm`;
};

const parseAdDetails = (ad) => {
  let d = ad.details || {};
  if (typeof d === 'string') {
    try {
      d = JSON.parse(d);
    } catch {
      d = {};
    }
  }

  const specsParts = String(ad.specs || '')
    .split('•')
    .map((s) => s.trim())
    .filter(Boolean);

  let year = d.year || d.Yili || '';
  let mileage = d.mileage || d['Yurgan masofasi'] || '';
  let transmission = d.transmission || d['Uzatmalar qutisi'] || '';
  let kraska = d.kraska || d['Kraska holati'] || '';
  const extraParts = [];

  for (const part of specsParts) {
    if (!year && /^\d{4}\s*yil$/i.test(part)) {
      year = part;
    } else if (!mileage && /km$/i.test(part)) {
      mileage = part;
    } else if (!transmission && /^(avtomat|mexanika|variator|robot)/i.test(part)) {
      transmission = part;
    } else if (!kraska && /(kraska|petno|detal|bo'yalgan|boyalgan)/i.test(part)) {
      kraska = part;
    } else if (
      !/^\d{4}\s*yil$/i.test(part) &&
      !/km$/i.test(part) &&
      !/^(avtomat|mexanika|variator|robot)/i.test(part) &&
      !/(kraska|petno|detal|bo'yalgan|boyalgan)/i.test(part)
    ) {
      extraParts.push(part);
    }
  }

  if (year && !/yil/i.test(String(year))) year = `${year} yil`;
  if (mileage && !/km/i.test(String(mileage))) mileage = `${mileage} km`;

  return { year, mileage, transmission, kraska, extraParts };
};

const buildTelegramCaption = (ad) => {
  const priceText = formatAdPrice(ad.price, ad.currency);
  const link = `${FRONTEND_URL}/listing/${ad.id}`;
  const desc = ad.description ? `\n📝 ${escapeHtml(ad.description.slice(0, 260))}` : '';
  const { year, mileage, transmission, kraska, extraParts } = parseAdDetails(ad);

  const text = [
    `🚗 <b>${escapeHtml(ad.title)}</b>`,
    ``,
    `💰 <b>Narxi:</b> ${escapeHtml(priceText)}`,
    year ? `📅 <b>Yili:</b> ${escapeHtml(year)}` : '',
    mileage ? `🛣 <b>Yurgan masofasi:</b> ${escapeHtml(mileage)}` : '',
    transmission ? `⚙️ <b>Uzatmalar qutisi:</b> ${escapeHtml(transmission)}` : '',
    kraska ? `🎨 <b>Kraska holati:</b> ${escapeHtml(kraska)}` : '',
    extraParts.length > 0 ? `⚙️ <b>Parametrlar:</b> ${escapeHtml(extraParts.join(' • '))}` : '',
    `📍 <b>Hudud:</b> ${escapeHtml(ad.district)}`,
    ad.sellerName ? `👤 <b>Egasining nomi:</b> ${escapeHtml(ad.sellerName)}` : '',
    `📞 <b>Aloqa:</b> ${escapeHtml(ad.phone)}`,
    desc,
    ``,
    `🔗 <a href="${link}">Saytda batafsil ko'rish</a> | @${BOT_USERNAME}`,
  ]
    .filter(Boolean)
    .join('\n');

  return text.slice(0, 1000);
};

const buildInstagramCaption = (ad) => {
  const priceText = formatAdPrice(ad.price, ad.currency);
  const link = `${FRONTEND_URL}/listing/${ad.id}`;
  const { year, mileage, transmission, kraska, extraParts } = parseAdDetails(ad);

  return [
    `🚗 ${ad.title}`,
    ``,
    `💰 Narxi: ${priceText}`,
    year ? `📅 Yili: ${year}` : '',
    mileage ? `🛣 Yurgan masofasi: ${mileage}` : '',
    transmission ? `⚙️ Uzatmalar qutisi: ${transmission}` : '',
    kraska ? `🎨 Kraska holati: ${kraska}` : '',
    extraParts.length > 0 ? `⚙️ Parametrlar: ${extraParts.join(' • ')}` : '',
    `📍 Hudud: ${ad.district}`,
    ad.sellerName ? `👤 Egasining nomi: ${ad.sellerName}` : '',
    `📞 Telefon: ${ad.phone}`,
    ad.description ? `\n${ad.description.slice(0, 400)}` : '',
    ``,
    `🌐 Batafsil: ${link}`,
    `#AVTOMAX #Fargona #AvtoBozor #MashinaBozor #Uzbekistan`,
  ]
    .filter(Boolean)
    .join('\n')
    .slice(0, 2100);
};

async function publishToTelegramChannel(ad) {
  const channelId = (process.env.TELEGRAM_CHANNEL_ID || '').trim();
  if (!BOT_TOKEN || !channelId) {
    return { ok: false, skipped: true, reason: 'TELEGRAM_CHANNEL_ID kiritilmagan' };
  }

  const images = getAdImages(ad);
  const caption = buildTelegramCaption(ad);

  if (images.length > 1) {
    const media = images.map((url, idx) => ({
      type: 'photo',
      media: url,
      ...(idx === 0 ? { caption, parse_mode: 'HTML' } : {}),
    }));
    const data = await tgApi('sendMediaGroup', { chat_id: channelId, media });
    if (!data || !data.ok) throw new Error(data?.description || 'Telegram sendMediaGroup xatosi');
    return { ok: true };
  }

  if (images.length === 1) {
    const data = await tgApi('sendPhoto', {
      chat_id: channelId,
      photo: images[0],
      caption,
      parse_mode: 'HTML',
    });
    if (!data || !data.ok) throw new Error(data?.description || 'Telegram sendPhoto xatosi');
    return { ok: true };
  }

  const data = await tgApi('sendMessage', {
    chat_id: channelId,
    text: caption,
    parse_mode: 'HTML',
  });
  if (!data || !data.ok) throw new Error(data?.description || 'Telegram sendMessage xatosi');
  return { ok: true };
}

async function waitForIgContainer(containerId, accessToken) {
  for (let i = 0; i < 8; i++) {
    await new Promise((r) => setTimeout(r, 1500));
    const res = await fetch(
      `https://graph.facebook.com/v21.0/${containerId}?fields=status_code&access_token=${accessToken}`
    );
    const data = await res.json();
    if (data.status_code === 'FINISHED') return;
    if (data.status_code === 'ERROR') throw new Error('Instagram rasmni qayta ishlay olmadi');
  }
}

async function publishToInstagram(ad) {
  const igAccountId = (process.env.INSTAGRAM_ACCOUNT_ID || '').trim();
  const accessToken = (process.env.INSTAGRAM_ACCESS_TOKEN || '').trim();

  if (!igAccountId || !accessToken) {
    return { ok: false, skipped: true, reason: 'INSTAGRAM kalitlari kiritilmagan' };
  }

  const images = getAdImages(ad);
  if (images.length === 0) {
    return { ok: false, skipped: true, reason: "E'londa rasm yo'q" };
  }

  const caption = buildInstagramCaption(ad);
  const graphBase = `https://graph.facebook.com/v21.0/${igAccountId}`;
  let creationId;

  if (images.length === 1) {
    const createRes = await fetch(`${graphBase}/media`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        image_url: images[0],
        caption,
        access_token: accessToken,
      }),
    });
    const createData = await createRes.json();
    if (!createData.id) {
      throw new Error(createData.error?.message || 'Instagram media yaratishda xato');
    }
    creationId = createData.id;
  } else {
    const childIds = [];
    for (const imgUrl of images) {
      const itemRes = await fetch(`${graphBase}/media`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          image_url: imgUrl,
          is_carousel_item: true,
          access_token: accessToken,
        }),
      });
      const itemData = await itemRes.json();
      if (!itemData.id) {
        throw new Error(itemData.error?.message || 'Instagram karusel element xatosi');
      }
      childIds.push(itemData.id);
    }

    const carouselRes = await fetch(`${graphBase}/media`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        media_type: 'CAROUSEL',
        children: childIds.join(','),
        caption,
        access_token: accessToken,
      }),
    });
    const carouselData = await carouselRes.json();
    if (!carouselData.id) {
      throw new Error(carouselData.error?.message || 'Instagram karusel yaratishda xato');
    }
    creationId = carouselData.id;
  }

  await waitForIgContainer(creationId, accessToken);

  const publishRes = await fetch(`${graphBase}/media_publish`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      creation_id: creationId,
      access_token: accessToken,
    }),
  });
  const publishData = await publishRes.json();
  if (!publishData.id) {
    throw new Error(publishData.error?.message || 'Instagram chop etish xatosi');
  }

  return { ok: true, postId: publishData.id };
}

async function publishListingToSocials(ad) {
  const [tgResult, igResult] = await Promise.allSettled([
    publishToTelegramChannel(ad),
    publishToInstagram(ad),
  ]);

  const summary = {
    telegram:
      tgResult.status === 'fulfilled'
        ? tgResult.value
        : { ok: false, error: tgResult.reason?.message },
    instagram:
      igResult.status === 'fulfilled'
        ? igResult.value
        : { ok: false, error: igResult.reason?.message },
  };

  console.log(`Ijtimoiy tarmoqlar natijasi (ID #${ad.id}):`, JSON.stringify(summary));
  return summary;
}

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
      photoUrls[0] || b.image || 'https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?w=800&q=80';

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
        typeof b.details === 'string' ? b.details : JSON.stringify(b.details || {}),
      ]
    );
    res.status(201).json(formatRow(result.rows[0]));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 3. Admin: E'lonni tasdiqlash + Telegram va Instagramga paralel chiqarish
app.patch('/api/listings/:id/approve', async (req, res) => {
  try {
    const result = await pool.query(
      `UPDATE listings SET status = 'approved', verified = true WHERE id = $1 RETURNING *`,
      [req.params.id]
    );
    if (result.rowCount === 0) {
      return res.status(404).json({ error: "E'lon topilmadi" });
    }

    const approvedAd = formatRow(result.rows[0]);
    const socialResults = await publishListingToSocials(approvedAd);

    res.json({ ...approvedAd, socialResults });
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

// 5. E'lonni o'chirish
app.delete('/api/listings/:id', async (req, res) => {
  try {
    const existing = await pool.query('SELECT image, images FROM listings WHERE id = $1', [
      req.params.id,
    ]);
    if (existing.rowCount === 0) {
      return res.status(404).json({ error: "E'lon topilmadi" });
    }

    const row = existing.rows[0];
    const candidateUrls = new Set();
    if (typeof row.image === 'string') candidateUrls.add(row.image);
    if (Array.isArray(row.images)) {
      row.images.forEach((img) => typeof img === 'string' && candidateUrls.add(img));
    }

    for (const rawUrl of candidateUrls) {
      const match = rawUrl.match(/\/uploads\/([^?#]+)/);
      if (!match) continue;
      const safeFileName = path.basename(decodeURIComponent(match[1]));
      const fullFilePath = path.join(uploadDir, safeFileName);
      if (fullFilePath.startsWith(uploadDir + path.sep) && fs.existsSync(fullFilePath)) {
        try {
          await fs.promises.unlink(fullFilePath);
        } catch {}
      }
    }

    await pool.query('DELETE FROM listings WHERE id = $1', [req.params.id]);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 6. Admin parolini tekshirish
app.post('/api/admin/login', (req, res) => {
  const { password } = req.body || {};
  const expectedPassword = (process.env.ADMIN_PASSWORD || '1234').trim();

  if (password && String(password).trim() === expectedPassword) {
    return res.json({ ok: true });
  }
  return res.status(401).json({ ok: false, error: "Parol noto'g'ri" });
});

// 7. Telegram orqali 4 xonali tasdiqlash kodi yuborish
app.post('/api/auth/send-code', async (req, res) => {
  try {
    const phone = normalizePhone(req.body?.phone);
    if (phone.length < 12) {
      return res.status(400).json({ ok: false, error: "Telefon raqamni to'liq kiriting" });
    }

    const code = generateOtp();
    await pool.query(
      `INSERT INTO otp_codes (phone, code, expires_at)
       VALUES ($1, $2, NOW() + INTERVAL '10 minutes')
       ON CONFLICT (phone) DO UPDATE SET code = $2, expires_at = NOW() + INTERVAL '10 minutes'`,
      [phone, code]
    );

    const tgRes = await pool.query('SELECT chat_id FROM telegram_users WHERE phone = $1', [phone]);
    const chatId = tgRes.rows[0]?.chat_id;

    if (chatId && BOT_TOKEN) {
      await tgApi('sendMessage', {
        chat_id: chatId,
        text: `🔐 AVTOMAX kirish kodingiz: *${code}*\n\nKod 10 daqiqa amal qiladi.`,
        parse_mode: 'Markdown',
      });
      return res.json({ ok: true, sentDirectly: true, botUsername: BOT_USERNAME });
    }

    return res.json({ ok: true, sentDirectly: false, botUsername: BOT_USERNAME });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

// 8. Kodni tekshirish va foydalanuvchini bazada saqlash
app.post('/api/auth/verify-code', async (req, res) => {
  try {
    const { phone: rawPhone, code, fullName, district, role } = req.body || {};
    const phone = normalizePhone(rawPhone);

    const otpRes = await pool.query(
      `SELECT code FROM otp_codes WHERE phone = $1 AND expires_at > NOW()`,
      [phone]
    );

    if (!otpRes.rows[0] || otpRes.rows[0].code !== String(code || '').trim()) {
      return res.status(400).json({ ok: false, error: "Kod noto'g'ri yoki muddati tugagan" });
    }

    await pool.query('DELETE FROM otp_codes WHERE phone = $1', [phone]);

    const userRes = await pool.query(
      `INSERT INTO users (phone, full_name, district, role)
       VALUES ($1, $2, $3, $4)
       ON CONFLICT (phone) DO UPDATE SET
         full_name = COALESCE(NULLIF($2, ''), users.full_name),
         district = COALESCE(NULLIF($3, ''), users.district),
         role = COALESCE(NULLIF($4, ''), users.role)
       RETURNING *`,
      [rawPhone, fullName || 'Foydalanuvchi', district || "Farg'ona shahri", role || 'Foydalanuvchi']
    );

    const u = userRes.rows[0];
    return res.json({
      ok: true,
      user: {
        id: u.id,
        phone: u.phone,
        fullName: u.full_name,
        district: u.district,
        role: u.role,
      },
    });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`AVTOMAX Backend ishga tushdi: http://localhost:${PORT}`));