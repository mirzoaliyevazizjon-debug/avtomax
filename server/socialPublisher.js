const BACKEND_URL = (process.env.BACKEND_URL || 'https://avtomax-backend.onrender.com').replace(/\/$/, '');
const FRONTEND_URL = (process.env.FRONTEND_URL || 'https://avtomax.onrender.com').replace(/\/$/, '');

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

const formatPrice = (price, currency) => {
  const num = Number(price || 0).toLocaleString('ru-RU');
  return currency === 'USD' ? `$${num}` : `${num} so'm`;
};

const buildTelegramCaption = (ad) => {
  const priceText = formatPrice(ad.price, ad.currency);
  const link = `${FRONTEND_URL}/listing/${ad.id}`;
  const desc = ad.description ? `\n📝 ${escapeHtml(ad.description.slice(0, 280))}` : '';

  return [
    `🚗 <b>${escapeHtml(ad.title)}</b>`,
    ``,
    `💰 <b>Narxi:</b> ${escapeHtml(priceText)}`,
    ad.specs ? `⚙️ <b>Parametrlar:</b> ${escapeHtml(ad.specs)}` : '',
    `📍 <b>Hudud:</b> ${escapeHtml(ad.district)}`,
    `📞 <b>Aloqa:</b> ${escapeHtml(ad.phone)}`,
    desc,
    ``,
    `🔗 <a href="${link}">Saytda batafsil ko'rish</a> | @avtomax_kod_bot`,
  ]
    .filter(Boolean)
    .join('\n');
};

const buildInstagramCaption = (ad) => {
  const priceText = formatPrice(ad.price, ad.currency);
  const link = `${FRONTEND_URL}/listing/${ad.id}`;

  return [
    `🚗 ${ad.title}`,
    ``,
    `💰 Narxi: ${priceText}`,
    ad.specs ? `⚙️ ${ad.specs}` : '',
    `📍 Hudud: ${ad.district}`,
    `📞 Telefon: ${ad.phone}`,
    ad.description ? `\n${ad.description.slice(0, 400)}` : '',
    ``,
    `🌐 Batafsil: ${link}`,
    `#AVTOMAX #Fargona #AvtoBozor #MashinaBozor #Uzbekistan`,
  ]
    .filter(Boolean)
    .join('\n');
};

/* ==================== 1. TELEGRAM KANALGA YUBORISH ==================== */
async function publishToTelegram(ad) {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const channelId = process.env.TELEGRAM_CHANNEL_ID; // Masalan: @avtomax_fergana yoki -1001234567890

  if (!token || !channelId) {
    return { ok: false, skipped: true, reason: 'TELEGRAM_CHANNEL_ID kiritilmagan' };
  }

  const images = getAdImages(ad);
  const caption = buildTelegramCaption(ad);
  const apiBase = `https://api.telegram.org/bot${token}`;

  if (images.length > 1) {
    const media = images.map((url, idx) => ({
      type: 'photo',
      media: url,
      ...(idx === 0 ? { caption, parse_mode: 'HTML' } : {}),
    }));

    const res = await fetch(`${apiBase}/sendMediaGroup`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chat_id: channelId, media }),
    });
    const data = await res.json();
    if (!data.ok) throw new Error(`Telegram xatosi: ${data.description}`);
    return { ok: true };
  }

  if (images.length === 1) {
    const res = await fetch(`${apiBase}/sendPhoto`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: channelId,
        photo: images[0],
        caption,
        parse_mode: 'HTML',
      }),
    });
    const data = await res.json();
    if (!data.ok) throw new Error(`Telegram xatosi: ${data.description}`);
    return { ok: true };
  }

  const res = await fetch(`${apiBase}/sendMessage`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ chat_id: channelId, text: caption, parse_mode: 'HTML' }),
  });
  const data = await res.json();
  if (!data.ok) throw new Error(`Telegram xatosi: ${data.description}`);
  return { ok: true };
}

/* ==================== 2. INSTAGRAMGA YUBORISH (GRAPH API) ==================== */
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
  const igAccountId = process.env.INSTAGRAM_ACCOUNT_ID;
  const accessToken = process.env.INSTAGRAM_ACCESS_TOKEN;

  if (!igAccountId || !accessToken) {
    return { ok: false, skipped: true, reason: 'INSTAGRAM kalitlari kiritilmagan' };
  }

  const images = getAdImages(ad);
  if (images.length === 0) {
    return { ok: false, skipped: true, reason: 'E’londa rasm yo‘q' };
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
      throw new Error(`Instagram media xatosi: ${createData.error?.message || 'Noma’lum xato'}`);
    }
    creationId = createData.id;
  } else {
    // 2 dan 10 tagacha rasm bo'lsa Karusel (slayder) post yaratamiz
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
        throw new Error(`Instagram karusel element xatosi: ${itemData.error?.message || 'Xato'}`);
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
      throw new Error(`Instagram karusel xatosi: ${carouselData.error?.message || 'Xato'}`);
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
    throw new Error(`Instagram chop etish xatosi: ${publishData.error?.message || 'Xato'}`);
  }

  return { ok: true, postId: publishData.id };
}

/* ==================== 3. IKKALASIGA PARALEL YUBORISH ==================== */
async function publishListingToSocials(ad) {
  const [tgResult, igResult] = await Promise.allSettled([
    publishToTelegram(ad),
    publishToInstagram(ad),
  ]);

  return {
    telegram:
      tgResult.status === 'fulfilled'
        ? tgResult.value
        : { ok: false, error: tgResult.reason?.message },
    instagram:
      igResult.status === 'fulfilled'
        ? igResult.value
        : { ok: false, error: igResult.reason?.message },
  };
}

module.exports = { publishListingToSocials };