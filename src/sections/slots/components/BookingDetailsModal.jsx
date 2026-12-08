import React, { useEffect, useState } from 'react';
import {
  Alert,
  Badge,
  Button,
  Col,
  Form,
  InputGroup,
  Modal,
  Row,
  Spinner,
} from 'react-bootstrap';
import {
  FILMING_FEE,
  REFEREE_FEE,
  formatHourLabel,
} from '../data/pitchesData';
import { calculateBookingPrice } from '../utils/bookingEngine';
import TacticalPitchView from './TacticalPitchView';

export default function BookingDetailsModal({
  show,
  slot,
  pitch,
  user,
  initialOptions,
  isSubmitting,
  bookingError,
  onHide,
  onConfirmBooking,
  onSendMessage,
  onSimulateConcurrentBooking,
  onRequireLoginForChat,
}) {
  const [hasReferee, setHasReferee] = useState(false);
  const [isFilmed, setIsFilmed] = useState(false);
  const [bookingType, setBookingType] = useState('full');
  const [chatInput, setChatInput] = useState('');
  const [selectedPlayer, setSelectedPlayer] = useState(null);

  useEffect(() => {
    if (slot) {
      setHasReferee(
        initialOptions?.hasReferee !== undefined
          ? initialOptions.hasReferee
          : slot.hasReferee
      );
      setIsFilmed(
        initialOptions?.isFilmed !== undefined
          ? initialOptions.isFilmed
          : slot.isFilmed
      );
      setBookingType(
        initialOptions?.bookingType ||
          (slot.status === 'needs_players' ? 'join_spot' : 'full')
      );
      setSelectedPlayer(null);
    }
  }, [slot, initialOptions]);

  if (!slot || !pitch) return null;

  const isBooked = slot.status === 'booked';
  const remainingPlayers = Math.max(0, slot.totalCapacity - slot.joinedPlayers.length);
  const pricing = calculateBookingPrice({
    format: slot.format,
    startHour: slot.startHour,
    hasReferee,
    isFilmed,
  });

  const handleChatSubmit = (e) => {
    e.preventDefault();
    const trimmed = chatInput.trim();
    if (!trimmed) return;
    if (!user) {
      onRequireLoginForChat({ slotId: slot.id, hasReferee, isFilmed, bookingType });
      return;
    }
    onSendMessage(slot.id, trimmed);
    setChatInput('');
  };

  return (
    <Modal
      show={show}
      onHide={onHide}
      size="xl"
      centered
      className="stadium-modal"
      aria-labelledby="booking-details-title"
    >
      <Modal.Header closeButton>
        <Modal.Title id="booking-details-title" className="d-flex flex-wrap align-items-center gap-2 fs-5">
          <i className="bi bi-trophy-fill text-warning" />
          <span>{pitch.name}</span>
          <Badge bg="success">{pricing.formatLabel}</Badge>
          <Badge bg={pricing.period === 'evening' ? 'warning' : 'info'} text="dark">
            {pricing.period === 'evening' ? '🌙 مسائي' : '☀️ صباحي'}
          </Badge>
        </Modal.Title>
      </Modal.Header>

      <Modal.Body className="p-3 p-md-4">
        {bookingError && (
          <Alert variant="danger" className="d-flex align-items-center gap-2 fw-bold" role="alert">
            <i className="bi bi-exclamation-triangle-fill fs-5" />
            <span>{bookingError}</span>
          </Alert>
        )}

        <Row className="g-4">
          {/* Right Column in RTL: Location, Tactical Pitch, Players Accounts, Match Chat */}
          <Col lg={7} className="d-flex flex-column gap-3">
            {/* Location Box */}
            <div className="p-3 rounded-3" style={{ background: 'rgba(4, 18, 10, 0.78)', border: '1px solid rgba(255,255,255,0.14)' }}>
              <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-2">
                <div className="fw-bold text-white">
                  <i className="bi bi-geo-alt-fill text-danger ms-2" />
                  لوكيشن الملعب
                </div>
                <a
                  href={pitch.mapUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="btn btn-sm btn-outline-success"
                >
                  <i className="bi bi-map ms-1" />
                  فتح على Google Maps
                </a>
              </div>
              <div className="text-white-50 small">
                {pitch.governorate} — {pitch.address}
              </div>
              <div className="d-flex flex-wrap gap-3 mt-2 small text-info">
                <span>
                  <i className="bi bi-calendar-event ms-1" />
                  التاريخ: {slot.dateStr}
                </span>
                <span>
                  <i className="bi bi-clock ms-1" />
                  من {formatHourLabel(slot.startHour)} إلى {formatHourLabel(slot.endHour)}
                </span>
              </div>
            </div>

            {/* Tactical Pitch + Needed Players Count */}
            <TacticalPitchView
              totalCapacity={slot.totalCapacity}
              joinedPlayers={slot.joinedPlayers}
            />

            {/* Joined Player Accounts */}
            <div className="p-3 rounded-3" style={{ background: 'rgba(4, 18, 10, 0.78)', border: '1px solid rgba(255,255,255,0.14)' }}>
              <div className="d-flex justify-content-between align-items-center mb-2">
                <h4 className="h6 fw-bold text-white mb-0">
                  <i className="bi bi-people-fill text-success ms-2" />
                  أكونتات الأفراد في الحجز ({slot.joinedPlayers.length})
                </h4>
                {remainingPlayers > 0 && (
                  <Badge bg="warning" text="dark">
                    محتاجين {remainingPlayers} فرد
                  </Badge>
                )}
              </div>

              {slot.joinedPlayers.length === 0 ? (
                <div className="text-white-50 small py-2">
                  لسه مفيش لاعيبة منضمين — احجز الموعد وكن أول من يفتح التقسيمة!
                </div>
              ) : (
                <div className="d-flex flex-wrap gap-2">
                  {slot.joinedPlayers.map((player) => (
                    <button
                      type="button"
                      key={player.id}
                      className="player-chip d-flex align-items-center gap-2 text-end border-0 text-white"
                      onClick={() => setSelectedPlayer(player)}
                    >
                      <span
                        className="avatar-circle text-white"
                        style={{ backgroundColor: player.avatarBg || '#16a34a' }}
                      >
                        {player.name.slice(0, 2)}
                      </span>
                      <div>
                        <div className="fw-bold small lh-sm">{player.name}</div>
                        <div className="text-info" style={{ fontSize: '0.72rem' }}>
                          {player.handle} · {player.position}
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              )}

              {selectedPlayer && (
                <Alert variant="dark" className="mt-2 mb-0 py-2 px-3 small bg-black bg-opacity-50 text-white border-success border-opacity-50 d-flex justify-content-between align-items-center">
                  <div>
                    <strong className="text-success">{selectedPlayer.name}</strong> ({selectedPlayer.handle}) — المركز: {selectedPlayer.position} · التقييم: ⭐ {selectedPlayer.rating} · لعب {selectedPlayer.matchesPlayed} ماتش
                  </div>
                  <Button
                    variant="link"
                    size="sm"
                    className="text-white-50 p-0 text-decoration-none"
                    onClick={() => setSelectedPlayer(null)}
                  >
                    إغلاق
                  </Button>
                </Alert>
              )}
            </div>

            {/* Live Match Group Chat */}
            <div className="p-3 rounded-3" style={{ background: 'rgba(4, 18, 10, 0.78)', border: '1px solid rgba(255,255,255,0.14)' }}>
              <h4 className="h6 fw-bold text-white mb-2">
                <i className="bi bi-chat-dots-fill text-warning ms-2" />
                شات لعيبة الحجز (تنظيم التيشيرتات والماتش)
              </h4>

              <div className="match-chat-scroll d-flex flex-column gap-2 mb-2" data-testid="match-chat-messages">
                {slot.chatMessages.map((msg) => {
                  const isMe = user && msg.senderHandle === user.handle;
                  return (
                    <div
                      key={msg.id}
                      className={`chat-bubble ${isMe ? 'chat-bubble-me' : 'chat-bubble-other'}`}
                    >
                      <div className="d-flex justify-content-between align-items-center gap-3 mb-1">
                        <span className="fw-bold" style={{ fontSize: '0.78rem' }}>
                          {msg.senderName}{' '}
                          <span className="opacity-75">{msg.senderHandle}</span>
                        </span>
                        <span className="opacity-75" style={{ fontSize: '0.7rem' }}>
                          {msg.time}
                        </span>
                      </div>
                      <div>{msg.text}</div>
                    </div>
                  );
                })}
              </div>

              <Form onSubmit={handleChatSubmit}>
                <InputGroup size="sm">
                  <Form.Control
                    type="text"
                    className="turf-input"
                    placeholder={
                      user
                        ? 'اكتب رسالة لكل الأفراد في الحجز...'
                        : 'اكتب رسالتك (هتحتاج تسجل دخولك)...'
                    }
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    aria-label="رسالة الشات"
                  />
                  <Button type="submit" variant="success">
                    <i className="bi bi-send-fill ms-1" />
                    إرسال
                  </Button>
                </InputGroup>
              </Form>
            </div>
          </Col>

          {/* Left Column in RTL: Options, Referee, Filming, Detailed Price Breakdown & Confirm */}
          <Col lg={5} className="d-flex flex-column gap-3">
            <div className="p-3 rounded-3 h-100 d-flex flex-column justify-content-between" style={{ background: 'rgba(6, 26, 15, 0.92)', border: '1.5px solid rgba(74, 222, 128, 0.3)' }}>
              <div>
                <h4 className="h6 fw-bold text-white mb-3 pb-2 border-bottom border-secondary border-opacity-25">
                  <i className="bi bi-receipt-cutoff text-success ms-2" />
                  تفاصيل الحجز والتسعير
                </h4>

                {/* Booking Type if slot already needs players */}
                {slot.status === 'needs_players' && (
                  <div className="mb-3 p-2 rounded-2" style={{ background: 'rgba(250, 204, 21, 0.08)', border: '1px solid rgba(250, 204, 21, 0.3)' }}>
                    <div className="small fw-bold text-warning mb-2">طريقة الحجز:</div>
                    <Form.Check
                      type="radio"
                      id="mode-join-spot"
                      name="bookingType"
                      label={`انضمام كلاعب واحد (${pricing.perPlayerPrice} ج.م نصيب الفرد)`}
                      checked={bookingType === 'join_spot'}
                      onChange={() => setBookingType('join_spot')}
                      className="small mb-1"
                    />
                    <Form.Check
                      type="radio"
                      id="mode-full-lock"
                      name="bookingType"
                      label={`حجز وقفل الموعد بالكامل (${pricing.totalPrice} ج.م)`}
                      checked={bookingType === 'full'}
                      onChange={() => setBookingType('full')}
                      className="small"
                    />
                  </div>
                )}

                {/* Paid Add-ons */}
                <div className="d-flex flex-column gap-2 mb-3">
                  <div className="p-2 rounded-2 d-flex justify-content-between align-items-center" style={{ background: 'rgba(255,255,255,0.04)' }}>
                    <Form.Check
                      type="switch"
                      id="modal-referee-switch"
                      label={
                        <span>
                          <strong>طالبين حكم رسمي</strong>
                          <span className="d-block small text-white-50">حكم ساحة معتمد لإدارة المباراة</span>
                        </span>
                      }
                      checked={hasReferee}
                      disabled={isBooked}
                      onChange={(e) => setHasReferee(e.target.checked)}
                    />
                    <Badge bg={hasReferee ? 'info' : 'secondary'} text={hasReferee ? 'dark' : 'light'}>
                      +{REFEREE_FEE} ج.م
                    </Badge>
                  </div>

                  <div className="p-2 rounded-2 d-flex justify-content-between align-items-center" style={{ background: 'rgba(255,255,255,0.04)' }}>
                    <Form.Check
                      type="switch"
                      id="modal-filmed-switch"
                      label={
                        <span>
                          <strong>الحجز ده متصور 🎥</strong>
                          <span className="d-block small text-white-50">تصوير كامل + مونتاج ملخص أهداف</span>
                        </span>
                      }
                      checked={isFilmed}
                      disabled={isBooked}
                      onChange={(e) => setIsFilmed(e.target.checked)}
                    />
                    <Badge bg={isFilmed ? 'primary' : 'secondary'}>
                      +{FILMING_FEE} ج.م
                    </Badge>
                  </div>
                </div>

                {/* Detailed Breakdown */}
                <div className="p-3 rounded-3 mb-3" style={{ background: 'rgba(2, 12, 6, 0.85)', border: '1px solid rgba(255,255,255,0.12)' }}>
                  <div className="d-flex justify-content-between small mb-2">
                    <span className="text-white-50">
                      سعر ملعب {pricing.formatLabel} ({pricing.periodLabel}):
                    </span>
                    <span className="fw-bold">{pricing.basePrice} ج.م</span>
                  </div>
                  <div className="d-flex justify-content-between small mb-2">
                    <span className="text-white-50">حكم المباراة:</span>
                    <span className={hasReferee ? 'text-info fw-bold' : 'text-white-50'}>
                      {hasReferee ? `+${pricing.refereeFee} ج.م` : 'بدون حكم (0 ج.م)'}
                    </span>
                  </div>
                  <div className="d-flex justify-content-between small mb-2">
                    <span className="text-white-50">تصوير المباراة:</span>
                    <span className={isFilmed ? 'text-primary fw-bold' : 'text-white-50'}>
                      {isFilmed ? `+${pricing.filmingFee} ج.م` : 'بدون تصوير (0 ج.م)'}
                    </span>
                  </div>
                  <hr className="border-secondary border-opacity-50 my-2" />
                  <div className="d-flex justify-content-between align-items-center">
                    <span className="fw-bold fs-6">إجمالي الماتش:</span>
                    <span className="fw-black fs-4 text-success" data-testid="modal-total-price">
                      {pricing.totalPrice} ج.م
                    </span>
                  </div>
                  <div className="d-flex justify-content-between small text-warning mt-1">
                    <span>حاسبة القطة (للفرد الواحد من {pricing.totalPlayers}):</span>
                    <span className="fw-bold">{pricing.perPlayerPrice} ج.م / فرد</span>
                  </div>
                </div>
              </div>

              <div className="d-flex flex-column gap-2">
                {!user && (
                  <Alert variant="warning" className="py-2 px-3 small mb-1">
                    <i className="bi bi-person-lock ms-1" />
                    مش مسجل دخول؟ اضغط تأكيد الحجز وهنحولك للـ Login ونرجعك لنفس الموعد تلقائياً.
                  </Alert>
                )}

                <Button
                  variant={isBooked ? 'secondary' : 'success'}
                  size="lg"
                  className="fw-bold w-100"
                  disabled={isSubmitting || isBooked}
                  data-testid="confirm-booking-btn"
                  onClick={() =>
                    onConfirmBooking({
                      slotId: slot.id,
                      hasReferee,
                      isFilmed,
                      bookingType,
                    })
                  }
                >
                  {isSubmitting ? (
                    <>
                      <Spinner size="sm" animation="border" className="ms-2" />
                      جاري تأكيد الحجز...
                    </>
                  ) : isBooked ? (
                    'الموعد اتحجز ومقفل'
                  ) : bookingType === 'join_spot' && slot.status === 'needs_players' ? (
                    `تأكيد الانضمام (${pricing.perPlayerPrice} ج.م)`
                  ) : (
                    `تأكيد حجز الملعب (${pricing.totalPrice} ج.م)`
                  )}
                </Button>

                {/* QA Helper for testing concurrent booking race condition */}
                {!isBooked && (
                  <Button
                    variant="outline-warning"
                    size="sm"
                    className="w-100 mt-1"
                    onClick={() => onSimulateConcurrentBooking(slot.id)}
                  >
                    <i className="bi bi-people ms-1" />
                    محاكاة: مستخدم تاني حجز نفس الموعد قبلك (اختبار التزامن)
                  </Button>
                )}
              </div>
            </div>
          </Col>
        </Row>
      </Modal.Body>
    </Modal>
  );
}
