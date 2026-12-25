import { Link } from 'react-router-dom';
import { Heart, User, PlusCircle, Sun, Moon, Car } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import { useLang } from '../../context/LanguageContext';

export default function Navbar() {
  const { darkMode, toggleTheme } = useTheme();
  const { lang, setLang, t } = useLang();

  return (
    <header className="sticky top-0 z-50 bg-navy text-white shadow-md">
      <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between gap-4">
        <Link to="/" className="flex items-center gap-2 font-bold text-xl tracking-wide">
          <Car className="w-7 h-7 text-accent" />
          <span>
            AVTO<span className="text-accent">MAX</span>
          </span>
        </Link>

        <nav className="hidden lg:flex items-center gap-5 text-sm text-gray-200">
          <Link to="/garage" className="hover:text-accent transition">Garaj</Link>
          <Link to="/category/cars" className="hover:text-accent transition">{t('cars')}</Link>
          <Link to="/category/parts" className="hover:text-accent transition">{t('parts')}</Link>
          <Link to="/category/cargo" className="hover:text-accent transition">{t('cargo')}</Link>
          <Link to="/category/special" className="hover:text-accent transition">{t('special')}</Link>
          <Link to="/category/service" className="hover:text-accent transition">{t('service')}</Link>
        </nav>

        <div className="flex items-center gap-3">
         <div className="flex items-center bg-white/10 rounded-lg p-0.5 text-xs font-semibold">
  {[
    { code: 'uz', label: 'UZ' },
    { code: 'ru', label: 'RU' },
    { code: 'kr', label: 'ЎЗ' },
  ].map((item) => (
    <button
      key={item.code}
      type="button"
      onClick={() => setLang(item.code)}
      className={`px-2 py-1 rounded-md transition cursor-pointer ${
        lang === item.code
          ? 'bg-accent text-white'
          : 'text-gray-300 hover:text-white'
      }`}
    >
      {item.label}
    </button>
  ))}
</div>

          <button
            onClick={toggleTheme}
            className="p-2 rounded-lg bg-white/10 hover:bg-white/20 transition cursor-pointer"
            title="Tema almashtirish"
          >
            {darkMode ? <Sun className="w-4 h-4 text-yellow-400" /> : <Moon className="w-4 h-4" />}
          </button>

          <Link to="/favorites" className="hidden md:flex p-2 hover:text-accent transition" title={t('favorites')}>
            <Heart className="w-5 h-5" />
          </Link>
          <Link to="/profile" className="hidden md:flex p-2 hover:text-accent transition" title={t('profile')}>
            <User className="w-5 h-5" />
          </Link>

          <Link
            to="/post-ad"
            className="hidden sm:flex items-center gap-2 bg-accent hover:bg-accent-hover text-white text-sm font-semibold px-4 py-2 rounded-lg transition"
          >
            <PlusCircle className="w-4 h-4" />
            <span>{t('postAd')}</span>
          </Link>
        </div>
      </div>
    </header>
  );
}