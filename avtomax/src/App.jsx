import GarageMaintenance from './components/GarageMaintenance';
import { useState, useEffect } from 'react';
import {
  BrowserRouter,
  Routes,
  Route,
  Link,
  useParams,
  useNavigate,
} from 'react-router-dom';
import {
  Search,
  MapPin,
  Car,
  Settings,
  Truck,
  Tractor,
  Wrench,
  Heart,
  CheckCircle2,
  Clock,
  ArrowLeft,
  Phone,
  Send,
  Share2,
  Upload,
  Check,
  SlidersHorizontal,
  ShieldCheck,
  LogOut,
  Trash2,
  Sparkles,
  Crown,
  ShieldAlert,
} from 'lucide-react';
import { ThemeProvider } from './context/ThemeContext';
import { LanguageProvider, useLang } from './context/LanguageContext';
import Navbar from './components/layout/Navbar';
import MobileBottomNav from './components/layout/MobileBottomNav';
import AdminPage from './pages/AdminPage';

/* ============================================================================
1. KONSTANTALAR VA SOZLAMALAR
============================================================================ */
const BASE_API = (import.meta.env.VITE_API_URL || 'http://localhost:5000').replace(/\/$/, '');
const API_URL = `${BASE_API}/api/listings`;

const INPUT_CLASS =
  'w-full px-3.5 py-2.5 rounded-lg border border-gray-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-accent';

const FALLBACK_IMAGE =
  'https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?w=800&q=80';

const FERGANA_DISTRICTS = [
  "Farg'ona shahri",
  "Marg'ilon shahri",
  "Qo'qon shahri",
  "Quvasoy shahri",
  "Bag'dod tumani",
  "Beshariq tumani",
  "Buvayda tumani",
  "Dang'ara tumani",
  "Furqat tumani",
  "Oltiariq tumani",
  "O'zbekiston tumani",
  "Quva tumani",
  "Rishton tumani",
  "So'x tumani",
  "Toshloq tumani",
  "Uchko'prik tumani",
  "Yozyovon tumani",
  "Farg'ona tumani",
];

const ROUTE_LOCATIONS = [
  ...FERGANA_DISTRICTS,
  'Toshkent',
  'Andijon',
  'Namangan',
  'Samarqand',
  'Buxoro',
];

const CAR_MODELS = {
  Chevrolet: [
    'Gentra', 'Cobalt', 'Damas', 'Nexia 3', 'Spark', 'Lacetti',
    'Malibu 2', 'Tracker', 'Onix', 'Monza', 'Equinox', 'Captiva', 'Tahoe', 'Boshqa',
  ],
  BYD: ['Song Plus', 'Chazor', 'Han', 'Yuan Plus', 'Seagull', 'Seal', 'Tang', 'Boshqa'],
  Kia: ['K5', 'Seltos', 'Sportage', 'Sonet', 'Carnival', 'Sorento', 'Boshqa'],
  Hyundai: ['Elantra', 'Tucson', 'Santa Fe', 'Sonata', 'Accent', 'Creta', 'Boshqa'],
  Lada: ['Vesta', 'Granta', 'Niva', 'Largus', 'XRAY', 'Boshqa'],
  Toyota: ['Camry', 'Corolla', 'Land Cruiser', 'Prado', 'RAV4', 'Boshqa'],
  Chery: ['Tiggo 7 Pro', 'Tiggo 8 Pro', 'Arrizo 6 Pro', 'Boshqa'],
  Boshqa: ['Boshqa model'],
};

const CAR_BRANDS = Object.keys(CAR_MODELS);

const FUEL_TYPES = [
  'Benzin',
  'Benzin / Metan',
  'Benzin / Propan',
  'Metan',
  'Propan',
  'Gibrid',
  'Elektr',
  'Dizel',
];

const TRANSMISSIONS = ['Avtomat', 'Mexanika', 'Robot', 'Variator'];

const PAINT_CONDITIONS = [
  'Kraska toza',
  'Petno bor',
  "Detal almashgan / bo'yalgan",
  'Kraska bor',
];

const PART_TYPES = [
  'Kuzov / Detal',
  'Fara / Optik',
  'Dvigatel / Motor',
  'Yurish qismi / Xodovoy',
  'Elektronika / Sensor',
  'Moy / Filtr',
  'Boshqa',
];

const WARRANTY_OPTIONS = [
  'Kafolat bor',
  "Kafolat yo'q",
  '1 oy',
  '3 oy',
  '6 oy',
];

const SPECIAL_TECH_TYPES = [
  'Ekskavator',
  'Traktor',
  'Avtokran',
  'Buldozer',
  'Pogruzchik',
  'Samosval',
  'Boshqa maxsus texnika',
];

const SERVICE_TYPES = [
  'Avto-elektrik',
  'Motorchi',
  'Gazchi (Metan / Propan)',
  'Yurish qismi (Xodovoy)',
  'Kompyuter diagnostika',
  'Moy almashtirish / Servis',
  'Kuzov / Tunika / Kraska',
  'Avtomoyka',
  'Boshqa usta / xizmat',
];

const UI_TEXT = {
  uz: {
    paintConditionLabel: 'Kraska holati *',
    partTypeLabel: 'Qism turi *',
    warrantyLabel: 'Kafolat *',
    cargoSend: 'Yuk yuborish',
    cargoFind: 'Yuk topish',
    fromLabel: 'Qayerdan *',
    toLabel: 'Qayerga *',
    weightLabel: "Og'irlik / Quvvat (tonna) *",
    transportLabel: 'Transport turi *',
    dateLabel: 'Sana (ixtiyoriy — bo\'sh qolsa "Kelishiladi")',
    negotiable: 'Kelishiladi',
    techTypeLabel: 'Texnika turi *',
    dealTypeLabel: 'Bitim turi *',
    sell: 'Sotiladi',
    rent: 'Ijaraga beriladi',
    serviceSectionTitle: '2. Usta va xizmat ma’lumotlari',
    serviceTypeLabel: "Usta / Xizmat yo'nalishi *",
    serviceModeLabel: "Xizmat ko'rsatish shakli *",
    modeBoth: 'Ikkalasi ham (Servis + Chaqiruv)',
    modeShop: "O'z servisida / ustaxonasida",
    modeCall: 'Chaqiruv asosida borish',
    experienceLabel: 'Ish tajribasi *',
    workHoursLabel: 'Ish vaqti *',
    servicePriceLabel: "Xizmat narxi (boshlang'ich yoki o'rtacha) *",
    serviceSellerLabel: 'Usta / Mas’ul ismi *',
    fullNameLabel: 'F.I.Sh. *',
    roleLabel: 'Rol *',
    roleBuyer: 'Oddiy xaridor / mijoz',
    roleSeller: "Sotuvchi / do'kon egasi",
    roleMaster: 'Usta / avto-servis',
    roleDriver: 'Haydovchi (yuk tashuvchi)',
    smsCodeLabel: 'Tasdiqlash kodi *',
    tgSentDirectly: '4 xonali tasdiqlash kodi Telegram botingizga yuborildi:',
    tgFirstTimeNote: 'Kodni olish uchun Telegram botga kirib «📱 Telefon raqamni yuborish» tugmasini bosing:',
    tgOpenBotBtn: 'Telegram botni ochish',
    changePhoneBtn: "Raqamni o'zgartirish",
    errOtpInvalid: "Kod noto'g'ri yoki muddati tugagan.",
    yearVal: 'yil',
    kmVal: 'km',
    tonVal: 't',
    phYear: 'Masalan: 2022',
    phMileage: 'Masalan: 45000',
    phWeight: 'Masalan: 10',
    phTransport: 'Masalan: Isuzu / Fura / Refrijerator',
    phSpecialYear: 'Masalan: 2020',
    phExperience: 'Masalan: 7 yil',
    phWorkHours: 'Masalan: 09:00 – 20:00 yoki 24/7',
    phTitleCars: 'Masalan: Chevrolet Gentra 1.5 Elegant AT',
    phTitleParts: 'Masalan: Malibu 2 original old faralar (komplekt)',
    phTitleCargo: "Masalan: Farg'ona → Toshkent (10 tonna meva yuki)",
    phTitleSpecial: 'Masalan: Hyundai R220LC-9S Ekskavator (Ijara)',
    phTitleService: 'Masalan: Kompyuter diagnostika va avto-elektrik usta',
    phPriceService: 'Masalan: 100000',
    phPriceDefault: 'Masalan: 14500',
    phDescription: "Batafsil ma'lumot, qulayliklar va kelishuv shartlarini yozing...",
    phSeller: 'Masalan: Baxtiyor',
    phFullName: 'Karimov Azizbek',
    errRequired: "Ushbu maydonni to'ldiring.",
    errYear: 'Yilni kiriting.',
    errMileage: 'Yurgan masofani kiriting.',
    errFrom: "Jo'nash manzilini kiriting.",
    errTo: 'Borish manzilini kiriting.',
    errWeight: "Yuk og'irligini kiriting.",
    errTransport: 'Transport turini kiriting.',
    errSpecialYear: 'Texnika yilini kiriting.',
    errExperience: 'Tajribani kiriting.',
    errWorkHours: 'Ish vaqtini kiriting.',
    errTitle: "E'lon sarlavhasini kiriting.",
    errPrice: 'Narxni kiriting.',
    errDescription: 'Bataфsil tavsif yozing.',
    errName: 'Ismni kiriting.',
    errPhone: "To'liq raqam kiriting: +998 90 123 45 67",
  },
  ru: {
    paintConditionLabel: 'Состояние кузова / краски *',
    partTypeLabel: 'Тип запчасти *',
    warrantyLabel: 'Гарантия *',
    cargoSend: 'Отправить груз',
    cargoFind: 'Найти груз',
    fromLabel: 'Откуда *',
    toLabel: 'Куда *',
    weightLabel: 'Вес / Грузоподъёмность (тонн) *',
    transportLabel: 'Тип транспорта *',
    dateLabel: 'Дата (необязательно — если пусто: "По договорённости")',
    negotiable: 'По договорённости',
    techTypeLabel: 'Тип техники *',
    dealTypeLabel: 'Тип сделки *',
    sell: 'Продаётся',
    rent: 'Сдаётся в аренду',
    serviceSectionTitle: '2. Данные мастера и услуги',
    serviceTypeLabel: 'Направление мастера / услуги *',
    serviceModeLabel: 'Формат оказания услуг *',
    modeBoth: 'Оба варианта (Сервис + Выезд)',
    modeShop: 'В своём сервисе / мастерской',
    modeCall: 'Выезд к клиенту',
    experienceLabel: 'Опыт работы *',
    workHoursLabel: 'Время работы *',
    servicePriceLabel: 'Стоимость услуги (от или средняя) *',
    serviceSellerLabel: 'Имя мастера / ответственного *',
    fullNameLabel: 'Ф.И.О. *',
    roleLabel: 'Роль *',
    roleBuyer: 'Обычный покупатель / клиент',
    roleSeller: 'Продавец / владелец магазина',
    roleMaster: 'Мастер / автосервис',
    roleDriver: 'Водитель (грузоперевозки)',
    smsCodeLabel: 'Код подтверждения *',
    tgSentDirectly: '4-значный код отправлен в ваш Telegram-бот:',
    tgFirstTimeNote: 'Чтобы получить код, перейдите в Telegram-бот и нажмите «📱 Telefon raqamni yuborish»:',
    tgOpenBotBtn: 'Открыть Telegram-бот',
    changePhoneBtn: 'Изменить номер',
    errOtpInvalid: 'Неверный код или срок его действия истёк.',
    yearVal: 'г.',
    kmVal: 'км',
    tonVal: 'т',
    phYear: 'Например: 2022',
    phMileage: 'Например: 45000',
    phWeight: 'Например: 10',
    phTransport: 'Например: Isuzu / Фура / Рефрижератор',
    phSpecialYear: 'Например: 2020',
    phExperience: 'Например: 7 лет',
    phWorkHours: 'Например: 09:00 – 20:00 или 24/7',
    phTitleCars: 'Например: Chevrolet Gentra 1.5 Elegant AT',
    phTitleParts: 'Например: Оригинальные передние фары Malibu 2',
    phTitleCargo: 'Например: Фергана → Ташкент (10 тонн фруктов)',
    phTitleSpecial: 'Например: Экскаватор Hyundai R220LC-9S (Аренда)',
    phTitleService: 'Например: Компьютерная диагностика и автоэлектрик',
    phPriceService: 'Например: 100000',
    phPriceDefault: 'Например: 14500',
    phDescription: 'Укажите подробности, особенности и условия сделки...',
    phSeller: 'Например: Бахтиёр',
    phFullName: 'Каримов Азизбек',
    errRequired: 'Заполните это поле.',
    errYear: 'Введите год выпуска.',
    errMileage: 'Введите пробег.',
    errFrom: 'Введите пункт отправления.',
    errTo: 'Введите пункт назначения.',
    errWeight: 'Введите вес груза.',
    errTransport: 'Введите тип транспорта.',
    errSpecialYear: 'Введите год техники.',
    errExperience: 'Введите опыт работы.',
    errWorkHours: 'Введите время работы.',
    errTitle: 'Введите заголовок объявления.',
    errPrice: 'Введите цену.',
    errDescription: 'Введите подробное описание.',
    errName: 'Введите имя.',
    errPhone: 'Введите полный номер: +998 90 123 45 67',
  },
  kr: {
    paintConditionLabel: 'Краска ҳолати *',
    partTypeLabel: 'Қисм тури *',
    warrantyLabel: 'Кафолат *',
    cargoSend: 'Юк юбориш',
    cargoFind: 'Юк топиш',
    fromLabel: 'Қаердан *',
    toLabel: 'Қаерга *',
    weightLabel: 'Оғирлик / Қувват (тонна) *',
    transportLabel: 'Транспорт тури *',
    dateLabel: 'Сана (ихтиёрий — бўш қолса "Келишилади")',
    negotiable: 'Келишилади',
    techTypeLabel: 'Техника тури *',
    dealTypeLabel: 'Битим тури *',
    sell: 'Сотилади',
    rent: 'Ижарага берилади',
    serviceSectionTitle: '2. Уста ва хизмат маълумотлари',
    serviceTypeLabel: 'Уста / Хизмат йўналиши *',
    serviceModeLabel: 'Хизмат кўрсатиш шакли *',
    modeBoth: 'Иккаласи ҳам (Сервис + Чақирув)',
    modeShop: 'Ўз сервисида / устахонасида',
    modeCall: 'Чақирув асосида бориш',
    experienceLabel: 'Иш тажрибаси *',
    workHoursLabel: 'Иш вақти *',
    servicePriceLabel: 'Хизмат нархи (бошланғич ёки ўртача) *',
    serviceSellerLabel: 'Уста / Масъул исми *',
    fullNameLabel: 'Ф.И.Ш. *',
    roleLabel: 'Рол *',
    roleBuyer: 'Оддий харидор / мижоз',
    roleSeller: 'Сотувчи / дўкон эгаси',
    roleMaster: 'Уста / авто-сервис',
    roleDriver: 'Ҳайдовчи (юк ташувчи)',
    smsCodeLabel: 'Тасдиқлаш коди *',
    tgSentDirectly: '4 хонали тасдиқлаш коди Telegram ботингизга юборилди:',
    tgFirstTimeNote: 'Кодни олиш учун Telegram ботга кириб «📱 Telefon raqamni yuborish» тугмасини босинг:',
    tgOpenBotBtn: 'Telegram ботни очиш',
    changePhoneBtn: 'Рақамни ўзгартириш',
    errOtpInvalid: 'Код нотўғри ёки муддати тугаган.',
    yearVal: 'йил',
    kmVal: 'км',
    tonVal: 'т',
    phYear: 'Масалан: 2022',
    phMileage: 'Масалан: 45000',
    phWeight: 'Масалан: 10',
    phTransport: 'Масалан: Isuzu / Фура / Рефрижератор',
    phSpecialYear: 'Масалан: 2020',
    phExperience: 'Масалан: 7 йил',
    phWorkHours: 'Масалан: 09:00 – 20:00 ёки 24/7',
    phTitleCars: 'Масалан: Chevrolet Gentra 1.5 Elegant AT',
    phTitleParts: 'Масалан: Malibu 2 оригинал олд фаралар (комплект)',
    phTitleCargo: 'Масалан: Фарғона → Тошкент (10 тонна мева юки)',
    phTitleSpecial: 'Масалан: Hyundai R220LC-9S Экскаватор (Ижара)',
    phTitleService: 'Масалан: Компьютер диагностика ва авто-электрик уста',
    phPriceService: 'Масалан: 100000',
    phPriceDefault: 'Масалан: 14500',
    phDescription: 'Батафсил маълумот, қулайликлар ва келишув шартларини ёзинг...',
    phSeller: 'Масалан: Бахтиёр',
    phFullName: 'Каримов Азизбек',
    errRequired: 'Ушбу майдонни тўлдиринг.',
    errYear: 'Йилни киритинг.',
    errMileage: 'Юрган масофани киритинг.',
    errFrom: 'Жўнаш манзилини киритинг.',
    errTo: 'Бориш манзилини киритинг.',
    errWeight: 'Юк оғирлигини киритинг.',
    errTransport: 'Транспорт турини киритинг.',
    errSpecialYear: 'Техника йилини киритинг.',
    errExperience: 'Тажрибани киритинг.',
    errWorkHours: 'Иш вақтини киритинг.',
    errTitle: 'Эълон сарлавҳасини киритинг.',
    errPrice: 'Нархни киритинг.',
    errDescription: 'Батафсил тавсиф ёзинг.',
    errName: 'Исмни киритинг.',
    errPhone: 'Тўлиқ рақам киритинг: +998 90 123 45 67',
  },
};

