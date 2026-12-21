import { useState, useEffect, useCallback } from 'react';
import { CheckCircle2, AlertTriangle } from 'lucide-react';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import OverviewTab from './components/OverviewTab';
import ScheduleTab from './components/ScheduleTab';
import PitchesTab from './components/PitchesTab';
import WaitlistTab from './components/WaitlistTab';
import DynamicPricingTab from './components/DynamicPricingTab';
import AnalyticsTab from './components/AnalyticsTab';
import BookingModal from './components/BookingModal';
import BookingDetailsModal from './components/BookingDetailsModal';
import {
  ALL_HOURS,
  defaultPricingRules,
  defaultDepositSettings,
  TODAY,
} from './data/mockData';
import { calculateSlotPrice } from './utils/bookingEngine';
import { isPastSlotMoment, nextBookableHour } from '../../lib/slotTime.js';
import { formatHour, formatEGP } from './utils/formatters';
import { useAuth } from '../depi/context/AuthContext.jsx';
import { API } from '../../lib/api.js';


const THEME_KEY = 'malabak_theme';
const THEME_EVENT = 'malabak-theme-change';

const SIZE_LABEL = {
  '5v5': 'خماسي (5×5)',
  '7v7': 'سباعي (7×7)',
  '8v8': 'ثماني (8×8)',
  '11v11': 'قانوني (11×11)',
};

function loadSavedTheme() {
  try {
    return localStorage.getItem(THEME_KEY) === 'dark' ? 'dark' : 'light';
  } catch {
    return 'light';
  }
}

function mapBackendPitch(p) {
  return {
    id: String(p.id || p._id),
    name: p.name,
    governorate: p.governorate || 'القاهرة',
    pitchSize: p.pitchSize || '5v5',
    size: SIZE_LABEL[p.pitchSize] || p.pitchSize || 'خماسي (5×5)',
    area: p.address || p.district || p.governorate || 'غير محدد',
    basePrice: Number(p.pricePerHour) || 300,
    ownerPhone: p.ownerPhone || '',
  };
}

function hourFromTimeLabel(label) {
  const text = String(label || '');
  const num = Number((text.match(/\d+/) || [18])[0]);
  if (!Number.isFinite(num)) return 18;
  const normalized = num % 12;
  if (text.includes('م')) return normalized + 12;
  return normalized;
}

function mapBackendBooking(b) {
  return {
    id: String(b.id || b._id),
    bookingCode: b.bookingCode || '',
    pitchId: String(b.pitchId || b.fieldId),
    pitchName: b.fieldName || '',
    date: b.date,
    hour: Number.isFinite(Number(b.startHour)) ? Number(b.startHour) : hourFromTimeLabel(b.time),
    timeLabel: b.time || '',
    customerName: b.playerName || 'لاعب',
    customerPhone: b.playerPhone || '',
    customerEmail: b.playerEmail || '',
    ownerPhone: b.ownerPhone || '',
    source: b.source || 'احجز ميعاد',
    paymentMethod: b.paymentMethod === 'transfer' ? 'تحويل لصاحب الملعب' : 'كاش في الملعب',
    proofImage: b.proofImage || '',
    proofName: b.proofName || '',
    totalPrice: Number(b.price) || 0,
    depositPaid: Number(b.depositPaid) || 0,
    status: b.status || 'confirmed',
    notes: b.notes || '',
  };
}

