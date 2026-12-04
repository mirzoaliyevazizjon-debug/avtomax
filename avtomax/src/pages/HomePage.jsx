import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, MapPin, Car, Wrench, Truck, Tractor, Settings } from 'lucide-react';
import { useLang } from '../context/LanguageContext';
import { FERGANA_DISTRICTS, MOCK_LISTINGS } from '../data/mockData';
import ListingCard from '../components/ui/ListingCard';

export default function HomePage() {
  const { t } = useLang();
  const [query, setQuery] = useState('');
  const [selectedDistrict, setSelectedDistrict] = useState('');

  const categories = [
    { slug: 'cars', label: t('cars'), icon: Car, count: '1 240+' },
    { slug: 'parts', label: t('parts'), icon: Settings, count: '3 500+' },
    { slug: 'cargo', label: t('cargo'), icon: Truck, count: '420+' },
    { slug: 'special', label: t('special'), icon: Tractor, count: '180+' },
    { slug: 'service', label: t('service'), icon: Wrench, count: '310+' },
  ];

  // Qidiruv va tuman bo'yicha jonli filtrlash
  const filteredListings = MOCK_LISTINGS.filter((item) => {
    const matchesQuery = item.title.toLowerCase().includes(query.toLowerCase());
    const matchesDistrict = !selectedDistrict || item.district === selectedDistrict;
    return matchesQuery && matchesDistrict;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 py-6 space-y-10">
      {/* 1. Tezkor Qidiruv Paneli */}
      <section className="bg-navy text-white rounded-2xl p-6 md:p-8 shadow-lg">
        <h1 className="text-2xl md:text-3xl font-bold">
          Farg‘ona viloyatining yagona <span className="text-accent">avto-ekotizimi</span>
        </h1>
        <p className="text-sm text-gray-300 mt-1.5">
          Avtomobillar, ehtiyot qismlar, yuk tashish, maxsus texnika va ustalar bir joyda.
        </p>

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
              <option value="">Barcha hududlar (Farg‘ona)</option>
              {FERGANA_DISTRICTS.map((dist) => (
                <option key={dist} value={dist}>
                  {dist}
                </option>
              ))}
            </select>
          </div>

          <button className="md:col-span-2 bg-accent hover:bg-accent-hover text-white font-semibold py-3 px-6 rounded-xl transition cursor-pointer">
            Qidirish
          </button>
        </div>
      </section>

      {/* 2. Asosiy 5 ta Kategoriya */}
      <section>
        <h2 className="text-xl font-bold mb-4">Asosiy bo‘limlar</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          {categories.map(({ slug, label, icon: Icon, count }) => (
            <Link
              key={slug}
              to={`/category/${slug}`}
              className="p-4 rounded-xl bg-surface dark:bg-slate-800/80 border border-gray-200 dark:border-slate-700 hover:border-accent transition flex flex-col items-center text-center gap-2 group"
            >
              <div className="p-3 rounded-full bg-accent/10 text-accent group-hover:bg-accent group-hover:text-white transition">
                <Icon className="w-6 h-6" />
              </div>
              <span className="font-semibold text-sm">{label}</span>
              <span className="text-xs text-muted">{count} e'lon</span>
            </Link>
          ))}
        </div>
      </section>

      {/* 3. Yangi va TOP E'lonlar */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold">TOP va Yangi e'lonlar</h2>
          <span className="text-sm text-muted">{filteredListings.length} ta topildi</span>
        </div>

        {filteredListings.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredListings.map((item) => (
              <ListingCard key={item.id} item={item} />
            ))}
          </div>
        ) : (
          <div className="text-center py-12 text-muted bg-surface dark:bg-slate-800/50 rounded-xl">
            Qidiruv bo‘yicha e'lon topilmadi.
          </div>
        )}
      </section>
    </div>
  );
}