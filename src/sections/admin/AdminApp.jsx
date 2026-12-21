import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../depi/context/AuthContext.jsx';
import { API } from '../../lib/api.js';

const TABS = [
  { id: 'overview', label: 'نظرة عامة' },
  { id: 'users', label: 'المستخدمون' },
  { id: 'pitches', label: 'الملاعب' },
  { id: 'bookings', label: 'الحجوزات' },
];

const ROLE_LABEL = { player: 'لاعب', owner: 'صاحب ملعب', admin: 'إدارة' };
const STATUS_LABEL = {
  confirmed: 'مؤكد',
  pending: 'قيد المراجعة',
  pending_deposit: 'في انتظار العربون',
  cancelled: 'ملغي',
  completed: 'مكتمل',
};

const money = (value) => `${Number(value || 0).toLocaleString('en-US')} ج.م`;

async function adminFetch(path, options = {}) {
  const token = localStorage.getItem('malabak_token');
  const response = await fetch(`${API}/admin${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {}),
    },
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.message || 'تعذر تحميل بيانات الإدارة');
  return data;
}

function Card({ label, value, hint }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
      <p className="text-xs font-bold text-slate-500 dark:text-slate-400">{label}</p>
      <p className="mt-1 text-2xl font-black text-slate-900 dark:text-white">{value}</p>
      {hint ? <p className="mt-1 text-[11px] text-slate-400">{hint}</p> : null}
    </div>
  );
}

export default function AdminApp() {
  const { currentUser } = useAuth();
  const [tab, setTab] = useState('overview');
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [pitches, setPitches] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [search, setSearch] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState('');

  const load = useCallback(async () => {
    setError('');
    setBusy(true);
    try {
      const [statsData, usersData, pitchesData, bookingsData] = await Promise.all([
        adminFetch('/stats'),
        adminFetch('/users'),
        adminFetch('/pitches'),
        adminFetch('/bookings'),
      ]);
      setStats(statsData);
      setUsers(usersData);
      setPitches(pitchesData);
      setBookings(bookingsData);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const filteredUsers = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return users;
    return users.filter((u) =>
      [u.name, u.email, u.phone].some((value) => String(value || '').toLowerCase().includes(q))
    );
  }, [users, search]);

  const filteredBookings = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return bookings;
    return bookings.filter((b) =>
      [b.bookingCode, b.fieldName, b.playerName, b.playerEmail, b.playerPhone].some((value) =>
        String(value || '').toLowerCase().includes(q)
      )
    );
  }, [bookings, search]);

  async function changeRole(user) {
    const next = user.role === 'owner' ? 'player' : 'owner';
    const label = ROLE_LABEL[next];
    if (!window.confirm(`تحويل حساب ${user.name} إلى «${label}»؟`)) return;
    try {
      const updated = await adminFetch(`/users/${user.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ role: next }),
      });
      setUsers((rows) => rows.map((row) => (row.id === updated.id ? updated : row)));
      setNote(`تم تحويل ${updated.name} إلى ${ROLE_LABEL[updated.role]}`);
    } catch (err) {
      setError(err.message);
    }
  }

  async function cancelBooking(booking) {
    if (!window.confirm(`إلغاء الحجز ${booking.bookingCode}؟ الميعاد هيرجع متاح من جديد.`)) return;
    try {
      await adminFetch(`/bookings/${booking.id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status: 'cancelled' }),
      });
      setBookings((rows) =>
        rows.map((row) => (row.id === booking.id ? { ...row, status: 'cancelled' } : row))
      );
      setNote(`تم إلغاء الحجز ${booking.bookingCode}`);
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div dir="rtl" className="min-h-screen bg-slate-50 p-3 text-slate-900 dark:bg-slate-950 dark:text-slate-100 sm:p-6">
      <div className="mx-auto max-w-7xl space-y-4">
        <header className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <div>
            <h1 className="text-xl font-black">لوحة إدارة المنصة</h1>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              كل المستخدمين والملاعب والحجوزات على المنصة في مكان واحد.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={load}
              className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              {busy ? 'جاري التحديث…' : 'تحديث'}
            </button>
            <Link
              to="/account"
              className="rounded-xl bg-emerald-600 px-3 py-2 text-xs font-bold text-white hover:bg-emerald-700"
            >
              حسابي ({currentUser?.name})
            </Link>
          </div>
        </header>

        {error ? (
          <p className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm font-bold text-rose-700">{error}</p>
        ) : null}
        {note ? (
          <p className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm font-bold text-emerald-700">{note}</p>
        ) : null}

        <nav className="flex flex-wrap gap-2">
          {TABS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setTab(item.id);
                setSearch('');
                setNote('');
              }}
              className={`rounded-xl px-3 py-2 text-xs font-bold transition ${
                tab === item.id
                  ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900'
                  : 'border border-slate-200 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800'
              }`}
            >
              {item.label}
            </button>
          ))}
        </nav>

        {tab === 'overview' && (
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <Card label="المستخدمون" value={stats?.users ?? '—'} hint={`${stats?.players ?? 0} لاعب · ${stats?.owners ?? 0} صاحب ملعب`} />
            <Card label="الملاعب" value={stats?.pitches ?? '—'} hint={`${stats?.slots ?? 0} موعد متاح ومحجوز`} />
            <Card label="الحجوزات" value={stats?.bookings ?? '—'} hint={`${stats?.activeBookings ?? 0} نشط · ${stats?.cancelledBookings ?? 0} ملغي`} />
            <Card label="قيمة الحجوزات" value={money(stats?.totalValue)} hint={`اتحصّل ${money(stats?.collectedDeposits)}`} />
          </div>
        )}

        {tab !== 'overview' && (
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="ابحث بالاسم أو الإيميل أو رقم الحجز…"
            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-900"
          />
        )}

        {tab === 'users' && (
          <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
            <table className="w-full min-w-[640px] text-right text-sm">
              <thead className="bg-slate-100 text-xs text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                <tr>
                  <th className="p-3">الاسم</th>
                  <th className="p-3">البريد</th>
                  <th className="p-3">الموبايل</th>
                  <th className="p-3">النوع</th>
                  <th className="p-3">إجراء</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {filteredUsers.map((user) => (
                  <tr key={user.id}>
                    <td className="p-3 font-bold">{user.name}</td>
                    <td className="p-3 text-xs" dir="ltr">{user.email}</td>
                    <td className="p-3 text-xs" dir="ltr">{user.phone || '—'}</td>
                    <td className="p-3 text-xs font-bold">{ROLE_LABEL[user.role] || user.role}</td>
                    <td className="p-3">
                      {user.role === 'admin' ? (
                        <span className="text-xs text-slate-400">—</span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => changeRole(user)}
                          className="rounded-lg border border-slate-200 px-2 py-1 text-[11px] font-bold text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                        >
                          {user.role === 'owner' ? 'حوّله لاعب' : 'حوّله صاحب ملعب'}
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {filteredUsers.length === 0 && <p className="p-4 text-center text-sm text-slate-400">مفيش نتائج</p>}
          </div>
        )}

        {tab === 'pitches' && (
          <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
            <table className="w-full min-w-[640px] text-right text-sm">
              <thead className="bg-slate-100 text-xs text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                <tr>
                  <th className="p-3">الملعب</th>
                  <th className="p-3">المكان</th>
                  <th className="p-3">سعر الساعة</th>
                  <th className="p-3">صاحب الملعب</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {pitches.map((pitch) => (
                  <tr key={pitch.id}>
                    <td className="p-3 font-bold">
                      <Link to={`/explore/pitches/${pitch.id}`} className="hover:underline">
                        {pitch.name}
                      </Link>
                    </td>
                    <td className="p-3 text-xs text-slate-500 dark:text-slate-400">
                      {[pitch.governorate, pitch.district].filter(Boolean).join(' — ')}
                    </td>
                    <td className="p-3 text-xs font-bold">{money(pitch.pricePerHour)}</td>
                    <td className="p-3 text-xs">
                      {pitch.ownerName || '—'}
                      {pitch.ownerEmail ? <span className="block text-[11px] text-slate-400" dir="ltr">{pitch.ownerEmail}</span> : null}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {pitches.length === 0 && <p className="p-4 text-center text-sm text-slate-400">مفيش ملاعب</p>}
          </div>
        )}

        {tab === 'bookings' && (
          <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
            <table className="w-full min-w-[720px] text-right text-sm">
              <thead className="bg-slate-100 text-xs text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                <tr>
                  <th className="p-3">رقم الحجز</th>
                  <th className="p-3">الملعب</th>
                  <th className="p-3">اللاعب</th>
                  <th className="p-3">الميعاد</th>
                  <th className="p-3">السعر</th>
                  <th className="p-3">الحالة</th>
                  <th className="p-3">إجراء</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {filteredBookings.map((booking) => (
                  <tr key={booking.id}>
                    <td className="p-3 font-mono text-xs font-bold">{booking.bookingCode}</td>
                    <td className="p-3 text-xs">{booking.fieldName}</td>
                    <td className="p-3 text-xs">
                      {booking.playerName}
                      <span className="block text-[11px] text-slate-400" dir="ltr">{booking.playerPhone || booking.playerEmail}</span>
                    </td>
                    <td className="p-3 text-xs">{booking.date} · {booking.time}</td>
                    <td className="p-3 text-xs font-bold">{money(booking.price)}</td>
                    <td className="p-3 text-xs font-bold">{STATUS_LABEL[booking.status] || booking.status}</td>
                    <td className="p-3">
                      {booking.status === 'cancelled' ? (
                        <span className="text-xs text-slate-400">—</span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => cancelBooking(booking)}
                          className="rounded-lg border border-rose-200 px-2 py-1 text-[11px] font-bold text-rose-600 hover:bg-rose-50"
                        >
                          إلغاء
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {filteredBookings.length === 0 && <p className="p-4 text-center text-sm text-slate-400">مفيش حجوزات</p>}
          </div>
        )}
      </div>
    </div>
  );
}
