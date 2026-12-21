import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Alert,
  Badge,
  Button,
  Container,
  Spinner,
  Toast,
  ToastContainer,
} from 'react-bootstrap';
import { useNavigate, useSearchParams } from 'react-router-dom';
import BookingDetailsModal from './components/BookingDetailsModal';
import DaysBar from './components/DaysBar';
import FiltersBar from './components/FiltersBar';
import MyBookingsOffcanvas from './components/MyBookingsOffcanvas';
import PitchScheduleList from './components/PitchScheduleList';
import StadiumBackdrop from './components/StadiumBackdrop';
import { GOVERNORATES } from './data/pitchesData';
import { useAuth } from '../depi/context/AuthContext';
import {
  getNext7Days,
  getTodayStr,
  getYesterdayObj,
  isEveningSlot,
  isPastDate,
  isPastSlot,
} from './utils/bookingEngine';
import { API } from '../../lib/api.js';


const PENDING_BOOKING_KEY = 'mal3ab_pending_booking_v1';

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

export default function SlotsPage() {
  const [searchParams] = useSearchParams();
  const initialGov = searchParams.get('governorate');
  const initialPitch = searchParams.get('pitch');
  const initialDate = searchParams.get('date');

  const todayStr = useMemo(() => getTodayStr(), []);
  const weekDays = useMemo(() => getNext7Days(), []);
  const yesterdayDay = useMemo(() => getYesterdayObj(), []);

  // لو جاي من صفحة تفاصيل ملعب أو من الرئيسية بيوم محدد، نفتح على اليوم ده
  const [selectedDate, setSelectedDate] = useState(() =>
    initialDate && weekDays.some((day) => day.dateStr === initialDate)
      ? initialDate
      : weekDays[0].dateStr
  );
  const [pitchFilter, setPitchFilter] = useState(initialPitch || 'all');
  const [dateError, setDateError] = useState('');
  const [filters, setFilters] = useState(() => ({
    ...DEFAULT_FILTERS,
    governorate: initialGov && initialGov !== 'الكل' ? initialGov : 'all',
  }));

  const [pitches, setPitches] = useState([]);
  const [slots, setSlots] = useState([]);
  const [loadingSlots, setLoadingSlots] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [myBookings, setMyBookings] = useState([]);

  const { currentUser } = useAuth();
  const navigate = useNavigate();

  const user = useMemo(
    () =>
      currentUser
        ? {
            id: currentUser.id || currentUser.email || currentUser.phone,
            name: currentUser.name || currentUser.email,
            handle: currentUser.phone || currentUser.email || '',
            position: 'لاعب',
          }
        : null,
    [currentUser]
  );

  const [activeSlotId, setActiveSlotId] = useState(null);
  const [modalInitialOptions, setModalInitialOptions] = useState(null);
  const [bookingError, setBookingError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showMyBookings, setShowMyBookings] = useState(false);
  const [toastMsg, setToastMsg] = useState('');

  const submitLockRef = useRef(false);
  const arenaRef = useRef(null);

  const fetchPitchesAndSlots = useCallback(async (dateToLoad) => {
    setLoadingSlots(true);
    setLoadError('');
    try {
      const [pitchesRes, slotsRes] = await Promise.all([
        fetch(`${API}/pitches`),
        fetch(`${API}/slots?dateStr=${encodeURIComponent(dateToLoad)}`),
      ]);
      if (!pitchesRes.ok || !slotsRes.ok) {
        throw new Error('تعذر تحميل الملاعب والمواعيد من الخادم');
      }
      const [pitchesPayload, slotsData] = await Promise.all([
        pitchesRes.json(),
        slotsRes.json(),
      ]);
      setPitches(Array.isArray(pitchesPayload?.items) ? pitchesPayload.items : []);
      setSlots(Array.isArray(slotsData) ? slotsData : []);
    } catch (err) {
      setLoadError(err.message || 'تعذر الاتصال بالخادم، تأكد من تشغيل الـ API');
    } finally {
      setLoadingSlots(false);
    }
  }, []);

  const fetchMyBookings = useCallback(async () => {
    const token = localStorage.getItem('malabak_token');
    if (!token || !currentUser) {
      setMyBookings([]);
      return;
    }
    try {
      const res = await fetch(`${API}/bookings/mine`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        setMyBookings(Array.isArray(data) ? data : []);
      }
    } catch {
      // ignore transient refresh error
    }
  }, [currentUser]);

  useEffect(() => {
    fetchPitchesAndSlots(selectedDate);
  }, [selectedDate, fetchPitchesAndSlots]);

  useEffect(() => {
    fetchMyBookings();
  }, [fetchMyBookings]);

  // Keep bookings and slots synced when user returns to tab or opens My Bookings
  useEffect(() => {
    const onFocus = () => {
      fetchPitchesAndSlots(selectedDate);
      fetchMyBookings();
    };
    window.addEventListener('focus', onFocus);
    return () => window.removeEventListener('focus', onFocus);
  }, [selectedDate, fetchPitchesAndSlots, fetchMyBookings]);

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

  const governorateOptions = useMemo(() => {
    const set = new Set(GOVERNORATES);
    pitches.forEach((p) => {
      if (p.governorate) set.add(p.governorate);
    });
    return Array.from(set);
  }, [pitches]);

  const filteredPitches = useMemo(() => {
    return pitches.filter((p) => {
      if (pitchFilter !== 'all' && String(p.id) !== String(pitchFilter)) return false;
      return filters.governorate === 'all' ? true : p.governorate === filters.governorate;
    });
  }, [pitches, filters.governorate, pitchFilter]);


  const filteredSlots = useMemo(() => {
    const allowedPitchIds = new Set(filteredPitches.map((p) => String(p.id)));
    return slots.filter((slot) => {
      if (slot.dateStr !== selectedDate) return false;
      if (!allowedPitchIds.has(String(slot.pitchId))) return false;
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
  // المواعيد المتاحة فعلاً للحجز (مش المحجوزة ومش اللي عدّت)
  const availableSlotsCount = useMemo(
    () => filteredSlots.filter((slot) => slot.status !== 'booked' && !slot.isPast).length,
    [filteredSlots]
  );

  const myBookingSlotIds = useMemo(
    () =>
      new Set(
        myBookings
          .filter((b) => b.status !== 'cancelled')
          .map((b) => String(b.slotId))
      ),
    [myBookings]
  );

  const activeSlot = useMemo(
    () => slots.find((s) => String(s.id) === String(activeSlotId)) || null,
    [slots, activeSlotId]
  );

  const activePitch = useMemo(() => {
    if (!activeSlot) return null;
    return (
      activeSlot.pitch ||
      pitches.find((p) => String(p.id) === String(activeSlot.pitchId)) ||
      null
    );
  }, [activeSlot, pitches]);

  const handleOpenSlotModal = (slot) => {
    if (!slot) return;
    if (slot.isPast === true || isPastSlot(slot.dateStr, slot.startHour)) {
      setToastMsg('الموعد ده عدّى خلاص، اختار موعد جاي من المواعيد المتاحة.');
      fetchPitchesAndSlots(selectedDate);
      return;
    }
    setBookingError('');
    setModalInitialOptions(null);
    setActiveSlotId(slot.id);
  };

  const handleRequireLogin = (intent) => {
    try {
      sessionStorage.setItem(
        PENDING_BOOKING_KEY,
        JSON.stringify({ ...(intent || {}), savedAt: Date.now() })
      );
    } catch {
      // ignore sessionStorage failure
    }
    setActiveSlotId(null);
    navigate('/login?next=%2Fslots');
  };

  useEffect(() => {
    if (!currentUser) return;
    let raw = null;
    try {
      raw = sessionStorage.getItem(PENDING_BOOKING_KEY);
      if (raw) sessionStorage.removeItem(PENDING_BOOKING_KEY);
    } catch {
      return;
    }
    if (!raw) return;
    let intent = null;
    try {
      intent = JSON.parse(raw);
    } catch {
      return;
    }
    if (!intent?.slotId) return;
    if (intent.savedAt && Date.now() - intent.savedAt > 30 * 60 * 1000) return;
    const pendingSlot = slots.find((s) => String(s.id) === String(intent.slotId));
    if (
      pendingSlot &&
      (pendingSlot.isPast === true ||
        isPastSlot(pendingSlot.dateStr, pendingSlot.startHour))
    ) {
      setToastMsg('الموعد اللي كنت بتحجزه عدّى، اختار موعد جاي.');
      return;
    }
    setModalInitialOptions({
      hasReferee: intent.hasReferee,
      isFilmed: intent.isFilmed,
      bookingType: intent.bookingType,
      paymentMethod: intent.paymentMethod,
    });
    setBookingError('');
    setActiveSlotId(intent.slotId);
    setToastMsg(`أهلاً بك يا كابتن ${currentUser.name}! كمّل حجزك.`);
  }, [currentUser]);

  const handleConfirmBooking = async ({
    slotId,
    hasReferee,
    isFilmed,
    bookingType,
    paymentMethod = 'transfer',
    proofImage = '',
    proofName = '',
  }) => {
    if (submitLockRef.current) return;

    if (!currentUser) {
      handleRequireLogin({ slotId, hasReferee, isFilmed, bookingType, paymentMethod });
      return;
    }

    submitLockRef.current = true;
    setIsSubmitting(true);
    setBookingError('');

    try {
      const token = localStorage.getItem('malabak_token');
      const response = await fetch(`${API}/bookings`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          slotId,
          hasReferee,
          isFilmed,
          bookingType,
          paymentMethod,
          proofImage,
          proofName,
        }),
      });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) {
        setBookingError(payload.message || 'تعذر إتمام الحجز، حاول مرة أخرى');
        await fetchPitchesAndSlots(selectedDate);
        return;
      }

      if (payload.slot) {
        setSlots((prev) =>
          prev.map((s) => (String(s.id) === String(payload.slot.id) ? payload.slot : s))
        );
      } else {
        await fetchPitchesAndSlots(selectedDate);
      }

      if (payload.booking) {
        setMyBookings((prev) => [payload.booking, ...prev]);
      } else {
        await fetchMyBookings();
      }

      setActiveSlotId(null);
      setToastMsg(
        `تم تأكيد الحجز (${payload.booking?.bookingCode || ''}) بنجاح! ظهر الآن في "حجوزاتي" ولوحة صاحب الملعب.`
      );
    } catch (err) {
      setBookingError(err.message || 'تعذر الاتصال بالخادم أثناء الحجز');
    } finally {
      submitLockRef.current = false;
      setIsSubmitting(false);
    }
  };

  const handleCancelBooking = async (booking) => {
    const token = localStorage.getItem('malabak_token');
    if (!token) return;
    try {
      const res = await fetch(`${API}/bookings/${booking.id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      const updated = await res.json().catch(() => ({}));
      if (!res.ok) {
        setToastMsg(updated.message || 'تعذر إلغاء الحجز');
        return;
      }
      setMyBookings((prev) =>
        prev.map((item) => (String(item.id) === String(booking.id) ? updated : item))
      );
      await fetchPitchesAndSlots(selectedDate);
      setToastMsg(`تم إلغاء الحجز ${booking.bookingCode || ''} وإتاحة الموعد من جديد.`);
    } catch {
      setToastMsg('تعذر الاتصال بالخادم لإلغاء الحجز');
    }
  };

  const handleSendChatMessage = async (slotId, text) => {
    if (!currentUser) return;
    const token = localStorage.getItem('malabak_token');
    try {
      const res = await fetch(`${API}/slots/${slotId}/chat`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ text }),
      });
      if (!res.ok) return;
      const newMsg = await res.json();
      setSlots((prev) =>
        prev.map((s) =>
          String(s.id) === String(slotId)
            ? { ...s, chatMessages: [...(s.chatMessages || []), newMsg] }
            : s
        )
      );
    } catch {
      // ignore chat error
    }
  };

  const activeBookingsCount = useMemo(
    () => myBookings.filter((b) => b.status !== 'cancelled').length,
    [myBookings]
  );

  return (
    <div className="stadium-arena" ref={arenaRef}>
      <StadiumBackdrop />

      <div className="stadium-content">
        <Container className="py-4">
          <header className="stadium-hero p-4 mb-4">
            <div className="d-flex flex-wrap justify-content-between align-items-center gap-3">
              <div>
                <Badge bg="success" className="mb-2">
                  <i className="bi bi-broadcast ms-1" />
                  حجز مباشر لحظي للملاعب
                </Badge>
                <h1 className="h3 fw-black text-white mb-1">
                  احجز ملعبك وميعادك مباشرة
                </h1>
                <p className="text-white-50 mb-0">
                  اختر اليوم والملعب والموعد المناسب، وشاهد رقم صاحب الملعب لتحويل الحجز وأكد فوراً.
                </p>
              </div>

              <div className="d-flex flex-column align-items-end gap-2">
                <Button
                  variant="outline-warning"
                  size="sm"
                  className="fw-semibold"
                  data-testid="my-bookings-btn"
                  onClick={() => {
                    fetchMyBookings();
                    setShowMyBookings(true);
                  }}
                >
                  <i className="bi bi-ticket-perforated ms-1" />
                  حجوزاتي{' '}
                  <Badge bg="warning" text="dark" pill>
                    {activeBookingsCount}
                  </Badge>
                </Button>
                <div className="price-scoreboard px-3 py-2">
                  <i className="bi bi-shield-check text-success" />
                  <span className="small text-white">حجز فوري + منع الحجز المزدوج</span>
                </div>
                {user && (
                  <span className="small text-white-50">
                    <i className="bi bi-person-check ms-1" />
                    {user.name}
                  </span>
                )}
              </div>
            </div>
          </header>

          <DaysBar
            weekDays={weekDays}
            yesterdayDay={yesterdayDay}
            selectedDate={selectedDate}
            todayStr={todayStr}
            dateError={dateError}
            onSelectDate={handleSelectDate}
            onManualDateChange={handleSelectDate}
          />

          {pitchFilter !== 'all' ? (
            <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-3 px-3 py-2 rounded-3" style={{ background: 'rgba(4, 18, 10, 0.78)', border: '1px solid rgba(74, 222, 128, 0.35)' }}>
              <span className="text-white small fw-bold">
                <i className="bi bi-pin-map-fill text-success ms-1" />
                بتشوف مواعيد ملعب:{' '}
                {pitches.find((p) => String(p.id) === String(pitchFilter))?.name || 'الملعب المختار'}
              </span>
              <Button
                variant="outline-light"
                size="sm"
                onClick={() => setPitchFilter('all')}
              >
                شوف كل الملاعب
              </Button>
            </div>
          ) : null}

          <FiltersBar
            filters={filters}
            governorates={governorateOptions}
            onFilterChange={handleFilterChange}
            onResetFilters={handleResetFilters}
            resultCount={availableSlotsCount}
          />

          {loadError ? (
            <Alert variant="danger" className="d-flex justify-content-between align-items-center">
              <span>{loadError}</span>
              <Button variant="outline-danger" size="sm" onClick={() => fetchPitchesAndSlots(selectedDate)}>
                إعادة المحاولة
              </Button>
            </Alert>
          ) : loadingSlots ? (
            <div className="turf-panel p-5 text-center text-white">
              <Spinner animation="border" variant="success" className="mb-3" />
              <div className="fw-bold">جاري تحميل الملاعب والمواعيد المتاحة...</div>
            </div>
          ) : filteredSlots.length === 0 ? (
            <div className="turf-panel p-5 text-center">
              <i className="bi bi-calendar-x display-5 text-warning d-block mb-3" />
              <h3 className="h5 fw-bold text-white">مفيش مواعيد متاحة في اليوم ده حالياً</h3>
              <p className="text-white-50 mb-0">
                جرّب تختار يوم تاني من شريط الأيام أو غيّر الفلاتر لعرض مواعيد تانية.
              </p>
            </div>
          ) : (
            <PitchScheduleList
              pitches={filteredPitches}
              slots={filteredSlots}
              myBookingSlotIds={myBookingSlotIds}
              onSelectSlot={handleOpenSlotModal}
            />
          )}
        </Container>
      </div>

      <BookingDetailsModal
        container={arenaRef.current}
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
        onRequireLoginForChat={handleRequireLogin}
      />

      <MyBookingsOffcanvas
        show={showMyBookings}
        bookings={myBookings}
        onHide={() => setShowMyBookings(false)}
        onOpenSlotChat={(slotId) => {
          setBookingError('');
          setActiveSlotId(slotId);
        }}
        onCancelBooking={handleCancelBooking}
        onRefresh={fetchMyBookings}
      />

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
