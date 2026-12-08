import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Alert,
  Badge,
  Button,
  Container,
  Navbar,
  Toast,
  ToastContainer,
} from 'react-bootstrap';
import BookingDetailsModal from './components/BookingDetailsModal';
import DaysBar from './components/DaysBar';
import FiltersBar from './components/FiltersBar';
import LoginModal from './components/LoginModal';
import MyBookingsOffcanvas from './components/MyBookingsOffcanvas';
import PitchScheduleList from './components/PitchScheduleList';
import StadiumBackdrop from './components/StadiumBackdrop';
import { PITCHES, generateInitialSlots } from './data/pitchesData';
import { useAuth } from '../depi/context/AuthContext';
import {
  getNext7Days,
  getTodayStr,
  getYesterdayObj,
  isEveningSlot,
  isPastDate,
  processBookingAttempt,
} from './utils/bookingEngine';

const DEFAULT_FILTERS = {
  format: 'all',
  governorate: 'all',
  referee: 'all',
  filmed: 'all',
  startHour: 'all',
  endHour: 'all',
  period: 'all',
  onlyNeedsPlayers: false,
};

const STORAGE_SLOTS_KEY = 'mal3ab_slots_v1';
const STORAGE_BOOKINGS_KEY = 'mal3ab_bookings_v1';

