import { useState, useEffect, useCallback, useMemo } from 'react';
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
  defaultPricingRules,
  defaultDepositSettings,
  TODAY,
} from './data/mockData';
import { calculateSlotPrice } from './utils/bookingEngine';
import { formatHour, formatEGP } from './utils/formatters';
import { buildOwnerSeedFromSite } from '../../shell/siteStore.js';

const STORAGE_KEY = 'malaeb_owner_dashboard_v2';
// نفس مفتاح ثيم الموقع كله — اللوحة بتمشي مع باقي الصفحات
const THEME_KEY = 'malabak_theme';
const THEME_EVENT = 'malabak-theme-change';

function loadSavedState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function loadSavedTheme() {
  try {
    return localStorage.getItem(THEME_KEY) === 'dark' ? 'dark' : 'light';
  } catch {
    return 'light';
  }
}

export default function OwnerApp() {
  const saved = loadSavedState();

  const [theme, setTheme] = useState(loadSavedTheme);
  const [activeTab, setActiveTab] = useState('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [selectedPitchId, setSelectedPitchId] = useState('all');

  // لو مفيش بيانات محفوظة: بنستورد حجوزات اللاعبين اللي جاية من الموقع نفسه
  const siteSeed = useMemo(() => (saved ? null : buildOwnerSeedFromSite()), [saved]);

  // بعد كده صاحب الملعب بيضيف ملاعبه وحجوزاته بنفسه
  const [pitches, setPitches] = useState(saved?.pitches || siteSeed?.pitches || []);
  const [bookings, setBookings] = useState(saved?.bookings || siteSeed?.bookings || []);
  const [waitlist, setWaitlist] = useState(saved?.waitlist || []);
  const [pricingRules, setPricingRules] = useState(
    saved?.pricingRules || defaultPricingRules
  );
  const [depositSettings, setDepositSettings] = useState(
    saved?.depositSettings || defaultDepositSettings
  );
  const [conflictBlocksCount, setConflictBlocksCount] = useState(
    saved?.conflictBlocksCount ?? 0
  );

  // Modals
  const [bookingModalState, setBookingModalState] = useState({
    isOpen: false,
    prefill: null,
    key: 0,
  });
  const [selectedBooking, setSelectedBooking] = useState(null);

  // Toast feedback
  const [toast, setToast] = useState(null);

  const showToast = useCallback((message, type = 'success') => {
    setToast({ message, type, id: Date.now() });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 4000);
    return () => clearTimeout(timer);
  }, [toast]);

  // كل مرة تفتح اللوحة: نضيف أي حجز جديد جاي من الموقع مش موجود عندنا
  useEffect(() => {
    const seed = buildOwnerSeedFromSite();
    if (!seed) return;
    setPitches((current) => {
      const known = new Set(current.map((item) => item.name));
      const added = seed.pitches.filter((item) => !known.has(item.name));
      return added.length ? [...current, ...added] : current;
    });
    setBookings((current) => {
      const known = new Set(current.map((item) => String(item.id)));
      const added = seed.bookings.filter((item) => !known.has(String(item.id)));
      return added.length ? [...added, ...current] : current;
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // أول مرة تفتح اللوحة وفيه حجوزات من الموقع: نقول لصاحب الملعب إنها اتحمّلت
  useEffect(() => {
    if (siteSeed?.bookings?.length) {
      showToast(`اتحمّل ${siteSeed.bookings.length} حجز جاي من الموقع`);
    }
    // مرة واحدة بس عند أول تحميل
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // اللوحة بتتابع ثيم الموقع لحظة بلحظة (زرار التبديل في أي صفحة)
  useEffect(() => {
    function onThemeChange(event) {
      setTheme(event.detail === 'dark' ? 'dark' : 'light');
    }
    document.addEventListener(THEME_EVENT, onThemeChange);
    return () => document.removeEventListener(THEME_EVENT, onThemeChange);
  }, []);

  // المود الليلي بيتطبق على غلاف اللوحة نفسه، مش على <html>،
  // عشان ما يقلبش باقي صفحات الموقع لو اللوحة اتفتحت في نفس التاب
  useEffect(() => {
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch {
      // Ignore storage error
    }
  }, [theme]);

  // Persist user data locally
  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          pitches,
          bookings,
          waitlist,
          pricingRules,
          depositSettings,
          conflictBlocksCount,
        })
      );
    } catch {
      // Ignore storage error
    }
  }, [
    pitches,
    bookings,
    waitlist,
    pricingRules,
    depositSettings,
    conflictBlocksCount,
  ]);

  const handleOpenNewBooking = (prefill = null) => {
    if (pitches.length === 0) {
      setActiveTab('pitches');
      showToast('أضف ملعبك الأول قبل تسجيل الحجوزات', 'warning');
      return;
    }

    setBookingModalState((prev) => ({
      isOpen: true,
      prefill: prefill || {
        pitchId:
          selectedPitchId === 'all' ? pitches[0]?.id : selectedPitchId,
        date: TODAY,
        hour: 18,
      },
      key: prev.key + 1,
    }));
  };

  const handleCreateBooking = (newBooking) => {
    setBookings((prev) => [...prev, newBooking]);
    showToast(
      `تم تسجيل حجز ${newBooking.customerName} الساعة ${formatHour(
        newBooking.hour
      )}`
    );
  };

  const handleMarkPaidFull = (bookingId) => {
    setBookings((prev) =>
      prev.map((b) =>
        b.id === bookingId
          ? { ...b, depositPaid: b.totalPrice, status: 'confirmed' }
          : b
      )
    );
    setSelectedBooking((prev) =>
      prev?.id === bookingId
        ? { ...prev, depositPaid: prev.totalPrice, status: 'confirmed' }
        : prev
    );
    showToast('تم تحصيل باقي المبلغ بالكامل!');
  };

  const handleConfirmDeposit = (bookingId) => {
    setBookings((prev) =>
      prev.map((b) =>
        b.id === bookingId ? { ...b, status: 'confirmed' } : b
      )
    );
    setSelectedBooking((prev) =>
      prev?.id === bookingId ? { ...prev, status: 'confirmed' } : prev
    );
    showToast('تم تأكيد استلام العربون!');
  };

  const handleCancelBooking = (bookingId) => {
    const target = bookings.find((b) => b.id === bookingId);
    setBookings((prev) =>
      prev.map((b) => (b.id === bookingId ? { ...b, status: 'cancelled' } : b))
    );
    setSelectedBooking(null);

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
        showToast('تم إلغاء الحجز وإتاحة الميعاد.', 'warning');
      }
    }
  };

  const handlePromoteWaitlist = (entry) => {
    const pitch = pitches.find((p) => p.id === entry.pitchId);
    if (!pitch) return;

    const price = calculateSlotPrice(
      pitch.basePrice,
      entry.preferredHour,
      pricingRules
    );
    const deposit = Math.round(
      (price.finalPrice * depositSettings.depositPercent) / 100
    );

    const newBooking = {
      id: `BK-${Math.floor(1000 + Math.random() * 9000)}`,
      pitchId: entry.pitchId,
      date: entry.date,
      hour: entry.preferredHour,
      customerName: entry.playerName,
      customerPhone: entry.playerPhone,
      source: 'قائمة الانتظار',
      paymentMethod: 'انستاباي',
      totalPrice: price.finalPrice,
      depositPaid: deposit,
      status: 'confirmed',
      notes: 'تم التسكين من قائمة الانتظار',
    };

    setBookings((prev) => [...prev, newBooking]);
    setWaitlist((prev) => prev.filter((w) => w.id !== entry.id));
    showToast(
      `تم تسكين ${entry.playerName} في ميعاد ${formatHour(
        entry.preferredHour
      )}`
    );
  };

  const handleAddPitch = (pitch) => {
    setPitches((prev) => [...prev, pitch]);
    showToast(`تمت إضافة "${pitch.name}" بنجاح!`);
  };

  const handleUpdatePitch = (id, patch) => {
    setPitches((prev) =>
      prev.map((p) => (p.id === id ? { ...p, ...patch } : p))
    );
    showToast(`تم تحديث بيانات الملعب (${formatEGP(patch.basePrice)})`);
  };

  const handleDeletePitch = (id) => {
    setPitches((prev) => prev.filter((p) => p.id !== id));
    setBookings((prev) => prev.filter((b) => b.pitchId !== id));
    setWaitlist((prev) => prev.filter((w) => w.pitchId !== id));
    if (selectedPitchId === id) setSelectedPitchId('all');
    showToast('تم حذف الملعب وحجوزاته.', 'warning');
  };

  const handleClearAllData = () => {
    localStorage.removeItem(STORAGE_KEY);
    setPitches([]);
    setBookings([]);
    setWaitlist([]);
    setPricingRules(defaultPricingRules);
    setDepositSettings(defaultDepositSettings);
    setConflictBlocksCount(0);
    setSelectedPitchId('all');
    setActiveTab('overview');
    showToast('تم مسح كل البيانات والبدء من جديد', 'warning');
  };

  const badges = {
    todayBookings: bookings.filter(
      (b) => b.date === TODAY && b.status !== 'cancelled'
    ).length,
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
          onToggleTheme={() =>
            setTheme((t) => (t === 'dark' ? 'light' : 'dark'))
          }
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
              pricingRules={pricingRules}
              selectedPitchId={selectedPitchId}
              onSelectBooking={setSelectedBooking}
              onOpenNewBooking={handleOpenNewBooking}
              onGoToPitches={() => setActiveTab('pitches')}
            />
          )}

          {activeTab === 'pitches' && (
            <PitchesTab
              pitches={pitches}
              onAddPitch={handleAddPitch}
              onUpdatePitch={handleUpdatePitch}
              onDeletePitch={handleDeletePitch}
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

      {/* Add New Booking Modal */}
      {bookingModalState.isOpen && (
        <BookingModal
          key={bookingModalState.key}
          isOpen={bookingModalState.isOpen}
          onClose={() =>
            setBookingModalState((prev) => ({ ...prev, isOpen: false }))
          }
          pitches={pitches}
          bookings={bookings}
          pricingRules={pricingRules}
          depositSettings={depositSettings}
          initialPrefill={bookingModalState.prefill}
          onCreateBooking={handleCreateBooking}
          onConflictBlocked={() => setConflictBlocksCount((c) => c + 1)}
        />
      )}

      {/* Booking Details Modal */}
      <BookingDetailsModal
        booking={selectedBooking}
        pitch={selectedBookingPitch}
        matchingWaitlistCount={matchingWaitlistCount}
        onClose={() => setSelectedBooking(null)}
        onMarkPaidFull={handleMarkPaidFull}
        onConfirmDeposit={handleConfirmDeposit}
        onCancelBooking={handleCancelBooking}
      />

      {/* Toast Notification */}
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
