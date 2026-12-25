import { useEffect, useState } from 'react';
import { Car, Wrench, CheckCircle2, Plus, AlertTriangle } from 'lucide-react';

const PRESETS = [
  { type: 'Dvigatel moyi', intervalKm: 8000, intervalMonths: 6 },
  { type: 'Havo va moy filtri', intervalKm: 8000, intervalMonths: 6 },
  { type: 'Gaz (Metan/Propan) tekshiruvi', intervalKm: 15000, intervalMonths: 12 },
  { type: 'Tormoz kolodkalari', intervalKm: 25000, intervalMonths: 18 },
];

const STORAGE_KEY = 'avtomax_garage_v1';

function getStatus(reminder, currentMileage) {
  const kmLeft = reminder.nextMileage - currentMileage;
  const daysLeft = Math.ceil(
    (new Date(reminder.nextDate) - new Date()) / (1000 * 60 * 60 * 24)
  );

  if (kmLeft <= 0 || daysLeft <= 0) {
    return { label: 'Muddati o‘tgan', tone: 'text-red-600 bg-red-50 dark:bg-red-950/50 dark:text-red-300' };
  }
  if (kmLeft <= 500 || daysLeft <= 7) {
    return { label: `Tez orada (${kmLeft} km)`, tone: 'text-amber-700 bg-amber-50 dark:bg-amber-950/50 dark:text-amber-300' };
  }
  return { label: `Yaxshi (${kmLeft} km)`, tone: 'text-emerald-700 bg-emerald-50 dark:bg-emerald-950/50 dark:text-emerald-300' };
}