export default function App({ disablePersistence = false }) {
  const todayStr = useMemo(() => getTodayStr(), []);
  const weekDays = useMemo(() => getNext7Days(), []);
  const yesterdayDay = useMemo(() => getYesterdayObj(), []);

  const [selectedDate, setSelectedDate] = useState(weekDays[0].dateStr);
  const [dateError, setDateError] = useState('');
  const [filters, setFilters] = useState(DEFAULT_FILTERS);

  const [slots, setSlots] = useState(() => {
    if (!disablePersistence) {
      try {
        const saved = localStorage.getItem(STORAGE_SLOTS_KEY);
        if (saved) {
          const parsed = JSON.parse(saved);
          if (Array.isArray(parsed) && parsed.some((s) => s.dateStr === weekDays[0].dateStr)) {
            return parsed;
          }
        }
      } catch {
        // Fallback to fresh data
      }
    }
    return generateInitialSlots(weekDays);
  });

  const [myBookings, setMyBookings] = useState(() => {
    if (!disablePersistence) {
      try {
        const saved = localStorage.getItem(STORAGE_BOOKINGS_KEY);
        if (saved) return JSON.parse(saved);
      } catch {
        // Ignore storage error
      }
    }
    return [];
  });

  const { currentUser } = useAuth();
  const [user, setUser] = useState(null);

  // One account for the whole site: a signed-in visitor is already the slots
  // user, so this section never asks for a second login.
  useEffect(() => {
    if (currentUser) {
      setUser({
        id: currentUser.id || currentUser.email || currentUser.phone,
        name: currentUser.name || currentUser.email,
        handle: currentUser.phone || currentUser.email || '',
        position: 'لاعب',
      });
    } else {
      setUser(null);
    }
  }, [currentUser]);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [pendingIntent, setPendingIntent] = useState(null);

  const [activeSlotId, setActiveSlotId] = useState(null);
  const [modalInitialOptions, setModalInitialOptions] = useState(null);
  const [bookingError, setBookingError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showMyBookings, setShowMyBookings] = useState(false);
  const [toastMsg, setToastMsg] = useState('');

  // Synchronous ref guards against rapid double-clicks & stale slot reads
  const submitLockRef = useRef(false);
  const slotsRef = useRef(slots);
  slotsRef.current = slots;

  const bookingsRef = useRef(myBookings);
  bookingsRef.current = myBookings;

  const channelRef = useRef(null);

  // Sync slots across browser tabs in real time for multi-user concurrency
  useEffect(() => {
    if (disablePersistence || typeof BroadcastChannel === 'undefined') return undefined;
    const bc = new BroadcastChannel('mal3ab_booking_sync');
    channelRef.current = bc;
    bc.onmessage = (event) => {
      if (event.data?.type === 'SLOTS_UPDATED' && Array.isArray(event.data.slots)) {
        setSlots(event.data.slots);
      }
    };
    return () => {
      bc.close();
      channelRef.current = null;
    };
  }, [disablePersistence]);

  const persistSlots = (nextSlots) => {
    setSlots(nextSlots);
    slotsRef.current = nextSlots;
    if (!disablePersistence) {
      try {
        localStorage.setItem(STORAGE_SLOTS_KEY, JSON.stringify(nextSlots));
        channelRef.current?.postMessage({ type: 'SLOTS_UPDATED', slots: nextSlots });
      } catch {
        // Ignore storage quota issues
      }
    }
  };

  const persistBookings = (nextBookings) => {
    setMyBookings(nextBookings);
    bookingsRef.current = nextBookings;
    if (!disablePersistence) {
      try {
        localStorage.setItem(STORAGE_BOOKINGS_KEY, JSON.stringify(nextBookings));
      } catch {
        // Ignore storage error
      }
    }
  };

  const handleSelectDate = (dateStr) => {
    if (isPastDate(dateStr, todayStr)) {
      setDateError('تاريخ في الماضي ممنوع — لا يمكن الحجز أو عرض مواعيد في تاريخ سابق لليوم.');
      return;
    }
    setDateError('');
    setSelectedDate(dateStr);
  };

  const handleFilterChange = (key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  };

  const handleResetFilters = () => {
    setFilters(DEFAULT_FILTERS);
  };

  // Filtered pitches & slots for selected day
  const filteredPitches = useMemo(() => {
    return PITCHES.filter((p) =>
      filters.governorate === 'all' ? true : p.governorate === filters.governorate
    );
  }, [filters.governorate]);

  const filteredSlots = useMemo(() => {
    const allowedPitchIds = new Set(filteredPitches.map((p) => p.id));
    return slots.filter((slot) => {
      if (slot.dateStr !== selectedDate) return false;
      if (!allowedPitchIds.has(slot.pitchId)) return false;
      if (filters.format !== 'all' && slot.format !== filters.format) return false;
      if (filters.referee === 'yes' && !slot.hasReferee) return false;
      if (filters.referee === 'no' && slot.hasReferee) return false;
      if (filters.filmed === 'yes' && !slot.isFilmed) return false;
      if (filters.filmed === 'no' && slot.isFilmed) return false;
      if (filters.startHour !== 'all' && slot.startHour < Number(filters.startHour)) {
        return false;
      }
      if (filters.endHour !== 'all' && slot.endHour > Number(filters.endHour)) {
        return false;
      }
      if (filters.period === 'morning' && isEveningSlot(slot.startHour)) return false;
      if (filters.period === 'evening' && !isEveningSlot(slot.startHour)) return false;
      if (filters.onlyNeedsPlayers && slot.status !== 'needs_players') return false;
      return true;
    });
  }, [slots, selectedDate, filteredPitches, filters]);

  const myBookingSlotIds = useMemo(
    () => new Set(myBookings.map((b) => b.slotId)),
    [myBookings]
  );

  const activeSlot = useMemo(
    () => slots.find((s) => s.id === activeSlotId) || null,
    [slots, activeSlotId]
  );

  const activePitch = useMemo(
    () => (activeSlot ? PITCHES.find((p) => p.id === activeSlot.pitchId) : null),
    [activeSlot]
  );

  const handleOpenSlotModal = (slot) => {
    setBookingError('');
    setModalInitialOptions(null);
    setActiveSlotId(slot.id);
  };

  const handleRequireLogin = (intent) => {
    setPendingIntent(intent);
    setActiveSlotId(null);
    setShowLoginModal(true);
  };

  const handleLoginSuccess = (loggedInUser) => {
    setUser(loggedInUser);
    setShowLoginModal(false);
    setToastMsg(`أهلاً بك يا كابتن ${loggedInUser.name}!`);

    // Test case 6: Return directly to the exact same slot after login
    if (pendingIntent?.slotId) {
      setModalInitialOptions({
        hasReferee: pendingIntent.hasReferee,
        isFilmed: pendingIntent.isFilmed,
        bookingType: pendingIntent.bookingType,
      });
      setBookingError('');
      setActiveSlotId(pendingIntent.slotId);
      setPendingIntent(null);
    }
  };

  const handleConfirmBooking = async ({ slotId, hasReferee, isFilmed, bookingType }) => {
    // Test case 7: Rapid double-click protection
    if (submitLockRef.current) return;

    // Test case 6: Redirect to Login if unauthenticated, preserving chosen slot
    if (!user) {
      handleRequireLogin({ slotId, hasReferee, isFilmed, bookingType });
      return;
    }

    submitLockRef.current = true;
    setIsSubmitting(true);
    setBookingError('');

    try {
      // Simulate brief async server round-trip so disabled button state is visible
      await new Promise((resolve) => setTimeout(resolve, 60));

      // Always read latest slots from shared storage if persistence enabled
      let latestSlots = slotsRef.current;
      if (!disablePersistence) {
        try {
          const fromStorage = localStorage.getItem(STORAGE_SLOTS_KEY);
          if (fromStorage) {
            const parsed = JSON.parse(fromStorage);
            if (Array.isArray(parsed)) latestSlots = parsed;
          }
        } catch {
          // Use ref state
        }
      }

      const result = processBookingAttempt({
        slots: latestSlots,
        existingBookings: bookingsRef.current,
        slotId,
        user,
        hasReferee,
        isFilmed,
        bookingType,
        todayStr,
      });

      if (!result.ok) {
        setBookingError(result.error);
        // Refresh UI slots in case another user booked it first
        setSlots(latestSlots);
        return;
      }

      persistSlots(result.updatedSlots);
      persistBookings([result.bookingRecord, ...bookingsRef.current]);
      setActiveSlotId(null);
      setToastMsg(
        `تم تأكيد الحجز (${result.bookingRecord.id}) بنجاح! ظهر الآن في "حجوزاتي".`
      );
    } finally {
      submitLockRef.current = false;
      setIsSubmitting(false);
    }
  };

  // Simulates another user booking the exact same slot in the background (Test Case 3)
  const handleSimulateConcurrentBooking = (slotId) => {
    const nextSlots = slotsRef.current.map((s) =>
      s.id === slotId
        ? { ...s, status: 'booked', bookedByUserId: 'another-player-race' }
        : s
    );
    persistSlots(nextSlots);
    setBookingError('الموعد اتحجز — قام مستخدم آخر بتأكيد هذا الموعد قبلك بلحظات!');
  };

  const handleSendChatMessage = (slotId, text) => {
    if (!user) return;
    const newMsg = {
      id: `msg-${Date.now()}`,
      senderName: user.name,
      senderHandle: user.handle,
      text,
      time: 'الآن',
    };
    const nextSlots = slotsRef.current.map((s) =>
      s.id === slotId ? { ...s, chatMessages: [...s.chatMessages, newMsg] } : s
    );
    persistSlots(nextSlots);
  };

  const handleResetDemoData = () => {
    const fresh = generateInitialSlots(weekDays);
    persistSlots(fresh);
    persistBookings([]);
    setToastMsg('تم إعادة ضبط مواعيد الملاعب التجريبية.');
  };

  return (
    <div className="stadium-arena">
      <StadiumBackdrop />

      <div className="stadium-content">
        {/* Top Scoreboard Navbar */}
        <Navbar expand="lg" className="stadium-navbar py-2 sticky-top">
          <Container>
            <Navbar.Brand className="text-white fw-black d-flex align-items-center gap-2">
              <span
                className="d-inline-flex align-items-center justify-content-center rounded-circle bg-success text-white"
                style={{ width: 36, height: 36 }}
              >
                <i className="bi bi-dribbble" />
              </span>
              <span>ملعبك</span>
              <Badge bg="warning" text="dark" style={{ fontSize: '0.7rem' }}>
                حجز الملاعب
              </Badge>
            </Navbar.Brand>

            <div className="d-flex align-items-center gap-2">
              <Button
                variant="outline-warning"
                size="sm"
                className="fw-semibold"
                data-testid="my-bookings-btn"
                onClick={() => setShowMyBookings(true)}
              >
                <i className="bi bi-ticket-perforated ms-1" />
                حجوزاتي{' '}
                <Badge bg="warning" text="dark" pill>
                  {myBookings.length}
                </Badge>
              </Button>

              {user ? (
                <div className="d-flex align-items-center gap-2">
                  <Badge bg="success" className="py-2 px-3">
                    <i className="bi bi-person-check ms-1" />
                    {user.name}
                  </Badge>
                  <Button
                    variant="outline-light"
                    size="sm"
                    onClick={() => setUser(null)}
                  >
                    خروج
                  </Button>
                </div>
              ) : (
                <Button
                  variant="success"
                  size="sm"
                  className="fw-bold"
                  data-testid="navbar-login-btn"
                  onClick={() => setShowLoginModal(true)}
                >
                  <i className="bi bi-box-arrow-in-left ms-1" />
                  تسجيل الدخول
                </Button>
              )}
            </div>
          </Container>
        </Navbar>

        <Container className="py-4">
          {/* Stadium Pitch Hero Banner */}
          <header className="stadium-hero p-4 mb-4">
            <div className="d-flex flex-wrap justify-content-between align-items-center gap-3">
              <div>
                <Badge bg="success" className="mb-2">
                  <i className="bi bi-broadcast ms-1" />
                  حجز مباشر لحظي للملاعب
                </Badge>
                <h1 className="h3 fw-black text-white mb-1">
                  احجز ملعبك وكمّل تقسيمتك على أرضية الاستاد
                </h1>
                <p className="text-white-50 mb-0">
                  اختر يوم الأسبوع، فلتر حسب المحافظة والتقسيمة والحكم والتصوير، وادخل شات اللعيبة قبل الماتش.
                </p>
              </div>

              <div className="d-flex flex-column align-items-end gap-2">
                <div className="price-scoreboard px-3 py-2">
                  <i className="bi bi-shield-check text-success" />
                  <span className="small text-white">حجز فوري + قفل الموعد</span>
                </div>
                {!disablePersistence && (
                  <Button
                    variant="link"
                    size="sm"
                    className="text-white-50 text-decoration-none p-0"
                    onClick={handleResetDemoData}
                  >
                    <i className="bi bi-arrow-repeat ms-1" />
                    إعادة تهيئة بيانات التجربة
                  </Button>
                )}
              </div>
            </div>
          </header>

          {/* Days of the Week Bar */}
          <DaysBar
            weekDays={weekDays}
            yesterdayDay={yesterdayDay}
            selectedDate={selectedDate}
            todayStr={todayStr}
            dateError={dateError}
            onSelectDate={handleSelectDate}
            onManualDateChange={handleSelectDate}
          />

          {/* Filters Bar */}
          <FiltersBar
            filters={filters}
            onFilterChange={handleFilterChange}
            onResetFilters={handleResetFilters}
            resultCount={filteredSlots.length}
          />

          {/* Pitches & Slots Under Selected Day */}
          <PitchScheduleList
            pitches={filteredPitches}
            slots={filteredSlots}
            myBookingSlotIds={myBookingSlotIds}
            onSelectSlot={handleOpenSlotModal}
          />
        </Container>
      </div>

      {/* Booking Details, Roster, Location, Price Breakdown & Group Chat */}
      <BookingDetailsModal
        show={Boolean(activeSlot)}
        slot={activeSlot}
        pitch={activePitch}
        user={user}
        initialOptions={modalInitialOptions}
        isSubmitting={isSubmitting}
        bookingError={bookingError}
        onHide={() => {
          setActiveSlotId(null);
          setBookingError('');
        }}
        onConfirmBooking={handleConfirmBooking}
        onSendMessage={handleSendChatMessage}
        onSimulateConcurrentBooking={handleSimulateConcurrentBooking}
        onRequireLoginForChat={handleRequireLogin}
      />

      {/* Login Modal (returns to exact slot if triggered mid-booking) */}
      <LoginModal
        show={showLoginModal}
        hasPendingBooking={Boolean(pendingIntent)}
        onHide={() => setShowLoginModal(false)}
        onLoginSuccess={handleLoginSuccess}
      />

      {/* My Bookings Offcanvas */}
      <MyBookingsOffcanvas
        show={showMyBookings}
        bookings={myBookings}
        onHide={() => setShowMyBookings(false)}
        onOpenSlotChat={(slotId) => {
          setBookingError('');
          setActiveSlotId(slotId);
        }}
      />

      {/* Notification Toast */}
      <ToastContainer position="bottom-end" className="p-3" style={{ zIndex: 1080 }}>
        <Toast
          bg="success"
          show={Boolean(toastMsg)}
          onClose={() => setToastMsg('')}
          delay={4000}
          autohide
        >
          <Toast.Body className="text-white fw-semibold d-flex align-items-center gap-2">
            <i className="bi bi-check-circle-fill" />
            <span>{toastMsg}</span>
          </Toast.Body>
        </Toast>
      </ToastContainer>
    </div>
  );
}
