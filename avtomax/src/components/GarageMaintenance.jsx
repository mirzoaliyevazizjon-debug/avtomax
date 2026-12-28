import { useEffect, useMemo, useState } from 'react';
import { Car, Wrench, CheckCircle2, Plus, Trash2, Bell, Gauge } from 'lucide-react';

const API_BASE = (import.meta.env.VITE_API_URL || 'http://localhost:5000').replace(/\/+$/, '');

const PRESETS = [
  { title: 'Dvigatel moyi', interval_km: 8000, interval_months: 6 },
  { title: 'Havo va moy filtri', interval_km: 8000, interval_months: 6 },
  { title: 'Gaz (Metan/Propan) tekshiruvi', interval_km: 15000, interval_months: 12 },
  { title: 'Tormoz kolodkalari', interval_km: 25000, interval_months: 18 },
];

function getStatus(reminder, currentMileage) {
  const nextKm = Number(reminder.next_mileage ?? reminder.nextMileage ?? 0);
  const intervalKm = Number(reminder.interval_km ?? reminder.intervalKm ?? 8000);
  const kmLeft = nextKm - Number(currentMileage || 0);
  const used = Math.max(
    0,
    Math.min(100, Math.round(((intervalKm - kmLeft) / Math.max(1, intervalKm)) * 100))
  );

  if (kmLeft <= 0) {
    return {
      bucket: 'overdue',
      label: "Muddati o'tgan",
      badge: 'bg-red-500/15 text-red-300 border-red-500/30',
      bar: 'bg-red-500',
      percent: 100,
    };
  }
  if (kmLeft <= 2500) {
    return {
      bucket: 'soon',
      label: `Tez orada (${kmLeft.toLocaleString()} km qoldi)`,
      badge: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
      bar: 'bg-amber-400',
      percent: Math.max(used, 75),
    };
  }
  return {
    bucket: 'ok',
    label: `Yaxshi (${kmLeft.toLocaleString()} km qoldi)`,
    badge: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
    bar: 'bg-emerald-400',
    percent: used,
  };
}

function MileageGauge({ mileage, nextServiceKm }) {
  const km = Number(mileage || 0);
  const left = Math.max(0, Number(nextServiceKm || km + 8000) - km);
  const progress = Math.max(8, Math.min(100, 100 - Math.round((left / 8000) * 100)));
  const angle = (progress / 100) * 180;

  return (
    <div className="flex flex-col items-center justify-center py-1">
      <div className="relative h-24 w-44 overflow-hidden">
        <div
          className="h-44 w-44 rounded-full"
          style={{
            background: `conic-gradient(from 270deg, #f97316 ${angle}deg, rgba(148,163,184,0.22) ${angle}deg 180deg, transparent 180deg)`,
            WebkitMaskImage: 'radial-gradient(circle at 50% 50%, transparent 62%, black 63%)',
            maskImage: 'radial-gradient(circle at 50% 50%, transparent 62%, black 63%)',
          }}
        />
        <div className="absolute inset-x-0 bottom-1 text-center">
          <div className="text-2xl font-bold tracking-tight text-white">{km.toLocaleString()}</div>
          <div className="text-[11px] uppercase tracking-wider text-slate-400">km</div>
        </div>
      </div>
      <p className="mt-1 text-xs text-slate-400">
        Keyingi servisgacha:{' '}
        <span className="font-semibold text-slate-200">{left.toLocaleString()} km</span>
      </p>
    </div>
  );
}