export default function GarageMaintenance({ onOpenServiceCategory }) {
  const [vehicles, setVehicles] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
      return Array.isArray(saved) ? saved : [];
    } catch {
      return [];
    }
  });

  const [selectedId, setSelectedId] = useState(() => vehicles[0]?.id || null);
  const [carForm, setCarForm] = useState({ title: '', year: 2022, mileage: 45000 });
  const [mileageInput, setMileageInput] = useState('');
  const [reminderForm, setReminderForm] = useState({
    type: 'Dvigatel moyi',
    intervalKm: 8000,
    intervalMonths: 6,
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(vehicles));
    if (!selectedId && vehicles[0]) setSelectedId(vehicles[0].id);
  }, [vehicles, selectedId]);

  const activeCar = vehicles.find((v) => v.id === selectedId) || vehicles[0] || null;

  useEffect(() => {
    if (activeCar) setMileageInput(String(activeCar.currentMileage));
  }, [activeCar?.id, activeCar?.currentMileage]);

  function addVehicle(e) {
    e.preventDefault();
    if (!carForm.title.trim()) return;
    const mileage = Number(carForm.mileage) || 0;
    const nextDate = new Date();
    nextDate.setMonth(nextDate.getMonth() + 6);

    const newCar = {
      id: Date.now(),
      title: carForm.title.trim(),
      year: Number(carForm.year) || '',
      currentMileage: mileage,
      reminders: [
        {
          id: Date.now() + 1,
          type: 'Dvigatel moyi',
          intervalKm: 8000,
          intervalMonths: 6,
          lastMileage: mileage,
          nextMileage: mileage + 8000,
          nextDate: nextDate.toISOString().slice(0, 10),
        },
      ],
    };

    setVehicles((prev) => [newCar, ...prev]);
    setSelectedId(newCar.id);
    setCarForm({ title: '', year: 2022, mileage: 0 });
  }

  function updateMileage(e) {
    e.preventDefault();
    if (!activeCar) return;
    const nextKm = Math.max(0, Number(mileageInput) || 0);
    setVehicles((prev) =>
      prev.map((v) => (v.id === activeCar.id ? { ...v, currentMileage: nextKm } : v))
    );
  }

  function addReminder(preset = null) {
    if (!activeCar) return;
    const item = preset || reminderForm;
    const nextDate = new Date();
    nextDate.setMonth(nextDate.getMonth() + Number(item.intervalMonths || 6));

    const newReminder = {
      id: Date.now() + Math.random(),
      type: item.type,
      intervalKm: Number(item.intervalKm) || 8000,
      intervalMonths: Number(item.intervalMonths) || 6,
      lastMileage: activeCar.currentMileage,
      nextMileage: activeCar.currentMileage + (Number(item.intervalKm) || 8000),
      nextDate: nextDate.toISOString().slice(0, 10),
    };

    setVehicles((prev) =>
      prev.map((v) =>
        v.id === activeCar.id ? { ...v, reminders: [...v.reminders, newReminder] } : v
      )
    );
  }

  function completeReminder(reminderId) {
    if (!activeCar) return;
    setVehicles((prev) =>
      prev.map((v) => {
        if (v.id !== activeCar.id) return v;
        return {
          ...v,
          reminders: v.reminders.map((r) => {
            if (r.id !== reminderId) return r;
            const nextDate = new Date();
            nextDate.setMonth(nextDate.getMonth() + r.intervalMonths);
            return {
              ...r,
              lastMileage: v.currentMileage,
              nextMileage: v.currentMileage + r.intervalKm,
              nextDate: nextDate.toISOString().slice(0, 10),
            };
          }),
        };
      })
    );
  }

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-navy dark:text-white">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Car className="h-5 w-5 text-accent" />
            <h2 className="text-lg font-bold">Garaj va texnik xizmat eslatmalari</h2>
          </div>
          {onOpenServiceCategory && (
            <button
              type="button"
              onClick={onOpenServiceCategory}
              className="rounded-xl bg-accent px-4 py-2 text-sm font-medium text-white hover:opacity-95"
            >
              Usta topish (Avto-servis)
            </button>
          )}
        </div>

        <form onSubmit={addVehicle} className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-4">
          <input
            type="text"
            placeholder="Mashina (masalan: Chevrolet Cobalt)"
            value={carForm.title}
            onChange={(e) => setCarForm({ ...carForm, title: e.target.value })}
            className="rounded-xl border border-gray-300 bg-white px-3 py-2 text-sm text-navy dark:border-slate-600 dark:bg-slate-900 dark:text-white"
          />
          <input
            type="number"
            placeholder="Yili"
            value={carForm.year}
            onChange={(e) => setCarForm({ ...carForm, year: e.target.value })}
            className="rounded-xl border border-gray-300 bg-white px-3 py-2 text-sm text-navy dark:border-slate-600 dark:bg-slate-900 dark:text-white"
          />
          <input
            type="number"
            placeholder="Joriy probeg (km)"
            value={carForm.mileage}
            onChange={(e) => setCarForm({ ...carForm, mileage: e.target.value })}
            className="rounded-xl border border-gray-300 bg-white px-3 py-2 text-sm text-navy dark:border-slate-600 dark:bg-slate-900 dark:text-white"
          />
          <button
            type="submit"
            className="flex items-center justify-center gap-1.5 rounded-xl bg-navy px-4 py-2 text-sm font-medium text-white dark:bg-white dark:text-navy"
          >
            <Plus className="h-4 w-4" /> Mashina qo‘shish
          </button>
        </form>

        {vehicles.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-2">
            {vehicles.map((v) => (
              <button
                key={v.id}
                type="button"
                onClick={() => setSelectedId(v.id)}
                className={`rounded-xl border px-3 py-1.5 text-sm ${
                  activeCar?.id === v.id
                    ? 'border-accent bg-accent/10 font-semibold text-accent'
                    : 'border-gray-200 dark:border-slate-700'
                }`}
              >
                {v.title} {v.year ? `(${v.year})` : ''} — {v.currentMileage.toLocaleString()} km
              </button>
            ))}
          </div>
        )}
      </div>

      {activeCar && (
        <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-navy dark:text-white">
          <form onSubmit={updateMileage} className="flex flex-wrap items-center gap-3">
            <label className="text-sm font-medium">Joriy probeg (km):</label>
            <input
              type="number"
              value={mileageInput}
              onChange={(e) => setMileageInput(e.target.value)}
              className="w-40 rounded-xl border border-gray-300 bg-white px-3 py-1.5 text-sm text-navy dark:border-slate-600 dark:bg-slate-900 dark:text-white"
            />
            <button
              type="submit"
              className="rounded-xl border border-gray-300 px-3.5 py-1.5 text-sm font-medium hover:bg-gray-50 dark:border-slate-600 dark:hover:bg-slate-800"
            >
              Probegni yangilash
            </button>
          </form>

          <div className="mt-4 flex flex-wrap gap-2">
            {PRESETS.map((p) => (
              <button
                key={p.type}
                type="button"
                onClick={() => addReminder(p)}
                className="flex items-center gap-1 rounded-lg bg-gray-100 px-3 py-1.5 text-xs font-medium text-navy hover:bg-gray-200 dark:bg-slate-800 dark:text-gray-200"
              >
                <Wrench className="h-3.5 w-3.5" /> + {p.type}
              </button>
            ))}
          </div>

          <div className="mt-5 space-y-3">
            {activeCar.reminders.map((r) => {
              const status = getStatus(r, activeCar.currentMileage);
              return (
                <div
                  key={r.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-gray-200 p-4 dark:border-slate-700"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-semibold">{r.type}</span>
                      <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${status.tone}`}>
                        {status.label}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                      Keyingi: {r.nextMileage.toLocaleString()} km gacha • Sana: {r.nextDate}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => completeReminder(r.id)}
                    className="flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-medium text-white hover:bg-emerald-700"
                  >
                    <CheckCircle2 className="h-4 w-4" /> Bajarildi
                  </button>
                </div>
              );
            })}

            {activeCar.reminders.length === 0 && (
              <div className="flex items-center gap-2 text-sm text-gray-500">
                <AlertTriangle className="h-4 w-4" /> Hali eslatma qo‘shilmagan.
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}