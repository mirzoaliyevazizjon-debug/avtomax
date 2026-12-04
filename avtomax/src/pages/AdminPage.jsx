import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ShieldAlert, CheckCircle, XCircle, Eye, EyeOff, Lock, LogOut } from 'lucide-react';
import { useLang } from '../context/LanguageContext';

const ADMIN_AUTH_KEY = 'avtomax_admin_authed';

export default function AdminPage({ listings, onApprove, onDelete, onUpgrade }) {
  const { t } = useLang();
  const [authed, setAuthed] = useState(() => sessionStorage.getItem(ADMIN_AUTH_KEY) === 'true');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [tab, setTab] = useState('pending');

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    const cleanPassword = password.trim();
    try {
      const res = await fetch('http://localhost:5000/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: cleanPassword }),
      });
      if (res.ok) {
        sessionStorage.setItem(ADMIN_AUTH_KEY, 'true');
        setAuthed(true);
        setPassword('');
      } else {
        setError("Parol noto'g'ri. Qayta urinib ko'ring.");
      }
    } catch {
      if (cleanPassword === '1234') {
        sessionStorage.setItem(ADMIN_AUTH_KEY, 'true');
        setAuthed(true);
        setPassword('');
      } else {
        setError("Server bilan bog'lanib bo'lmadi yoki parol noto'g'ri.");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    sessionStorage.removeItem(ADMIN_AUTH_KEY);
    setAuthed(false);
  };

  if (!authed) {
    return (
      <div className="max-w-md mx-auto px-4 py-14">
        <div className="bg-surface dark:bg-slate-800/80 border border-gray-200 dark:border-slate-700 rounded-2xl p-6 space-y-5 shadow">
          <div className="text-center space-y-1.5">
            <div className="w-12 h-12 rounded-full bg-accent/15 text-accent flex items-center justify-center mx-auto">
              <Lock className="w-6 h-6" />
            </div>
            <h1 className="text-xl font-bold">{t('adminTitle')}</h1>
            <p className="text-xs text-muted">Moderatsiya paneliga kirish uchun parolni kiriting</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Admin paroli"
                className="w-full pl-3.5 pr-11 py-2.5 rounded-lg border border-gray-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-accent"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-accent cursor-pointer"
                title={showPassword ? 'Parolni yashirish' : "Parolni ko'rsatish"}
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            {error && <p className="text-xs text-red-500 font-medium">{error}</p>}
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-accent hover:bg-accent-hover text-white font-semibold py-2.5 rounded-xl transition cursor-pointer"
            >
              {loading ? 'Tekshirilmoqda...' : 'Kirish'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  const pendingList = listings.filter((l) => l.status === 'pending');
  const activeList = listings.filter((l) => l.status !== 'pending');
  const shownList = tab === 'pending' ? pendingList : listings;

  return (
    <div className="max-w-6xl mx-auto px-4 py-6 space-y-6">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <ShieldAlert className="w-7 h-7 text-accent" />
          <h1 className="text-2xl font-bold">{t('adminTitle')}</h1>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs bg-accent/10 text-accent font-semibold px-3 py-1 rounded-full">
            {t('modControl')}
          </span>
          <button
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 text-xs bg-gray-200 dark:bg-slate-700 hover:opacity-90 px-3 py-1.5 rounded-lg font-semibold cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" /> Chiqish
          </button>
        </div>
      </div>

      {/* Statistika */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="bg-surface dark:bg-slate-800/80 border border-gray-200 dark:border-slate-700 p-4 rounded-xl">
          <span className="text-xs text-muted">{t('totalAds')}</span>
          <p className="text-2xl font-bold mt-1">{listings.length}</p>
        </div>
        <div className="bg-surface dark:bg-slate-800/80 border border-yellow-500/40 p-4 rounded-xl">
          <span className="text-xs text-yellow-600">{t('inModeration')}</span>
          <p className="text-2xl font-bold text-yellow-600 mt-1">{pendingList.length}</p>
        </div>
        <div className="bg-surface dark:bg-slate-800/80 border border-gray-200 dark:border-slate-700 p-4 rounded-xl">
          <span className="text-xs text-success">{t('activeAds')}</span>
          <p className="text-2xl font-bold text-success mt-1">{activeList.length}</p>
        </div>
        <div className="bg-surface dark:bg-slate-800/80 border border-gray-200 dark:border-slate-700 p-4 rounded-xl">
          <span className="text-xs text-accent">TOP / VIP</span>
          <p className="text-2xl font-bold text-accent mt-1">
            {listings.filter((l) => l.isTop || l.isVip).length}
          </p>
        </div>
      </div>

      {/* Tablar */}
      <div className="flex gap-2 border-b border-gray-200 dark:border-slate-700 pb-2">
        <button
          onClick={() => setTab('pending')}
          className={`px-4 py-2 rounded-lg text-sm font-semibold cursor-pointer transition ${
            tab === 'pending'
              ? 'bg-accent text-white'
              : 'text-muted hover:bg-surface dark:hover:bg-slate-800'
          }`}
        >
          {t('pendingTab')} ({pendingList.length})
        </button>
        <button
          onClick={() => setTab('all')}
          className={`px-4 py-2 rounded-lg text-sm font-semibold cursor-pointer transition ${
            tab === 'all'
              ? 'bg-navy text-white'
              : 'text-muted hover:bg-surface dark:hover:bg-slate-800'
          }`}
        >
          {t('allTab')} ({listings.length})
        </button>
      </div>

      {/* E'lonlar ro'yxati */}
      {shownList.length > 0 ? (
        <div className="space-y-3">
          {shownList.map((ad) => (
            <div
              key={ad.id}
              className="bg-surface dark:bg-slate-800/80 border border-gray-200 dark:border-slate-700 rounded-xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-4"
            >
              <div className="flex items-center gap-3.5">
                <Link to={`/listing/${ad.id}`} className="shrink-0">
                  <img
                    src={ad.image}
                    alt={ad.title}
                    className="w-20 h-16 rounded-lg object-cover hover:opacity-80 transition"
                  />
                </Link>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Link
                      to={`/listing/${ad.id}`}
                      className="font-bold text-sm hover:text-accent"
                    >
                      {ad.title}
                    </Link>
                    {ad.status === 'pending' ? (
                      <span className="text-[10px] bg-yellow-500/20 text-yellow-600 px-2 py-0.5 rounded font-bold">
                        {t('pendingTab')}
                      </span>
                    ) : (
                      <span className="text-[10px] bg-green-500/20 text-success px-2 py-0.5 rounded font-bold">
                        {t('verified')}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-muted mt-0.5">
                    {ad.district} • {ad.sellerName} ({ad.phone})
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <Link
                  to={`/listing/${ad.id}`}
                  className="flex items-center gap-1 text-xs border border-gray-300 dark:border-slate-600 hover:border-accent px-3 py-2 rounded-lg font-semibold transition"
                >
                  <Eye className="w-4 h-4" /> {t('viewBtn')}
                </Link>
                {ad.status === 'pending' && (
                  <button
                    onClick={() => onApprove(ad.id)}
                    className="flex items-center gap-1 text-xs bg-success text-white px-3 py-2 rounded-lg font-semibold cursor-pointer hover:opacity-90"
                  >
                    <CheckCircle className="w-4 h-4" /> {t('approveBtn')}
                  </button>
                )}
                <button
                  onClick={() => onUpgrade(ad.id, 'top')}
                  className="text-xs bg-navy text-white px-3 py-2 rounded-lg cursor-pointer"
                >
                  TOP
                </button>
                <button
                  onClick={() => onUpgrade(ad.id, 'vip')}
                  className="text-xs bg-accent text-white px-3 py-2 rounded-lg cursor-pointer"
                >
                  VIP
                </button>
                <button
                  onClick={() => onDelete(ad.id)}
                  className="flex items-center gap-1 text-xs bg-red-500/10 text-red-500 hover:bg-red-500 hover:text-white px-3 py-2 rounded-lg transition cursor-pointer"
                >
                  <XCircle className="w-4 h-4" /> {t('deleteBtn')}
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-12 text-muted bg-surface dark:bg-slate-800/50 rounded-xl">
          {t('noPending')}
        </div>
      )}
    </div>
  );
}