import { createContext, useContext, useState, useEffect } from 'react';

const translations = {
  uz: {
    // Navbar & Umumiy
    home: 'Bosh sahifa',
    cars: 'Avtomobillar',
    parts: 'Ehtiyot qismlar',
    cargo: 'Yuk tashish',
    special: 'Maxsus texnika',
    service: 'Avto-servis',
    postAd: "E'lon berish",
    favorites: 'Sevimlilar',
    profile: 'Kabinet',
    searchPlaceholder: 'Mashina, ehtiyot qism yoki xizmat qidiring...',
    searchBtn: 'Qidirish',
    allDistricts: "Barcha hududlar (Farg'ona)",
    allRegionsShort: 'Barcha hududlar',
    back: 'Orqaga',
    foundCount: 'ta topildi',
    adsCount: "ta e'lon",
    verified: 'Tasdiqlangan',
    noResults: "Qidiruv bo'yicha e'lon topilmadi.",

    // Bosh sahifa
    heroTitle1: "Farg'ona viloyatining yagona",
    heroTitleAccent: 'avto-ekotizimi',
    heroSubtitle: 'Avtomobillar, ehtiyot qismlar, yuk tashish, maxsus texnika va ustalar bir joyda.',
    mainCategories: "Asosiy bo'limlar",
    topAndNew: "TOP va Yangi e'lonlar",

    // Filtrlar
    filters: 'Filtrlar',
    clear: 'Tozalash',
    keyword: "Kalit so'z...",
    priceFrom: 'Narx dan',
    priceTo: 'gacha',
    currencyAll: 'Valyuta: Barchasi',
    brandAll: 'Marka: Barchasi',
    fuelAll: "Yoqilg'i: Barchasi",
    transAll: 'Uzatma: Barchasi',
    cargoAll: 'Yuk turi: Barchasi',
    dealAll: 'Bitim: Barchasi',
    condAll: 'Holati: Barchasi',
    condNew: 'Yangi',
    condUsed: 'B/U',
    noFilterResults: "Bu filtrlar bo'yicha e'lon topilmadi.",

    // E'lon tafsiloti
    notFound: "E'lon topilmadi.",
    backHome: 'Bosh sahifaga qaytish',
    pendingNotice: "Ushbu e'lon hozirda Moderatsiyada. Admin tasdiqlaganidan so'ng Bosh sahifada ko'rinadi.",
    goToAdmin: "Admin panelga o'tish",
    techSpecs: 'Texnik parametrlar',
    fullDesc: 'Batafsil tavsif',
    seller: 'Sotuvchi',
    writeTelegram: 'Telegram orqali yozish',
    shareTelegram: 'Telegramda ulashish',

    // E'lon berish
    step1Cat: '1. Kategoriyani tanlang *',
    step2Tech: "2. Texnik ma'lumotlar",
    step3General: "3. Umumiy ma'lumotlar va Aloqa",
    brand: 'Marka *',
    model: 'Modeli *',
    year: 'Yili *',
    mileage: 'Yurgan masofasi (km) *',
    fuel: "Yoqilg'i turi *",
    transmission: 'Uzatmalar qutisi *',
    condition: 'Holati *',
    adTitle: "E'lon sarlavhasi *",
    price: 'Narxi *',
    currency: 'Valyuta *',
    description: 'Batafsil tavsif *',
    district: "Hudud (Farg'ona) *",
    sellerName: 'Sotuvchi ismi *',
    phone: 'Telefon raqam *',
    photosLabel: 'Rasmlar (ixtiyoriy, 10 tagacha)',
    uploadPhoto: 'Rasm yuklash',
    addMorePhoto: "+ Yana qo'shish",
    mainPhoto: 'Asosiy',
    tgConsent: "Moderatsiyadan so'ng rasmiy AVTOMAX Telegram kanaliga joylashga roziman",
    submitAd: "E'lonni moderatsiyaga yuborish",

    // Sevimlilar & Kabinet
    emptyFavorites: "Sevimlilar ro'yxati hozircha bo'sh.",
    authTitle: "Kirish / Ro'yxatdan o'tish",
    authSubtitle: 'AVTOMAX shaxsiy kabinetiga SMS orqali kirish',
    getSms: 'SMS kod olish',
    confirmLogin: 'Tasdiqlash va kirish',
    logout: 'Chiqish',
    myAds: "Mening e'lonlarim",
    noMyAds: "Siz hali e'lon joylashtirmagansiz.",
    tariffsTitle: "Tariflar va To'lov tizimlari",
    inModeration: 'Moderatsiyada',
    active: 'Faol',

    // Admin panel
    adminTitle: 'AVTOMAX Admin Panel',
    modControl: 'Moderatsiya boshqaruvi',
    totalAds: "Jami e'lonlar",
    activeAds: "Faol e'lonlar",
    pendingTab: 'Kutilmoqda',
    allTab: "Barcha e'lonlar",
    viewBtn: "Ko'rish",
    approveBtn: 'Tasdiqlash',
    deleteBtn: "O'chirish",
    noPending: "Moderatsiya kutayotgan e'lonlar yo'q.",

    // Footer
    footerDesc: "Farg'ona viloyatining yagona avtomobil, ehtiyot qismlar, yuk tashish va avto-servis platformasi.",
    sections: "Bo'limlar",
    supportTitle: 'Boshqaruv va Aloqa',
    supportDesc: "Farg'ona viloyati • 24/7 qo'llab-quvvatlash",
    adminLink: 'Admin Panel (Moderatsiya)',
    copyright: '© 2026 AVTOMAX — Barcha huquqlar himoyalangan.',
  },

  ru: {
    // Navbar & Общее
    home: 'Главная',
    cars: 'Автомобили',
    parts: 'Запчасти',
    cargo: 'Грузоперевозки',
    special: 'Спецтехника',
    service: 'Автосервис',
    postAd: 'Подать объявление',
    favorites: 'Избранное',
    profile: 'Кабинет',
    searchPlaceholder: 'Поиск авто, запчастей или услуг...',
    searchBtn: 'Найти',
    allDistricts: 'Все районы (Фергана)',
    allRegionsShort: 'Все районы',
    back: 'Назад',
    foundCount: 'найдено',
    adsCount: 'объявлений',
    verified: 'Проверено',
    noResults: 'По вашему запросу ничего не найдено.',

    // Главная
    heroTitle1: 'Единая авто-экосистема',
    heroTitleAccent: 'Ферганской области',
    heroSubtitle: 'Автомобили, запчасти, грузоперевозки, спецтехника и мастера в одном месте.',
    mainCategories: 'Основные разделы',
    topAndNew: 'ТОП и Новые объявления',

    // Фильтры
    filters: 'Фильтры',
    clear: 'Сбросить',
    keyword: 'Ключевое слово...',
    priceFrom: 'Цена от',
    priceTo: 'до',
    currencyAll: 'Валюта: Все',
    brandAll: 'Марка: Все',
    fuelAll: 'Топливо: Все',
    transAll: 'Коробка: Все',
    cargoAll: 'Тип груза: Все',
    dealAll: 'Сделка: Все',
    condAll: 'Состояние: Все',
    condNew: 'Новое',
    condUsed: 'Б/У',
    noFilterResults: 'По этим фильтрам объявлений не найдено.',

    // Детали объявления
    notFound: 'Объявление не найдено.',
    backHome: 'Вернуться на главную',
    pendingNotice: 'Объявление на модерации. Оно появится на главной после одобрения администратором.',
    goToAdmin: 'Перейти в Админ панель',
    techSpecs: 'Технические параметры',
    fullDesc: 'Подробное описание',
    seller: 'Продавец',
    writeTelegram: 'Написать в Telegram',
    shareTelegram: 'Поделиться в Telegram',

    // Подать объявление
    step1Cat: '1. Выберите категорию *',
    step2Tech: '2. Технические данные',
    step3General: '3. Общая информация и Контакты',
    brand: 'Марка *',
    model: 'Модель *',
    year: 'Год выпуска *',
    mileage: 'Пробег (км) *',
    fuel: 'Тип топлива *',
    transmission: 'Коробка передач *',
    condition: 'Состояние *',
    adTitle: 'Заголовок объявления *',
    price: 'Цена *',
    currency: 'Валюта *',
    description: 'Подробное описание *',
    district: 'Район (Фергана) *',
    sellerName: 'Имя продавца *',
    phone: 'Номер телефона *',
    photosLabel: 'Фотографии (необязательно, до 10 шт.)',
    uploadPhoto: 'Загрузить фото',
    addMorePhoto: '+ Добавить ещё',
    mainPhoto: 'Главное',
    tgConsent: 'Согласен на публикацию в официальном Telegram-канале AVTOMAX после модерации',
    submitAd: 'Отправить на модерацию',

    // Избранное & Кабинет
    emptyFavorites: 'Список избранного пока пуст.',
    authTitle: 'Вход / Регистрация',
    authSubtitle: 'Вход в личный кабинет AVTOMAX по SMS',
    getSms: 'Получить SMS-код',
    confirmLogin: 'Подтвердить и войти',
    logout: 'Выйти',
    myAds: 'Мои объявления',
    noMyAds: 'Вы ещё не разместили объявлений.',
    tariffsTitle: 'Тарифы и платёжные системы',
    inModeration: 'На модерации',
    active: 'Активно',

    // Админ панель
    adminTitle: 'Админ панель AVTOMAX',
    modControl: 'Управление модерацией',
    totalAds: 'Всего объявлений',
    activeAds: 'Активные',
    pendingTab: 'Ожидают',
    allTab: 'Все объявления',
    viewBtn: 'Смотреть',
    approveBtn: 'Одобрить',
    deleteBtn: 'Удалить',
    noPending: 'Нет объявлений, ожидающих модерации.',

    // Footer
    footerDesc: 'Единая платформа автомобилей, запчастей, грузоперевозок и автосервисов Ферганской области.',
    sections: 'Разделы',
    supportTitle: 'Управление и Контакты',
    supportDesc: 'Ферганская область • Поддержка 24/7',
    adminLink: 'Админ панель (Модерация)',
    copyright: '© 2026 AVTOMAX — Все права защищены.',
  },

  kr: {
    // Navbar & Умумий
    home: 'Бош саҳифа',
    cars: 'Автомобиллар',
    parts: 'Эҳтиёт қисмлар',
    cargo: 'Юк ташиш',
    special: 'Махсус техника',
    service: 'Авто-сервис',
    postAd: 'Эълон бериш',
    favorites: 'Севимлилар',
    profile: 'Кабинет',
    searchPlaceholder: 'Машина, эҳтиёт қисм ёки хизмат қидиринг...',
    searchBtn: 'Қидириш',
    allDistricts: 'Барча ҳудудлар (Фарғона)',
    allRegionsShort: 'Барча ҳудудлар',
    back: 'Орқага',
    foundCount: 'та топилди',
    adsCount: 'та эълон',
    verified: 'Тасдиқланган',
    noResults: 'Қидирув бўйича эълон топилмади.',

    // Бош саҳифа
    heroTitle1: 'Фарғона вилоятининг ягона',
    heroTitleAccent: 'авто-экотизими',
    heroSubtitle: 'Автомобиллар, эҳтиёт қисмлар, юк ташиш, махсус техника ва усталар бир жойда.',
    mainCategories: 'Асосий бўлимлар',
    topAndNew: 'ТОП ва Янги эълонлар',

    // Фильтрлар
    filters: 'Фильтрлар',
    clear: 'Тозалаш',
    keyword: 'Калит сўз...',
    priceFrom: 'Нарх дан',
    priceTo: 'гача',
    currencyAll: 'Валюта: Барчаси',
    brandAll: 'Марка: Барчаси',
    fuelAll: 'Ёқилғи: Барчаси',
    transAll: 'Узатма: Барчаси',
    cargoAll: 'Юк тури: Барчаси',
    dealAll: 'Битим: Барчаси',
    condAll: 'Ҳолати: Барчаси',
    condNew: 'Янги',
    condUsed: 'Б/У',
    noFilterResults: 'Бу фильтрлар бўйича эълон топилмади.',

    // Эълон тафсилоти
    notFound: 'Эълон топилмади.',
    backHome: 'Бош саҳифага қайтиш',
    pendingNotice: 'Ушбу эълон ҳозирда Модерацияда. Админ тасдиқлаганидан сўнг Бош саҳифада кўринади.',
    goToAdmin: 'Админ панелга ўтиш',
    techSpecs: 'Техник параметрлар',
    fullDesc: 'Батафсил тавсиф',
    seller: 'Сотувчи',
    writeTelegram: 'Telegram орқали ёзиш',
    shareTelegram: 'Telegramда улашиш',

    // Эълон бериш
    step1Cat: '1. Категорияни танланг *',
    step2Tech: '2. Техник маълумотлар',
    step3General: '3. Умумий маълумотлар ва Алоқа',
    brand: 'Марка *',
    model: 'Модели *',
    year: 'Йили *',
    mileage: 'Юрган масофаси (км) *',
    fuel: 'Ёқилғи тури *',
    transmission: 'Узатмалар қутиси *',
    condition: 'Ҳолати *',
    adTitle: 'Эълон сарлавҳаси *',
    price: 'Нархи *',
    currency: 'Валюта *',
    description: 'Батафсил тавсиф *',
    district: 'Ҳудуд (Фарғона) *',
    sellerName: 'Сотувчи исми *',
    phone: 'Телефон рақам *',
    photosLabel: 'Расмлар (ихтиёрий, 10 тагача)',
    uploadPhoto: 'Расм юклаш',
    addMorePhoto: '+ Яна қўшиш',
    mainPhoto: 'Асосий',
    tgConsent: 'Модерациядан сўнг расмий AVTOMAX Telegram каналига жойлашга розиман',
    submitAd: 'Эълонни модерацияга юбориш',

    // Севимлилар & Кабинет
    emptyFavorites: 'Севимлилар рўйхати ҳозирча бўш.',
    authTitle: 'Кириш / Рўйхатдан ўтиш',
    authSubtitle: 'AVTOMAX шахсий кабинетига SMS орқали кириш',
    getSms: 'SMS код олиш',
    confirmLogin: 'Тасдиқлаш ва кириш',
    logout: 'Чиқиш',
    myAds: 'Менинг эълонларим',
    noMyAds: 'Сиз ҳали эълон жойлаштирмагансиз.',
    tariffsTitle: 'Тарифлар ва Тўлов тизимлари',
    inModeration: 'Модерацияда',
    active: 'Фаол',

    // Админ панел
    adminTitle: 'AVTOMAX Админ Панел',
    modControl: 'Модерация бошқаруви',
    totalAds: 'Жами эълонлар',
    activeAds: 'Фаол эълонлар',
    pendingTab: 'Кутилмоқда',
    allTab: 'Барча эълонлар',
    viewBtn: 'Кўриш',
    approveBtn: 'Тасдиқлаш',
    deleteBtn: 'Ўчириш',
    noPending: 'Модерация кутаётган эълонлар йўқ.',

    // Footer
    footerDesc: 'Фарғона вилоятининг ягона автомобил, эҳтиёт қисмлар, юк ташиш ва авто-сервис платформаси.',
    sections: 'Бўлимлар',
    supportTitle: 'Бошқарув ва Алоқа',
    supportDesc: 'Фарғона вилояти • 24/7 қўллаб-қувватлаш',
    adminLink: 'Админ Панел (Модерация)',
    copyright: '© 2026 AVTOMAX — Барча ҳуқуқлар ҳимояланган.',
  },
};

const LanguageContext = createContext();

export function LanguageProvider({ children }) {
  const [lang, setLang] = useState(() => localStorage.getItem('avtomax_lang') || 'uz');

  useEffect(() => {
    localStorage.setItem('avtomax_lang', lang);
  }, [lang]);

  const t = (key) => translations[lang]?.[key] || translations.uz[key] || key;

  return (
    <LanguageContext.Provider value={{ lang, setLang, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLang() {
  return useContext(LanguageContext);
}