const OPTION_LABELS = {
  'Yangi': { uz: 'Yangi', ru: 'Новое', kr: 'Янги' },
  'B/U': { uz: 'B/U', ru: 'Б/У', kr: 'Б/У' },
  'Avtomat': { uz: 'Avtomat', ru: 'Автомат', kr: 'Автомат' },
  'Mexanika': { uz: 'Mexanika', ru: 'Механика', kr: 'Механика' },
  'Robot': { uz: 'Robot', ru: 'Робот', kr: 'Робот' },
  'Variator': { uz: 'Variator', ru: 'Вариатор', kr: 'Вариатор' },
  'Benzin': { uz: 'Benzin', ru: 'Бензин', kr: 'Бензин' },
  'Benzin / Metan': { uz: 'Benzin / Metan', ru: 'Бензин / Метан', kr: 'Бензин / Метан' },
  'Benzin / Propan': { uz: 'Benzin / Propan', ru: 'Бензин / Пропан', kr: 'Бензин / Пропан' },
  'Metan': { uz: 'Metan', ru: 'Метан', kr: 'Метан' },
  'Propan': { uz: 'Propan', ru: 'Пропан', kr: 'Пропан' },
  'Gibrid': { uz: 'Gibrid', ru: 'Гибрид', kr: 'Гибрид' },
  'Elektr': { uz: 'Elektr', ru: 'Электро', kr: 'Электро' },
  'Dizel': { uz: 'Dizel', ru: 'Дизель', kr: 'Дизель' },
  'Kraska toza': { uz: 'Kraska toza', ru: 'Краска родная / чистая', kr: 'Краска тоза' },
  'Petno bor': { uz: 'Petno bor', ru: 'Есть пятно / подкрас', kr: 'Петно бор' },
  "Detal almashgan / bo'yalgan": {
    uz: "Detal almashgan / bo'yalgan",
    ru: 'Заменённая / крашеная деталь',
    kr: 'Детал алмашган / бўялган',
  },
  'Kraska bor': { uz: 'Kraska bor', ru: 'Есть краска', kr: 'Краска бор' },
  'Kuzov / Detal': { uz: 'Kuzov / Detal', ru: 'Кузов / Деталь', kr: 'Кузов / Детал' },
  'Fara / Optik': { uz: 'Fara / Optik', ru: 'Фары / Оптика', kr: 'Фара / Оптик' },
  'Dvigatel / Motor': { uz: 'Dvigatel / Motor', ru: 'Двигатель / Мотор', kr: 'Двигател / Мотор' },
  'Yurish qismi / Xodovoy': {
    uz: 'Yurish qismi / Xodovoy',
    ru: 'Ходовая часть',
    kr: 'Юриш қисми / Ходовой',
  },
  'Elektronika / Sensor': {
    uz: 'Elektronika / Sensor',
    ru: 'Электроника / Датчики',
    kr: 'Электроника / Сенсор',
  },
  'Moy / Filtr': { uz: 'Moy / Filtr', ru: 'Масла / Фильтры', kr: 'Мой / Филтр' },
  'Boshqa': { uz: 'Boshqa', ru: 'Другое', kr: 'Бошқа' },
  'Kafolat bor': { uz: 'Kafolat bor', ru: 'Есть гарантия', kr: 'Кафолат бор' },
  "Kafolat yo'q": { uz: "Kafolat yo'q", ru: 'Без гарантии', kr: 'Кафолат йўқ' },
  '1 oy': { uz: '1 oy', ru: '1 месяц', kr: '1 ой' },
  '3 oy': { uz: '3 oy', ru: '3 месяца', kr: '3 ой' },
  '6 oy': { uz: '6 oy', ru: '6 месяцев', kr: '6 ой' },
  'Yuk yuborish': { uz: 'Yuk yuborish', ru: 'Отправка груза', kr: 'Юк юбориш' },
  'Yuk topish': { uz: 'Yuk topish', ru: 'Поиск груза', kr: 'Юк топиш' },
  'Sotiladi': { uz: 'Sotiladi', ru: 'Продаётся', kr: 'Сотилади' },
  'Ijaraga beriladi': { uz: 'Ijaraga beriladi', ru: 'Сдаётся в аренду', kr: 'Ижарага берилади' },
  'Ekskavator': { uz: 'Ekskavator', ru: 'Экскаватор', kr: 'Экскаватор' },
  'Traktor': { uz: 'Traktor', ru: 'Трактор', kr: 'Трактор' },
  'Avtokran': { uz: 'Avtokran', ru: 'Автокран', kr: 'Автокран' },
  'Buldozer': { uz: 'Buldozer', ru: 'Бульдозер', kr: 'Бульдозер' },
  'Pogruzchik': { uz: 'Pogruzchik', ru: 'Погрузчик', kr: 'Погрузчик' },
  'Samosval': { uz: 'Samosval', ru: 'Самосвал', kr: 'Самосвал' },
  'Boshqa maxsus texnika': {
    uz: 'Boshqa maxsus texnika',
    ru: 'Другая спецтехника',
    kr: 'Бошқа махсус техника',
  },
  'Avto-elektrik': { uz: 'Avto-elektrik', ru: 'Автоэлектрик', kr: 'Авто-электрик' },
  'Motorchi': { uz: 'Motorchi', ru: 'Моторист', kr: 'Моторчи' },
  'Gazchi (Metan / Propan)': {
    uz: 'Gazchi (Metan / Propan)',
    ru: 'ГБО (Метан / Пропан)',
    kr: 'Газчи (Метан / Пропан)',
  },
  'Yurish qismi (Xodovoy)': {
    uz: 'Yurish qismi (Xodovoy)',
    ru: 'Ходовая часть',
    kr: 'Юриш қисми (Ходовой)',
  },
  'Kompyuter diagnostika': {
    uz: 'Kompyuter diagnostika',
    ru: 'Компьютерная диагностика',
    kr: 'Компьютер диагностика',
  },
  'Moy almashtirish / Servis': {
    uz: 'Moy almashtirish / Servis',
    ru: 'Замена масла / Сервис',
    kr: 'Мой алмаштириш / Сервис',
  },
  'Kuzov / Tunika / Kraska': {
    uz: 'Kuzov / Tunika / Kraska',
    ru: 'Кузов / Жестянка / Покраска',
    kr: 'Кузов / Туника / Краска',
  },
  'Avtomoyka': { uz: 'Avtomoyka', ru: 'Автомойка', kr: 'Автомойка' },
  'Boshqa usta / xizmat': {
    uz: 'Boshqa usta / xizmat',
    ru: 'Другой мастер / услуга',
    kr: 'Бошқа уста / хизмат',
  },
  'Ikkalasi ham': {
    uz: 'Ikkalasi ham',
    ru: 'Оба варианта',
    kr: 'Иккаласи ҳам',
  },
  "O'z servisida": {
    uz: "O'z servisida",
    ru: 'В своём сервисе',
    kr: 'Ўз сервисида',
  },
  'Chaqiruv asosida': {
    uz: 'Chaqiruv asosida',
    ru: 'На выезде',
    kr: 'Чақирув асосида',
  },
  'Kelishiladi': {
    uz: 'Kelishiladi',
    ru: 'По договорённости',
    kr: 'Келишилади',
  },
};

