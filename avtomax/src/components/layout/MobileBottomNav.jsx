import { Link, useLocation } from 'react-router-dom';
import { Home, Search, PlusCircle, Heart, User } from 'lucide-react';
import { useLang } from '../../context/LanguageContext';

export default function MobileBottomNav() {
  const { pathname } = useLocation();
  const { t } = useLang();

  const items = [
    { to: '/', icon: Home, label: t('home') },
    { to: '/category/cars', icon: Search, label: t('cars') },
    { to: '/post-ad', icon: PlusCircle, label: t('postAd'), accent: true },
    { to: '/favorites', icon: Heart, label: t('favorites') },
    { to: '/profile', icon: User, label: t('profile') },
  ];

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-white dark:bg-navy border-t border-gray-200 dark:border-gray-800 px-2 py-1.5 flex justify-around items-center">
      {items.map(({ to, icon: Icon, label, accent }) => {
        const active = pathname === to;
        return (
          <Link
            key={to}
            to={to}
            className={`flex flex-col items-center gap-0.5 text-[11px] font-medium ${
              accent
                ? 'text-accent'
                : active
                ? 'text-navy dark:text-white'
                : 'text-muted'
            }`}
          >
            <Icon className={accent ? 'w-6 h-6' : 'w-5 h-5'} />
            <span>{label}</span>
          </Link>
        );
      })}
    </nav>
  );
}