export default function OwnerApp() {
  const { currentUser } = useAuth();
  const [theme, setTheme] = useState(loadSavedTheme);
  const [backendLoaded, setBackendLoaded] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [selectedPitchId, setSelectedPitchId] = useState('all');

  const [pitches, setPitches] = useState([]);
  const [ownerSlots, setOwnerSlots] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [waitlist, setWaitlist] = useState([]);
  const [pricingRules, setPricingRules] = useState(defaultPricingRules);
  const [depositSettings, setDepositSettings] = useState(defaultDepositSettings);
  const [conflictBlocksCount, setConflictBlocksCount] = useState(0);

  const [bookingModalState, setBookingModalState] = useState({
    isOpen: false,
    prefill: null,
    key: 0,
  });
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [toast, setToast] = useState(null);

  const showToast = useCallback((message, type = 'success') => {
    setToast({ message, type, id: Date.now() });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 4000);
    return () => clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    function onThemeChange(event) {
      setTheme(event.detail === 'dark' ? 'dark' : 'light');
    }
    document.addEventListener(THEME_EVENT, onThemeChange);
    return () => document.removeEventListener(THEME_EVENT, onThemeChange);
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch {
      // Ignore storage error
    }
  }, [theme]);

  const loadFromBackend = useCallback(async () => {
    const token = localStorage.getItem('malabak_token');
    if (!token) {
      setBackendLoaded(true);
      return;
    }
    try {
      const [pitchesRes, slotsRes, bookingsRes, stateRes] = await Promise.all([
        fetch(`${API}/pitches/mine`, { headers: { Authorization: `Bearer ${token}` } }),
        fetch(`${API}/slots/owner`, { headers: { Authorization: `Bearer ${token}` } }),
        fetch(`${API}/bookings/owner`, { headers: { Authorization: `Bearer ${token}` } }),
        fetch(`${API}/data/ownerState`, { headers: { Authorization: `Bearer ${token}` } }),
      ]);

      if (pitchesRes.ok) {
        const pitchRows = await pitchesRes.json();
        setPitches(Array.isArray(pitchRows) ? pitchRows.map(mapBackendPitch) : []);
      }
      if (slotsRes.ok) {
        const slotRows = await slotsRes.json();
        setOwnerSlots(Array.isArray(slotRows) ? slotRows : []);
      }
      if (bookingsRes.ok) {
        const remote = await bookingsRes.json();
        setBookings(Array.isArray(remote) ? remote.map(mapBackendBooking) : []);
      }
      if (stateRes.ok) {
        const rows = await stateRes.json();
        const state = rows?.[0];
        if (state) {
          setWaitlist(state.waitlist || []);
          setPricingRules(state.pricingRules || defaultPricingRules);
          setDepositSettings(state.depositSettings || defaultDepositSettings);
          setConflictBlocksCount(state.conflictBlocksCount ?? 0);
        }
      }
    } catch (err) {
      console.error('Owner dashboard load failed', err);
      showToast('تعذر تحميل بيانات لوحة التحكم من الخادم', 'warning');
    } finally {
      setBackendLoaded(true);
    }
  }, [showToast]);

  useEffect(() => {
    loadFromBackend();
    const onFocus = () => loadFromBackend();
    window.addEventListener('focus', onFocus);
    return () => window.removeEventListener('focus', onFocus);
  }, [loadFromBackend]);

  // Persist secondary owner settings (pricing rules, deposit policy, waitlist)
  useEffect(() => {
    if (!backendLoaded) return;
    const token = localStorage.getItem('malabak_token');
    if (!token) return;
    fetch(`${API}/data/ownerState`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ waitlist, pricingRules, depositSettings, conflictBlocksCount }),
    }).catch(() => {});
  }, [backendLoaded, waitlist, pricingRules, depositSettings, conflictBlocksCount]);

  const handleOpenNewBooking = (prefill = null) => {
    if (pitches.length === 0) {
      setActiveTab('pitches');
      showToast('أضف ملعبك الأول قبل تسجيل الحجوزات', 'warning');
      return;
    }

    const requestedDate = prefill?.date || TODAY;
    const requestedHour = prefill?.hour ?? 18;
    // لو الميعاد اللي جاي من الجدول ساعته عدّت، نفتح على أقرب ساعة لسه جاية
    const safeHour = isPastSlotMoment(requestedDate, requestedHour)
      ? nextBookableHour(ALL_HOURS, requestedDate) ?? requestedHour
      : requestedHour;

    setBookingModalState((prev) => ({
      isOpen: true,
      prefill: {
        pitchId:
          prefill?.pitchId ||
          (selectedPitchId === 'all' ? pitches[0]?.id : selectedPitchId),
        date: requestedDate,
        hour: safeHour,
      },
      key: prev.key + 1,
    }));
  };

  const handleCreateBooking = async (newBooking) => {
    const token = localStorage.getItem('malabak_token');
    try {
      const res = await fetch(`${API}/bookings/owner-manual`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(newBooking),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        const message = data.message || 'تعذر حفظ الحجز';
        showToast(message, 'warning');
        return { ok: false, message };
      }
      const mapped = mapBackendBooking(data);
      setBookings((prev) => [mapped, ...prev]);
      loadFromBackend();
      showToast(`تم تسجيل حجز ${mapped.customerName} الساعة ${formatHour(mapped.hour)}`);
      return { ok: true };
    } catch {
      const message = 'تعذر الاتصال بالخادم لحفظ الحجز';
      showToast(message, 'warning');
      return { ok: false, message };
    }
  };

  const updateBookingStatus = async (bookingId, patch, successMsg) => {
    const token = localStorage.getItem('malabak_token');
    try {
      const res = await fetch(`${API}/bookings/${bookingId}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(patch),
      });
      const updated = await res.json().catch(() => ({}));
      if (!res.ok) {
        showToast(updated.message || 'تعذر تحديث حالة الحجز', 'warning');
        return null;
      }
      const mapped = mapBackendBooking(updated);
      setBookings((prev) => prev.map((b) => (b.id === bookingId ? mapped : b)));
      setSelectedBooking((prev) => (prev?.id === bookingId ? mapped : prev));
      if (successMsg) showToast(successMsg);
      return mapped;
    } catch {
      showToast('تعذر الاتصال بالخادم لتحديث الحجز', 'warning');
      return null;
    }
  };

  const handleMarkPaidFull = async (bookingId) => {
    const target = bookings.find((b) => b.id === bookingId);
    if (!target) return;
    await updateBookingStatus(
      bookingId,
      { status: 'confirmed', depositPaid: target.totalPrice },
      'تم تحصيل باقي المبلغ وتأكيد الحجز!'
    );
  };

  const handleConfirmDeposit = async (bookingId) => {
    await updateBookingStatus(
      bookingId,
      { status: 'confirmed' },
      'تم تأكيد الحجز واستلام التحويل!'
    );
  };

  const handleCancelBooking = async (bookingId) => {
    const target = bookings.find((b) => b.id === bookingId);
    const sure = window.confirm(
      `متأكد إنك عايز تلغي حجز ${target?.customerName || ''} يوم ${target?.date || ''}؟ الميعاد هيرجع متاح للاعبين تاني.`
    );
    if (!sure) return;
    const res = await updateBookingStatus(bookingId, { status: 'cancelled' }, null);
    if (!res) return;
    setSelectedBooking(null);
    loadFromBackend();

    if (target) {
      const waitingForSlot = waitlist.filter(
        (w) =>
          w.status === 'waiting' &&
          w.pitchId === target.pitchId &&
          w.date === target.date &&
          w.preferredHour === target.hour
      );
      if (waitingForSlot.length > 0) {
        showToast(
          `تم إلغاء الحجز — يوجد ${waitingForSlot.length} في قائمة الانتظار لهذا الميعاد!`,
          'warning'
        );
      } else {
        showToast('تم إلغاء الحجز وإتاحة الميعاد للاعبين.', 'warning');
      }
    }
  };

  const handlePromoteWaitlist = async (entry) => {
    const pitch = pitches.find((p) => p.id === entry.pitchId);
    if (!pitch) return;

    const price = calculateSlotPrice(pitch.basePrice, entry.preferredHour, pricingRules);
    const deposit = Math.round((price.finalPrice * depositSettings.depositPercent) / 100);

    await handleCreateBooking({
      pitchId: entry.pitchId,
      date: entry.date,
      hour: entry.preferredHour,
      customerName: entry.playerName,
      customerPhone: entry.playerPhone,
      source: 'قائمة الانتظار',
      paymentMethod: 'transfer',
      totalPrice: price.finalPrice,
      depositPaid: deposit,
      notes: 'تم التسكين من قائمة الانتظار',
    });
    setWaitlist((prev) => prev.filter((w) => w.id !== entry.id));
  };

  const handleAddPitch = async (pitchInput) => {
    const token = localStorage.getItem('malabak_token');
    try {
      const res = await fetch(`${API}/pitches`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(pitchInput),
      });
      const created = await res.json().catch(() => ({}));
      if (!res.ok) {
        showToast(created.message || 'تعذر إضافة الملعب', 'warning');
        return false;
      }
      const mapped = mapBackendPitch(created);
      setPitches((prev) => [mapped, ...prev]);
      showToast(`تمت إضافة "${mapped.name}" بنجاح!`);
      return true;
    } catch {
      showToast('تعذر الاتصال بالخادم لإضافة الملعب', 'warning');
      return false;
    }
  };

  const handleUpdatePitch = async (id, patch) => {
    const token = localStorage.getItem('malabak_token');
    try {
      const res = await fetch(`${API}/pitches/${id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(patch),
      });
      const updated = await res.json().catch(() => ({}));
      if (!res.ok) {
        showToast(updated.message || 'تعذر تحديث بيانات الملعب', 'warning');
        return;
      }
      const mapped = mapBackendPitch(updated);
      setPitches((prev) => prev.map((p) => (p.id === id ? mapped : p)));
      loadFromBackend();
      showToast(`تم تحديث بيانات الملعب (${formatEGP(mapped.basePrice)})`);
    } catch {
      showToast('تعذر الاتصال بالخادم لتحديث الملعب', 'warning');
    }
  };

  const handleDeletePitch = async (id) => {
    const token = localStorage.getItem('malabak_token');
    try {
      const res = await fetch(`${API}/pitches/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        showToast(data.message || 'تعذر حذف الملعب', 'warning');
        return;
      }
      setPitches((prev) => prev.filter((p) => p.id !== id));
      setOwnerSlots((prev) => prev.filter((s) => String(s.pitchId) !== String(id)));
      if (selectedPitchId === id) setSelectedPitchId('all');
      showToast('تم حذف الملعب.', 'warning');
    } catch {
      showToast('تعذر الاتصال بالخادم لحذف الملعب', 'warning');
    }
  };

  const handleAddAvailableSlots = async (slotPayload) => {
    const token = localStorage.getItem('malabak_token');
    try {
      const res = await fetch(`${API}/slots`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(slotPayload),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        showToast(data.message || 'تعذر نشر المواعيد المتاحة', 'warning');
        return false;
      }
      const createdCount = data.created?.length || 0;
      if (createdCount > 0) {
        setOwnerSlots((prev) => [...prev, ...data.created]);
        showToast(`تم نشر ${createdCount} موعد متاح في قسم "احجز ميعاد"!`);
      } else {
        showToast('المواعيد المختارة منشورة بالفعل', 'warning');
      }
      return true;
    } catch {
      showToast('تعذر الاتصال بالخادم لنشر المواعيد', 'warning');
      return false;
    }
  };

  const handleDeleteAvailableSlot = async (slotId) => {
    const token = localStorage.getItem('malabak_token');
    try {
      const res = await fetch(`${API}/slots/${slotId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        showToast(data.message || 'تعذر إلغاء نشر الموعد', 'warning');
        return;
      }
      setOwnerSlots((prev) => prev.filter((s) => String(s.id) !== String(slotId)));
      showToast('تم إلغاء نشر الموعد.', 'warning');
    } catch {
      showToast('تعذر الاتصال بالخادم', 'warning');
    }
  };

  // إعادة ضبط إعدادات التسعير والعربون وقائمة الانتظار — بتتحفظ فعلاً على الخادم (MongoDB)
  const handleClearAllData = async () => {
    const sure = window.confirm(
      'هترجع إعدادات التسعير وقواعد العربون وقائمة الانتظار للقيم الافتراضية وتتحفظ على الخادم.\nالحجوزات والملاعب والمواعيد مش هتتأثر. متأكد؟'
    );
    if (!sure) return;

    const token = localStorage.getItem('malabak_token');
    if (!token) return;

    try {
      const res = await fetch(`${API}/data/ownerState`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          waitlist: [],
          pricingRules: defaultPricingRules,
          depositSettings: defaultDepositSettings,
          conflictBlocksCount: 0,
        }),
      });
      if (!res.ok) {
        showToast('تعذر حفظ الإعدادات على الخادم', 'warning');
        return;
      }
      setWaitlist([]);
      setPricingRules(defaultPricingRules);
      setDepositSettings(defaultDepositSettings);
      setConflictBlocksCount(0);
      setSelectedPitchId('all');
      setActiveTab('overview');
      showToast('تمت إعادة ضبط إعدادات التسعير والعربون وقائمة الانتظار على الخادم', 'warning');
    } catch {
      showToast('تعذر الاتصال بالخادم لحفظ الإعدادات', 'warning');
    }
  };

  // تحصيل مبلغ جزئي من متبقي الحجز
  const handleCollectPartial = async (bookingId, amount) => {
    const target = bookings.find((b) => b.id === bookingId);
    if (!target) return null;
    const remaining = Math.max(0, target.totalPrice - target.depositPaid);
    const value = Number(amount);
    if (!Number.isFinite(value) || value <= 0) {
      showToast('اكتب مبلغ صحيح أكبر من صفر', 'warning');
      return null;
    }
    if (value > remaining) {
      showToast(`المبلغ أكبر من المتبقي (${formatEGP(remaining)})`, 'warning');
      return null;
    }
    const nextPaid = target.depositPaid + value;
    return updateBookingStatus(
      bookingId,
      { depositPaid: nextPaid, status: nextPaid >= target.totalPrice ? 'confirmed' : target.status },
      `تم تسجيل تحصيل ${formatEGP(value)} — المتبقي ${formatEGP(Math.max(0, target.totalPrice - nextPaid))}`
    );
  };

  const badges = {
    todayBookings: bookings.filter((b) => b.date === TODAY && b.status !== 'cancelled').length,
    pitchesCount: pitches.length,
    waitlistCount: waitlist.filter((w) => w.status === 'waiting').length,
  };

  const selectedBookingPitch = selectedBooking
    ? pitches.find((p) => p.id === selectedBooking.pitchId)
    : null;

  const matchingWaitlistCount = selectedBooking
    ? waitlist.filter(
        (w) =>
          w.status === 'waiting' &&
          w.pitchId === selectedBooking.pitchId &&
          w.date === selectedBooking.date &&
          w.preferredHour === selectedBooking.hour
      ).length
    : 0;

  return (
    <div
      className={`${theme === 'dark' ? 'dark ' : ''}flex min-h-screen bg-slate-50 text-slate-900 transition-colors duration-200 dark:bg-slate-950 dark:text-slate-100`}
    >
      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        isOpen={sidebarOpen}
        setIsOpen={setSidebarOpen}
        badges={badges}
        onClearAllData={handleClearAllData}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <Header
          activeTab={activeTab}
          pitches={pitches}
          selectedPitchId={selectedPitchId}
          setSelectedPitchId={setSelectedPitchId}
          onOpenMenu={() => setSidebarOpen(true)}
          onOpenNewBooking={handleOpenNewBooking}
          onOpenNewPitch={() => setActiveTab('pitches')}
          theme={theme}
          onToggleTheme={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
        />

        <main className="mx-auto w-full max-w-7xl flex-1 p-3 sm:p-6">
          {activeTab === 'overview' && (
            <OverviewTab
              pitches={pitches}
              bookings={bookings}
              waitlist={waitlist}
              pricingRules={pricingRules}
              selectedPitchId={selectedPitchId}
              conflictBlocksCount={conflictBlocksCount}
              onNavigateTab={setActiveTab}
              onSelectBooking={setSelectedBooking}
              onOpenNewBooking={handleOpenNewBooking}
            />
          )}

          {activeTab === 'schedule' && (
            <ScheduleTab
              pitches={pitches}
              bookings={bookings}
              ownerSlots={ownerSlots}
              pricingRules={pricingRules}
              selectedPitchId={selectedPitchId}
              onSelectBooking={setSelectedBooking}
              onOpenNewBooking={handleOpenNewBooking}
              onAddAvailableSlots={handleAddAvailableSlots}
              onDeleteAvailableSlot={handleDeleteAvailableSlot}
              onGoToPitches={() => setActiveTab('pitches')}
            />
          )}

          {activeTab === 'pitches' && (
            <PitchesTab
              pitches={pitches}
              defaultOwnerPhone={currentUser?.phone || ''}
              defaultGovernorate={currentUser?.city || 'القاهرة'}
              onAddPitch={handleAddPitch}
              onUpdatePitch={handleUpdatePitch}
              onDeletePitch={handleDeletePitch}
              onManageSchedule={(pitchId) => {
                setSelectedPitchId(pitchId);
                setActiveTab('schedule');
              }}
            />
          )}

          {activeTab === 'waitlist' && (
            <WaitlistTab
              pitches={pitches}
              bookings={bookings}
              waitlist={waitlist}
              depositSettings={depositSettings}
              onUpdateDepositSettings={(next) => {
                setDepositSettings(next);
                showToast('تم حفظ إعدادات العربون');
              }}
              onPromoteWaitlist={handlePromoteWaitlist}
              onAddWaitlistEntry={(entry) => {
                setWaitlist((prev) => [entry, ...prev]);
                showToast(`تمت إضافة ${entry.playerName} لقائمة الانتظار`);
              }}
              onRemoveWaitlistEntry={(id) => {
                setWaitlist((prev) => prev.filter((w) => w.id !== id));
                showToast('تم الحذف من قائمة الانتظار', 'warning');
              }}
            />
          )}

          {activeTab === 'pricing' && (
            <DynamicPricingTab
              pitches={pitches}
              pricingRules={pricingRules}
              onUpdatePricingRules={setPricingRules}
            />
          )}

          {activeTab === 'analytics' && (
            <AnalyticsTab
              bookings={bookings}
              pitches={pitches}
              selectedPitchId={selectedPitchId}
            />
          )}
        </main>
      </div>

      {bookingModalState.isOpen && (
        <BookingModal
          key={bookingModalState.key}
          isOpen={bookingModalState.isOpen}
          onClose={() => setBookingModalState((prev) => ({ ...prev, isOpen: false }))}
          pitches={pitches}
          bookings={bookings}
          pricingRules={pricingRules}
          depositSettings={depositSettings}
          initialPrefill={bookingModalState.prefill}
          onCreateBooking={handleCreateBooking}
          onConflictBlocked={() => setConflictBlocksCount((c) => c + 1)}
        />
      )}

      <BookingDetailsModal
        booking={selectedBooking}
        pitch={selectedBookingPitch}
        matchingWaitlistCount={matchingWaitlistCount}
        onClose={() => setSelectedBooking(null)}
        onMarkPaidFull={handleMarkPaidFull}
        onConfirmDeposit={handleConfirmDeposit}
        onCollectPartial={handleCollectPartial}
        onCancelBooking={handleCancelBooking}
      />

      {toast && (
        <div className="fixed bottom-4 left-4 right-4 z-50 mx-auto flex max-w-md items-center gap-2.5 rounded-2xl bg-slate-900 px-4 py-3 text-xs font-bold text-white shadow-xl dark:border dark:border-slate-700 dark:bg-slate-800 sm:right-auto">
          {toast.type === 'warning' ? (
            <AlertTriangle className="h-4 w-4 shrink-0 text-amber-400" />
          ) : (
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
          )}
          <span>{toast.message}</span>
        </div>
      )}
    </div>
  );
}