const DETAIL_KEY_LABELS = {
  Marka: { uz: 'Marka', ru: 'Марка', kr: 'Марка' },
  Modeli: { uz: 'Modeli', ru: 'Модель', kr: 'Модели' },
  Yili: { uz: 'Yili', ru: 'Год выпуска', kr: 'Йили' },
  Masofa: { uz: 'Masofa', ru: 'Пробег', kr: 'Масофа' },
  Yoqilgi: { uz: "Yoqilg'i", ru: 'Топливо', kr: 'Ёқилғи' },
  Uzatma: { uz: 'Uzatma', ru: 'Коробка', kr: 'Узатма' },
  Holati: { uz: 'Holati', ru: 'Состояние', kr: 'Ҳолати' },
  Kraska: { uz: 'Kraska', ru: 'Краска / кузов', kr: 'Краска' },
  Qism_turi: { uz: 'Qism turi', ru: 'Тип запчасти', kr: 'Қисм тури' },
  Kafolat: { uz: 'Kafolat', ru: 'Гарантия', kr: 'Кафолат' },
  Turi: { uz: 'Turi', ru: 'Тип', kr: 'Тури' },
  Qayerdan: { uz: 'Qayerdan', ru: 'Откуда', kr: 'Қаердан' },
  Qayerga: { uz: 'Qayerga', ru: 'Куда', kr: 'Қаерга' },
  Ogirlik: { uz: "Og'irlik", ru: 'Вес', kr: 'Оғирлик' },
  Transport: { uz: 'Transport', ru: 'Транспорт', kr: 'Транспорт' },
  Sana: { uz: 'Sana', ru: 'Дата', kr: 'Сана' },
  Texnika: { uz: 'Texnika', ru: 'Техника', kr: 'Техника' },
  Bitim: { uz: 'Bitim', ru: 'Сделка', kr: 'Битим' },
  Yonalish: { uz: "Yo'nalish", ru: 'Направление', kr: 'Йўналиш' },
  Xizmat_shakli: { uz: 'Xizmat shakli', ru: 'Формат услуги', kr: 'Хизмат шакли' },
  Tajriba: { uz: 'Tajriba', ru: 'Опыт', kr: 'Тажриба' },
  Ish_vaqti: { uz: 'Ish vaqti', ru: 'Время работы', kr: 'Иш вақти' },
};

const CATEGORY_ITEMS = [
  { slug: 'cars', icon: Car },
  { slug: 'parts', icon: Settings },
  { slug: 'cargo', icon: Truck },
  { slug: 'special', icon: Tractor },
  { slug: 'service', icon: Wrench },
];

const INITIAL_LISTINGS = [
  {
    id: 1,
    category: 'cars',
    status: 'approved',
    title: 'Chevrolet Gentra 1.5 Elegant AT',
    price: 14500,
    currency: 'USD',
    district: "Farg'ona shahri",
    date: 'Bugun, 10:15',
    image: 'https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?w=800&q=80',
    images: ['https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?w=800&q=80'],
    isVip: true,
    isTop: true,
    verified: true,
    sellerName: 'Azizbek Karimov',
    phone: '+998 90 123 45 67',
    telegram: 'avtomax_fergana',
    description:
      "Holati ideal, kraskasi toza. 4-avlod metan gazi bor, yumshoq balonlar qo'yilgan. Faqat naqd yoki bank orqali avtokreditga kelishamiz.",
    specs: '2022 yil • 42 000 km • Avtomat • Kraska toza',
    details: {
      Marka: 'Chevrolet',
      Modeli: 'Gentra',
      Yili: '2022',
      Masofa: '42 000 km',
      Yoqilgi: 'Benzin / Metan',
      Uzatma: 'Avtomat',
      Holati: 'B/U',
      Kraska: 'Kraska toza',
    },
  },
  {
    id: 2,
    category: 'cars',
    status: 'approved',
    title: 'Chevrolet Cobalt 4-pozitsiya',
    price: 12800,
    currency: 'USD',
    district: "Qo'qon shahri",
    date: 'Bugun, 09:40',
    image: 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?w=800&q=80',
    images: ['https://images.unsplash.com/photo-1503376780353-7e6692767b70?w=800&q=80'],
    isVip: false,
    isTop: true,
    verified: true,
    sellerName: 'Sardorbek Tursunov',
    phone: '+998 91 654 32 10',
    telegram: 'avtomax_fergana',
    description:
      "Yangi holatda, birinchi qo'l. Magicar pult, video registrator va chexol poliklar o'rnatilgan.",
    specs: '2023 yil • 18 500 km • Avtomat • Kraska toza',
    details: {
      Marka: 'Chevrolet',
      Modeli: 'Cobalt',
      Yili: '2023',
      Masofa: '18 500 km',
      Yoqilgi: 'Benzin',
      Uzatma: 'Avtomat',
      Holati: 'B/U',
      Kraska: 'Kraska toza',
    },
  },
  {
    id: 3,
    category: 'parts',
    status: 'approved',
    title: 'Malibu 2 original old faralar (komplekt)',
    price: 3800000,
    currency: 'UZS',
    district: "Marg'ilon shahri",
    date: 'Kecha, 18:20',
    image: 'https://images.unsplash.com/photo-1486262715619-67b85e0b08d3?w=800&q=80',
    images: ['https://images.unsplash.com/photo-1486262715619-67b85e0b08d3?w=800&q=80'],
    isVip: false,
    isTop: false,
    verified: true,
    sellerName: 'AvtoZapchast Margilon',
    phone: '+998 93 777 88 99',
    telegram: 'avtomax_fergana',
    description:
      "GM original yangi old LED faralar. Farg'ona viloyati bo'ylab yetkazib berish mavjud.",
    specs: 'Fara / Optik • Yangi • Chevrolet Malibu 2',
    details: {
      Marka: 'Chevrolet',
      Modeli: 'Malibu 2',
      Qism_turi: 'Fara / Optik',
      Holati: 'Yangi',
      Kafolat: '6 oy',
    },
  },
  {
    id: 4,
    category: 'cargo',
    status: 'approved',
    title: "Farg'ona → Toshkent (10 tonna meva yuki)",
    price: 2500000,
    currency: 'UZS',
    district: 'Oltiariq tumani',
    date: 'Bugun, 08:00',
    image: 'https://images.unsplash.com/photo-1601584115197-04ecc0da31d7?w=800&q=80',
    images: ['https://images.unsplash.com/photo-1601584115197-04ecc0da31d7?w=800&q=80'],
    isVip: true,
    isTop: false,
    verified: true,
    sellerName: 'Oltiariq Agro Logistika',
    phone: '+998 90 555 44 33',
    telegram: 'avtomax_fergana',
    description:
      "Oltiariqdan Toshkentga 10 tonna meva olib borish uchun refrijerator mashina kerak. To'lov naqd yoki o'tkazma.",
    specs: 'Yuk yuborish • 10 tonna • Refrijerator',
    details: {
      Turi: 'Yuk yuborish',
      Qayerdan: 'Oltiariq tumani',
      Qayerga: 'Toshkent',
      Ogirlik: '10 tonna',
      Transport: 'Refrijerator',
    },
  },
  {
    id: 5,
    category: 'special',
    status: 'approved',
    title: 'Hyundai R220LC-9S Ekskavator (Ijara)',
    price: 450000,
    currency: 'UZS',
    district: 'Quvasoy shahri',
    date: 'Kecha, 14:10',
    image: 'https://images.unsplash.com/photo-1581094288338-2314dddb7ece?w=800&q=80',
    images: ['https://images.unsplash.com/photo-1581094288338-2314dddb7ece?w=800&q=80'],
    isVip: false,
    isTop: true,
    verified: false,
    sellerName: 'Quvasoy Qurilish Texnika',
    phone: '+998 99 888 77 66',
    telegram: 'avtomax_fergana',
    description: 'Tajribali operator bilan birga soatbay yoki kunlik ijaraga beriladi.',
    specs: 'Ijaraga beriladi • 2020 yil • Ekskavator',
    details: {
      Texnika: 'Ekskavator',
      Bitim: 'Ijaraga beriladi',
      Yili: '2020',
      Holati: 'B/U',
    },
  },
  {
    id: 6,
    category: 'service',
    status: 'approved',
    title: 'Avto-elektrik va kompyuter diagnostika 24/7',
    price: 100000,
    currency: 'UZS',
    district: "Farg'ona shahri",
    date: 'Bugun, 11:00',
    image: 'https://images.unsplash.com/photo-1619642751034-765dfdf7c58e?w=800&q=80',
    images: ['https://images.unsplash.com/photo-1619642751034-765dfdf7c58e?w=800&q=80'],
    isVip: false,
    isTop: false,
    verified: true,
    sellerName: 'Usta Baxtiyor Service',
    phone: '+998 90 333 22 11',
    telegram: 'avtomax_fergana',
    description:
      "Barcha yengil avtomobillarni kompyuter diagnostika qilish va elektrik xizmatlari. Chaqiruv bo'yicha boramiz.",
    specs: 'Avto-elektrik • Ikkalasi ham • 10 yil tajriba',
    details: {
      Yonalish: 'Avto-elektrik',
      Xizmat_shakli: 'Ikkalasi ham',
      Tajriba: '10 yil',
      Ish_vaqti: '24/7',
    },
  },
];

/* ============================================================================
2. YORDAMCHI FUNKSIYALAR (HELPERS)
============================================================================ */
function useFormText() {
  const { lang } = useLang();
  const activeLang = UI_TEXT[lang] ? lang : 'uz';
  const ui = (key) => UI_TEXT[activeLang]?.[key] || UI_TEXT.uz[key] || key;
  const opt = (val) => OPTION_LABELS[val]?.[activeLang] || OPTION_LABELS[val]?.uz || val;
  const detailKey = (key) => DETAIL_KEY_LABELS[key]?.[activeLang] || DETAIL_KEY_LABELS[key]?.uz || key;
  const detailVal = (val) => {
    if (typeof val !== 'string') return val;
    if (OPTION_LABELS[val]) return opt(val);
    return val
      .replace(/\byil\b/g, ui('yearVal'))
      .replace(/\bkm\b/g, ui('kmVal'))
      .replace(/\btonna\b/g, activeLang === 'ru' ? 'тонн' : activeLang === 'kr' ? 'тонна' : 'tonna');
  };
  return { lang: activeLang, ui, opt, detailKey, detailVal };
}

function formatPrice(price, currency, lang = 'uz') {
  const formatted = Number(price).toLocaleString();
  if (currency === 'USD') return `$${formatted}`;
  if (lang === 'ru') return `${formatted} сум`;
  if (lang === 'kr') return `${formatted} сўм`;
  return `${formatted} so'm`;
}

function formatUzPhone(value) {
  let digits = value.replace(/\D/g, '');
  if (digits.startsWith('998')) digits = digits.slice(3);
  digits = digits.slice(0, 9);

  let res = '+998';
  if (digits.length > 0) res += ' ' + digits.slice(0, 2);
  if (digits.length > 2) res += ' ' + digits.slice(2, 5);
  if (digits.length > 5) res += ' ' + digits.slice(5, 7);
  if (digits.length > 7) res += ' ' + digits.slice(7, 9);
  return res;
}

function setRequiredMsg(e, msg) {
  e.target.setCustomValidity(e.target.validity.valueMissing ? msg : '');
}

