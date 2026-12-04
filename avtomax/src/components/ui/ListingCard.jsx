import { useState } from 'react';
import { Heart, MapPin, CheckCircle2, Clock } from 'lucide-react';

export default function ListingCard({ item }) {
  const [liked, setLiked] = useState(false);

  const formattedPrice =
    item.currency === 'USD'
      ? `$${item.price.toLocaleString()}`
      : `${item.price.toLocaleString()} so'm`;

  return (
    <div
      className={`group rounded-xl overflow-hidden bg-surface dark:bg-slate-800/80 border transition hover:shadow-lg flex flex-col ${
        item.isVip
          ? 'border-accent ring-1 ring-accent/40'
          : 'border-gray-200 dark:border-slate-700'
      }`}
    >
      {/* Rasm va Belgilar */}
      <div className="relative h-44 overflow-hidden bg-gray-200 dark:bg-slate-700">
        <img
          src={item.image}
          alt={item.title}
          className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
        />

        {/* TOP / VIP badges */}
        <div className="absolute top-2 left-2 flex gap-1.5">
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

        {/* Sevimlilar tugmasi */}
        <button
          onClick={() => setLiked(!liked)}
          className="absolute top-2 right-2 p-1.5 rounded-full bg-white/90 dark:bg-navy/80 text-muted hover:text-red-500 transition cursor-pointer"
          title="Sevimlilarga qo'shish"
        >
          <Heart className={`w-4 h-4 ${liked ? 'fill-red-500 text-red-500' : ''}`} />
        </button>
      </div>

      {/* Ma'lumotlar */}
      <div className="p-3.5 flex-1 flex flex-col justify-between gap-2">
        <div>
          <div className="flex items-center justify-between gap-2">
            <span className="text-lg font-bold text-navy dark:text-white">
              {formattedPrice}
            </span>
            {item.verified && (
              <span className="flex items-center gap-1 text-[11px] font-medium text-success">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Tasdiqlangan
              </span>
            )}
          </div>

          <h3 className="font-semibold text-sm mt-1 line-clamp-2 group-hover:text-accent transition">
            {item.title}
          </h3>
          <p className="text-xs text-muted mt-1">{item.specs}</p>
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
      </div>
    </div>
  );
}