export default function GarageMaintenance({ onOpenServiceCategory, userKey = 'default' }) {
  const [vehicles, setVehicles] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState('');
  const [showAddCar, setShowAddCar] = useState(false);
  const [carForm, setCarForm] = useState({ name: '', year: 2022, mileage: 45000 });
  const [mileageInput, setMileageInput] = useState('');

  function notify(msg) {
    setToast(msg);
    window.clearTimeout(notify._t);
    notify._t = window.setTimeout(() => setToast(''), 2800);
  }

  async function loadVehicles(preferId = null) {
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/api/vehicles?userKey=${encodeURIComponent(userKey)}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Yuklab bo‘lmadi');
      const list = Array.isArray(data) ? data : [];
      setVehicles(list);
      setSelectedId(preferId || selectedId || list[0]?.id || null);
    } catch (e) {
      notify(e.message || 'Server bilan aloqa uzildi');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadVehicles();
  }, [userKey]);

  const activeCar = useMemo(
    () => vehicles.find((v) => v.id === selectedId) || vehicles[0] || null,
    [vehicles, selectedId]
  );

  useEffect(() => {
    if (activeCar) setMileageInput(String(activeCar.mileage ?? 0));
  }, [activeCar?.id, activeCar?.mileage]);

  const existingTitles = useMemo(
    () => new Set((activeCar?.reminders || []).map((r) => String(r.title).trim().toLowerCase())),
    [activeCar]
  );

  const stats = useMemo(() => {
    const list = activeCar?.reminders || [];
    let soon = 0;
    let overdue = 0;
    let minNext = Number(activeCar?.mileage || 0) + 8000;
    list.forEach((r, idx) => {
      const st = getStatus(r, activeCar.mileage);
      if (st.bucket === 'soon') soon += 1;
      if (st.bucket === 'overdue') overdue += 1;
      const nextKm = Number(r.next_mileage ?? r.nextMileage ?? minNext);
      if (idx === 0 || nextKm < minNext) minNext = nextKm;
    });
    return { active: list.length, soon, overdue, minNext };
  }, [activeCar]);

  async function addVehicle(e) {
    e.preventDefault();
    if (!carForm.name.trim()) return;
    const res = await fetch(`${API_BASE}/api/vehicles`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        userKey,
        name: carForm.name.trim(),
        year: Number(carForm.year) || 2022,
        mileage: Number(carForm.mileage) || 0,
      }),
    });
    const created = await res.json();
    if (!res.ok) return notify(created.error || 'Mashina qo‘shilmadi');
    setCarForm({ name: '', year: 2022, mileage: 0 });
    setShowAddCar(false);
    await loadVehicles(created.id);
    notify('Mashina garajga qo‘shildi');
  }

  async function updateMileage(e) {
    e.preventDefault();
    if (!activeCar) return;
    const res = await fetch(`${API_BASE}/api/vehicles/${activeCar.id}/mileage`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ mileage: Number(mileageInput) || 0 }),
    });
    const updated = await res.json();
    if (!res.ok) return notify(updated.error || 'Probeg yangilanmadi');
    setVehicles((prev) =>
      prev.map((v) => (v.id === activeCar.id ? { ...v, mileage: updated.mileage } : v))
    );
    notify('Probeg yangilandi');
  }

  async function addPreset(preset) {
    if (!activeCar) return notify('Avval mashina qo‘shing');
    if (existingTitles.has(preset.title.toLowerCase())) return;
    const res = await fetch(`${API_BASE}/api/vehicles/${activeCar.id}/reminders`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(preset),
    });
    const data = await res.json();
    if (res.status === 409) return notify('Bu eslatma allaqachon bor');
    if (!res.ok) return notify(data.error || 'Eslatma qo‘shilmadi');
    setVehicles((prev) =>
      prev.map((v) =>
        v.id === activeCar.id ? { ...v, reminders: [...(v.reminders || []), data] } : v
      )
    );
    notify('Eslatma qo‘shildi');
  }

  async function completeReminder(id) {
    if (!activeCar) return;
    const res = await fetch(`${API_BASE}/api/reminders/${id}/done`, { method: 'PATCH' });
    const updated = await res.json();
    if (!res.ok) return notify(updated.error || 'Yangilanmadi');
    setVehicles((prev) =>
      prev.map((v) =>
        v.id === activeCar.id
          ? { ...v, reminders: (v.reminders || []).map((r) => (r.id === id ? updated : r)) }
          : v
      )
    );
    notify('Bajarildi — keyingi muddat yangilandi');
  }

  async function deleteReminder(id) {
    if (!activeCar) return;
    const res = await fetch(`${API_BASE}/api/reminders/${id}`, { method: 'DELETE' });
    if (!res.ok) return notify('O‘chirib bo‘lmadi');
    setVehicles((prev) =>
      prev.map((v) =>
        v.id === activeCar.id
          ? { ...v, reminders: (v.reminders || []).filter((r) => r.id !== id) }
          : v
      )
    );
    notify('Eslatma o‘chirildi');
  }

  return (
    <section className="min-h-[calc(100vh-72px)] w-full bg-[#0f172a] text-slate-100">
      <div className="w-full space-y-5 px-4 py-6 sm:px-6 lg:px-10">
        {toast && (
          <div className="fixed bottom-5 right-5 z-50 rounded-xl border border-orange-500/40 bg-slate-900 px-4 py-2.5 text-sm font-medium text-white shadow-xl">
            {toast}
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-white">Garaj va texnik xizmat</h1>
            <p className="mt-0.5 text-sm text-slate-400">
              Mashinalaringiz probegi, servis muddatlari va eslatmalari
            </p>
          </div>
          {onOpenServiceCategory && (
            <button
              type="button"
              onClick={onOpenServiceCategory}
              className="rounded-xl bg-orange-500 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-orange-600 active:scale-[0.98]"
            >
              Usta topish (Avto-servis)
            </button>
          )}
        </div>

        {/* Yuqori Bento qator */}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          {/* Mening Garajim */}
          <div className="rounded-2xl border border-slate-800 bg-[#162033] p-4 lg:col-span-6">
            <div className="mb-3 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-sm font-semibold text-white">
                <Car className="h-4 w-4 text-orange-400" />
                <span>Mening Garajim</span>
              </div>
              <button
                type="button"
                onClick={() => setShowAddCar((s) => !s)}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-900/70 px-2.5 py-1 text-xs font-medium text-slate-200 transition hover:border-orange-500"
              >
                <Plus className="h-3.5 w-3.5" /> Mashina
              </button>
            </div>

            {showAddCar && (
              <form onSubmit={addVehicle} className="mb-3 grid grid-cols-1 gap-2 sm:grid-cols-4">
                <input
                  value={carForm.name}
                  onChange={(e) => setCarForm({ ...carForm, name: e.target.value })}
                  placeholder="Chevrolet Cobalt"
                  className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white outline-none focus:border-orange-500 sm:col-span-2"
                />
                <input
                  type="number"
                  value={carForm.year}
                  onChange={(e) => setCarForm({ ...carForm, year: e.target.value })}
                  className="rounded-xl border border-slate-700 bg-slate-950 px-2.5 py-2 text-xs text-white outline-none focus:border-orange-500"
                />
                <button
                  type="submit"
                  className="rounded-xl bg-orange-500 px-3 py-2 text-xs font-semibold text-white hover:bg-orange-600"
                >
                  Saqlash
                </button>
              </form>
            )}

            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
              {vehicles.map((v) => {
                const selected = activeCar?.id === v.id;
                return (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => setSelectedId(v.id)}
                    className={`flex flex-col justify-between rounded-xl border p-3 text-left transition ${
                      selected
                        ? 'border-orange-500 bg-orange-500/10 shadow-[0_0_0_1px_rgba(249,115,22,0.4)]'
                        : 'border-slate-800 bg-slate-900/60 hover:border-slate-700'
                    }`}
                  >
                    <div className="flex h-12 items-center justify-center rounded-lg bg-slate-950/70 text-slate-400">
                      <Car className={`h-6 w-6 ${selected ? 'text-orange-400' : 'text-slate-500'}`} />
                    </div>
                    <div className="mt-2.5">
                      <div className="truncate text-xs font-semibold text-white">{v.name}</div>
                      <div className="mt-0.5 text-[11px] text-slate-400">
                        ({v.year}) • {Number(v.mileage || 0).toLocaleString()} km
                      </div>
                    </div>
                  </button>
                );
              })}
              {!loading && vehicles.length === 0 && (
                <div className="col-span-3 flex flex-col items-center justify-center gap-2.5 rounded-xl border border-dashed border-slate-700 p-5 text-center">
                  <p className="text-xs text-slate-400">Hali mashina qo‘shilmagan.</p>
                  <button
                    type="button"
                    onClick={() => setShowAddCar(true)}
                    className="rounded-lg bg-orange-500 px-3 py-1.5 text-xs font-semibold text-white hover:bg-orange-600"
                  >
                    + Birinchi mashinani qo‘shish
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Joriy Probeg */}
          <div className="rounded-2xl border border-slate-800 bg-[#162033] p-4 lg:col-span-3">
            <div className="mb-1 flex items-center gap-2 text-sm font-semibold text-white">
              <Gauge className="h-4 w-4 text-orange-400" />
              <span>Joriy Probeg</span>
            </div>
            {activeCar ? (
              <>
                <MileageGauge mileage={activeCar.mileage} nextServiceKm={stats.minNext} />
                <form onSubmit={updateMileage} className="mt-2 flex gap-1.5">
                  <input
                    type="number"
                    value={mileageInput}
                    onChange={(e) => setMileageInput(e.target.value)}
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-white outline-none focus:border-orange-500"
                  />
                  <button
                    type="submit"
                    className="shrink-0 rounded-xl border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs font-medium text-slate-200 hover:border-orange-500"
                  >
                    Yangilash
                  </button>
                </form>
              </>
            ) : (
              <div className="flex h-36 flex-col items-center justify-center gap-1 text-center text-xs text-slate-500">
                <span>Mashina tanlangach, probeg ko‘rinadi</span>
              </div>
            )}
          </div>

          {/* Xizmatlar holati */}
          <div className="flex flex-col justify-between rounded-2xl border border-slate-800 bg-[#162033] p-4 lg:col-span-3">
            <div>
              <div className="text-xs text-slate-400">Xizmatlar holati:</div>
              <div className="mt-1 text-xl font-bold text-white">
                {activeCar ? `${stats.active} faol` : 'Mashina yo‘q'}
              </div>
              <div className="mt-3 grid grid-cols-2 gap-2">
                <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-2.5">
                  <div className="text-lg font-bold text-amber-400">{stats.soon}</div>
                  <div className="text-[11px] text-slate-400">tez kunda</div>
                </div>
                <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-2.5">
                  <div className="text-lg font-bold text-rose-400">{stats.overdue}</div>
                  <div className="text-[11px] text-slate-400">muddati o‘tgan</div>
                </div>
              </div>
            </div>

            {onOpenServiceCategory && (
              <button
                type="button"
                onClick={onOpenServiceCategory}
                className="mt-3 w-full rounded-xl bg-orange-500 px-3.5 py-2.5 text-xs font-semibold text-white transition hover:bg-orange-600 active:scale-[0.98]"
              >
                Usta topish (Avto-servis)
              </button>
            )}
          </div>
        </div>

        {/* Texnik xizmat eslatmalari */}
        <div className="rounded-2xl border border-slate-800 bg-[#162033] p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-sm font-semibold text-white">
              <Bell className="h-4 w-4 text-orange-400" />
              <span>Texnik xizmat eslatmalari</span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {PRESETS.map((p) => {
                const exists = existingTitles.has(p.title.toLowerCase());
                return (
                  <button
                    key={p.title}
                    type="button"
                    disabled={!activeCar || exists}
                    onClick={() => addPreset(p)}
                    className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition ${
                      !activeCar || exists
                        ? 'cursor-not-allowed border-slate-800 bg-slate-900/40 text-slate-500'
                        : 'border-slate-700 bg-slate-900/80 text-slate-200 hover:border-orange-500 hover:text-orange-300'
                    }`}
                  >
                    <Wrench className="h-3 w-3" />
                    {exists ? `${p.title} (bor)` : `+ ${p.title}`}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-4 space-y-2.5">
            {loading ? (
              <div className="h-28 animate-pulse rounded-xl bg-slate-900/70" />
            ) : (activeCar?.reminders || []).length > 0 ? (
              activeCar.reminders.map((r) => {
                const st = getStatus(r, activeCar.mileage);
                const nextKm = Number(r.next_mileage ?? r.nextMileage ?? 0);
                const nextDate = String(r.next_date ?? r.nextDate ?? '').slice(0, 10);
                return (
                  <div
                    key={r.id}
                    className="flex flex-col gap-3 rounded-xl border border-slate-800 bg-slate-950/60 p-3.5 md:flex-row md:items-center md:justify-between"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-3">
                        <span className="text-sm font-semibold text-white">{r.title}</span>
                        <div className="flex min-w-[160px] max-w-xs flex-1 items-center gap-2">
                          <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-800">
                            <div
                              className={`h-full rounded-full ${st.bar}`}
                              style={{ width: `${st.percent}%` }}
                            />
                          </div>
                          <span className="text-[11px] text-slate-400">{st.percent}%</span>
                        </div>
                        <span
                          className={`rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${st.badge}`}
                        >
                          {st.label}
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="text-xs text-slate-400">
                        Keyingi: {nextKm.toLocaleString()} km {nextDate ? `• ${nextDate}` : ''}
                      </span>
                      <button
                        type="button"
                        onClick={() => completeReminder(r.id)}
                        className="inline-flex items-center gap-1 rounded-lg border border-emerald-500/30 bg-emerald-500/15 px-3 py-1.5 text-xs font-semibold text-emerald-300 transition hover:bg-emerald-500/25"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" /> Bajarildi
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteReminder(r.id)}
                        title="O‘chirish"
                        className="rounded-lg border border-slate-800 bg-slate-900 p-1.5 text-slate-400 transition hover:border-rose-500/40 hover:text-rose-400"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="rounded-xl border border-dashed border-slate-800 p-5 text-center text-xs text-slate-400">
                {activeCar
                  ? 'Eslatma qo‘shilmagan — yuqoridagi tugmalardan birini bosing.'
                  : 'Avval mashina qo‘shing, keyin eslatmalar faollashadi.'}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}