function clearRequiredMsg(e) {
  e.target.setCustomValidity('');
}

function loadStorage(key, fallback) {
  try {
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) : fallback;
  } catch {
    return fallback;
  }
}

function saveStorage(key, value) {
  try {
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Brauzer xotirasi to'lganda xato chiqmasligi uchun
  }
}

function dataUrlToFile(dataUrl, index) {
  try {
    const [header, base64] = dataUrl.split(',');
    const mime = header.match(/:(.*?);/)?.[1] || 'image/jpeg';
    const ext = mime.split('/')[1] || 'jpg';
    const binary = atob(base64);
    const array = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      array[i] = binary.charCodeAt(i);
    }
    return new File([array], `photo-${index + 1}.${ext}`, { type: mime });
  } catch {
    return null;
  }
}

/* ============================================================================
3. UMUMIY UI KOMPONENTLAR
============================================================================ */
function ListingCard({ item, liked, onToggleLike }) {
  const { t } = useLang();
  const { lang, detailVal } = useFormText();

  return (
    <div
      className={`group rounded-xl overflow-hidden bg-surface dark:bg-slate-800/80 border transition hover:shadow-lg flex flex-col ${
        item.isVip
          ? 'border-accent ring-1 ring-accent/40'
          : 'border-gray-200 dark:border-slate-700'
      }`}
    >
      <div className="relative h-44 overflow-hidden bg-gray-200 dark:bg-slate-700">
        <Link to={`/listing/${item.id}`}>
          <img
            src={item.image}
            alt={item.title}
            className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
          />
        </Link>

        <div className="absolute top-2 left-2 flex gap-1.5 pointer-events-none">
          {item.isVip && (
            <span className="bg-accent text-white text-[11px] font-bold px-2 py-0.5 rounded shadow">
              VIP
            </span>
          )}
          {item.isTop && (
            <span className="bg-navy text-white text-[11px] font-bold px-2 py-0.5 rounded shadow">
              TOP
            </span>
          )}
        </div>

        <button
          onClick={() => onToggleLike(item.id)}
          className="absolute top-2 right-2 p-1.5 rounded-full bg-white/90 dark:bg-navy/80 text-muted hover:text-red-500 transition cursor-pointer"
          title={t('favorites')}
        >
          <Heart className={`w-4 h-4 ${liked ? 'fill-red-500 text-red-500' : ''}`} />
        </button>
      </div>

      <Link to={`/listing/${item.id}`} className="p-3.5 flex-1 flex flex-col justify-between gap-2">
        <div>
          <div className="flex items-center justify-between gap-2">
            <span className="text-lg font-bold text-navy dark:text-white">
              {formatPrice(item.price, item.currency, lang)}
            </span>
            {item.verified && (
              <span className="flex items-center gap-1 text-[11px] font-medium text-success">
                <CheckCircle2 className="w-3.5 h-3.5" />
                {t('verified')}
              </span>
            )}
          </div>
          <h3 className="font-semibold text-sm mt-1 line-clamp-2 group-hover:text-accent transition">
            {item.title}
          </h3>
          <p className="text-xs text-muted mt-1">{detailVal(item.specs)}</p>
        </div>

        <div className="pt-2 border-t border-gray-200 dark:border-slate-700 flex items-center justify-between text-[11px] text-muted">
          <span className="flex items-center gap-1">
            <MapPin className="w-3.5 h-3.5 text-accent" />
            {item.district}
          </span>
          <span className="flex items-center gap-1">
            <Clock className="w-3 h-3" />
            {item.date}
          </span>
        </div>
      </Link>
    </div>
  );
}

function Footer() {
  const { t } = useLang();

  return (
    <footer className="bg-navy text-gray-300 mt-12 border-t border-white/10">
      <div className="max-w-7xl mx-auto px-4 py-8 grid grid-cols-1 sm:grid-cols-3 gap-6 text-sm">
        <div className="space-y-2">
          <div className="flex items-center gap-2 font-bold text-lg text-white">
            <Car className="w-6 h-6 text-accent" />
            <span>
              AVTO<span className="text-accent">MAX</span>
            </span>
          </div>
          <p className="text-xs text-gray-400">{t('footerDesc')}</p>
        </div>

        <div className="space-y-1.5">
          <h3 className="font-semibold text-white">{t('sections')}</h3>
          <div className="flex flex-col gap-1 text-xs">
            <Link to="/category/cars" className="hover:text-accent">{t('cars')}</Link>
            <Link to="/category/parts" className="hover:text-accent">{t('parts')}</Link>
            <Link to="/category/cargo" className="hover:text-accent">{t('cargo')}</Link>
            <Link to="/category/special" className="hover:text-accent">{t('special')}</Link>
            <Link to="/category/service" className="hover:text-accent">{t('service')}</Link>
          </div>
        </div>

        <div className="space-y-2">
          <h3 className="font-semibold text-white">{t('supportTitle')}</h3>
          <p className="text-xs text-gray-400">{t('supportDesc')}</p>
          <Link
            to="/admin"
            className="inline-flex items-center gap-1.5 text-xs text-accent hover:underline font-semibold"
          >
            <ShieldAlert className="w-4 h-4" /> {t('adminLink')}
          </Link>
        </div>
      </div>
      <div className="text-center text-[11px] text-gray-500 py-3 border-t border-white/10">
        {t('copyright')}
      </div>
    </footer>
  );
}

/* ============================================================================
4. SAHIFALAR (PAGES)
============================================================================ */

/* --- 4.1 BOSH SAHIFA --- */
function HomePage({ listings, favorites, onToggleLike }) {
  const { t } = useLang();
  const [query, setQuery] = useState('');
  const [selectedDistrict, setSelectedDistrict] = useState('');

  const approvedListings = listings.filter((item) => item.status !== 'pending');

  const filtered = approvedListings
    .filter((item) => {
      const matchQuery = item.title.toLowerCase().includes(query.toLowerCase());
      const matchDistrict = !selectedDistrict || item.district === selectedDistrict;
      return matchQuery && matchDistrict;
    })
    .sort((a, b) => Number(b.isTop || b.isVip) - Number(a.isTop || a.isVip));

  return (
    <div className="max-w-7xl mx-auto px-4 py-6 space-y-10">
      <section className="bg-navy text-white rounded-2xl p-6 md:p-8 shadow-lg">
        <h1 className="text-2xl md:text-3xl font-bold">
          {t('heroTitle1')} <span className="text-accent">{t('heroTitleAccent')}</span>
        </h1>
        <p className="text-sm text-gray-300 mt-1.5">{t('heroSubtitle')}</p>

        <div className="mt-5 grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-6 relative">
            <Search className="w-5 h-5 text-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t('searchPlaceholder')}
              className="w-full pl-11 pr-4 py-3 rounded-xl bg-white text-navy text-sm focus:outline-none focus:ring-2 focus:ring-accent"
            />
          </div>

          <div className="md:col-span-4 relative">
            <MapPin className="w-5 h-5 text-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
            <select
              value={selectedDistrict}
              onChange={(e) => setSelectedDistrict(e.target.value)}
              className="w-full pl-11 pr-4 py-3 rounded-xl bg-white text-navy text-sm focus:outline-none focus:ring-2 focus:ring-accent"
            >
              <option value="">{t('allDistricts')}</option>
              {FERGANA_DISTRICTS.map((dist) => (
                <option key={dist} value={dist}>{dist}</option>
              ))}
            </select>
          </div>

          <button className="md:col-span-2 bg-accent hover:bg-accent-hover text-white font-semibold py-3 px-6 rounded-xl transition cursor-pointer">
            {t('searchBtn')}
          </button>
        </div>
      </section>

      <section>
        <h2 className="text-xl font-bold mb-4">{t('mainCategories')}</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          {CATEGORY_ITEMS.map(({ slug, icon: Icon }) => {
            const count = approvedListings.filter((i) => i.category === slug).length;
            return (
              <Link
                key={slug}
                to={`/category/${slug}`}
                className="p-4 rounded-xl bg-surface dark:bg-slate-800/80 border border-gray-200 dark:border-slate-700 hover:border-accent transition flex flex-col items-center text-center gap-2 group"
              >
                <div className="p-3 rounded-full bg-accent/10 text-accent group-hover:bg-accent group-hover:text-white transition">
                  <Icon className="w-6 h-6" />
                </div>
                <span className="font-semibold text-sm">{t(slug)}</span>
                <span className="text-xs text-muted">{count} {t('adsCount')}</span>
              </Link>
            );
          })}
        </div>
      </section>

      <section>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold">{t('topAndNew')}</h2>
          <span className="text-sm text-muted">{filtered.length} {t('foundCount')}</span>
        </div>

        {filtered.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {filtered.map((item) => (
              <ListingCard
                key={item.id}
                item={item}
                liked={favorites.includes(item.id)}
                onToggleLike={onToggleLike}
              />
            ))}
          </div>
        ) : (
          <div className="text-center py-12 text-muted bg-surface dark:bg-slate-800/50 rounded-xl">
            {t('noResults')}
          </div>
        )}
      </section>
    </div>
  );
}

/* --- 4.2 KATALOG VA FILTRLAR --- */
function CategoryPage({ listings, favorites, onToggleLike }) {
  const { slug } = useParams();
  const { t } = useLang();

  const initialFilters = {
    query: '',
    district: '',
    currency: '',
    minPrice: '',
    maxPrice: '',
    brand: '',
    fuel: '',
    transmission: '',
    cargoType: '',
    dealType: '',
    condition: '',
  };

  const [f, setF] = useState(initialFilters);
  const setFilter = (key, val) => setF((prev) => ({ ...prev, [key]: val }));

  const items = listings.filter((item) => {
    if (item.status === 'pending' || item.category !== slug) return false;
    if (f.query && !item.title.toLowerCase().includes(f.query.toLowerCase())) return false;
    if (f.district && item.district !== f.district) return false;
    if (f.currency && item.currency !== f.currency) return false;
    if (f.minPrice && Number(item.price) < Number(f.minPrice)) return false;
    if (f.maxPrice && Number(item.price) > Number(f.maxPrice)) return false;
    if (f.brand && item.details?.Marka !== f.brand) return false;
    if (f.fuel && !item.details?.Yoqilgi?.includes(f.fuel)) return false;
    if (f.transmission && item.details?.Uzatma !== f.transmission) return false;
    if (f.cargoType && item.details?.Turi !== f.cargoType) return false;
    if (f.dealType && item.details?.Bitim !== f.dealType) return false;
    if (f.condition && item.details?.Holati !== f.condition) return false;
    return true;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 py-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">{t(slug)}</h1>
        <span className="text-sm text-muted">{items.length} {t('foundCount')}</span>
      </div>

      <div className="bg-surface dark:bg-slate-800/80 border border-gray-200 dark:border-slate-700 rounded-xl p-4 space-y-3">
        <div className="flex items-center justify-between">
          <span className="flex items-center gap-2 font-semibold text-sm">
            <SlidersHorizontal className="w-4 h-4 text-accent" />
            {t('filters')}
          </span>
          <button
            onClick={() => setF(initialFilters)}
            className="text-xs text-accent hover:underline cursor-pointer"
          >
            {t('clear')}
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <input
            value={f.query}
            onChange={(e) => setFilter('query', e.target.value)}
            placeholder={t('keyword')}
            className={INPUT_CLASS}
          />
          <select
            value={f.district}
            onChange={(e) => setFilter('district', e.target.value)}
            className={INPUT_CLASS}
          >
            <option value="">{t('allRegionsShort')}</option>
            {FERGANA_DISTRICTS.map((d) => <option key={d} value={d}>{d}</option>)}
          </select>
          <div className="flex gap-2">
            <input
              type="number"
              value={f.minPrice}
              onChange={(e) => setFilter('minPrice', e.target.value)}
              placeholder={t('priceFrom')}
              className={INPUT_CLASS}
            />
            <input
              type="number"
              value={f.maxPrice}
              onChange={(e) => setFilter('maxPrice', e.target.value)}
              placeholder={t('priceTo')}
              className={INPUT_CLASS}
            />
          </div>
          <select
            value={f.currency}
            onChange={(e) => setFilter('currency', e.target.value)}
            className={INPUT_CLASS}
          >
            <option value="">{t('currencyAll')}</option>
            <option value="USD">USD ($)</option>
            <option value="UZS">UZS</option>
          </select>

          {(slug === 'cars' || slug === 'parts') && (
            <select
              value={f.brand}
              onChange={(e) => setFilter('brand', e.target.value)}
              className={INPUT_CLASS}
            >
              <option value="">{t('brandAll')}</option>
              {CAR_BRANDS.map((b) => <option key={b} value={b}>{b}</option>)}
            </select>
          )}

          {slug === 'cars' && (
            <>
              <select
                value={f.fuel}
                onChange={(e) => setFilter('fuel', e.target.value)}
                className={INPUT_CLASS}
              >
                <option value="">{t('fuelAll')}</option>
                {FUEL_TYPES.map((fl) => <option key={fl} value={fl}>{fl}</option>)}
              </select>
              <select
                value={f.transmission}
                onChange={(e) => setFilter('transmission', e.target.value)}
                className={INPUT_CLASS}
              >
                <option value="">{t('transAll')}</option>
                {TRANSMISSIONS.map((tr) => <option key={tr} value={tr}>{tr}</option>)}
              </select>
            </>
          )}

          {slug === 'cargo' && (
            <select
              value={f.cargoType}
              onChange={(e) => setFilter('cargoType', e.target.value)}
              className={INPUT_CLASS}
            >
              <option value="">{t('cargoAll')}</option>
              <option value="Yuk yuborish">Yuk yuborish</option>
              <option value="Yuk topish">Yuk topish</option>
            </select>
          )}

          {slug === 'special' && (
            <select
              value={f.dealType}
              onChange={(e) => setFilter('dealType', e.target.value)}
              className={INPUT_CLASS}
            >
              <option value="">{t('dealAll')}</option>
              <option value="Sotiladi">Sotiladi</option>
              <option value="Ijaraga beriladi">Ijaraga beriladi</option>
            </select>
          )}

          {(slug === 'cars' || slug === 'parts' || slug === 'special') && (
            <select
              value={f.condition}
              onChange={(e) => setFilter('condition', e.target.value)}
              className={INPUT_CLASS}
            >
              <option value="">{t('condAll')}</option>
              <option value="Yangi">{t('condNew')}</option>
              <option value="B/U">{t('condUsed')}</option>
            </select>
          )}
        </div>
      </div>

      {items.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {items.map((item) => (
            <ListingCard
              key={item.id}
              item={item}
              liked={favorites.includes(item.id)}
              onToggleLike={onToggleLike}
            />
          ))}
        </div>
      ) : (
        <div className="text-center py-12 text-muted bg-surface dark:bg-slate-800/50 rounded-xl">
          {t('noFilterResults')}
        </div>
      )}
    </div>
  );
}

/* --- 4.3 E'LON TAFSILOTI VA GALEREYA --- */
function ListingDetailPage({ listings, favorites, onToggleLike }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const { t } = useLang();
  const { lang, detailKey, detailVal } = useFormText();
  const [activeImg, setActiveImg] = useState(0);

  const item = listings.find((l) => String(l.id) === String(id));
  if (!item) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center space-y-4">
        <p className="text-muted">{t('notFound')}</p>
        <button
          onClick={() => navigate('/')}
          className="bg-accent text-white px-5 py-2 rounded-lg cursor-pointer"
        >
          {t('backHome')}
        </button>
      </div>
    );
  }

  const liked = favorites.includes(item.id);
  const gallery = item.images?.length ? item.images : [item.image];
  const priceText = formatPrice(item.price, item.currency, lang);
  const shareText = encodeURIComponent(`${item.title} — ${priceText} (${item.district}) | AVTOMAX`);
  const shareUrl = `https://t.me/share/url?url=${encodeURIComponent(window.location.href)}&text=${shareText}`;

  return (
    <div className="max-w-5xl mx-auto px-4 py-6 space-y-6">
      <button
        onClick={() => navigate(-1)}
        className="flex items-center gap-2 text-sm text-muted hover:text-accent cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" /> {t('back')}
      </button>

      {item.status === 'pending' && (
        <div className="bg-yellow-500/10 border border-yellow-500/40 text-yellow-700 dark:text-yellow-400 p-4 rounded-xl text-sm flex items-center justify-between gap-3">
          <span>{t('pendingNotice')}</span>
          <Link to="/admin" className="text-xs font-bold underline shrink-0">
            {t('goToAdmin')}
          </Link>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 space-y-4">
          <div className="relative rounded-2xl overflow-hidden bg-gray-200 dark:bg-slate-800 h-72 sm:h-96">
            <img
              src={gallery[activeImg] || item.image}
              alt={item.title}
              className="w-full h-full object-cover"
            />
            <div className="absolute top-3 left-3 flex gap-2">
              {item.isVip && <span className="bg-accent text-white text-xs font-bold px-2.5 py-1 rounded">VIP</span>}
              {item.isTop && <span className="bg-navy text-white text-xs font-bold px-2.5 py-1 rounded">TOP</span>}
            </div>
            <button
              onClick={() => onToggleLike(item.id)}
              className="absolute top-3 right-3 p-2.5 rounded-full bg-white/90 dark:bg-navy/80 text-muted hover:text-red-500 cursor-pointer"
            >
              <Heart className={`w-5 h-5 ${liked ? 'fill-red-500 text-red-500' : ''}`} />
            </button>
          </div>

          {gallery.length > 1 && (
            <div className="flex gap-2 overflow-x-auto pb-1">
              {gallery.map((img, idx) => (
                <button
                  key={idx}
                  onClick={() => setActiveImg(idx)}
                  className={`w-20 h-16 rounded-lg overflow-hidden shrink-0 border-2 cursor-pointer transition ${
                    activeImg === idx ? 'border-accent' : 'border-transparent opacity-70 hover:opacity-100'
                  }`}
                >
                  <img src={img} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}

          {item.details && (
            <div className="bg-surface dark:bg-slate-800/80 border border-gray-200 dark:border-slate-700 rounded-xl p-5">
              <h2 className="font-bold text-lg mb-3">{t('techSpecs')}</h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-sm">
                {Object.entries(item.details).map(([k, v]) => (
                  <div key={k} className="bg-white dark:bg-slate-900 p-3 rounded-lg border border-gray-100 dark:border-slate-700">
                    <span className="block text-xs text-muted">{detailKey(k)}</span>
                    <span className="font-semibold">{detailVal(v)}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="bg-surface dark:bg-slate-800/80 border border-gray-200 dark:border-slate-700 rounded-xl p-5">
            <h2 className="font-bold text-lg mb-2">{t('fullDesc')}</h2>
            <p className="text-sm leading-relaxed whitespace-pre-line">{item.description}</p>
          </div>
        </div>

        <div className="lg:col-span-4">
          <div className="bg-surface dark:bg-slate-800/80 border border-gray-200 dark:border-slate-700 rounded-xl p-5 space-y-4 sticky top-20">
            <div>
              {item.verified && (
                <span className="inline-flex items-center gap-1 text-xs font-medium text-success mb-1">
                  <CheckCircle2 className="w-4 h-4" /> {t('verified')}
                </span>
              )}
              <h1 className="text-xl font-bold">{item.title}</h1>
              <p className="text-2xl font-extrabold text-accent mt-2">{priceText}</p>
            </div>

            <div className="text-xs text-muted space-y-1.5 border-y border-gray-200 dark:border-slate-700 py-3">
              <div className="flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-accent" /> {item.district}
              </div>
              <div className="flex items-center gap-1.5">
                <Clock className="w-4 h-4" /> {item.date}
              </div>
            </div>

            <div>
              <span className="text-xs text-muted block">{t('seller')}</span>
              <span className="font-semibold text-sm">{item.sellerName || t('seller')}</span>
            </div>

            <div className="space-y-2.5">
              <a
                href={`tel:${(item.phone || '+998901234567').replace(/\s+/g, '')}`}
                className="w-full flex items-center justify-center gap-2 bg-success hover:opacity-90 text-white font-semibold py-3 rounded-xl transition"
              >
                <Phone className="w-4 h-4" /> {item.phone || '+998 90 123 45 67'}
              </a>
              <a
                href={`https://t.me/${item.telegram || 'avtomax_fergana'}`}
                target="_blank"
                rel="noreferrer"
                className="w-full flex items-center justify-center gap-2 bg-[#229ED9] hover:opacity-90 text-white font-semibold py-2.5 rounded-xl text-sm transition"
              >
                <Send className="w-4 h-4" /> {t('writeTelegram')}
              </a>
              <a
                href={shareUrl}
                target="_blank"
                rel="noreferrer"
                className="w-full flex items-center justify-center gap-2 border border-gray-300 dark:border-slate-600 hover:border-accent py-2.5 rounded-xl text-sm font-medium transition"
              >
                <Share2 className="w-4 h-4 text-accent" /> {t('shareTelegram')}
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* --- 4.4 E'LON BERISH FORMASI --- */
function PostAdPage({ onAddListing, user }) {
  const navigate = useNavigate();
  const { t } = useLang();
  const { ui, opt } = useFormText();

  const [category, setCategory] = useState('cars');
  const [cargoSubType, setCargoSubType] = useState('Yuk yuborish');
  const [title, setTitle] = useState('');
  const [price, setPrice] = useState('');
  const [currency, setCurrency] = useState('USD');
  const [district, setDistrict] = useState(FERGANA_DISTRICTS[0]);
  const [description, setDescription] = useState('');
  const [sellerName, setSellerName] = useState(user?.fullName || '');
  const [phone, setPhone] = useState(user?.phone || '+998');
  const [images, setImages] = useState([]);
  const [sendToTg, setSendToTg] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [d, setD] = useState({
    brand: 'Chevrolet',
    model: 'Gentra',
    year: '',
    mileage: '',
    fuel: 'Benzin',
    transmission: 'Avtomat',
    condition: 'B/U',
    paintCondition: PAINT_CONDITIONS[0],
    partType: PART_TYPES[0],
    warranty: WARRANTY_OPTIONS[0],
    from: "Farg'ona shahri",
    to: 'Toshkent',
    weight: '',
    transport: '',
    loadDate: '',
    techType: SPECIAL_TECH_TYPES[0],
    dealType: 'Ijaraga beriladi',
    serviceType: SERVICE_TYPES[0],
    serviceMode: 'Ikkalasi ham',
    experience: '',
    workHours: '',
  });

  const upd = (k, v) => setD((prev) => ({ ...prev, [k]: v }));

  const handleImages = (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    const remaining = 10 - images.length;

    files.slice(0, remaining).forEach((file) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImages((prev) => (prev.length < 10 ? [...prev, reader.result] : prev));
      };
      reader.readAsDataURL(file);
    });
    e.target.value = '';
  };

  const removeImage = (index) => {
    setImages((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;
    setSubmitting(true);

    let specs = '';
    let details = {};

    if (category === 'cars') {
      const isUsed = d.condition !== 'Yangi';
      specs = isUsed
        ? `${d.year} yil • ${d.mileage || 0} km • ${d.transmission} • ${d.paintCondition}`
        : `${d.year} yil • ${d.mileage || 0} km • ${d.transmission}`;
      details = {
        Marka: d.brand,
        Modeli: d.model,
        Yili: d.year,
        Masofa: `${d.mileage} km`,
        Yoqilgi: d.fuel,
        Uzatma: d.transmission,
        Holati: d.condition,
        ...(isUsed ? { Kraska: d.paintCondition } : {}),
      };
    } else if (category === 'parts') {
      specs = `${d.partType} • ${d.condition} • ${d.brand} ${d.model}`;
      details = {
        Marka: d.brand,
        Modeli: d.model,
        Qism_turi: d.partType,
        Holati: d.condition,
        Kafolat: d.warranty,
      };
    } else if (category === 'cargo') {
      const dateText = d.loadDate || 'Kelishiladi';
      specs = `${cargoSubType} • ${d.weight} t • ${d.transport}`;
      details = {
        Turi: cargoSubType,
        Qayerdan: d.from,
        Qayerga: d.to,
        Ogirlik: `${d.weight} tonna`,
        Transport: d.transport,
        Sana: dateText,
      };
    } else if (category === 'special') {
      specs = `${d.dealType} • ${d.year} yil • ${d.techType}`;
      details = {
        Texnika: d.techType,
        Bitim: d.dealType,
        Yili: d.year,
        Holati: d.condition,
      };
    } else {
      specs = `${d.serviceType} • ${d.serviceMode} • ${d.experience}`;
      details = {
        Yonalish: d.serviceType,
        Xizmat_shakli: d.serviceMode,
        Tajriba: d.experience,
        Ish_vaqti: d.workHours,
      };
    }

    const newId = await onAddListing({
      category,
      title,
      price: Number(price),
      currency,
      district,
      description,
      sellerName: sellerName || t('seller'),
      phone,
      image: images[0] || FALLBACK_IMAGE,
      images: images.length > 0 ? images : [FALLBACK_IMAGE],
      specs,
      details,
    });

    setSubmitting(false);
    navigate(`/listing/${newId}`);
  };

  const titlePlaceholder =
    category === 'cars'
      ? ui('phTitleCars')
      : category === 'parts'
      ? ui('phTitleParts')
      : category === 'cargo'
      ? ui('phTitleCargo')
      : category === 'special'
      ? ui('phTitleSpecial')
      : ui('phTitleService');

  return (
    <div className="max-w-3xl mx-auto px-4 py-6">
      <h1 className="text-2xl font-bold mb-6">{t('postAd')}</h1>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="bg-surface dark:bg-slate-800/80 p-5 rounded-xl border border-gray-200 dark:border-slate-700">
          <label className="block font-semibold text-sm mb-3">{t('step1Cat')}</label>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
            {CATEGORY_ITEMS.map(({ slug, icon: Icon }) => (
              <button
                type="button"
                key={slug}
                onClick={() => setCategory(slug)}
                className={`p-3 rounded-xl border text-xs font-semibold flex flex-col items-center gap-1.5 cursor-pointer transition ${
                  category === slug
                    ? 'bg-accent text-white border-accent'
                    : 'bg-white dark:bg-slate-900 border-gray-200 dark:border-slate-700 hover:border-accent'
                }`}
              >
                <Icon className="w-5 h-5" />
                <span>{t(slug)}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="bg-surface dark:bg-slate-800/80 p-5 rounded-xl border border-gray-200 dark:border-slate-700 space-y-4">
          <h2 className="font-semibold text-sm">
            {category === 'service' ? ui('serviceSectionTitle') : t('step2Tech')}
          </h2>

          {category === 'cars' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-xs text-muted">{t('brand')}</label>
                <select
                  value={d.brand}
                  onChange={(e) => {
                    const newBrand = e.target.value;
                    setD((prev) => ({
                      ...prev,
                      brand: newBrand,
                      model: CAR_MODELS[newBrand][0],
                    }));
                  }}
                  className={INPUT_CLASS}
                >
                  {CAR_BRANDS.map((b) => <option key={b} value={b}>{b}</option>)}
                </select>
              </div>
              <div>
                <label className="text-xs text-muted">{t('model')}</label>
                <select
                  value={d.model}
                  onChange={(e) => upd('model', e.target.value)}
                  className={INPUT_CLASS}
                >
                  {(CAR_MODELS[d.brand] || ['Boshqa']).map((m) => (
                    <option key={m} value={m}>{m}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-xs text-muted">{t('year')}</label>
                <input
                  required
                  type="number"
                  value={d.year}
                  onChange={(e) => upd('year', e.target.value)}
                  onInvalid={(e) => setRequiredMsg(e, ui('errYear'))}
                  onInput={clearRequiredMsg}
                  placeholder={ui('phYear')}
                  className={INPUT_CLASS}
                />
              </div>
              <div>
                <label className="text-xs text-muted">{t('mileage')}</label>
                <input
                  required
                  type="number"
                  value={d.mileage}
                  onChange={(e) => upd('mileage', e.target.value)}
                  onInvalid={(e) => setRequiredMsg(e, ui('errMileage'))}
                  onInput={clearRequiredMsg}
                  placeholder={ui('phMileage')}
                  className={INPUT_CLASS}
                />
              </div>
              <div>
                <label className="text-xs text-muted">{t('fuel')}</label>
                <select value={d.fuel} onChange={(e) => upd('fuel', e.target.value)} className={INPUT_CLASS}>
                  {FUEL_TYPES.map((fl) => <option key={fl} value={fl}>{opt(fl)}</option>)}
                </select>
              </div>
              <div>
                <label className="text-xs text-muted">{t('condition')}</label>
                <select
                  value={d.condition}
                  onChange={(e) => {
                    const nextCondition = e.target.value;
                    setD((prev) => ({
                      ...prev,
                      condition: nextCondition,
                      paintCondition: nextCondition === 'Yangi' ? '' : (prev.paintCondition || PAINT_CONDITIONS[0]),
                    }));
                  }}
                  className={INPUT_CLASS}
                >
                  <option value="Yangi">{opt('Yangi')}</option>
                  <option value="B/U">{opt('B/U')}</option>
                </select>
              </div>
              <div>
                <label className="text-xs text-muted">{t('transmission')}</label>
                <select value={d.transmission} onChange={(e) => upd('transmission', e.target.value)} className={INPUT_CLASS}>
                  {TRANSMISSIONS.map((tr) => <option key={tr} value={tr}>{opt(tr)}</option>)}
                </select>
              </div>
              {d.condition !== 'Yangi' && (
                <div>
                  <label className="text-xs text-muted">{ui('paintConditionLabel')}</label>
                  <select
                    value={d.paintCondition || PAINT_CONDITIONS[0]}
                    onChange={(e) => upd('paintCondition', e.target.value)}
                    className={INPUT_CLASS}
                  >
                    {PAINT_CONDITIONS.map((pc) => (
                      <option key={pc} value={pc}>{opt(pc)}</option>
                    ))}
                  </select>
                </div>
              )}
            </div>
          )}

          {category === 'parts' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-xs text-muted">{t('brand')}</label>
                <select
                  value={d.brand}
                  onChange={(e) => {
                    const newBrand = e.target.value;
                    setD((prev) => ({
                      ...prev,
                      brand: newBrand,
                      model: CAR_MODELS[newBrand][0],
                    }));
                  }}
                  className={INPUT_CLASS}
                >
                  {CAR_BRANDS.map((b) => <option key={b} value={b}>{b}</option>)}
                </select>
              </div>
              <div>
                <label className="text-xs text-muted">{t('model')}</label>
                <select
                  value={d.model}
                  onChange={(e) => upd('model', e.target.value)}
                  className={INPUT_CLASS}
                >
                  {(CAR_MODELS[d.brand] || ['Boshqa']).map((m) => (
                    <option key={m} value={m}>{m}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-xs text-muted">{ui('partTypeLabel')}</label>
                <select
                  value={d.partType}
                  onChange={(e) => upd('partType', e.target.value)}
                  className={INPUT_CLASS}
                >
                  {PART_TYPES.map((pt) => <option key={pt} value={pt}>{opt(pt)}</option>)}
                </select>
              </div>
              <div>
                <label className="text-xs text-muted">{t('condition')}</label>
                <select value={d.condition} onChange={(e) => upd('condition', e.target.value)} className={INPUT_CLASS}>
                  <option value="Yangi">{opt('Yangi')}</option>
                  <option value="B/U">{opt('B/U')}</option>
                </select>
              </div>
              <div className="sm:col-span-2">
                <label className="text-xs text-muted">{ui('warrantyLabel')}</label>
                <select value={d.warranty} onChange={(e) => upd('warranty', e.target.value)} className={INPUT_CLASS}>
                  {WARRANTY_OPTIONS.map((w) => <option key={w} value={w}>{opt(w)}</option>)}
                </select>
              </div>
            </div>
          )}

          {category === 'cargo' && (
            <div className="space-y-3">
              <div className="flex gap-2">
                {[
                  { val: 'Yuk yuborish', label: ui('cargoSend') },
                  { val: 'Yuk topish', label: ui('cargoFind') },
                ].map((sub) => (
                  <button
                    type="button"
                    key={sub.val}
                    onClick={() => setCargoSubType(sub.val)}
                    className={`flex-1 py-2 rounded-lg text-xs font-semibold cursor-pointer ${
                      cargoSubType === sub.val
                        ? 'bg-navy text-white'
                        : 'bg-white dark:bg-slate-900 border border-gray-300 dark:border-slate-600'
                    }`}
                  >
                    {sub.label}
                  </button>
                ))}
              </div>
              <datalist id="avtomax-route-list">
                {ROUTE_LOCATIONS.map((loc) => <option key={loc} value={loc} />)}
              </datalist>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-muted">{ui('fromLabel')}</label>
                  <input
                    required
                    list="avtomax-route-list"
                    value={d.from}
                    onChange={(e) => upd('from', e.target.value)}
                    onInvalid={(e) => setRequiredMsg(e, ui('errFrom'))}
                    onInput={clearRequiredMsg}
                    placeholder="Farg'ona shahri"
                    className={INPUT_CLASS}
                  />
                </div>
                <div>
                  <label className="text-xs text-muted">{ui('toLabel')}</label>
                  <input
                    required
                    list="avtomax-route-list"
                    value={d.to}
                    onChange={(e) => upd('to', e.target.value)}
                    onInvalid={(e) => setRequiredMsg(e, ui('errTo'))}
                    onInput={clearRequiredMsg}
                    placeholder="Toshkent"
                    className={INPUT_CLASS}
                  />
                </div>
                <div>
                  <label className="text-xs text-muted">{ui('weightLabel')}</label>
                  <input
                    required
                    type="number"
                    value={d.weight}
                    onChange={(e) => upd('weight', e.target.value)}
                    onInvalid={(e) => setRequiredMsg(e, ui('errWeight'))}
                    onInput={clearRequiredMsg}
                    placeholder={ui('phWeight')}
                    className={INPUT_CLASS}
                  />
                </div>
                <div>
                  <label className="text-xs text-muted">{ui('transportLabel')}</label>
                  <input
                    required
                    value={d.transport}
                    onChange={(e) => upd('transport', e.target.value)}
                    onInvalid={(e) => setRequiredMsg(e, ui('errTransport'))}
                    onInput={clearRequiredMsg}
                    placeholder={ui('phTransport')}
                    className={INPUT_CLASS}
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="text-xs text-muted">{ui('dateLabel')}</label>
                  <input type="date" value={d.loadDate} onChange={(e) => upd('loadDate', e.target.value)} className={INPUT_CLASS} />
                </div>
              </div>
            </div>
          )}

          {category === 'special' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-xs text-muted">{ui('techTypeLabel')}</label>
                <select value={d.techType} onChange={(e) => upd('techType', e.target.value)} className={INPUT_CLASS}>
                  {SPECIAL_TECH_TYPES.map((tt) => <option key={tt} value={tt}>{opt(tt)}</option>)}
                </select>
              </div>
              <div>
                <label className="text-xs text-muted">{ui('dealTypeLabel')}</label>
                <select value={d.dealType} onChange={(e) => upd('dealType', e.target.value)} className={INPUT_CLASS}>
                  <option value="Sotiladi">{ui('sell')}</option>
                  <option value="Ijaraga beriladi">{ui('rent')}</option>
                </select>
              </div>
              <div>
                <label className="text-xs text-muted">{t('year')}</label>
                <input
                  required
                  type="number"
                  value={d.year}
                  onChange={(e) => upd('year', e.target.value)}
                  onInvalid={(e) => setRequiredMsg(e, ui('errSpecialYear'))}
                  onInput={clearRequiredMsg}
                  placeholder={ui('phSpecialYear')}
                  className={INPUT_CLASS}
                />
              </div>
              <div>
                <label className="text-xs text-muted">{t('condition')}</label>
                <select value={d.condition} onChange={(e) => upd('condition', e.target.value)} className={INPUT_CLASS}>
                  <option value="Yangi">{opt('Yangi')}</option>
                  <option value="B/U">{opt('B/U')}</option>
                </select>
              </div>
            </div>
          )}

          {category === 'service' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-xs text-muted">{ui('serviceTypeLabel')}</label>
                <select value={d.serviceType} onChange={(e) => upd('serviceType', e.target.value)} className={INPUT_CLASS}>
                  {SERVICE_TYPES.map((st) => <option key={st} value={st}>{opt(st)}</option>)}
                </select>
              </div>
              <div>
                <label className="text-xs text-muted">{ui('serviceModeLabel')}</label>
                <select value={d.serviceMode} onChange={(e) => upd('serviceMode', e.target.value)} className={INPUT_CLASS}>
                  <option value="Ikkalasi ham">{ui('modeBoth')}</option>
                  <option value="O'z servisida">{ui('modeShop')}</option>
                  <option value="Chaqiruv asosida">{ui('modeCall')}</option>
                </select>
              </div>
              <div>
                <label className="text-xs text-muted">{ui('experienceLabel')}</label>
                <input
                  required
                  value={d.experience}
                  onChange={(e) => upd('experience', e.target.value)}
                  onInvalid={(e) => setRequiredMsg(e, ui('errExperience'))}
                  onInput={clearRequiredMsg}
                  placeholder={ui('phExperience')}
                  className={INPUT_CLASS}
                />
              </div>
              <div>
                <label className="text-xs text-muted">{ui('workHoursLabel')}</label>
                <input
                  required
                  value={d.workHours}
                  onChange={(e) => upd('workHours', e.target.value)}
                  onInvalid={(e) => setRequiredMsg(e, ui('errWorkHours'))}
                  onInput={clearRequiredMsg}
                  placeholder={ui('phWorkHours')}
                  className={INPUT_CLASS}
                />
              </div>
            </div>
          )}
        </div>

        <div className="bg-surface dark:bg-slate-800/80 p-5 rounded-xl border border-gray-200 dark:border-slate-700 space-y-4">
          <h2 className="font-semibold text-sm">{t('step3General')}</h2>
          <div>
            <label className="text-xs text-muted">{t('adTitle')}</label>
            <input
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              onInvalid={(e) => setRequiredMsg(e, ui('errTitle'))}
              onInput={clearRequiredMsg}
              placeholder={titlePlaceholder}
              className={INPUT_CLASS}
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="sm:col-span-2">
              <label className="text-xs text-muted">
                {category === 'service' ? ui('servicePriceLabel') : t('price')}
              </label>
              <input
                required
                type="number"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                onInvalid={(e) => setRequiredMsg(e, ui('errPrice'))}
                onInput={clearRequiredMsg}
                placeholder={category === 'service' ? ui('phPriceService') : ui('phPriceDefault')}
                className={INPUT_CLASS}
              />
            </div>
            <div>
              <label className="text-xs text-muted">{t('currency')}</label>
              <select value={currency} onChange={(e) => setCurrency(e.target.value)} className={INPUT_CLASS}>
                <option value="USD">USD ($)</option>
                <option value="UZS">UZS</option>
              </select>
            </div>
          </div>
          <div>
            <label className="text-xs text-muted">{t('description')}</label>
            <textarea
              required
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              onInvalid={(e) => setRequiredMsg(e, ui('errDescription'))}
              onInput={clearRequiredMsg}
              placeholder={ui('phDescription')}
              className={INPUT_CLASS}
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="text-xs text-muted">{t('district')}</label>
              <select value={district} onChange={(e) => setDistrict(e.target.value)} className={INPUT_CLASS}>
                {FERGANA_DISTRICTS.map((dist) => <option key={dist} value={dist}>{dist}</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs text-muted">
                {category === 'service' ? ui('serviceSellerLabel') : t('sellerName')}
              </label>
              <input
                required
                value={sellerName}
                onChange={(e) => setSellerName(e.target.value)}
                onInvalid={(e) => setRequiredMsg(e, ui('errName'))}
                onInput={clearRequiredMsg}
                placeholder={ui('phSeller')}
                className={INPUT_CLASS}
              />
            </div>
            <div>
              <label className="text-xs text-muted">{t('phone')}</label>
              <input
                required
                type="tel"
                value={phone}
                onChange={(e) => setPhone(formatUzPhone(e.target.value))}
                onInvalid={(e) => setRequiredMsg(e, ui('errPhone'))}
                onInput={clearRequiredMsg}
                pattern="\+998 \d{2} \d{3} \d{2} \d{2}"
                title="+998 90 123 45 67"
                placeholder="+998 90 123 45 67"
                className={INPUT_CLASS}
              />
            </div>
          </div>

          <div>
            <label className="text-xs text-muted block mb-2">
              {t('photosLabel')} — {images.length}/10
            </label>
            <div className="grid grid-cols-3 sm:grid-cols-5 gap-2.5">
              {images.map((img, idx) => (
                <div key={idx} className="relative h-24 rounded-xl overflow-hidden border border-gray-200 dark:border-slate-700">
                  <img src={img} alt={`Rasm ${idx + 1}`} className="w-full h-full object-cover" />
                  {idx === 0 && (
                    <span className="absolute bottom-1 left-1 bg-navy/80 text-white text-[9px] px-1.5 py-0.5 rounded">
                      {t('mainPhoto')}
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={() => removeImage(idx)}
                    className="absolute top-1 right-1 bg-red-500 text-white w-5 h-5 rounded-full text-xs flex items-center justify-center cursor-pointer hover:bg-red-600"
                    title={t('deleteBtn')}
                  >
                    ×
                  </button>
                </div>
              ))}

              {images.length < 10 && (
                <label className="h-24 flex flex-col items-center justify-center border-2 border-dashed border-gray-300 dark:border-slate-600 rounded-xl cursor-pointer hover:border-accent transition text-muted hover:text-accent">
                  <Upload className="w-5 h-5 mb-1" />
                  <span className="text-[11px] font-medium text-center px-1">
                    {images.length === 0 ? t('uploadPhoto') : t('addMorePhoto')}
                  </span>
                  <input type="file" accept="image/*" multiple onChange={handleImages} className="hidden" />
                </label>
              )}
            </div>
          </div>

          <label className="flex items-center gap-2 text-xs cursor-pointer">
            <input type="checkbox" checked={sendToTg} onChange={(e) => setSendToTg(e.target.checked)} className="accent-accent w-4 h-4" />
            <span>{t('tgConsent')}</span>
          </label>
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="w-full flex items-center justify-center gap-2 bg-accent hover:bg-accent-hover disabled:opacity-60 text-white font-bold py-3.5 rounded-xl transition cursor-pointer"
        >
          <Check className="w-5 h-5" /> {submitting ? '...' : t('submitAd')}
        </button>
      </form>
    </div>
  );
}

/* --- 4.5 SEVIMLILAR --- */
function FavoritesPage({ listings, favorites, onToggleLike }) {
  const { t } = useLang();
  const items = listings.filter((item) => favorites.includes(item.id));

  return (
    <div className="max-w-7xl mx-auto px-4 py-6 space-y-6">
      <h1 className="text-2xl font-bold">{t('favorites')} ({items.length})</h1>
      {items.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {items.map((item) => (
            <ListingCard key={item.id} item={item} liked={true} onToggleLike={onToggleLike} />
          ))}
        </div>
      ) : (
        <p className="text-muted text-center py-12 bg-surface dark:bg-slate-800/50 rounded-xl">
          {t('emptyFavorites')}
        </p>
      )}
    </div>
  );
}
/* --- 4.6 SHAXSIY KABINET VA TELEGRAM OTP AUTH --- */
function ProfilePage({ user, setUser, listings, onDelete, onUpgrade }) {
  const { t } = useLang();
  const { ui } = useFormText();
  const [step, setStep] = useState(1);
  const [phone, setPhone] = useState('+998');
  const [otp, setOtp] = useState('');
  const [fullName, setFullName] = useState('');
  const [district, setDistrict] = useState(FERGANA_DISTRICTS[0]);
  const [role, setRole] = useState("Sotuvchi / do'kon egasi");
  const [loading, setLoading] = useState(false);
  const [authError, setAuthError] = useState('');
  const [sentDirectly, setSentDirectly] = useState(false);
  const [botUsername, setBotUsername] = useState('avtomax_kod_bot');

  const handleAuth = async (e) => {
    e.preventDefault();
    if (loading) return;
    setLoading(true);
    setAuthError('');

    try {
      if (step === 1) {
        const res = await fetch(`${BASE_API}/api/auth/send-code`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ phone }),
        });
        const data = await res.json();
        if (!res.ok || !data.ok) {
          throw new Error(data.error || ui('errPhone'));
        }
        setSentDirectly(Boolean(data.sentDirectly));
        setBotUsername(data.botUsername || 'avtomax_kod_bot');
        setStep(2);
      } else {
        const res = await fetch(`${BASE_API}/api/auth/verify-code`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ phone, code: otp, fullName, district, role }),
        });
        const data = await res.json();
        if (!res.ok || !data.ok) {
          throw new Error(data.error || ui('errOtpInvalid'));
        }
        setUser(data.user || { phone, fullName, district, role });
      }
    } catch (err) {
      setAuthError(err.message || ui('errOtpInvalid'));
    } finally {
      setLoading(false);
    }
  };

  if (!user) {
    return (
      <div className="max-w-md mx-auto px-4 py-10">
        <div className="bg-surface dark:bg-slate-800/80 border border-gray-200 dark:border-slate-700 rounded-2xl p-6 space-y-5">
          <div className="text-center">
            <ShieldCheck className="w-10 h-10 text-accent mx-auto mb-2" />
            <h1 className="text-xl font-bold">{t('authTitle')}</h1>
            <p className="text-xs text-muted mt-1">{t('authSubtitle')}</p>
          </div>

          {authError && (
            <div className="bg-red-500/10 border border-red-500/30 text-red-600 dark:text-red-400 text-xs p-3 rounded-lg">
              {authError}
            </div>
          )}

          <form onSubmit={handleAuth} className="space-y-4">
            {step === 1 ? (
              <>
                <div>
                  <label className="text-xs text-muted">{t('phone')}</label>
                  <input
                    required
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(formatUzPhone(e.target.value))}
                    onInvalid={(e) => setRequiredMsg(e, ui('errPhone'))}
                    onInput={clearRequiredMsg}
                    pattern="\+998 \d{2} \d{3} \d{2} \d{2}"
                    title="+998 90 123 45 67"
                    placeholder="+998 90 123 45 67"
                    className={INPUT_CLASS}
                  />
                </div>
                <div>
                  <label className="text-xs text-muted">{ui('fullNameLabel')}</label>
                  <input
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    onInvalid={(e) => setRequiredMsg(e, ui('errName'))}
                    onInput={clearRequiredMsg}
                    placeholder={ui('phFullName')}
                    className={INPUT_CLASS}
                  />
                </div>
                <div>
                  <label className="text-xs text-muted">{t('district')}</label>
                  <select value={district} onChange={(e) => setDistrict(e.target.value)} className={INPUT_CLASS}>
                    {FERGANA_DISTRICTS.map((dist) => <option key={dist} value={dist}>{dist}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-xs text-muted">{ui('roleLabel')}</label>
                  <select value={role} onChange={(e) => setRole(e.target.value)} className={INPUT_CLASS}>
                    <option value="Oddiy xaridor / mijoz">{ui('roleBuyer')}</option>
                    <option value="Sotuvchi / do'kon egasi">{ui('roleSeller')}</option>
                    <option value="Usta / avto-servis">{ui('roleMaster')}</option>
                    <option value="Haydovchi (yuk tashuvchi)">{ui('roleDriver')}</option>
                  </select>
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-accent hover:bg-accent-hover disabled:opacity-60 text-white font-semibold py-3 rounded-xl cursor-pointer"
                >
                  {loading ? '...' : t('getSms')}
                </button>
              </>
            ) : (
              <>
                {sentDirectly ? (
                  <div className="bg-green-500/10 border border-green-500/30 text-success text-xs p-3.5 rounded-xl space-y-1">
                    <p>{ui('tgSentDirectly')}</p>
                    <a
                      href={`https://t.me/${botUsername}`}
                      target="_blank"
                      rel="noreferrer"
                      className="font-bold underline inline-flex items-center gap-1"
                    >
                      <Send className="w-3.5 h-3.5" /> @{botUsername}
                    </a>
                  </div>
                ) : (
                  <div className="bg-[#229ED9]/10 border border-[#229ED9]/30 text-xs p-3.5 rounded-xl space-y-2.5">
                    <p className="text-navy dark:text-gray-200">{ui('tgFirstTimeNote')}</p>
                    <a
                      href={`https://t.me/${botUsername}`}
                      target="_blank"
                      rel="noreferrer"
                      className="w-full flex items-center justify-center gap-2 bg-[#229ED9] hover:opacity-90 text-white font-semibold py-2.5 rounded-lg transition"
                    >
                      <Send className="w-4 h-4" /> {ui('tgOpenBotBtn')} (@{botUsername})
                    </a>
                  </div>
                )}

                <div>
                  <label className="text-xs text-muted">{ui('smsCodeLabel')}</label>
                  <input
                    required
                    maxLength={6}
                    value={otp}
                    onChange={(e) => setOtp(e.target.value)}
                    onInvalid={(e) => setRequiredMsg(e, ui('errRequired'))}
                    onInput={clearRequiredMsg}
                    placeholder="0000"
                    className={`${INPUT_CLASS} text-center tracking-widest font-bold text-lg`}
                  />
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-success hover:opacity-90 disabled:opacity-60 text-white font-semibold py-3 rounded-xl cursor-pointer"
                >
                  {loading ? '...' : t('confirmLogin')}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setStep(1);
                    setOtp('');
                    setAuthError('');
                  }}
                  className="w-full text-xs text-muted hover:text-accent underline cursor-pointer"
                >
                  {ui('changePhoneBtn')}
                </button>
              </>
            )}
          </form>
        </div>
      </div>
    );
  }

  const myListings = listings.filter((l) => l.ownerPhone === user.phone || l.id > 1000);
  const tariffs = [
    { name: "Oddiy e'lon", price: 'Bepul', desc: "Standart tartibda e'lon joylash" },
    { name: "TOP e'lon (7 kun)", price: "15 000 so'm", desc: 'Qidiruv va kategoriya yuqorisida chiqarish' },
    { name: "VIP e'lon (7 kun)", price: "25 000 so'm", desc: 'Rangli ramka va maxsus VIP belgisi' },
    { name: "Do'kon tarifi (oyiga)", price: "99 000 so'm", desc: "Avtosalon, zapchast do'koni va servis sahifasi" },
  ];

  return (
    <div className="max-w-5xl mx-auto px-4 py-6 space-y-8">
      <div className="bg-navy text-white rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs bg-accent px-2.5 py-0.5 rounded-full font-semibold">{user.role}</span>
          <h1 className="text-2xl font-bold mt-2">{user.fullName}</h1>
          <p className="text-sm text-gray-300">{user.phone} • {user.district}</p>
        </div>
        <button
          onClick={() => setUser(null)}
          className="flex items-center gap-2 bg-white/10 hover:bg-white/20 px-4 py-2 rounded-lg text-sm cursor-pointer self-start sm:self-center"
        >
          <LogOut className="w-4 h-4" /> {t('logout')}
        </button>
      </div>

      <GarageMaintenance
        onOpenServiceCategory={() => {
          window.location.href = '/category/service';
        }}
      />

      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold">{t('myAds')} ({myListings.length})</h2>
          <Link to="/post-ad" className="text-sm text-accent font-semibold hover:underline">+ {t('postAd')}</Link>
        </div>

        {myListings.length > 0 ? (
          <div className="space-y-3">
            {myListings.map((ad) => (
              <div key={ad.id} className="bg-surface dark:bg-slate-800/80 border border-gray-200 dark:border-slate-700 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <img src={ad.image} alt={ad.title} className="w-16 h-16 rounded-lg object-cover" />
                  <div>
                    <div className="flex items-center gap-2">
                      <Link to={`/listing/${ad.id}`} className="font-bold text-sm hover:text-accent">{ad.title}</Link>
                      {ad.status === 'pending' ? (
                        <span className="text-[10px] bg-yellow-500/20 text-yellow-600 px-2 py-0.5 rounded font-semibold">{t('inModeration')}</span>
                      ) : (
                        <span className="text-[10px] bg-green-500/20 text-success px-2 py-0.5 rounded font-semibold">{t('active')}</span>
                      )}
                    </div>
                    <p className="text-xs text-muted">{ad.district} • {ad.date}</p>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button onClick={() => onUpgrade(ad.id, 'top')} className="flex items-center gap-1 text-xs bg-navy text-white px-3 py-1.5 rounded-lg cursor-pointer">
                    <Sparkles className="w-3.5 h-3.5" /> TOP (15 000)
                  </button>
                  <button onClick={() => onUpgrade(ad.id, 'vip')} className="flex items-center gap-1 text-xs bg-accent text-white px-3 py-1.5 rounded-lg cursor-pointer">
                    <Crown className="w-3.5 h-3.5" /> VIP (25 000)
                  </button>
                  <button onClick={() => onDelete(ad.id)} className="p-1.5 text-red-500 hover:bg-red-500/10 rounded-lg cursor-pointer" title={t('deleteBtn')}>
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-muted bg-surface dark:bg-slate-800/50 p-6 rounded-xl text-center">
            {t('noMyAds')}
          </p>
        )}
      </section>

      <section className="space-y-4">
        <h2 className="text-xl font-bold">{t('tariffsTitle')}</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {tariffs.map((tr) => (
            <div key={tr.name} className="bg-surface dark:bg-slate-800/80 border border-gray-200 dark:border-slate-700 rounded-xl p-4 flex flex-col justify-between gap-3">
              <div>
                <h3 className="font-bold text-sm">{tr.name}</h3>
                <p className="text-lg font-extrabold text-accent mt-1">{tr.price}</p>
                <p className="text-xs text-muted mt-1">{tr.desc}</p>
              </div>
              <div className="flex gap-1.5 text-[10px] font-bold pt-2 border-t border-gray-200 dark:border-slate-700">
                <span className="px-2 py-0.5 rounded bg-blue-500/10 text-blue-600">Click</span>
                <span className="px-2 py-0.5 rounded bg-teal-500/10 text-teal-600">Payme</span>
                <span className="px-2 py-0.5 rounded bg-purple-500/10 text-purple-600">Uzum</span>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

/* ============================================================================
5. ASOSIY APP KOMPONENTI (BACKEND + POSTGRESQL BILAN)
============================================================================ */
export default function App() {
  const [listings, setListings] = useState(() => loadStorage('avtomax_listings', INITIAL_LISTINGS));
  const [favorites, setFavorites] = useState(() => loadStorage('avtomax_favorites', []));
  const [user, setUser] = useState(() => loadStorage('avtomax_user', null));

  useEffect(() => {
    let active = true;
    fetch(API_URL)
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error('API error'))))
      .then((dbItems) => {
        if (!active || !Array.isArray(dbItems)) return;
        if (dbItems.length > 0) {
          setListings(dbItems);
        } else {
          Promise.all(
            INITIAL_LISTINGS.map((item) =>
              fetch(API_URL, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(item),
              })
                .then((r) => (r.ok ? r.json() : null))
                .catch(() => null)
            )
          ).then((created) => {
            const valid = created.filter(Boolean);
            if (active && valid.length > 0) {
              setListings(valid);
            }
          });
        }
      })
      .catch(() => {
        // Backend o'chiq bo'lsa lokal ma'lumotlar ishlayveradi
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => saveStorage('avtomax_listings', listings), [listings]);
  useEffect(() => saveStorage('avtomax_favorites', favorites), [favorites]);
  useEffect(() => saveStorage('avtomax_user', user), [user]);

  const toggleLike = (id) => {
    setFavorites((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const addListing = async (newAd) => {
    const ownerPhone = user?.phone || newAd.phone;
    try {
      const formData = new FormData();
      formData.append('category', newAd.category);
      formData.append('title', newAd.title);
      formData.append('price', String(newAd.price));
      formData.append('currency', newAd.currency);
      formData.append('district', newAd.district);
      formData.append('description', newAd.description);
      formData.append('sellerName', newAd.sellerName);
      formData.append('phone', newAd.phone);
      formData.append('ownerPhone', ownerPhone);
      formData.append('specs', newAd.specs || '');
      formData.append('details', JSON.stringify(newAd.details || {}));

      (newAd.images || []).forEach((img, idx) => {
        if (typeof img === 'string' && img.startsWith('data:')) {
          const file = dataUrlToFile(img, idx);
          if (file) formData.append('photos', file);
        }
      });

      const res = await fetch(API_URL, { method: 'POST', body: formData });
      if (res.ok) {
        const saved = await res.json();
        setListings((prev) => [saved, ...prev]);
        return saved.id;
      }
    } catch {
      // Backend vaqtincha ulanmasa lokal qo'shishga o'tadi
    }

    const fallbackAd = {
      ...newAd,
      id: Date.now(),
      status: 'pending',
      date: 'Hozirgina',
      isVip: false,
      isTop: false,
      verified: false,
      ownerPhone,
    };
    setListings((prev) => [fallbackAd, ...prev]);
    return fallbackAd.id;
  };

  const approveListing = async (id) => {
    setListings((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, status: 'approved', verified: true } : item
      )
    );
    try {
      await fetch(`${API_URL}/${id}/approve`, { method: 'PATCH' });
    } catch {
      // Lokal holat saqlanib qoladi
    }
  };

  const deleteListing = async (id) => {
    setListings((prev) => prev.filter((item) => item.id !== id));
    try {
      await fetch(`${API_URL}/${id}`, { method: 'DELETE' });
    } catch {
      // Lokal holat saqlanib qoladi
    }
  };

  const upgradeListing = async (id, type) => {
    setListings((prev) =>
      prev.map((item) =>
        item.id === id
          ? {
              ...item,
              isTop: type === 'top' ? !item.isTop : item.isTop,
              isVip: type === 'vip' ? !item.isVip : item.isVip,
            }
          : item
      )
    );
    try {
      await fetch(`${API_URL}/${id}/upgrade`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type }),
      });
    } catch {
      // Lokal holat saqlanib qoladi
    }
  };

  return (
    <ThemeProvider>
      <LanguageProvider>
        <BrowserRouter>
          <div className="min-h-screen flex flex-col pb-16 md:pb-0">
            <Navbar />
            <main className="flex-1">
              <Routes>
                <Route
                  path="/"
                  element={<HomePage listings={listings} favorites={favorites} onToggleLike={toggleLike} />}
                />
                <Route
                  path="/category/:slug"
                  element={<CategoryPage listings={listings} favorites={favorites} onToggleLike={toggleLike} />}
                />
                <Route
                  path="/listing/:id"
                  element={<ListingDetailPage listings={listings} favorites={favorites} onToggleLike={toggleLike} />}
                />
                <Route
                  path="/post-ad"
                  element={<PostAdPage onAddListing={addListing} user={user} />}
                />
                <Route
                  path="/favorites"
                  element={<FavoritesPage listings={listings} favorites={favorites} onToggleLike={toggleLike} />}
                />
                <Route
                  path="/profile"
                  element={
                    <ProfilePage
                      user={user}
                      setUser={setUser}
                      listings={listings}
                      onDelete={deleteListing}
                      onUpgrade={upgradeListing}
                    />
                  }
                />
                <Route
                  path="/garage"
                  element={
                    <div className="max-w-5xl mx-auto px-4 py-6">
                      <GarageMaintenance
                        onOpenServiceCategory={() => {
                          window.location.href = '/category/service';
                        }}
                      />
                    </div>
                  }
                />
                <Route
                  path="/admin"
                  element={
                    <AdminPage
                      listings={listings}
                      onApprove={approveListing}
                      onDelete={deleteListing}
                      onUpgrade={upgradeListing}
                    />
                  }
                />
              </Routes>
            </main>
            <Footer />
            <MobileBottomNav />
          </div>
        </BrowserRouter>
      </LanguageProvider>
    </ThemeProvider>
  );
}